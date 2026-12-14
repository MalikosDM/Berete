import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useSearchParams } from "react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { isMuseeVersion, MUSEE, MUSEE_CENTRE, MUSEE_PHONE, MUSEE_VERSION_DEFAULT, SALLE, SALLE_TABLET, type MuseeBust, type MuseeVersion, type SalleFormat, type SallePlinth, type SalleRoom } from "@/data/musee";
import { BACKDROPS, resolveTheme } from "@/data/themes";
import type { Piece } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { OPENING_BUTTON, OPENING_LINE, OPENING_TITLE, type HomeLang } from "@/data/homeTexts";
import { homeText, useHomeTexts, useMusee } from "@/lib/homeTexts";
import { afterLoad } from "@/lib/idle";

/*
 * The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik). (13/12/2026, the new direction of Yoni) His room:
 * a faceted wall in rose gold, seven square plinths each under its lamp, a ring of light on the floor at the foot of each; 16:9 on a
 * computer, 4:3 on a tablet, 9:16 on a phone (three plinths: The Safi Link in the middle, the first piece of the admin on the left, the
 * last on the right; scripts/salle-media.mjs). (Evening of 13/12/2026, Yoni) His room recalibrated to its espresso colour, with rose
 * gold lamps ringed with crystal hung higher, one over every plinth (the middle one too): nothing laid over it changes its colour (no
 * filter, veil, tinted gradient, blending). On the plinths, our black
 * busts wearing his pieces (07/12/2026: remade by AI from the real photos of Yoni, validated by Malik), left to right as Malik
 * gave them: Genki Dama, the cross of Malik Tillman, Baguette Cuban, The Safi Link in the middle, the pendant of Loïs Openda, the AS
 * of Angelo Stiller, The Butterfly Effect (the admin, « Textes de l'accueil », changes them).
 * Each bust stands on the top of its plinth as measured on the image (scripts/salle-measure.py): its foot centred on the top, as wide
 * as the top or a little less, under the middle of its lamp as far as its foot stays on the top, a soft contact shadow under it; never
 * in front of its lamp (its top just under the lamp); The Safi Link of the middle the largest. The lamps, the beams and the light on
 * the floor are those of the image (the lamps and the beams drawn by the site on 12/12 are gone); only their life is added: the lens of
 * each lamp breathes slowly, a few specks of golden dust drift down its beam, behind the busts (src/components/universe/fx.ts), both
 * resting out of sight and absent when the visitor asks for less motion. Nothing follows the mouse.
 * (14/12/2026, Yoni, his video 23.22.36: « juste en plein écran », « c'est pas chocolat », the busts too close to their lamps) His room in
 * dark chocolate, small disc lamps hung high, a spot in the ceiling over the middle: it covers the whole opening, no edge, no fade, no
 * veil (src/index.css); each bust a clear space under its lamp (UNDER_LAMP), smaller rather than near it; on a narrow screen a bust
 * whose plinth is near the side of the screen is drawn smaller, then cut at its outer shoulder (fitBusts). The words stay at the bottom in the middle, on
 * the dark floor, a soft shadow on their letters; the menu over the dark band of the top.
 * Each bust is a link to its piece: on a computer a small bubble over it on hover (the image of its universe, its name), a click
 * enters its world; on a phone a first touch opens the bubble, a second the piece. The three sizes are in the page, each shown only on
 * its screens (the decor one <picture>: the browser takes only the image of its size; the busts of the other sizes never load).
 */

/**
 * Under its lamp: the top of a bust this far under the bottom of the lamp (share of the height of the room). (14/12/2026, Yoni: « très
 * rapproché du buste ») A clear space: the room covers its frame, so a twentieth of its height is always more than 4 % of the screen.
 */
const UNDER_LAMP = 0.05;
/** (A room with a light in its ceiling instead of a lamp over its middle plinth) The top of the bust this far under it. */
const UNDER_CEILING = 0.035;
/** The foot of a bust at most this share of the top of its plinth (never wider than it, never in the void). */
const FOOT_FILL = 0.94;
/**
 * On a phone, the two busts at the sides a little narrower (their plinths are near the edges of the image, which is as wide as the
 * screen): their shoulders keep some air from the edges of the screen.
 */
