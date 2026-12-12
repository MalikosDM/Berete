import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { photoOf } from "@/components/HomeFeature";
import Mechanism from "@/components/HouseMechanism";
import { LoopVideo, MediaView } from "@/components/Media";
import Reveal from "@/components/Reveal";
import { universeProps } from "@/components/Universe";
import pages from "@/data/pages.generated.json" with { type: "json" };
import { featureFilm } from "@/data/featureFilms";
import { SPECIAL_PROJECT } from "@/data/pieces";
import { resolveTheme } from "@/data/themes";
import type { MediaItem, Piece } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import "@/styles/atelier-1112.css";

/**
 * The photo of each ring that shows its top lifted off (10/12/2026, Yoni: « show the mechanism »): VfB Stuttgart, its top set beside
 * the open ring and its DFB-Pokal (p13); Inter Milan, its top worn as a pendant beside the open ring and its trophy (p05).
 */
const LIFT_PHOTO: Record<string, string> = { "vfb-stuttgart-dfb-pokal-2025": "p13", "campione-d-italia-2023-2024": "p05" };

/** The title of a mechanism in the art direction of its universe (the font, the colours, the light of the title of its page). */
const universeOf = (piece: Piece) => universeProps(resolveTheme(piece.theme));

/**
 * "The top lifts off": a championship ring, its photo whole in its own proportions (never cropped, never zoomed), its trophy in the
 * letters of its universe, the way to its world.
 */
const ratioOfPhoto = (photo: MediaItem) => (photo.width && photo.height ? photo.width / photo.height : 2 / 3);

function LiftingRing({ piece, trophy, photo }: { piece: Piece; trophy: string; photo: MediaItem }) {
  const { t } = useI18n();
  const ratio = ratioOfPhoto(photo);
  // (12/12/2026, Yoni: « tout aligné ») The two photos one height (the widest as wide as its column, the other narrower: both whole),
  // so the two titles start on one line, and the two buttons stand at the foot, on one line (src/styles/align-1212.css).
  return (
    <li data-lifting-ring={piece.slug} data-card className="flex flex-col" {...universeOf(piece)}>
      <Link to={"/pieces/" + piece.slug} tabIndex={-1} aria-hidden="true" data-lift-photo={piece.slug} data-card-media className="relative block w-full overflow-hidden border border-white/10 bg-ink" style={{ aspectRatio: String(ratio), "--lift-r": ratio.toFixed(4) } as CSSProperties}>
        <MediaView item={{ ...photo, onBlack: false }} alt={piece.title} fit="cover" frame={ratio} sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, (max-width: 1919px) 28vw, 560px" />
      </Link>
      <p className="eyebrow mt-4">{piece.client ?? piece.title}</p>
      <h4 data-u-title data-mech-title className="mt-2 text-white">
        {trophy}
      </h4>
      <span aria-hidden="true" className="block flex-1" />
      <Link to={"/pieces/" + piece.slug} data-cta className="btn-secondary mt-3 self-start">
        {t.common.enterWorld} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
        <span className="sr-only"> · {piece.title}</span>
      </Link>
    </li>
  );
}

/**
 * "Engineering the Extraordinary" (Yoni, 23/11/2026), on the page The Atelier: the mechanisms of the house, each with the films and
 * photos that exist. The Spirit Bomb of the Dragon Ball pendant that rotates (10/12/2026, Yoni: the loop of the home page, the
 * sphere alone turning), the top of the championship rings that lifts off (10/12/2026, Yoni: its photo showing the mechanism, large
 * and whole), the cross of Malik Tillman whose centre turns; each title in the art direction of its universe (the blue neon of the
 * Genki Dama, the gothic of Stuttgart, the gold of the Inter). Then « The Mechanism », moved from the home page (10/12/2026, Yoni:
 * « The Mechanism va dans l'Atelier »). A mechanism without its media is not shown (never an empty block). Each « Enter the World »
 * is the filled button of the house (10/12/2026, Yoni: every action button filled).
 */
