import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import scenes from "@/data/scenes.generated.json" with { type: "json" };
import type { Piece } from "@/data/types";
import { useI18n } from "@/i18n";

/*
 * The top of The Atelier (call of 28/11/2026, Yoni: « when you enter the atelier, you really feel you are in the place where
 * everything is created »): the atelier of the house with its four craftsmen at their benches (a decor made by AI, never a piece;
 * scripts/scene-media.mjs). Each craftsman is a way in: under the pointer a soft light on him and a small label, the name of the
 * piece he works on; a click and « your eyes become his »: the view comes close to his bench, then the window of the making opens
 * with the film of that piece (src/components/AtelierRoom.tsx, « up next » beside it).
 * Every visit shows four different pieces on the four craftsmen, drawn among the pieces with a making-of film, never twice the same
 * four in a row (the last four kept in the browser). Coming from the page of a piece (/atelier?piece=<slug>), that piece is on one
 * of the four, in the light with its label, and its making opens at once; the three others have other pieces.
 * Phones: the image framed on two craftsmen, a swipe to the four, a touch opens. A short loop of the craftsmen at work can take the
 * place of the image later (scenes.atelier.video), nothing else to change.
 */

type Artisan = { box: number[]; bench: number[]; crop: { webp: { w: number; src: string }[]; src: string; width: number; height: number } };
export type AtelierScene = {
  version: string;
  width: number;
  height: number;
  decor: { webp: { w: number; src: string }[]; avif: { w: number; src: string }[] };
  room: string;
  artisans: Artisan[];
  video: string | null;
};
export const ATELIER_SCENE = (scenes as { atelier?: AtelierScene }).atelier ?? null;

const LAST = "bj-atelier-last";
const srcset = (list: { w: number; src: string }[]) => list.map((s) => s.src + " " + s.w + "w").join(", ");

/** Four different pieces among those with a film, never the same four as last time; `asked` among them, at a place of its own. */
function draw(all: string[], asked: string | null): string[] {
  let last = "";
  try {
    last = localStorage.getItem(LAST) ?? "";
  } catch {
    /* no storage: any four */
  }
  const pool = all.filter((s) => s !== asked);
  const n = Math.min(4, all.length);
  let pick: string[] = [];
  for (let attempt = 0; attempt < 12; attempt++) {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    pick = shuffled.slice(0, asked ? n - 1 : n);
    if (asked) pick.splice(Math.floor(Math.random() * n), 0, asked);
    if ([...pick].sort().join(",") !== last || all.length <= 4) break;
  }
  try {
    localStorage.setItem(LAST, [...pick].sort().join(","));
  } catch {
    /* nothing kept */
  }
  return pick;
}

/** The craftsman who works on a piece on its page (src/pages/PiecePage.tsx): always the same one for a piece. */
export function artisanOf(slug: string): number {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 4;
}

export default function AtelierHero({ pieces, asked, onOpen, closed }: { pieces: Piece[]; asked: string | null; onOpen: (slug: string) => void; closed: number }) {
  const { t } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);
  const all = pieces.map((p) => p.slug);
  // The first render (the pre-render too) takes the first four; the drawing happens in the browser.
  const [onBench, setOnBench] = useState<string[]>(() => (asked && all.includes(asked) ? [asked, ...all.filter((s) => s !== asked)] : all).slice(0, 4));
  const [lit, setLit] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const opened = useRef(false);
  const timer = useRef(0);

  // The drawing, once per visit of the page (a newer catalogue arriving later changes nothing: its pieces are the same).
  useEffect(() => {
    const askedOk = asked && all.includes(asked) ? asked : null;
    const pick = draw(all, askedOk);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the drawing needs the browser (its storage, its chance)
    setOnBench(pick);
    if (askedOk && !opened.current) {
      // Its craftsman in the light, then the view comes close to his bench and its making opens.
      opened.current = true;
      const k = pick.indexOf(askedOk);
      setLit(k);
      timer.current = window.setTimeout(() => enter(k, askedOk), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100);
    }
    return () => {
      // (Left before its making opened: it opens on the next visit of the page.)
      window.clearTimeout(timer.current);
      opened.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);

  // The window closed: the view goes back to the whole atelier.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the window lives in the page: its closing is told by a counter
    setZoom(null);
  }, [closed]);

  // Phones: the first two craftsmen in view (the image scrolls sideways, left to right in every language).
  useLayoutEffect(() => {
    const s = scrollRef.current;
    if (s) s.scrollLeft = 0;
  }, []);

  if (!ATELIER_SCENE) return null;
  const scene = ATELIER_SCENE;

  function enter(k: number, slug: string) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    if (reduced || phone) {
      onOpen(slug);
      return;
    }
    setZoom(k);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onOpen(slug), 950);
  }

  const z = zoom !== null ? scene.artisans[zoom] : null;
  return (
    <section aria-labelledby="atelier-title" data-atelier-hero className="relative bg-ink pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      <div ref={scrollRef} dir="ltr" data-atelier-scroll className="atelier-hero-scroll">
        <div className="atelier-hero-stage" style={{ "--ar": scene.width / scene.height } as CSSProperties}>
          <div
            data-atelier-zoom={zoom ?? undefined}
            className="atelier-hero-view"
            style={z ? ({ transformOrigin: z.bench[0]! * 100 + "% " + z.bench[1]! * 100 + "%", scale: "2.4" } as CSSProperties) : undefined}
          >
            {scene.video ? (
              <video src={scene.video} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <picture>
                <source type="image/avif" srcSet={srcset(scene.decor.avif)} sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" />
                <img src={scene.decor.webp.at(-1)!.src} srcSet={srcset(scene.decor.webp)} sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" alt={t.atelier.artisansAlt} width={scene.width} height={scene.height} fetchPriority="high" decoding="async" data-atelier-decor className="absolute inset-0 h-full w-full object-cover" />
              </picture>
            )}
            {scene.artisans.map((a, k) => {
              const slug = onBench[k];
              const piece = pieces.find((p) => p.slug === slug);
              if (!piece) return null;
              const [x0, y0, x1, y1] = a.box as [number, number, number, number];
              return (
                <button
                  key={k}
                  type="button"
                  data-artisan={k}
                  data-artisan-piece={piece.slug}
                  data-lit={lit === k ? "" : undefined}
                  aria-label={t.atelier.artisanLabel(piece.title)}
                  onPointerEnter={() => setLit(k)}
                  onPointerLeave={() => setLit((l) => (l === k && !(asked === piece.slug && zoom === null) ? null : l))}
                  onFocus={() => setLit(k)}
                  onBlur={() => setLit((l) => (l === k ? null : l))}
                  onClick={() => enter(k, piece.slug)}
                  className="atelier-artisan"
                  style={{ left: x0 * 100 + "%", top: y0 * 100 + "%", width: (x1 - x0) * 100 + "%", height: (y1 - y0) * 100 + "%" } as CSSProperties}
                >
                  <span aria-hidden="true" className="atelier-artisan-light" />
                  <span aria-hidden="true" className="atelier-artisan-label">
                    {piece.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="wrap pt-8 pb-14 lg:pt-10 lg:pb-16">
        <h1 id="atelier-title" className="title-caps tracking-[0.12em] t-hero text-white">{t.atelier.title}</h1>
        <p className="mt-4 max-w-xl text-base text-bone">{t.atelier.lead}</p>
        <p data-atelier-hint className="mt-3 max-w-xl text-base text-mist">{t.atelier.artisansHint}</p>
      </div>
    </section>
  );
}