const FOOT_FILL_PHONE_SIDE = 0.8;
/**
 * A bust never closer than this to a side of the frame (px): nearer, it is drawn smaller, down to MIN_FIT; below that, its outer
 * shoulder is cut by the side of the screen like its plinth (a room that covers the screen), never its jewel (the middle JEWEL of
 * its width kept on screen, else hidden).
 */
const EDGE = 12;
const MIN_FIT = 0.72;
const JEWEL = 0.6;
/** The top of the room kept in view (share of its height): its dark band under the menu, the light of the ceiling whole. */
const TOP: Record<SalleFormat, number> = { wide: 0.08, tablet: 0.1, phone: 0.1 };
/** The floor under the rings of light at the foot of the plinths (share of its height): the words start under it. */
const FLOOR: Record<SalleFormat, number> = { wide: 0.8, tablet: 0.8, phone: 0.78 };
const FORMATS: SalleFormat[] = ["wide", "tablet", "phone"];

/** x: the middle of the bust (share of the width of the room). */
type Placed = { plinth: SallePlinth; piece: Piece; bust: MuseeBust; w: number; x: number };

/**
 * The busts on the plinths of a size of the room: each as wide as the top of its plinth allows (its foot FOOT_FILL of it) and as
 * high as its lamp allows (its top UNDER_LAMP under it; the one of the middle under the light of the ceiling), the smaller of the two.
 * w: the width of the bust, share of the width of the room.
 */
function placeIn(room: SalleRoom, pieces: (Piece | undefined)[], phone = false): Placed[] {
  const aspect = room.width / room.height;
  return room.plinths.flatMap((plinth, i) => {
    const piece = pieces[i];
    const bust = piece ? MUSEE?.busts[piece.slug] : undefined;
    if (!piece || !bust) return [];
    // (Shares of his image: of the taller one when his floor is prolonged under it, the same space as on his own image.)
    const k = (room.base ?? room.height) / room.height;
    const limit = plinth.lamp != null ? plinth.lamp + UNDER_LAMP * k : room.ceiling != null ? room.ceiling + UNDER_CEILING * k : 0.05 * k;
    const byFoot = ((phone && plinth.depth !== -1 ? FOOT_FILL_PHONE_SIDE : FOOT_FILL) * plinth.w) / bust.footW;
    const byHeight = (plinth.y - limit) / (aspect * bust.ratio);
    const w = Math.min(byFoot, byHeight);
    // Under the middle of its lamp, as far as its foot stays on the top of its plinth.
    const play = Math.max(0, (plinth.w - w * bust.footW) / 2);
    const x = plinth.lampX != null ? Math.min(plinth.x + play, Math.max(plinth.x - play, plinth.lampX)) : plinth.x;
    return [{ plinth, piece, bust, w, x }];
  });
}

/**
 * The proportions of a size of the room and the part of its height kept in view (shares of it: from the dark band of the top to the
 * floor under the rings), written as the variables of its size on the frame (src/index.css, « The opening of the home page »: the room
 * covers the frame).
 */
function stageVars(f: SalleFormat, room: SalleRoom): Record<string, string> {
  const n = (v: number) => String(Math.round(v * 10000) / 10000);
  return {
    ["--ia-" + f]: n(room.width / room.height),
    // (Shares of his image: of the taller one when his floor is prolonged under it.)
    ["--sy0-" + f]: n(TOP[f] * ((room.base ?? room.height) / room.height)),
    ["--sy1-" + f]: n(FLOOR[f] * ((room.base ?? room.height) / room.height)),
  };
}

/**
 * (14/12/2026) The room covers its frame: on a narrow screen its sides are cut (on a phone his floor is prolonged under his image, so
 * that the room shown at the width of the screen still covers it: its three plinths and their busts whole, 12 px from the edges at
 * least, from 360 to 430 px wide; scripts/salle-floor.py). A bust whose shoulders would leave the frame is drawn
 * smaller around its foot (--fit, not under MIN_FIT), its outer shoulder then cut by the side like its plinth; hidden only when its
 * jewel would be cut.
 * Measured on the layout of the shown size (offsets: never the scale already set).
 */
