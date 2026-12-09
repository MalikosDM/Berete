import chapters from "@/data/atelier-chapters.generated.json" with { type: "json" };
import Reveal from "@/components/Reveal";
import { useI18n } from "@/i18n";
import { bigSizes } from "@/lib/responsive";

/*
 * The four chapters of The Atelier ("01 The Birth of Form"…), in the magazine layout of the rest of the site (call of 28/11/2026,
 * Yoni: « the images are just perfect », but no more full screen scrolled frame by frame — « sometimes you are between two
 * images » — and no more break into black and white): the same four moments of the making-of films of the house, as still photos
 * in their natural colours, of a good size (scripts/atelier-chapters.mjs); the page scrolls as every page does, nothing held.
 *
 * On a computer (Malik, 07/12/2026: « des petites photos en zigzag et des vides noirs » — « une vraie mise en page éditoriale
 * qui occupe l'écran : photos grandes, texte à côté, sans vide inutile »): the four chapters in two rows of two, in the wide frame
 * of the page; from 1 440 px each photo has its number, its title and its sentence right beside it; between 1 024 and 1 439 px
 * they sit under it (beside it, the sentence would be squeezed). A phone and a tablet keep the layout they had: the photo, then
 * its words.
 */
export default function AtelierChapters({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const { t } = useI18n();
  const steps = t.atelier.steps;
  // (08/12/2026) Its own chapter of the visit of the atelier (/atelier/craftsmanship): its title is the title of the page.
  const Title = heading;
  return (
    <section aria-labelledby="atelier-steps" data-atelier-chapters className="relative z-20 border-t border-white/10 bg-ink">
      <div className="wrap-wide py-16 lg:py-24">
        <Title id="atelier-steps" className="title-caps t-title tracking-[0.12em]">
          {t.atelier.making}
        </Title>
        <ol className="mt-12 grid gap-16 lg:mt-14 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-16 roomy:gap-x-16 roomy:gap-y-14">
          {chapters.map((chapter, i) => {
            const step = steps[i] ?? { title: t.atelier.step(i + 1), text: "" };
            return (
              <li
                key={chapter.key}
                data-atelier-chapter={chapter.key}
                className="grid items-center gap-8 lg:content-start lg:gap-7 roomy:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] roomy:content-center roomy:gap-9"
              >
                <Reveal>
                  <span className="relative block aspect-[4/5] w-full overflow-hidden border border-white/10 bg-black">
                    <img
                      src={chapter.still}
                      srcSet={chapter.still.replace(/\.webp$/, ".w640.webp") + " 640w, " + chapter.still + " " + chapter.width + "w"}
                      sizes={bigSizes("(max-width: 1023px) 92vw, (max-width: 1439px) 44vw, (max-width: 1919px) 31vw, 520px")}
                      alt={t.atelier.stepAlt(step.title)}
                      width={chapter.width}
                      height={chapter.height}
                      loading="lazy"
                      decoding="async"
                      data-chapter-still
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </span>
                </Reveal>
                <Reveal delay={0.1}>
                  <span aria-hidden="true" className="text-rose-gold block font-display text-3xl font-light md:text-4xl roomy:text-5xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="title-caps mt-3 t-lead text-white">{step.title}</h3>
                  <div className="rule-rose my-4 max-w-[12rem]" aria-hidden="true" />
                  <p className="piece-text max-w-md">{step.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
