import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useSearchParams } from "react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { isMuseeVersion, MUSEE, MUSEE_CENTRE, MUSEE_VERSION_DEFAULT, type MuseeBust, type MuseePlinth, type MuseeScene, type MuseeVersion } from "@/data/musee";
import { BACKDROPS, resolveTheme } from "@/data/themes";
import type { Piece } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { OPENING_BUTTON, OPENING_LINE, OPENING_TITLE, type HomeLang } from "@/data/homeTexts";
import { homeText, useHomeTexts, useMusee } from "@/lib/homeTexts";

/*
 * The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik; his notes of 29/11/2026): a black room with thin
 * black plinths going back into the depth in a V, a spot over each; on them, black busts wearing his pieces (07/12/2026: remade
 * by AI from the real photos of Yoni, validated by Malik; whole, their foot on the top of their plinth, lit from above, a soft
 * contact shadow; src/data/musee.ts, scripts/musee-busts.py).
 * Two versions, chosen in the admin (« Textes de l'accueil »), /?musee=a and /?musee=b to compare without changing the choice:
 *   A  no trunk: the Safi Link on its bust on the central plinth, in front, lit, the six busts of the admin around it;
 *   B  the room all black, the real Sirius trunk (the photo of Anthony, cut out) on the floor in the middle, at the size of a real
 *      case in the room (2/12/2026), under its spot, its contact shadow and a discreet reflection, the six busts around it.
 * The server writes the version in the page (server/pages.ts: data-musee-version, its room): it never changes under the eyes.
 * Each bust is a link to its piece: on a computer a small bubble over it on hover (the image of its universe, its name), a click
 * enters its world; on a phone a first touch opens the bubble, a second the piece. (08/12/2026, Malik) Nothing follows the mouse
 * any more: the busts slid on their plinths with it; each stays exactly on its plinth, the room still. (08/12/2026, Malik: the
 * busts too big, the Safi Link twice as wide as its plinth) Each bust takes its size from its own plinth, as seen in the room.
 * (10/12/2026, Yoni, two video calls: « tout plus grand, plus près, qu'on voie le détail des pièces; la base du buste a la largeur du
 * haut de la colonne ») The foot of each bust exactly as wide as the top of its plinth (the bust continues its column), the Safi Link
 * in the middle the largest of all, and the whole room closer: the stage is now only what must be seen (every bust whole, the floor
 * under them for the words), so the plinths are larger on every screen.
 * Computers: the stage contained in the screen under the menu, the rest of the room around it. Phones: the room as high as the
 * screen allows, the middle of the room in the middle (the Safi Link or the trunk, the two busts behind it whole), the others a
 * light swipe away.
 */

/** The part of the room that is always seen (shares of the decor): every bust whole, the trunk, the floor for the signature. */
type Stage = { x: number; y: number; w: number; h: number };
/**
 * (10/12/2026, Yoni) The Safi Link, the signature of the house in the middle, in front: the largest of all, at least CENTRE_K times
 * as wide and as high as any other bust in the room (its plinth is seen a little narrower than the front ones: with its foot only
 * as wide as its top, the Dragon Ball in front would be larger, and the Butterfly already looked larger).
 */
const CENTRE_K = 1.12;
/**
 * How far down the room the stage goes (shares of its height): the floor under the busts where the three lines stand (A: under the
 * plinths of the front; B: under the trunk on the floor too, never over it). Around the busts, a thin margin.
 */
const FLOOR = { a: 0.7, b: 0.745 } as const;
const MARGIN_X = 0.008;
const MARGIN_Y = 0.012;
/**
 * (11/12/2026, Yoni, on a large PC screen: « le buste du milieu un peu trop vers le haut, qu'il descende pour être plus centré, et tu
 * fais le reste par rapport à la pièce centrale ») Each bust lower on its column by the same share of the column (the columns of the
 * room are of one height: the same drop seen at its depth), the Safi Link of the middle first; the room and the stage stay as they
 * were (layoutOf: the stage computed on the old places), so nothing grows nor leaves the screen, only the busts come down.
 */