function fitBusts(frame: HTMLElement, world: HTMLElement) {
  const fw = frame.clientWidth;
  for (const el of world.querySelectorAll<HTMLElement>(".musee-bust")) {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h) continue;
    const foot = world.offsetLeft + el.offsetLeft + w / 2;
    const bottom = world.offsetTop + el.offsetTop + h;
    const side = Math.min(foot, fw - foot);
    const fit = Math.min(1, (bottom - 4) / h, Math.max(MIN_FIT, (side - EDGE) / (w / 2)));
    el.style.setProperty("--fit", String(Math.round(Math.max(0, fit) * 1000) / 1000));
    el.toggleAttribute("data-out", side < (JEWEL / 2) * w * fit + 2);
  }
}

/** The version written by the server in the page (the pre-render: A). */
function versionInPage(): MuseeVersion | null {
  if (typeof document === "undefined") return null;
  const v = document.querySelector("[data-home-musee]")?.getAttribute("data-musee-version");
  return isMuseeVersion(v) ? v : null;
}

const srcset = (list: { w: number; src: string }[]) => list.map((s) => s.src + " " + s.w + "w").join(", ");
/** How wide the room is drawn (it covers the frame: a little wider than the screen when the screen is narrower than it), for `sizes`. */
const VW: Record<SalleFormat, number> = { wide: 110, tablet: 125, phone: 112 };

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
  const { t, locale } = useI18n();
  const texts = useHomeTexts();
  const cat = useCatalogue();
  const setting = useMusee();
  const [params] = useSearchParams();
  const asked = params.get("musee")?.toLowerCase();
  // The version: asked in the address, else as the server wrote it in the page, else the choice of the admin once known (since
  // 13/12/2026 both show the room of Yoni).
  const [inPage] = useState<MuseeVersion | null>(versionInPage);
  const version: MuseeVersion = isMuseeVersion(asked) ? asked : (inPage ?? setting.version ?? MUSEE_VERSION_DEFAULT);
  const frameRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const touch = useRef(false);
  const worldRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  // The golden dust in the beams of the lamps (src/components/universe/fx.ts, regions « beam-<size>-<n> »): loaded once the page is
  // there, never when the visitor asks for less motion; it rests out of sight. The lenses breathe in CSS (src/index.css), asleep
  // when the room is out of sight.
  useEffect(() => {
    const canvas = fxRef.current;
    const world = worldRef.current;
    if (!canvas || !world) return undefined;
    const section = world.closest<HTMLElement>("[data-home-musee]");
    const io = new IntersectionObserver(([e]) => section?.toggleAttribute("data-musee-asleep", !e?.isIntersecting));
    if (section) io.observe(section);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => io.disconnect();
    let cancelled = false;
    let handle: { stop: () => void } | null = null;
    const cancel = afterLoad(
      () => {
        void import("@/components/universe/fx")
          .then((m) => {
            if (cancelled) return;
            const regions = Object.fromEntries([...world.querySelectorAll<HTMLElement>(".u-region")].map((r) => [r.dataset.region ?? "", r]));
            handle = m.startFx(canvas, { effects: ["beam-dust"], glow: "#f2c9a4", tint: "#2a1812", preset: "musee", impact: false, core: null, regions, root: world });
          })
          .catch(() => undefined);
      },
      { delay: 600, onGesture: true },
    );
    return () => {
      cancelled = true;
      cancel();
      handle?.stop();
      io.disconnect();
    };
  }, []);

  // The busts that would leave a side of the frame: smaller, or hidden (the room covers the frame; its sides cut on a narrow screen).
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const world = worldRef.current;
    if (!frame || !world) return undefined;
    const fit = () => fitBusts(frame, world);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(frame);
    ro.observe(world);
    return () => ro.disconnect();
  }, []);

  // The room of the words at the foot of the room (--cap): the height of the words as they are drawn (their size follows the
  // screen, their language), so that they never cover a plinth (src/index.css).
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const caption = captionRef.current;
    if (!frame || !caption) return undefined;
    const set = () => {
      const r = caption.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(caption).paddingTop) || 0;
      frame.style.setProperty("--cap", Math.ceil(r.height - pad * 0.75) + "px");
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(caption);
    return () => ro.disconnect();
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
  const chosen = setting.musee.map((slug) => cat.pieces.find((p) => p.slug === slug && p.published !== false));
  const centre = cat.pieces.find((p) => p.slug === MUSEE_CENTRE && p.published !== false);
  // Left to right: three of the admin, The Safi Link in the middle, three of the admin; a phone: the first, The Safi Link, the last.
  const piecesOf = (f: SalleFormat): (Piece | undefined)[] => (f === "phone" ? [chosen[0], centre, chosen[5]] : [...chosen.slice(0, 3), centre, ...chosen.slice(3, 6)]);
  const placed = Object.fromEntries(FORMATS.map((f) => [f, placeIn(SALLE.museum[f], piecesOf(f), f === "phone")])) as Record<SalleFormat, Placed[]>;
  const vars = Object.assign({}, ...FORMATS.map((f) => stageVars(f, SALLE.museum[f]))) as CSSProperties;
  const room = SALLE.museum;
  const sizes = MUSEE_PHONE.split(", ").map((q) => q + " " + VW.phone + "vw").join(", ") + ", " + SALLE_TABLET + " " + VW.tablet + "vw, " + VW.wide + "vw";

  /**
   * The bubble of a bust: centred over its top when there is room under the menu, else beside its shoulder, towards the middle of
   * the room (never over its jewel), inside the opening.
   */
  const open = (slug: string, el: HTMLElement) => {
    const frame = frameRef.current;
    if (!frame) return;
    const f = frame.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // On a screen wider than 1 920 px the bubble grows with the site (src/index.css): its room and its margins with it.
    const k = window.innerWidth > 1920 ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 15 || 1 : 1;
    const bw = (f.width < 640 ? 208 : 240) * k;
    const top = r.top - f.top;
    const touchOpened = touch.current;
    if (top > 190 * k) {
      setBubble({ slug, x: Math.min(f.width - bw / 2 - 8 * k, Math.max(bw / 2 + 8 * k, r.left + r.width / 2 - f.left)), y: top - 12 * k, side: "above", touch: touchOpened });
      return;
    }
    const toRight = r.left + r.width / 2 - f.left < f.width / 2 ? r.right - f.left + bw + 12 * k < f.width : r.left - f.left - bw - 12 * k < 0;
    const y = Math.min(f.height - 200 * k, Math.max(8 * k, top + r.height * 0.06));
    setBubble({ slug, x: toRight ? Math.min(f.width - bw - 8 * k, r.right - f.left + 10 * k) : Math.max(bw + 8 * k, r.left - f.left - 10 * k), y, side: toRight ? "right" : "left", touch: touchOpened });
  };

  const onClick = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // A first touch opens the bubble, a second (or a touch on the bubble) enters the world of the piece.
    if (touch.current && bubble?.slug !== slug) {
      e.preventDefault();
      open(slug, e.currentTarget);
    }
  };

  const shown = bubble ? [...chosen, centre].find((p) => p?.slug === bubble.slug) : undefined;

  return (
    <section aria-label="Berete Jewellers" data-home-photo data-home-musee data-musee-version={version} className="relative flex h-svh min-h-[26rem] flex-col overflow-hidden bg-ink pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      <div ref={frameRef} data-home-photo-frame className="musee-frame relative min-h-0 flex-1" style={vars}>
        <div ref={worldRef} data-musee-world className="musee-world">
          <picture>
            {/* The room of the size of the screen (scripts/salle-media.mjs): every width up to its whole image, the browser takes the
                one its screen needs. */}
            <source media={MUSEE_PHONE} type="image/avif" srcSet={srcset(room.phone.avif)} sizes={sizes} />
            <source media={MUSEE_PHONE} type="image/webp" srcSet={srcset(room.phone.webp)} sizes={sizes} />
            <source media={SALLE_TABLET} type="image/avif" srcSet={srcset(room.tablet.avif)} sizes={sizes} />
            <source media={SALLE_TABLET} type="image/webp" srcSet={srcset(room.tablet.webp)} sizes={sizes} />
            <source type="image/avif" srcSet={srcset(room.wide.avif)} sizes={sizes} />
            <img
              src={(room.wide.webp.find((f) => f.w === 2560) ?? room.wide.webp.at(-1)!).src}
              srcSet={srcset(room.wide.webp)}
              sizes={sizes}
              alt={t.home.heroAlt}
              width={room.wide.width}
              height={room.wide.height}
              fetchPriority="high"
              decoding="async"
              data-home-photo-img
              data-musee-decor
              className="musee-decor"
            />
          </picture>
          {/* The golden dust of the beams: over the room, under the busts. */}
          <canvas ref={fxRef} aria-hidden="true" className="musee-fx" />
          {FORMATS.map((f) => (
            <div key={f} data-musee-group={f} className="musee-group">
              {/* The lens of each lamp breathes (its light, as large as the lamp, no blending), and where its beam falls (for the dust). */}
              {placed[f].map(({ plinth }, i) =>
                plinth.lamp != null ? (
                  <span key={"lamp" + i}>
                    <span
                      aria-hidden="true"
                      data-musee-lamp-glow=""
                      className="musee-lamp-glow"
                      style={{ left: (plinth.lampX ?? plinth.x) * 100 + "%", top: (plinth.lamp - 0.004) * 100 + "%", width: (plinth.lampW ?? plinth.w * 0.5) * 220 + "%", "--i": i } as CSSProperties}
                    />
                    <i
                      className="u-region musee-region"
                      data-region={"beam-" + f + "-" + i}
                      style={{ left: ((plinth.lampX ?? plinth.x) - plinth.w * 0.46) * 100 + "%", top: (plinth.lamp + 0.012) * 100 + "%", width: plinth.w * 92 + "%", height: Math.max(0.02, plinth.top - plinth.lamp - 0.02) * 100 + "%" }}
                    />
                  </span>
                ) : null,
              )}
              {placed[f].map(({ plinth, piece, bust, w, x }) => {
                const key = f + ":" + piece.slug;
                const style = {
                  left: (x - w / 2) * 100 + "%",
                  bottom: (1 - plinth.y) * 100 + "%",
                  width: w * 100 + "%",
                  aspectRatio: 1 / bust.ratio,
                  "--foot": bust.footW,
                  zIndex: 3 - plinth.depth,
                } as CSSProperties;
                return (
                  <Link
                    key={key}
                    to={"/pieces/" + piece.slug}
                    data-musee-bust={piece.slug}
                    data-musee-centre={plinth.depth === -1 ? "" : undefined}
                    data-depth={plinth.depth}
                    data-loaded={loaded[key] ? "" : undefined}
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
                    {/* Lazy: the busts of the sizes not shown (display: none) are never loaded. */}
                    <img
                      src={bust.src}
                      srcSet={srcset(bust.webp)}
                      sizes={Math.max(4, Math.round(w * VW[f])) + "vw"}
                      alt=""
                      width={1280}
                      height={Math.round(1280 * bust.ratio)}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onLoad={() => setLoaded((l) => (l[key] ? l : { ...l, [key]: true }))}
                      ref={(img) => {
                        if (img?.complete && img.naturalWidth > 0 && !loaded[key]) setLoaded((l) => ({ ...l, [key]: true }));
                      }}
                      className="musee-bust-img"
                    />
                  </Link>
                );
              })}
            </div>
          ))}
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
        {/* On the floor of the room, under the busts (Yoni, « Y copie 2 »: his title, his short sentence, EXPLORE THE CREATIONS; the
            three written in the admin, « Textes de l'accueil », else his words); their size follows the height of the opening, the
            button filled in rose gold (src/styles/home-1112.css). (13/12/2026) The room never lets them cover a plinth (--cap). */}
        <div ref={captionRef} data-opening-ctas className="musee-caption pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-5 pt-10 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-center">
          <p data-home-tagline className="musee-tagline font-display font-normal uppercase text-balance text-white sm:whitespace-nowrap">
            {homeText(texts, "opening-title", locale, OPENING_TITLE[locale as HomeLang] ?? OPENING_TITLE.en)}
          </p>
          <p data-home-opening-line className="musee-line font-display font-normal italic text-balance text-bone">
            {homeText(texts, "opening-line", locale, OPENING_LINE[locale as HomeLang] ?? OPENING_LINE.en)}
          </p>
          <Link to="/creations" data-home-explore data-cta className="btn-primary musee-explore pointer-events-auto">
            {homeText(texts, "opening-button", locale, OPENING_BUTTON[locale as HomeLang] ?? OPENING_BUTTON.en)}
            <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          <button type="button" onClick={onDiscover} data-home-discover aria-label={t.home.discoverMore} title={t.home.discoverMore} className="musee-discover pointer-events-auto -mb-1 inline-flex size-12 items-center justify-center text-mist transition-colors hover:text-white">
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
