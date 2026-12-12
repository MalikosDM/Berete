import { useParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MediaView } from "@/components/Media";
import PieceThumb from "@/components/PieceThumb";
import Reveal from "@/components/Reveal";
import { ALL_SETTINGS, ART_OF_SETTING_TITLE, CREATIONS_FEATURING, EXPLORE_CREATION, SELECT_SETTING, SETTINGS, creationsFeaturing, macroOf, settingBySlug, settingHref, type Setting } from "@/data/artOfSetting";
import { defaultCatalogue } from "@/data/catalogue";
import { KeepCase, keepDot } from "@/lib/pieceName";
import { Link, Navigate, useContentText, useI18n } from "@/i18n";
import { useCatalogue, useRawCatalogue } from "@/lib/catalogue";
import { frameSizes } from "@/lib/responsive";

/*
 * The Art of Setting (Yoni, Y copie 31, 07/12/2026): « a gallery of craftsmanship, not a technical dictionary ». The twelve in The
 * Atelier (SettingsGallery), and a page for each technique, its own address, opened as well from a new tab: its name, its
 * conventional name, its extreme macro, its sentence, then « CREATIONS FEATURING THIS SETTING », each piece whole with
 * « EXPLORE THE CREATION » towards its universe. Its pieces come from their own techniques (src/data/artOfSetting.ts).
 */

/** The macros of the pieces, in the language of the page when the piece is published, else as the catalogue has it. */
function useMacro() {
  const cat = useCatalogue();
  return (s: Setting) => macroOf(s, [...cat.pieces, ...defaultCatalogue.pieces]);
}

/** The twelve as a curated gallery: one macro each, its name, its technical name when it has one, its sentence; each opens its page. */
export function SettingsGallery({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const tc = useContentText();
  const macro = useMacro();
  const Title = heading;
  return (
    <section id="art-of-setting" aria-labelledby="art-of-setting-title" data-art-of-setting className="relative z-20 scroll-mt-24 border-t border-white/10 bg-ink">
      <div className="wrap-wide py-16 lg:py-20">
        <Title id="art-of-setting-title" className="title-caps t-title tracking-[0.12em]">{tc(ART_OF_SETTING_TITLE)}</Title>
        <p className="eyebrow mt-4 text-mist">{tc(SELECT_SETTING)}</p>
        <ul data-settings-gallery data-card-row className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
          {SETTINGS.map((s, i) => {
            const m = macro(s);
            return (
              <li key={s.slug} data-setting-card={s.slug}>
                <Reveal soft>
                  <Link to={settingHref(s)} data-cta data-card data-setting-open={s.slug} className="group block">
                    <span className="relative block aspect-[4/5] overflow-hidden border border-white/10 bg-ink transition-colors duration-500 group-hover:border-rose-light/60">
                      {m ? <MediaView item={m} alt={s.name} fit="cover" sizes="(max-width: 1023px) 46vw, (max-width: 1919px) 24vw, 420px" frame={4 / 5} /> : null}
                    </span>
                    <span className="mt-4 block text-[0.75rem] font-medium tracking-[0.22em] text-rose-light max-md:text-base">{String(i + 1).padStart(2, "0")}</span>
                    <span data-card-name className="title-caps mt-1 block text-[1.0625rem] leading-snug tracking-[0.1em] text-white transition-colors group-hover:text-rose-light lg:text-lg">{s.name}</span>
                    {/* Its technical name, as on its page (Malik, 07/12/2026: « Connected Bezel Setting », « Invisible Diamond Setting »). */}
                    {s.conventional ? <span data-setting-conventional className="mt-1 block font-display text-[1.125rem] leading-snug font-normal italic text-bone lg:text-[1.1875rem]">{tc(s.conventional)}</span> : null}
                    <span className="mt-2 block text-base leading-relaxed text-bone">{tc(s.text)}</span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** /atelier/art-of-setting/<technique> (the twelve together: the chapter « The Art of Setting » of the atelier). */
export default function ArtOfSettingPage() {
  const { setting: slug } = useParams();
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const raw = useRawCatalogue();
  const macro = useMacro();
  // (08/12/2026) The twelve are a chapter of the atelier now (/atelier/art-of-setting, src/pages/Atelier.tsx).
  if (!slug) return <Navigate to="/atelier/art-of-setting" replace />;
  const setting = settingBySlug(slug);
  if (!setting) return <Navigate to="/atelier/art-of-setting" replace />;
  const m = macro(setting);
  // Its pieces by their techniques as written (English), shown in the language of the page.
  const pieces = creationsFeaturing(setting, raw.pieces)
    .map((p) => cat.pieces.find((x) => x.slug === p.slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  return (
    <article data-setting-page={setting.slug} className="pt-24 lg:pt-28">
      <div className="wrap">
        <Link to="/atelier/art-of-setting" data-cta data-all-settings className="btn-secondary inline-flex min-h-11 text-mist hover:text-white">
          <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden="true" /> {tc(ART_OF_SETTING_TITLE)}
        </Link>
      </div>
      <header className="wrap grid gap-10 pt-8 pb-14 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pb-20">
        <div className="lg:col-span-6 lg:col-start-1">
          {m ? (
            <span data-setting-macro className="block aspect-[4/5] overflow-hidden bg-ink lg:max-h-[78svh]">
              <MediaView item={m} alt={setting.name} fit="cover" sizes="(max-width: 1023px) 92vw, 42rem" frame={4 / 5} priority />
            </span>
          ) : null}
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <h1 data-setting-name className="title-caps t-hero leading-[1.1] tracking-[0.08em] text-white [text-wrap:balance]">{setting.name}</h1>
          {setting.conventional ? <p data-setting-conventional className="mt-4 font-display text-[1.375rem] leading-snug font-normal italic text-bone lg:text-[1.5rem]">{tc(setting.conventional)}</p> : null}
          <span aria-hidden="true" className="rule-rose mt-6 block w-16" />
          <p data-setting-text className="piece-text mt-6 max-w-md">{tc(setting.text)}</p>
        </div>
      </header>
      {pieces.length > 0 ? (
        <section aria-labelledby="featuring-title" data-setting-creations className="wrap border-t border-white/10 py-14 lg:py-20">
          <h2 id="featuring-title" className="title-caps t-title tracking-[0.12em]">{tc(CREATIONS_FEATURING)}</h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {pieces.map((p) => (
              <li key={p.slug} data-setting-creation={p.slug}>
                <Link to={"/pieces/" + p.slug} data-cta className="group block">
                  <span data-thumb-frame className="relative block aspect-[4/5] overflow-hidden bg-ink transition-colors">
                    <PieceThumb piece={p} sizes={"(max-width: 1023px) 46vw, " + frameSizes(0.25, 90)} />
                  </span>
                  <span className="title-caps mt-4 block text-[1.0625rem] leading-snug tracking-[0.08em] break-words text-white transition-colors group-hover:text-rose-light">
                    <KeepCase title={p.title}>{keepDot}</KeepCase>
                  </span>
                  <span className="btn-secondary mt-2 text-rose-light group-hover:text-white">
                    {tc(EXPLORE_CREATION)} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="wrap flex justify-center border-t border-white/10 py-14">
        <Link to="/atelier/art-of-setting" data-cta className="btn-primary">
          {tc(ALL_SETTINGS)}
        </Link>
      </div>
      <p className="sr-only">{t.nav.atelier}</p>
    </article>
  );
}