const SINK = 0.28;
/**
 * Measured in the room (decor A and B alike, shares of its height; scripts/musee-compose.py): the floor at the foot of the columns
 * of each depth (its ring of light) and the lamp hanging over each plinth (the plinth of the middle: the lamp of the ceiling, high
 * over the stage, seen only on a phone).
 * (11/12/2026, Yoni: « les lumières, c'est encore les lumières de quand ils étaient petits, ici c'est caché ; agrandir le spot, un plus
 * gros spot, et le mettre sur chaque pièce ») The lamps were hidden behind the busts grown on 10/12: lowered, every lamp is seen again
 * over its bust, and each bust has its own spot, larger, from its lamp down onto its piece (`.musee-beam`).
 */
const ROOM: Record<number, { floor: number; lamp: number | null }> = {
  [-1]: { floor: 0.678, lamp: 0.0821 },
  0: { floor: 0.5846, lamp: 0.2045 },
  1: { floor: 0.5432, lamp: 0.2568 },
  2: { floor: 0.5165, lamp: 0.288 },
};
/** How far down a bust goes on its column (shares of the height of the room). */
const sinkOf = (plinth: MuseePlinth) => SINK * Math.max(0, (ROOM[plinth.depth]?.floor ?? plinth.y) - plinth.y);

/**
 * (11/12/2026, Yoni) The spot of a bust: a cone of warm light from its lamp down to its foot, as wide there as the bust and a little more, drawn in the bust (shares of its own box: the light
 * falls on the bust and its piece, and on the air around it); soft on its edges at any size (a conic mask from the lamp, never a
 * lighter rectangle, 07/12/2026).
 */
function beamOf(plinth: MuseePlinth, w: number, ratio: number, scene: { width: number; height: number }, stage: Stage): CSSProperties {
  const aspect = scene.width / scene.height;
  const foot = plinth.y + sinkOf(plinth);
  const bh = w * ratio * aspect;
  const apex = ROOM[plinth.depth]?.lamp ?? stage.y;
  const h = foot - apex;
  const bw = w * (plinth.depth === -1 ? 1.5 : 1.3);
  // The half angle of the cone as drawn (the room is `aspect` wide for one high).
  const half = (Math.atan((bw * aspect) / 2 / h) * 180) / Math.PI;
  return {
    left: ((w - bw) / 2 / w) * 100 + "%",
    top: ((apex - (foot - bh)) / bh) * 100 + "%",
    width: (bw / w) * 100 + "%",
    height: (h / bh) * 100 + "%",
    "--half": half.toFixed(2) + "deg",
  } as CSSProperties;
}
/** Upright, the screen shows the middle of the room: the bust (or the trunk) of the middle and the two busts behind it, whole. */
const PHONE_MARGIN = 0.006;
/** A phone takes the room at most this wide (09/12/2026: 2.7 real pixels for one of the screen, sharp; never a file of 30 Mo). */
const PHONE_MAX = 5000;

type Placed = { plinth: MuseePlinth; piece: Piece; bust: MuseeBust; w: number };

/**
 * The busts in the room and the stage around them (10/12/2026): each bust as wide as the seat of its plinth divided by the share of
 * its foot (its foot exactly the top of its plinth), the one of the middle the largest; the stage just around them, down to the
 * floor of the words; `view`: the share of the width of the room a screen held upright shows (the middle and the busts behind it).
 */
