import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { MUSEE, type MuseeBust } from "@/data/musee";
import { BACKDROPS, resolveTheme } from "@/data/themes";
import type { Piece } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { useMusee } from "@/lib/homeTexts";

/*
 * The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik): the black room with its plinths in a V going back
 * into the depth, a spot over each; in the middle, on its low plinth, the real Sirius trunk (« the final work, with the
 * packaging »), smaller than before so that the busts are seen; on the six plinths, the real black busts of Yoni's photos wearing
 * his pieces (src/data/musee.ts, scripts/musee-compose.py: one light, one black, shadows, grain). The room is drawn once; each bust
 * in a layer of its own, a link to its piece: on a computer, a small bubble opens over it on hover (the image of its universe, its
 * name), a click enters its world; on a phone, a first touch opens the bubble, a second the piece. A very light depth follows the
 * mouse (the busts in front a little more than those behind); nothing moves with reduced motion.
 * Computers: the part of the room that matters (the stage: every bust, the trunk, the floor under it for the signature) is
 * contained in the screen under the menu, the rest of the room around it. Phones: the room as high as the screen, the trunk in the
 * middle with two or three busts, the others a light swipe away.
 */

/** The part of the room that is always seen (shares of the decor): every bust whole, the trunk, the floor for the signature. */
const STAGE = { x: 0.22, y: 0.17, w: 0.56, h: 0.63 };
/** The depth of the mouse, in pixels, by the depth of the plinth (front, middle, back). */
const DEPTH_PX = [7, 4.5, 2.5];

const srcset = (list: { w: number; src: string }[]) => list.map((s) => s.src + " " + s.w + "w").join(", ");

/**
 * The image of the universe of a piece (its backdrop), small, for its bubble; else its own cover. An image placed freely around a
 * sphere (the Genki Dama) shows its portrait, framed on the sphere.
 */
function universeOf(piece: Piece): { src: string; at?: string } {
  const id = resolveTheme(piece.theme).backdrop;
  const b = id ? BACKDROPS[id] : undefined;
  const v = b?.version ? "." + b.version : "";
  if (b && id && b.free && b.mobileCore) return { src: "/media/universes/" + id + "-m-720" + v + ".webp", at: "50% " + Math.round(b.mobileCore[1] * 100) + "%" };
  if (b && id) return { src: "/media/universes/" + id + "-960" + v + ".webp" };
  return { src: piece.cover.src };
}

type Bubble = { slug: string; x: number; y: number; side: "above" | "right" | "left"; touch: boolean };

