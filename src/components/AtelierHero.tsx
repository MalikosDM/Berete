import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import chapters from "@/data/atelier-chapters.generated.json" with { type: "json" };
import pages from "@/data/pages.generated.json" with { type: "json" };
import scenes from "@/data/scenes.generated.json" with { type: "json" };
import { ART_OF_SETTING_TITLE } from "@/data/artOfSetting";
import { STATIONS, stationHref, type Station, type StationKey } from "@/data/atelierTour";
import { Link, useContentText, useI18n } from "@/i18n";
import { bigSizes, srcSetOf } from "@/lib/responsive";
import "@/styles/atelier-1112.css";

/*
 * The entry of The Atelier (10/12/2026, Yoni: the dark room, its five copper points and its zoom were not understood: « a child must
 * be able to walk around it »): « THE ATELIER » and its sentence, then the five chapters at once, as five real doors, each its image
 * and its title, large; one click (or touch) opens its chapter at its own address (/atelier/<chapter>, src/data/atelierTour.ts),
 * where « Back to the Atelier », the back button of the browser and Escape bring the visitor back here. The dark atelier of the house
 * (a decor made by AI, never a piece: scripts/scene-media.mjs) stays behind them, dimmed. Computers: the five doors side by side in
 * the first screen; a tablet: two by two, the first wide; a phone: one under the other, the whole width.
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

/** The image of each door: the place of its chapter in the atelier, or a real image of the chapter when it says more. */
type DoorImage = { src: string; srcSet?: string; width: number; height: number };
const CRAFT = chapters[1] ?? chapters[0];
const SPHERE = (pages as { sphere?: { poster: string; width: number; height: number } }).sphere;
const DOOR_IMAGES: Partial<Record<StationKey, DoorImage>> = {
  // The Art of Craftsmanship: one of its four moments, the hand at work on a piece (src/components/AtelierChapters.tsx).
  ...(CRAFT ? { craftsmanship: { src: CRAFT.still, srcSet: CRAFT.still.replace(/\.webp$/, ".w640.webp") + " 640w, " + CRAFT.still + " " + CRAFT.width + "w", width: CRAFT.width, height: CRAFT.height } } : {}),
  // Engineering the Extraordinary: the Spirit Bomb that rotates, its first mechanism (src/components/Mechanisms.tsx).
  ...(SPHERE ? { engineering: { src: SPHERE.poster, srcSet: srcSetOf(SPHERE.poster, SPHERE.width), width: SPHERE.width, height: SPHERE.height } } : {}),
};
/**
 * The `sizes` of a door. On a computer its frame takes its height from the screen (44svh, `.atelier-door-frame`) and the image
 * fills it: drawn as wide as that height times its own shape (12/12/2026: a place of 16:9 was taken from a copy of 480 px for 700).
 */
const doorSizes = (ratio: number) => "(max-width: 639px) 92vw, (max-width: 1023px) 31vw, " + Math.ceil(44 * Math.max(ratio, 0.7)) + "vh";

function DoorPicture({ station }: { station: Station }): ReactNode {
  const own = DOOR_IMAGES[station.key];
  const cls = "atelier-door-img absolute inset-0 h-full w-full object-cover";
  if (own) return <img src={own.src} srcSet={own.srcSet} sizes={doorSizes(own.width / own.height)} alt="" width={own.width} height={own.height} loading="eager" decoding="async" data-door-image={station.key} className={cls} />;
  return <StationImage station={station} sizes={doorSizes(16 / 9)} priority className={cls} />;
}

export default function AtelierHero() {
  const { t } = useI18n();
  const name = useStationName();
  const scene = ATELIER_SCENE;
  return (
    <section aria-labelledby="atelier-title" data-atelier-hero data-atelier-doors-entry className="atelier-doors-entry pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      {/* The dark atelier behind the doors, dimmed (decoration). */}
      {scene ? (
        <div aria-hidden="true" data-atelier-entry-room className="atelier-doors-room">
          <img src={scene.decor.webp[0]!.src} alt="" width={scene.width} height={scene.height} decoding="async" className="h-full w-full object-cover" />
        </div>
      ) : null}
      <div className="wrap-wide relative">
        <div data-atelier-words className="atelier-doors-words">
          <h1 id="atelier-title" className="title-caps tracking-[0.12em] t-hero text-white">{t.atelier.title}</h1>
          <p className="mt-3 max-w-xl text-base text-bone lg:mt-4">{t.atelier.lead}</p>
        </div>
        <nav aria-label={t.atelier.tour.stations} data-atelier-stations data-atelier-doors className="atelier-doors">
          <ol>
            {STATIONS.map((s, i) => (
              <li key={s.key}>
                <Link to={stationHref(s.key)} data-atelier-door={s.key} data-station-link={s.key} className="atelier-door group">
                  <span className="atelier-door-frame">
                    <DoorPicture station={s} />
                  </span>
                  <span className="atelier-door-words">
                    <span className="atelier-door-num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span data-card-name className="atelier-door-name">{name(s.key)}</span>
                    <ArrowRight aria-hidden="true" className="atelier-door-go size-5 shrink-0 rtl:-scale-x-100" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