function layoutOf(scene: MuseeScene, stands: { plinth: MuseePlinth; piece: Piece | undefined }[], version: MuseeVersion): { placed: Placed[]; stage: Stage; view: number } {
  const aspect = scene.width / scene.height;
  const seat = (p: MuseePlinth) => (version === "b" ? p.seatB : undefined) ?? p.seat;
  const placed: Placed[] = stands.flatMap(({ plinth, piece }) => {
    const bust = piece ? scene.busts[piece.slug] : undefined;
    return piece && bust ? [{ plinth, piece, bust, w: seat(plinth) / bust.footW }] : [];
  });
  const around = placed.filter((p) => p.plinth.depth !== -1);
  const maxW = Math.max(0, ...around.map((p) => p.w));
  const maxH = Math.max(0, ...around.map((p) => p.w * p.bust.ratio));
  for (const p of placed) if (p.plinth.depth === -1) p.w = Math.max(p.w, CENTRE_K * maxW, (CENTRE_K * maxH) / p.bust.ratio);
  // (Without a bust on a plinth, its seat as a bust of an ordinary foot: the stage never jumps when the busts arrive.)
  const all = [...scene.plinths, ...(version === "a" ? [scene.centre] : [])];
  const half = Math.max(...placed.map((p) => Math.abs(p.plinth.x - 0.5) + p.w / 2), ...all.map((p) => Math.abs(p.x - 0.5) + seat(p))) + MARGIN_X;
  const top = Math.min(...placed.map((p) => p.plinth.y - p.w * p.bust.ratio * aspect), ...all.map((p) => p.y - 2.8 * seat(p) * aspect)) - MARGIN_Y;
  const stage = { x: 0.5 - half, y: top, w: 2 * half, h: FLOOR[version] - top };
  // The middle: the bust of the middle (A) or the trunk (B), and the two busts behind it (the plinths at the back).
  const middle = placed.filter((p) => p.plinth.depth === -1 || p.plinth.depth === 2).map((p) => Math.abs(p.plinth.x - 0.5) + p.w / 2);
  const view = 2 * (Math.max(version === "b" ? scene.trunk.w / 2 : 0, ...middle, 0.08) + PHONE_MARGIN);
  return { placed, stage, view };
}

/**
 * How wide the room is drawn, for the browser to take the file its screen needs (09/12/2026, Malik: the room blurred on a Retina
 * screen, its largest file 3 200 px for a room drawn 5 560 real pixels wide): the stage is stage.w of the room, and as high as the
 * opening under the menu or less. Upright: the screen shows `view` of the room (a phone), else as high as the screen less the menu
 * (64 px). A computer: the stage contained under the menu (100 px; more above 1 920 px, so a larger file, never a smaller one), as
 * high as the screen less it when the screen is wide, else as wide as the screen. (In `sizes`, never a rem: it is always 16 px.)
 */
function roomSizes(scene: { width: number; height: number }, stage: Stage, view: number): string {
  const perHeight = (scene.width / scene.height / stage.h).toFixed(3);
  return [
    "(max-aspect-ratio: 3/4) " + Math.ceil(100 / view) + "vw",
    "(max-aspect-ratio: 1/1) calc((100vh - 64px) * " + perHeight + ")",
    "(min-aspect-ratio: 7/5) calc((100vh - 100px) * " + perHeight + ")",
    Math.ceil(100 / stage.w) + "vw",
  ].join(", ");
}