export default function Mechanisms({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const { t } = useI18n();
  // (08/12/2026) Its own chapter of the visit of the atelier (/atelier/engineering): its title is the title of the page.
  const Title = heading;
  const cat = useCatalogue();
  // The sphere alone, turning (the loop of the home page, scripts/page-media.mjs: no hand, no bench).
  const sphere = (pages as { sphere?: { video: string; poster: string; width: number; height: number } }).sphere;
  const dragon = cat.pieces.find((p) => p.slug === "kevin-schade-dragon-ball-pendant");
  // The cross of Malik Tillman whose centre turns (Yoni, 23/11/2026: « un détail très important »).
  const crossFilm = featureFilm("tillman-cross-spin");
  const cross = cat.pieces.find((p) => p.slug === "malik-tillman-cross-pendant");
  // Stuttgart first, as Yoni says it (« Stuttgart p13 or p14, Inter p05 or p44 »).
  const rings = [...SPECIAL_PROJECT]
    .reverse()
    .map((r) => {
      const piece = cat.pieces.find((p) => p.slug === r.slug);
      const photo = piece ? (photoOf(piece, LIFT_PHOTO[r.slug] ?? "") ?? [piece.cover, ...piece.gallery].find((m) => m.src === r.open) ?? null) : null;
      return piece && photo ? { ...r, piece, photo } : null;
    })
    .filter((r) => r !== null);
  if (!(sphere && dragon) && rings.length === 0) return null;

  return (
    <section aria-labelledby="engineering-title" data-engineering className="relative z-20 border-t border-white/10 bg-ink">
      <div className="wrap-wide py-24 lg:py-32">
        <Reveal>
          <p className="eyebrow">{t.atelier.engineering.eyebrow}</p>
          <Title id="engineering-title" className="title-caps tracking-[0.12em] mt-5 max-w-4xl t-title leading-[1.08] text-white [text-wrap:balance]">
            {t.atelier.engineering.title}
          </Title>
          <p className="mt-6 max-w-2xl text-base text-bone">{t.atelier.engineering.lead}</p>
        </Reveal>

        {sphere && dragon ? (
          <article data-mechanism="sphere" className="mt-16 grid items-center gap-10 border-t border-white/10 pt-14 lg:grid-cols-12 lg:gap-12 roomy:gap-16" {...universeOf(dragon)}>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-8">
              <div data-sphere-loop className="relative aspect-square overflow-hidden border border-white/10 bg-ink-soft">
                <LoopVideo item={{ type: "video", src: sphere.video, poster: sphere.poster, width: sphere.width, height: sphere.height }} label={t.atelier.engineering.sphereFilm} className="h-full w-full object-cover" />
              </div>
              <div className="relative aspect-square overflow-hidden border border-white/10 bg-ink">
                <span className="absolute inset-0 p-4">
                  <MediaView item={dragon.cover} alt={dragon.title} fit="contain" sizes="(max-width: 1023px) 46vw, (max-width: 1919px) 32vw, 600px" />
                </span>
              </div>
            </div>
            <div className="lg:col-span-4">
              <span aria-hidden="true" className="text-rose-gold font-display text-3xl">01</span>
              <h3 data-u-title data-mech-title className="mt-3 text-white">
                {t.atelier.engineering.sphereTitle}
              </h3>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-bone">{t.atelier.engineering.sphereText}</p>
              <Link to={"/pieces/" + dragon.slug} className="btn-secondary mt-6">
                {t.common.enterWorld} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ) : null}

        {rings.length > 0 ? (
          <article data-mechanism="lift" className="mt-16 grid gap-10 border-t border-white/10 pt-14 lg:grid-cols-12 lg:items-center lg:gap-12 roomy:gap-16">
            <div className="lg:col-span-4">
              <span aria-hidden="true" className="text-rose-gold font-display text-3xl">{sphere && dragon ? "02" : "01"}</span>
              <h3 className="title-caps mt-3 t-lead leading-[1.15] tracking-[0.08em] text-white">{t.atelier.engineering.liftTitle}</h3>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-bone">{t.atelier.engineering.liftText}</p>
            </div>
            <ul data-lift-row style={{ "--lift-rmax": Math.max(...rings.map((r) => ratioOfPhoto(r.photo))).toFixed(4) } as CSSProperties} className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:gap-6">
              {rings.map((r) => (
                <LiftingRing key={r.slug} piece={r.piece} trophy={r.trophy} photo={r.photo} />
              ))}
            </ul>
          </article>
        ) : null}

        {crossFilm && cross ? (
          <article data-mechanism="cross" className="mt-16 grid items-center gap-10 border-t border-white/10 pt-14 lg:grid-cols-12 lg:gap-12 roomy:gap-16">
            <div className="lg:order-2 lg:col-span-4 lg:col-start-9">
              <span aria-hidden="true" className="text-rose-gold font-display text-3xl">{String(1 + (sphere && dragon ? 1 : 0) + (rings.length > 0 ? 1 : 0)).padStart(2, "0")}</span>
              <h3 className="title-caps mt-3 t-lead leading-[1.15] tracking-[0.08em] text-white">{t.atelier.engineering.crossTitle}</h3>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-bone">{t.feature.crossText}</p>
              <p className="mt-3 text-base text-mist">{cross.title}</p>
              <Link to={"/pieces/" + cross.slug} className="btn-secondary mt-6">
                {t.common.enterWorld} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </div>
            {/* On a computer (07/12/2026, Malik: « ne doit plus être une photo haute isolée »): the film beside the cross itself,
                two squares of the same size as the other mechanisms; a phone keeps the film whole, upright. */}
            <div className="flex justify-center lg:order-1 lg:col-span-8 lg:grid lg:grid-cols-2 lg:gap-5">
              <div className="relative aspect-[9/16] h-[min(80svh,calc((100vw-2.5rem)*16/9))] max-w-full overflow-hidden border border-white/10 bg-black lg:aspect-square lg:h-auto lg:w-full">
                <LoopVideo item={{ type: "video", src: crossFilm.mobile ?? crossFilm.video, poster: crossFilm.poster, width: crossFilm.width, height: crossFilm.height }} label={t.feature.crossLabel} className="h-full w-full object-contain lg:object-cover lg:object-[50%_52%]" />
              </div>
              <div data-cross-piece className="relative hidden aspect-square overflow-hidden border border-white/10 bg-ink lg:block">
                <span className="absolute inset-0 p-4">
                  <MediaView item={cross.cover} alt={cross.title} fit="contain" sizes="(max-width: 1919px) 32vw, 600px" />
                </span>
              </div>
            </div>
          </article>
        ) : null}
      </div>
      {/* « The Mechanism » of the home page, here since 10/12/2026 (Yoni): the Dragon Ball and its sphere, then the other mechanisms. */}
      <div data-atelier-mechanism className="border-t border-white/10">
        <Mechanism id="atelier-mechanism" />
      </div>
    </section>
  );
}
