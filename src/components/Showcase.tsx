import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Lightbox from "@/components/Lightbox";
import JewelFx, { jewelSource } from "@/components/universe/JewelFx";
import { cutoutLargest, cutoutSrcSet, fadeTop, type CutoutView } from "@/data/showcase";
import type { JewelEffect } from "@/data/themes";
import { useI18n } from "@/i18n";

/** A transparent pixel: what a layout that is not shown loads instead of its photo. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/*
 * The opening of a piece: its jewel cut out (src/data/showcase.ts), alone or in a showcase of several views.
 * - Computer: the main view large in the middle of the universe, the others smaller around it, in depth; they float
 *   lightly and follow the mouse in relief; a click on one brings it to the middle (a smooth exchange of places). At the
 *   entrance of the page they appear one by one (src/index.css, [data-entering]).
 * - Phone: the main view large; a swipe shows the others (dots tell where one is), inside the space of the photo: the
 *   title and the buttons below are never covered.
 * Every view sits in a box of fixed size (no layout shift) and is drawn whole with its margin (never cut); nothing
 * floats nor follows the mouse when the visitor asks for reduced motion.
 */

/** The places around the main view: [x, y] as a share of the box, the size, the depth of the relief. */
/** The relief of the views under the pointer: off since 24/11/2026 (only slow fades on the site). */
const RELIEF = false;
const MAIN = { x: 0, y: 0, s: 0.68, d: 16 };
const SINGLE = { x: 0, y: 0, s: 0.86, d: 12 };
// A piece shown large (PieceShowcase.size): its main view takes the whole box (the views around stay at their places, behind).
const MAIN_LARGE = { ...MAIN, s: 0.9 };
const SINGLE_LARGE = { ...SINGLE, s: 0.94 };
// "xl" (Dragon Ball with its chain, Yoni 23/11/2026): a fifth larger again, a little higher, the jewel itself whole above the
// bottom of the screen. Smaller since 24/11/2026 (the whole piece in the first screen of a laptop).
const SINGLE_XL = { x: 0, y: -0.02, s: 1.04, d: 12 };
// "full" (the VfB ring, 11/12/2026): the main view among several takes the whole height under the menu ([data-cover-full] of
// src/index.css gives its box): a little larger than its box and a little lower, its transparent margins out of sight.
const MAIN_FULL = { x: 0, y: 0.009, s: 1.03, d: 16 };
// Around it, the other views smaller and further out, never over it.
const AROUND_FULL = [
  { x: -0.47, y: 0.36, s: 0.2, d: 7 },
  { x: 0.47, y: -0.36, s: 0.2, d: 6 },
  { x: 0.47, y: 0.37, s: 0.19, d: 8 },
  { x: -0.47, y: -0.36, s: 0.18, d: 5 },
];
// (A view cut at the top of its image, whose chain leaves the photo, was drawn from the top of the screen from 27/11/2026: since the
// call of 28/11/2026 every piece is whole in its frame, its chain melting into its world above the bail: fadeTop of
// src/data/showcase.ts, [data-fade-top] of src/index.css.)
// Each one stays inside the box: |x| and |y| at most (1 - s) / 2.
const AROUND = [
  { x: -0.37, y: 0.33, s: 0.26, d: 7 },
  { x: 0.37, y: -0.32, s: 0.25, d: 6 },
  { x: 0.37, y: 0.34, s: 0.24, d: 8 },
  { x: -0.37, y: -0.32, s: 0.22, d: 5 },
];

/**
 * jewel: the effect of its universe on the piece itself (src/components/universe/JewelFx.tsx), on its main view. large: its
 * main view much larger (the whole box).
 */