/** The version written by the server in the page (the pre-render: A). */
function versionInPage(): MuseeVersion | null {
  if (typeof document === "undefined") return null;
  const v = document.querySelector("[data-home-musee]")?.getAttribute("data-musee-version");
  return isMuseeVersion(v) ? v : null;
}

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
  const { t, locale } = useI18n();
  const texts = useHomeTexts();
  const cat = useCatalogue();
  const setting = useMusee();
  const [params] = useSearchParams();
  const asked = params.get("musee")?.toLowerCase();
  // The version: asked in the address, else as the server wrote it in the page, else the choice of the admin once known.
  const [inPage] = useState<MuseeVersion | null>(versionInPage);
  const version: MuseeVersion = isMuseeVersion(asked) ? asked : (inPage ?? setting.version ?? MUSEE_VERSION_DEFAULT);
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
      // The middle of the room (the Safi Link, or the trunk) in the middle of the screen (read in the page: the stage follows
      // the busts shown, 10/12/2026).
      const world = s.querySelector<HTMLElement>("[data-musee-world]");
      if (!world) return;
      const r = world.getBoundingClientRect();
      const f = s.getBoundingClientRect();
      s.scrollLeft = Math.max(0, s.scrollLeft + r.left + r.width / 2 - (f.left + s.clientWidth / 2));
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
  const pieces = setting.musee.map((slug) => cat.pieces.find((p) => p.slug === slug && p.published !== false));
  // Version A: the Safi Link on the central plinth, first of all (Yoni, 29/11/2026: « on le met bien en valeur »).
  const centre = version === "a" ? cat.pieces.find((p) => p.slug === MUSEE_CENTRE && p.published !== false) : undefined;
  const stands: { plinth: MuseePlinth; piece: Piece | undefined }[] = [
    ...scene.plinths.map((plinth, i) => ({ plinth, piece: pieces[i] })),
    ...(centre ? [{ plinth: scene.centre, piece: centre }] : []),
  ];
  const decor = scene.decor[version];
  const { placed, stage, view } = layoutOf(scene, stands, version);
  const sizes = roomSizes(scene, stage, view);
  const phone = (list: { w: number; src: string }[]) => list.filter((f) => f.w <= PHONE_MAX);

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
    const room = r.top - f.top;
    const touchOpened = touch.current;
    if (room > 190 * k) {
      setBubble({ slug, x: Math.min(f.width - bw / 2 - 8 * k, Math.max(bw / 2 + 8 * k, r.left + r.width / 2 - f.left)), y: room - 12 * k, side: "above", touch: touchOpened });
      return;
    }
    const toRight = r.left + r.width / 2 - f.left < f.width / 2 ? r.right - f.left + bw + 12 * k < f.width : r.left - f.left - bw - 12 * k < 0;
    const y = Math.min(f.height - 200 * k, Math.max(8 * k, room + r.height * 0.06));
    setBubble({ slug, x: toRight ? Math.min(f.width - bw - 8 * k, r.right - f.left + 10 * k) : Math.max(bw + 8 * k, r.left - f.left - 10 * k), y, side: toRight ? "right" : "left", touch: touchOpened });
  };

  const onClick = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // A first touch opens the bubble, a second (or a touch on the bubble) enters the world of the piece.
    if (touch.current && bubble?.slug !== slug) {
      e.preventDefault();
      open(slug, e.currentTarget);
    }
  };

  // Any bust of the room, the one on the central plinth too.
  const shown = bubble ? stands.find((x) => x.piece?.slug === bubble.slug)?.piece : undefined;

  return (
    <section aria-label="Berete Jewellers" data-home-photo data-home-musee data-musee-version={version} className="relative flex h-svh min-h-[26rem] flex-col overflow-hidden bg-ink pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      <div ref={frameRef} data-home-photo-frame className="musee-frame relative min-h-0 flex-1" style={{ "--sr": (stage.w * scene.width) / (stage.h * scene.height), "--su": ((stage.h * scene.height) / scene.width / view).toFixed(4) } as CSSProperties}>
        <div ref={scrollRef} dir="ltr" data-musee-scroll className="musee-scroll absolute inset-0">
          <div ref={stageRef} data-musee-stage className="musee-stage">
            <div
              data-musee-world
              className="musee-world"
              style={{ left: (-stage.x / stage.w) * 100 + "%", top: (-stage.y / stage.h) * 100 + "%", width: 100 / stage.w + "%", height: 100 / stage.h + "%" } as CSSProperties}
            >
              <picture>
                {/* Every width up to the whole room (scripts/scene-media.mjs, DECOR_WIDTHS): the browser takes the one its screen
                    needs, a phone at most PHONE_MAX wide. */}
                <source media="(max-width: 767px)" type="image/avif" srcSet={srcset(phone(decor.avif))} sizes={sizes} />
                <source media="(max-width: 767px)" type="image/webp" srcSet={srcset(phone(decor.webp))} sizes={sizes} />
                <source type="image/avif" srcSet={srcset(decor.avif)} sizes={sizes} />
                <img
                  src={decor.webp.find((f) => f.w === 3200)?.src ?? decor.webp.at(-1)!.src}
                  srcSet={srcset(decor.webp)}
                  sizes={sizes}
                  alt={version === "b" ? t.home.heroAltB : t.home.heroAlt}
                  width={scene.width}
                  height={scene.height}
                  fetchPriority="high"
                  decoding="async"
                  data-home-photo-img
                  data-musee-decor
                  className="musee-decor"
                />
              </picture>
              {/* (08/12/2026, Malik: the three lines at the foot of the opening lost in the lit floor) The room darker, most of all
                  under the plinths where the words are, softly down to black; drawn over the room only, under every bust (their
                  jewels keep all their light). B keeps its trunk on the floor in its light: its darkening starts under it. */}
              <span aria-hidden="true" data-musee-dim className="musee-dim" />
              {/* (11/12/2026, Yoni) The lamp of each bust lit a little larger (its light falls on the bust: `.musee-beam`, in it). */}
              {placed.map(({ plinth, w }) => {
                const lamp = ROOM[plinth.depth]?.lamp;
                return lamp == null ? null : (
                  <span
                    key={"lamp-" + plinth.x + "-" + plinth.depth}
                    aria-hidden="true"
                    data-musee-lamp
                    data-depth={plinth.depth}
                    className="musee-lamp"
                    style={{ left: (plinth.x - w * 0.22) * 100 + "%", top: lamp * 100 + "%", width: w * 44 + "%" } as CSSProperties}
                  />
                );
              })}
              {placed.map(({ plinth, piece, bust, w }) => {
                // (10/12/2026, Yoni) Its foot exactly the top of its own plinth as seen in the room of this version (layoutOf), on it:
                // the farther the plinth, the smaller its bust; the Safi Link of the middle the largest. (11/12/2026, Yoni) Lower on its
                // column by the same share of it (SINK): its foot still as wide as the column, a lit edge under it as on the top of a
                // plinth (`.musee-edge`).
                const style = {
                  left: (plinth.x - w / 2) * 100 + "%",
                  bottom: (1 - plinth.y - sinkOf(plinth)) * 100 + "%",
                  width: w * 100 + "%",
                  aspectRatio: 1 / bust.ratio,
                  "--foot": bust.footW,
                  zIndex: 3 - plinth.depth,
                } as CSSProperties;
                return (
                  <Link
                    key={plinth.depth === -1 ? "centre" : plinth.x}
                    to={"/pieces/" + piece.slug}
                    data-musee-bust={piece.slug}
                    data-musee-centre={plinth.depth === -1 ? "" : undefined}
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
                      sizes={"(max-aspect-ratio: 1/1) " + Math.round((w / view) * 100) + "vw, " + Math.round((w / stage.w) * 100) + "vw"}
                      alt=""
                      width={1280}
                      height={Math.round(1280 * bust.ratio)}
                      decoding="async"
                      fetchPriority="low"
                      draggable={false}
                      onLoad={() => setLoaded((l) => (l[piece.slug] ? l : { ...l, [piece.slug]: true }))}
                      ref={(img) => {
                        if (img?.complete && img.naturalWidth > 0 && !loaded[piece.slug]) setLoaded((l) => ({ ...l, [piece.slug]: true }));
                      }}
                      className="musee-bust-img"
                    />
                    <span aria-hidden="true" data-musee-spot className="musee-beam" style={beamOf(plinth, w, bust.ratio, scene, stage)} />
                    <span aria-hidden="true" className="musee-edge" />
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
        {/* On the floor of the room, under the busts (Yoni, « Y copie 2 »: his title, his short sentence, EXPLORE THE CREATIONS; the
            three written in the admin, « Textes de l'accueil », else his words). (08/12/2026, Malik: « trop discrètes ») Read at once:
            the title larger and a notch heavier, the sentence larger in off-white; their size follows the height of the opening (never
            over a bust, nor over the trunk of B). (10/12/2026, Yoni) The button filled in rose gold and larger than any other of the
            site, impossible to miss (src/styles/home-1112.css). */}
        <div data-opening-ctas className="musee-caption pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-5 pt-10 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-center">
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
