import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import { ChevronRight } from "lucide-react";
import scenes from "@/data/scenes.generated.json" with { type: "json" };
import { ART_OF_SETTING_TITLE } from "@/data/artOfSetting";
import { STATIONS, leftStation, markArriving, stationHref, stationOf, type Station, type StationKey } from "@/data/atelierTour";
import { Link, useContentText, useI18n } from "@/i18n";
import { useReducedMotion } from "@/lib/gsap";
import { bigSizes } from "@/lib/responsive";

/*
 * The entry of The Atelier (08/12/2026, Malik, validated with him: « on entre dans l'atelier, au lieu d'une longue page »): the dark
 * atelier of the house (Yoni, 29/11/2026: its walnut bench in the light of its lamp, two craftsmen in the shadow at the back; a decor
 * made by AI, never a piece: scripts/scene-media.mjs) the whole screen under the menu, « THE ATELIER » and « Where imagination
 * meets mastery. » over it, and five discreet points of light on its objects, each a station of the house (src/data/atelierTour.ts).
 * Their names on hover, and all five listed at the foot of the screen. A click: the image goes towards the station (under a second),
 * then its chapter opens at its own address; coming back, the image goes back out of it.
 * Phones and tablets: the image at the top, then the five stations as a list of large lines (their name, a small image of their
 * place in the atelier); a touch opens the chapter.
 * Only the image of the entry loads first: the small images of the list load once seen (and never on a computer).
 */
type Files = { webp: { w: number; src: string }[]; avif: { w: number; src: string }[] };
export type AtelierScene = {
  version: string;
  width: number;
  height: number;
  /** The whole decor, at four widths. */
  decor: Files;
  /** The decor for a screen wider than 1 920 px, larger and finer (scripts/scene-media.mjs, BIG). */
  big?: Files;
  /** The decor blurred behind a film (computers), and its upright crop (phones). */
  room: string;
  roomPhone: string;
  /** The bench in the light, small: the way to the making of a piece on its page. */
  bench: { webp: { w: number; src: string }[]; src: string; width: number; height: number };
};
export const ATELIER_SCENE = (scenes as { atelier?: AtelierScene }).atelier ?? null;

const srcset = (list: { w: number; src: string }[]) => list.map((s) => s.src + " " + s.w + "w").join(", ");

/** The layout of a computer (the points on the image); else the list of a phone or a tablet. */
const WIDE = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const wide = () => typeof window !== "undefined" && window.matchMedia(WIDE).matches;

/** The name of each station: the title of its chapter, in the language of the page. */
export function useStationName(): (key: StationKey) => string {
  const { t } = useI18n();
  const tc = useContentText();
  return (key) =>
    ({
      "beyond-the-expected": t.atelier.philosophy.eyebrow,
      craftsmanship: t.atelier.making,
      engineering: t.atelier.engineering.title,
      "art-of-setting": tc(ART_OF_SETTING_TITLE),
      "making-of": t.films.sectionTitle,
    })[key];
}