export default function Showcase({ slug, title, views, jewel = null, large = false, xl = false, full = false, kind }: { slug: string; title: string; views: CutoutView[]; jewel?: JewelEffect | null; large?: boolean; xl?: boolean; full?: boolean; kind?: string }) {
  const { t } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  // A click on the main view (a touch on a phone) opens the views full screen, where the magnifying glass lives (Yoni,
  // 24/11/2026: no lens that follows the pointer over the page any more).
  const [opened, setOpened] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // order[k]: the view in place k (place 0 is the middle).
  const [order, setOrder] = useState(() => views.map((_, i) => i));
  const [slide, setSlide] = useState(0);
  const multi = views.length > 1;
  const kindName = (v: CutoutView) => t.piece.views[v.kind];

  // A new piece (or other views from the admin): the main view in the middle again.
  const key = slug + views.map((v) => v.id).join(",");
  const [shown, setShown] = useState(key);
  const renewed = shown !== key;
  if (renewed) {
    setShown(key);
    setOrder(views.map((_, i) => i));
    setSlide(0);
  }
  // This render already uses the new order: the old one may point at a view that is gone (a view excluded in the admin).
  const places = renewed ? views.map((_, i) => i) : order;

  // The relief: the views follow the mouse a little (computers only, never with reduced motion).
  useEffect(() => {
    const root = rootRef.current;
    // No relief under the pointer any more (24/11/2026: only slow fades on the site, the piece stays still).
    if (!root || !RELIEF || !window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      frame = 0;
      root.style.setProperty("--mx", mx.toFixed(3));
      root.style.setProperty("--my", my.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Off screen, the views rest (their floating pauses).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => root.toggleAttribute("data-idle", !e?.isIntersecting));
    io.observe(root);
    return () => io.disconnect();
  }, []);

  // A view whose chain leaves its photo at the top (07/12/2026, Malik: « les deux brins de chaîne s'arrêtent sur une coupe droite
  // au milieu du décor … la chaîne doit sortir proprement par le haut du cadre, jamais s'arrêter dans le vide »): in the opening
  // its chain goes on up to the menu and leaves under it. A pendant whose image fills the height of its frame grows a little from
  // its foot (it stays where it stands, on its plinth); a chain alone, narrower than its frame, first grows to the width of the
  // opening, then goes up as it is. Measured again at every size of the window and when another view comes to the middle. Not
  // under a sphere (the Genki Dama: its chain rises into the light of its sphere, src/data/showcase.ts).
  const cutTop = views.some((v) => fadeTop(slug, v) > 0);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !cutTop || root.closest("[data-crown], [data-below]")) return undefined;
    let frame = 0;
    const fit = () => {
      frame = 0;
      const hb = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const target = hb - 10; // its cut hidden under the menu (opaque), with a margin
      const rootBox = root.getBoundingClientRect();
      for (const box of root.querySelectorAll<HTMLElement>("[data-cut-top]")) {
        box.style.removeProperty("transform");
        box.removeAttribute("data-exit");
        box.removeAttribute("data-showcase-cut");
        const place = box.closest("[data-place]");
        const img = box.querySelector("img");
        if (!img || box.getClientRects().length === 0 || (place && place.getAttribute("data-place") !== "0")) continue;
        const b = box.getBoundingClientRect();
        if (!b.height || !box.offsetHeight || !img.offsetHeight) continue;
        const s = b.height / box.offsetHeight; // screen pixels for one pixel of the box (the place of the view scales it)
        // Where the photo stands in its box, centred (its own entrance moves it for half a second: never measured on it).
        const ih = img.offsetHeight * s;
        const iw = img.offsetWidth * s;
        const it = b.top + ((box.offsetHeight - img.offsetHeight) / 2) * s;
        const r = { top: it, bottom: it + ih, height: ih, width: iw };
        const top = r.top + window.scrollY; // the opening is at the top of the page
        // (Its cut already under the menu: only its fade goes.) `data-showcase-cut`: the tests know its cut is hidden by the menu.
        const out = () => {
          box.setAttribute("data-exit", "");
          box.setAttribute("data-showcase-cut", "top");
        };
        if (top <= target) {
          out();
          continue;
        }
        const grow = Math.max(1, Math.min((r.bottom + window.scrollY - target) / r.height, (rootBox.width * 0.98) / r.width, 1.3));
        const lift = Math.max(0, r.bottom + window.scrollY - r.height * grow - target);
        box.style.transformOrigin = "50% " + ((r.bottom - b.top) / s).toFixed(1) + "px";
        box.style.transform = "translateY(" + (-lift / s).toFixed(1) + "px) scale(" + grow.toFixed(4) + ")";
        out();
      }
    };
    const later = () => {
      if (!frame) frame = window.requestAnimationFrame(fit);
    };
    later();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(later);
    ro?.observe(root);
    const imgs = [...root.querySelectorAll("img")];
    imgs.forEach((i) => i.addEventListener("load", later));
    window.addEventListener("resize", later);
    // A view brought to the middle moves there in a transition: measured again once it stands.
    root.addEventListener("transitionend", later);
    return () => {
      ro?.disconnect();
      imgs.forEach((i) => i.removeEventListener("load", later));
      window.removeEventListener("resize", later);
      root.removeEventListener("transitionend", later);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [cutTop, places]);

  // Phone: the dot follows the swipe.
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setSlide(Math.min(views.length - 1, Math.max(0, Math.round(Math.abs(track.scrollLeft) / track.clientWidth))));
  };
  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const dir = getComputedStyle(track).direction === "rtl" ? -1 : 1;
    track.scrollTo({ left: dir * i * track.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  // Computer: the view clicked takes the middle, the main one takes its place.
  const bring = (place: number) => {
    if (place === 0) return;
    setOrder((o) => {
      const next = [...o];
      [next[0], next[place]] = [next[place]!, next[0]!];
      return next;
    });
  };

  // A photo for one layout only (28/11/2026): the computer never downloads the photos of the phone's swipe, nor the phone those of
  // the computer's depth (both are written in the page; a hidden photo that is not lazy was downloaded anyway: 700 KB a page).
  const img = (v: CutoutView, main: boolean, sizes: string, only?: "computer" | "phone") => {
    const tag = (
    <img
      src={cutoutLargest(slug, v)}
      srcSet={cutoutSrcSet(slug, v)}
      sizes={sizes}
      alt={t.piece.viewAlt(title, kindName(v))}
      width={v.width}
      height={v.height}
      loading={main ? "eager" : "lazy"}
      // Its preload is written once, by the computer's photo (React writes one for each photo of high priority): on a phone the
      // same sizes ask for the same file as the swipe's photo.
      fetchPriority={main && only !== "phone" ? "high" : undefined}
      decoding="async"
      draggable={false}
      ref={jewel ? jewelSource : undefined}
      className="h-full w-full select-none object-contain"
    />
    );
    if (!only) return tag;
    return (
      <picture className="contents">
        <source media={only === "computer" ? "(max-width: 1023.98px)" : "(min-width: 1024px)"} srcSet={BLANK} />
        {tag}
      </picture>
    );
  };
  // The jewel and the effect of its world on it, in one frame (isolated: the halo stays behind it).
  // A view whose chain leaves its photo: the image in a box of its own proportions (its fade follows the image, never the frame).
  const framed = (v: CutoutView, main: boolean, sizes: string, only?: "computer" | "phone") => {
    const fade = fadeTop(slug, v);
    return (
      <span
        data-fade-top={fade ? "" : undefined}
        data-cut-top={fade ? "" : undefined}
        style={fade ? ({ "--fade": fade * 100 + "%", "--r": v.width / v.height } as CSSProperties) : undefined}
        className={"sv-float block h-full w-full" + (jewel ? " relative isolate" : "")}
      >
        {img(v, main, sizes, only)}
        {jewel ? <JewelFx kind={jewel} /> : null}
      </span>
    );
  };

  return (
    <div
      ref={rootRef}
      data-showcase={multi ? "multi" : "single"}
      data-showcase-large={large ? "" : undefined}
      data-showcase-xl={xl && !multi ? "" : undefined}
      className="relative h-full w-full"
    >
      {/* Computer: the views in depth */}
      <div className="absolute inset-0 hidden lg:block" role={multi ? "group" : undefined} aria-label={multi ? t.piece.viewsLabel : undefined}>
        {places.map((viewIndex, place) => {
          const v = views[viewIndex]!;
          const spot = !multi ? (xl ? SINGLE_XL : large ? SINGLE_LARGE : SINGLE) : place === 0 ? (full ? MAIN_FULL : large ? MAIN_LARGE : MAIN) : (full ? AROUND_FULL : AROUND)[(place - 1) % AROUND.length]!;
          const main = place === 0;
          const style = {
            transform: "translate(" + spot.x * 100 + "%, " + spot.y * 100 + "%) scale(" + spot.s + ")",
            zIndex: main ? 3 : 2 - Math.min(place, 2) / 10,
            "--d": spot.d + "px",
            "--i": place,
          } as CSSProperties;
          return (
            <button
              key={v.id}
              type="button"
              data-showcase-view={v.id}
              data-place={place}
              aria-label={main ? t.gallery.open(t.piece.viewAlt(title, kindName(v))) : t.piece.showView(kindName(v))}
              onClick={() => (main ? setOpened(viewIndex) : bring(place))}
              style={style}
              // Among several views, only the middle of the main one opens it (the small views around it stay within reach).
              className={"sv-view absolute inset-0 " + (main ? (multi ? "pointer-events-none" : "cursor-zoom-in") : "cursor-pointer")}
            >
              {main && multi ? <span aria-hidden="true" className="pointer-events-auto absolute inset-[16%] z-10 cursor-zoom-in" /> : null}
              <span className="sv-par block h-full w-full">
                {framed(v, viewIndex === 0, main ? "(max-width: 1023px) 92vw, 50vw" : "18vw", "computer")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Phone: a swipe from one view to the next */}
      <div className="absolute inset-0 lg:hidden">
        <div
          ref={trackRef}
          onScroll={multi ? onScroll : undefined}
          data-showcase-track
          aria-label={multi ? t.piece.viewsLabel : undefined}
          // A chain that leaves through the top (07/12/2026): the swipe, which clips what passes its edges, reaches up under the menu;
          // its views stay where they were (the same room added above them).
          className={"flex w-full " + (cutTop ? "-mt-24 h-[calc(100%+6rem)] pt-24 " : "h-full ") + (multi ? "snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "")}
        >
          {views.map((v, i) => (
            <div key={v.id} data-showcase-slide={i} className={"h-full w-full shrink-0 snap-center " + (multi ? "pb-12" : "")} style={{ "--i": i } as CSSProperties}>
              {/* A touch: full screen, two fingers to zoom. */}
              {/* (1/12/2026, Yoni: on an iPhone the VfB, Inter and Bosnia rings touched the edges of the screen) A ring, as wide as
                  high, keeps air on its sides. */}
              <button type="button" onClick={() => setOpened(i)} data-showcase-open={i} aria-label={t.gallery.open(t.piece.viewAlt(title, kindName(v)))} className={"block h-full w-full cursor-zoom-in" + (kind === "ring" ? " px-[9%] py-[3%]" : "")}>
                {framed(v, i === 0, "92vw", "phone")}
              </button>
            </div>
          ))}
        </div>
        {multi ? (
          <div className="absolute inset-x-0 bottom-0 flex justify-center" data-showcase-dots>
            {views.map((v, i) => (
              <button
                key={v.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t.piece.viewOf(i + 1, views.length) + " · " + kindName(v)}
                aria-current={slide === i ? "true" : undefined}
                className="group inline-flex size-12 items-center justify-center"
              >
                <span className={"block rounded-full transition-all duration-300 " + (slide === i ? "bg-rose-gold h-2 w-6" : "size-2 bg-white/45 group-hover:bg-white/80")} />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {opened !== null
        ? createPortal(
            <Lightbox
              items={views.map((v) => ({ type: "image" as const, src: cutoutLargest(slug, v), width: v.width, height: v.height, alt: t.piece.viewAlt(title, kindName(v)), onBlack: true }))}
              index={opened}
              onIndex={setOpened}
              onClose={() => setOpened(null)}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