export default function MuseumHero({ onDiscover }: { onDiscover: () => void }) {
  const { t } = useI18n();
  const cat = useCatalogue();
  const chosen = useMusee();
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const touch = useRef(false);

  // Phones: the trunk in the middle of the screen at first (the room scrolls sideways, left to right whatever the language).
  // (1/12/2026, Malik: on an iPhone the trunk was cut on the right) The trunk exactly in the middle, every time the room changes size
  // (the page drawn, the fonts, the screen turned), until the visitor moves it himself.
  useLayoutEffect(() => {
    const s = scrollRef.current;
    if (!s) return undefined;
    let moved = false;
    const centre = () => {
      // (A computer: never scrolled, the room around the stage is only seen, never reached.)
      if (!window.matchMedia("(max-aspect-ratio: 1/1)").matches) {
        s.scrollLeft = 0;
        return;
      }
      if (moved) return;
      const trunkX = MUSEE ? (MUSEE.trunk.x - STAGE.x) / STAGE.w : 0.5;
      s.scrollLeft = Math.max(0, trunkX * s.scrollWidth - s.clientWidth / 2);
    };
    centre();
    const ro = new ResizeObserver(centre);
    ro.observe(s);
    const stage = stageRef.current;
    if (stage) ro.observe(stage);
    const touched = () => {
      moved = true;
    };
    s.addEventListener("pointerdown", touched, { passive: true });
    s.addEventListener("touchstart", touched, { passive: true });
    s.addEventListener("wheel", touched, { passive: true });
    window.addEventListener("load", centre);
    return () => {
      ro.disconnect();
      s.removeEventListener("pointerdown", touched);
      s.removeEventListener("touchstart", touched);
      s.removeEventListener("wheel", touched);
      window.removeEventListener("load", centre);
    };
  }, []);

  // The light depth under the mouse (computers, never with reduced motion), stopped when the opening leaves the screen.
  useEffect(() => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!frame || !stage || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      raf = 0;
      stage.style.setProperty("--mx", mx.toFixed(3));
      stage.style.setProperty("--my", my.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 2 - 1;
      my = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    frame.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      frame.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // A touch elsewhere closes the bubble (phones).
  useEffect(() => {
    if (!bubble) return undefined;
    const close = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest("[data-musee-bust], [data-musee-bubble]")) setBubble(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [bubble]);

  if (!MUSEE) return null;
  const scene = MUSEE;
  const pieces = chosen.map((slug) => cat.pieces.find((p) => p.slug === slug && p.published !== false));

  /**
   * The bubble of a bust: centred over its top when there is room under the menu, else beside its shoulder, towards the middle of
   * the room (never over its jewel), inside the opening.
   */
  const open = (slug: string, el: HTMLElement) => {
    const frame = frameRef.current;
    if (!frame) return;
    const f = frame.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const bw = f.width < 640 ? 208 : 240;
    const room = r.top - f.top;
    const touchOpened = touch.current;
    if (room > 190) {
      setBubble({ slug, x: Math.min(f.width - bw / 2 - 8, Math.max(bw / 2 + 8, r.left + r.width / 2 - f.left)), y: room - 12, side: "above", touch: touchOpened });
      return;
    }
    const toRight = r.left + r.width / 2 - f.left < f.width / 2 ? r.right - f.left + bw + 12 < f.width : r.left - f.left - bw - 12 < 0;
    const y = Math.min(f.height - 200, Math.max(8, room + r.height * 0.06));
    setBubble({ slug, x: toRight ? Math.min(f.width - bw - 8, r.right - f.left + 10) : Math.max(bw + 8, r.left - f.left - 10), y, side: toRight ? "right" : "left", touch: touchOpened });
  };

  const onClick = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // A first touch opens the bubble, a second (or a touch on the bubble) enters the world of the piece.
    if (touch.current && bubble?.slug !== slug) {
      e.preventDefault();
      open(slug, e.currentTarget);
    }
  };

  const shown = bubble ? pieces.find((p) => p?.slug === bubble.slug) : undefined;

  return (
    <section aria-label="Berete Jewellers" data-home-photo data-home-musee className="relative flex h-svh min-h-[26rem] flex-col overflow-hidden bg-ink pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      <div ref={frameRef} data-home-photo-frame className="musee-frame relative min-h-0 flex-1" style={{ "--sr": (STAGE.w * scene.width) / (STAGE.h * scene.height) } as CSSProperties}>
        <div ref={scrollRef} dir="ltr" data-musee-scroll className="musee-scroll absolute inset-0">
          <div ref={stageRef} data-musee-stage className="musee-stage">
            <div
              data-musee-world
              className="musee-world"
              style={{ left: (-STAGE.x / STAGE.w) * 100 + "%", top: (-STAGE.y / STAGE.h) * 100 + "%", width: 100 / STAGE.w + "%", height: 100 / STAGE.h + "%" } as CSSProperties}
            >
              <picture>
                <source type="image/avif" srcSet={srcset(scene.decor.avif)} sizes="(max-aspect-ratio: 1/1) 400svh, 180vw" />
                <img
                  src={scene.decor.webp.at(-1)!.src}
                  srcSet={srcset(scene.decor.webp)}
                  sizes="(max-aspect-ratio: 1/1) 400svh, 180vw"
                  alt={t.home.heroAlt}
                  width={scene.width}
                  height={scene.height}
                  fetchPriority="high"
                  decoding="async"
                  data-home-photo-img
                  data-musee-decor
                  className="musee-decor"
                />
              </picture>
              {scene.plinths.map((plinth, i) => {
                const piece = pieces[i];
                const bust: MuseeBust | undefined = piece ? scene.busts[piece.slug] : undefined;
                if (!piece || !bust) return null;
                const style = {
                  left: (plinth.x - plinth.w / 2) * 100 + "%",
                  bottom: (1 - plinth.y) * 100 + "%",
                  width: plinth.w * 100 + "%",
                  aspectRatio: 1 / bust.ratio,
                  "--d": DEPTH_PX[plinth.depth] + "px",
                  zIndex: 3 - plinth.depth,
                } as CSSProperties;
                return (
                  <Link
                    key={i}
                    to={"/pieces/" + piece.slug}
                    data-musee-bust={piece.slug}
                    data-depth={plinth.depth}
                    data-loaded={loaded[piece.slug] ? "" : undefined}
                    aria-label={piece.title + " · " + t.common.enterWorld}
                    className="musee-bust"
                    style={style}
                    onPointerDown={(e) => {
                      touch.current = e.pointerType !== "mouse";
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") touch.current = false;
                      if (e.pointerType === "mouse") open(piece.slug, e.currentTarget);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") setBubble((b) => (b?.slug === piece.slug ? null : b));
                    }}
                    onFocus={(e) => open(piece.slug, e.currentTarget)}
                    onBlur={() => setBubble((b) => (b?.slug === piece.slug ? null : b))}
                    onClick={onClick(piece.slug)}
                  >
                    <span aria-hidden="true" className="musee-shadow" />
                    <img
                      src={bust.src}
                      srcSet={srcset(bust.webp)}
                      sizes={"(max-aspect-ratio: 1/1) " + Math.round(plinth.w * 400 * (scene.width / scene.height) * 10) / 10 + "svh, " + Math.round(plinth.w * 180) + "vw"}
                      alt=""
                      width={640}
                      height={Math.round(640 * bust.ratio)}
                      decoding="async"
                      fetchPriority="low"
                      draggable={false}
                      onLoad={() => setLoaded((l) => (l[piece.slug] ? l : { ...l, [piece.slug]: true }))}
                      ref={(img) => {
                        if (img?.complete && img.naturalWidth > 0 && !loaded[piece.slug]) setLoaded((l) => ({ ...l, [piece.slug]: true }));
                      }}
                      className="musee-bust-img"
                    />
                    <span aria-hidden="true" className="musee-beam" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
        {shown ? (
          <Link
            to={"/pieces/" + shown.slug}
            data-musee-bubble={shown.slug}
            tabIndex={-1}
            data-side={bubble!.side}
            className={"musee-bubble" + (bubble!.touch ? "" : " pointer-events-none")}
            style={{ left: bubble!.x, top: bubble!.y } as CSSProperties}
          >
            <img src={universeOf(shown).src} alt="" width={240} height={134} decoding="async" style={{ objectPosition: universeOf(shown).at }} className="block aspect-[16/9] w-full object-cover" />
            <span className="block px-3 pt-2.5 pb-3">
              <span className="title-caps block text-[0.8125rem] leading-snug tracking-[0.1em] text-white">{shown.title}</span>
              <span className="mt-1 inline-flex items-center gap-1.5 text-[0.75rem] uppercase tracking-[0.14em] text-rose-light">
                {t.common.enterWorld} <ArrowRight className="size-3 rtl:-scale-x-100" aria-hidden="true" />
              </span>
            </span>
          </Link>
        ) : null}
        {/* On the floor of the room, small, under the trunk. */}
        <div className="musee-caption pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-5 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-center">
          <p data-home-tagline className="font-display text-base font-light uppercase tracking-[0.16em] text-balance text-bone sm:whitespace-nowrap sm:text-[0.9375rem] sm:tracking-[0.32em]">
            {t.site.tagline}
          </p>
          <button type="button" onClick={onDiscover} data-home-discover data-cta className="btn-secondary pointer-events-auto mt-1 text-mist">
            {t.home.discoverMore}
            <ArrowDown className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