/** The image of a station (cut where the zoom ends), at the widths it has. */
export function StationImage({ station, sizes, className, priority = false }: { station: Station; sizes: string; className?: string; priority?: boolean }) {
  const img = station.image;
  if (!img) return null;
  return (
    <picture>
      <source type="image/avif" srcSet={srcset(img.avif)} sizes={bigSizes(sizes)} />
      <img
        src={img.webp.at(-1)!.src}
        srcSet={srcset(img.webp)}
        sizes={bigSizes(sizes)}
        alt=""
        width={img.width}
        height={img.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        data-station-image={station.key}
        className={className}
      />
    </picture>
  );
}

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
type Pose = { origin: string; transform: string; animate: boolean };

export default function AtelierHero() {
  const { t, path } = useI18n();
  const name = useStationName();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const scene = ATELIER_SCENE;
  const big = scene?.big;
  const frameRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [hot, setHot] = useState<StationKey | null>(null);
  const [pose, setPose] = useState<Pose | null>(null);
  const [dark, setDark] = useState<"in" | "out" | null>(null);

  /**
   * The image grown towards a station: its centre in the middle of the screen, never so far that the room leaves an edge of the
   * screen uncovered.
   */
  const towards = (key: StationKey): Pose | null => {
    const frame = frameRef.current?.getBoundingClientRect();
    const world = worldRef.current?.getBoundingClientRect();
    if (!frame || !world || world.width === 0) return null;
    const [cx, cy, s] = stationOf(key).zoom;
    const ox = cx * world.width;
    const oy = cy * world.height;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    const dx = clamp(frame.left + frame.width / 2 - (world.left + ox), frame.right - world.left - ox - (world.width - ox) * s, frame.left - world.left - ox + ox * s);
    const dy = clamp(frame.top + frame.height / 2 - (world.top + oy), frame.bottom - world.top - oy - (world.height - oy) * s, frame.top - world.top - oy + oy * s);
    return { origin: ox + "px " + oy + "px", transform: "translate(" + dx + "px, " + dy + "px) scale(" + s + ")", animate: false };
  };

  // Back from a chapter (« Back to the Atelier », or the back button of the browser): the image comes back out of its station.
  useLayoutEffect(() => {
    const from = leftStation();
    if (!from || reduced || !wide()) return undefined;
    const start = towards(from);
    if (!start) return undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the first frame drawn at the station, before the screen shows it
    setPose(start);
    setDark("out");
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        setPose({ ...start, transform: "translate(0px, 0px) scale(1)", animate: true });
        setDark(null);
      });
    });
    const done = window.setTimeout(() => setPose(null), 900);
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
      window.clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the entry appears
  }, []);

  /** A station opens: the image goes towards it, then its chapter (at once on a phone, or with reduced motion). */
  const open = (key: StationKey) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (busy.current) return;
    const to = path(stationHref(key));
    const goal = !reduced && wide() ? towards(key) : null;
    if (!goal) {
      void navigate(to);
      return;
    }
    busy.current = true;
    setHot(key);
    setPose({ ...goal, animate: true });
    setDark("in");
    markArriving(key);
    window.setTimeout(() => {
      busy.current = false;
      void navigate(to);
    }, 760);
  };

  const worldStyle: CSSProperties | undefined = pose
    ? { transform: pose.transform, transformOrigin: pose.origin, transition: pose.animate ? "transform 0.76s " + EASE : "none" }
    : undefined;

  return (
    <section
      aria-labelledby="atelier-title"
      data-atelier-hero
      data-going={dark === "in" ? "" : undefined}
      data-moving={pose ? "" : undefined}
      className="atelier-entry pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]"
    >
      {scene ? (
        <div ref={frameRef} data-atelier-frame className="atelier-frame" style={{ "--ar": scene.width / scene.height } as CSSProperties}>
          <div ref={worldRef} data-atelier-entry-room className="atelier-world" style={worldStyle}>
            <picture>
              {/* A screen wider than 1 920 px: the atelier drawn up to 4 650 px wide, from its large file (scripts/scene-media.mjs, BIG). */}
              {big ? <source media="(min-width: 1921px)" type="image/avif" srcSet={srcset([...scene.decor.avif, ...big.avif])} sizes="(max-aspect-ratio: 1/1) 260vw, 140vw" /> : null}
              {big ? <source media="(min-width: 1921px)" type="image/webp" srcSet={srcset([...scene.decor.webp, ...big.webp])} sizes="(max-aspect-ratio: 1/1) 260vw, 140vw" /> : null}
              <source type="image/avif" srcSet={srcset(scene.decor.avif)} sizes="(max-aspect-ratio: 1/1) 260vw, 140vw" />
              <img
                src={scene.decor.webp.at(-1)!.src}
                srcSet={srcset(scene.decor.webp)}
                sizes="(max-aspect-ratio: 1/1) 260vw, 140vw"
                alt={t.atelier.heroAlt}
                width={scene.width}
                height={scene.height}
                fetchPriority="high"
                decoding="async"
                data-atelier-decor
                className="atelier-decor"
              />
            </picture>
            {/* The five points of light (computers): each on its object, its name on hover. */}
            {STATIONS.map((s, i) => (
              <Link
                key={s.key}
                to={stationHref(s.key)}
                data-station={s.key}
                data-hot={hot === s.key ? "" : undefined}
                aria-label={String(i + 1).padStart(2, "0") + " · " + name(s.key)}
                className="atelier-spot"
                style={{ left: s.point[0] * 100 + "%", top: s.point[1] * 100 + "%" } as CSSProperties}
                onClick={open(s.key)}
                onPointerEnter={() => setHot(s.key)}
                onPointerLeave={() => setHot((h) => (h === s.key && !busy.current ? null : h))}
                onFocus={() => setHot(s.key)}
                onBlur={() => setHot((h) => (h === s.key && !busy.current ? null : h))}
                tabIndex={-1}
              >
                <span aria-hidden="true" className="atelier-spot-dot" />
                <span aria-hidden="true" className="atelier-spot-label">
                  <span className="atelier-spot-num">{String(i + 1).padStart(2, "0")}</span>
                  {name(s.key)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      <div data-atelier-words className="atelier-words">
        <h1 id="atelier-title" className="title-caps tracking-[0.12em] t-hero text-white">{t.atelier.title}</h1>
        <p className="mt-3 max-w-xl text-base text-bone lg:mt-4">{t.atelier.lead}</p>
      </div>
      {/* The five stations, listed: at the foot of the screen on a computer, large lines under the image on a phone or a tablet. */}
      <nav aria-label={t.atelier.tour.stations} data-atelier-stations className="atelier-stations">
        <ol>
          {STATIONS.map((s, i) => (
            <li key={s.key}>
              <Link
                to={stationHref(s.key)}
                data-station-link={s.key}
                data-hot={hot === s.key ? "" : undefined}
                className="atelier-station"
                onClick={open(s.key)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHot(s.key);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") setHot((h) => (h === s.key && !busy.current ? null : h));
                }}
                onFocus={() => setHot(s.key)}
                onBlur={() => setHot((h) => (h === s.key && !busy.current ? null : h))}
              >
                <span className="atelier-station-thumb">
                  <StationImage station={s} sizes="7rem" className="h-full w-full object-cover" />
                </span>
                <span className="atelier-station-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="atelier-station-name">{name(s.key)}</span>
                <ChevronRight aria-hidden="true" className="atelier-station-go size-5 rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <span aria-hidden="true" data-atelier-veil={dark ?? undefined} className="atelier-veil" />
    </section>
  );
}
