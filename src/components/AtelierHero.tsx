import type { CSSProperties } from "react";
import scenes from "@/data/scenes.generated.json" with { type: "json" };
import { useI18n } from "@/i18n";

/*
 * The top of The Atelier (Yoni, 29/11/2026: « l'atelier sombre »): the dark atelier of the house, its bench in the light of its
 * lamp, two craftsmen at work in the back (a decor made by AI, never a piece: scripts/scene-media.mjs). Nothing to click in it any
 * more: the craftsmen as ways in are gone. The films of the making open from the pages of the pieces (« Watch the Making Of »,
 * /atelier?piece=<slug>) and from « Every Piece, Its Making-of » below; each plays over this same atelier, blurred and darkened
 * (src/components/AtelierRoom.tsx).
 * Phones: the image framed on the bench, the height of most of the screen.
 */
type Files = { webp: { w: number; src: string }[]; avif: { w: number; src: string }[] };
export type AtelierScene = {
  version: string;
  width: number;
  height: number;
  /** The whole decor, at four widths. */
  decor: Files;
  /** The decor blurred behind a film (computers), and its upright crop (phones). */
  room: string;
  roomPhone: string;
  /** The bench in the light, small: the way to the making of a piece on its page. */
  bench: { webp: { w: number; src: string }[]; src: string; width: number; height: number };
};
export const ATELIER_SCENE = (scenes as { atelier?: AtelierScene }).atelier ?? null;

const srcset = (list: { w: number; src: string }[]) => list.map((s) => s.src + " " + s.w + "w").join(", ");

export default function AtelierHero() {
  const { t } = useI18n();
  const scene = ATELIER_SCENE;
  return (
    <section aria-labelledby="atelier-title" data-atelier-hero className="relative bg-ink pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      {scene ? (
        <div className="atelier-hero-stage" style={{ "--ar": scene.width / scene.height } as CSSProperties}>
          <picture>
            <source type="image/avif" srcSet={srcset(scene.decor.avif)} sizes="(max-aspect-ratio: 1/1) 260vw, 100vw" />
            <img
              src={scene.decor.webp.at(-1)!.src}
              srcSet={srcset(scene.decor.webp)}
              sizes="(max-aspect-ratio: 1/1) 260vw, 100vw"
              alt={t.atelier.heroAlt}
              width={scene.width}
              height={scene.height}
              fetchPriority="high"
              decoding="async"
              data-atelier-decor
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
        </div>
      ) : null}
      <div className="wrap-wide pt-8 pb-14 lg:pt-10 lg:pb-16">
        <h1 id="atelier-title" className="title-caps tracking-[0.12em] t-hero text-white">{t.atelier.title}</h1>
        <p className="mt-4 max-w-xl text-base text-bone">{t.atelier.lead}</p>
      </div>
    </section>
  );
}
