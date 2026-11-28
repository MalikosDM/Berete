import chapters from "@/data/atelier-chapters.generated.json" with { type: "json" };
import Reveal from "@/components/Reveal";
import { useI18n } from "@/i18n";

/*
 * The four chapters of The Atelier ("01 The Birth of Form"…), in the magazine layout of the rest of the site (call of 28/11/2026,
 * Yoni: « the images are just perfect », but no more full screen scrolled frame by frame — « sometimes you are between two
 * images » — and no more break into black and white): the same four moments of the making-of films of the house, as still photos
 * in their natural colours, of a good size (scripts/atelier-chapters.mjs); the photo on one side, its number, its title and its
 * sentence on the other, left and right in turn; the page scrolls as every page does, nothing held, nothing full screen.
 */
export default function AtelierChapters() {
  const { t } = useI18n();
  const steps = t.atelier.steps;
  return (
    <section aria-labelledby="atelier-steps" data-atelier-chapters className="relative z-20 border-t border-white/10 bg-ink">
      <div className="wrap py-16 lg:py-24">
        <h2 id="atelier-steps" className="title-caps t-title tracking-[0.12em]">
          {t.atelier.making}
        </h2>
        <ol className="mt-12 grid gap-16 lg:mt-16 lg:gap-24">
          {chapters.map((chapter, i) => {
            const step = steps[i] ?? { title: t.atelier.step(i + 1), text: "" };
            const flip = i % 2 === 1;
            return (
              <li key={chapter.key} data-atelier-chapter={chapter.key} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
                <Reveal className={"lg:col-span-5 " + (flip ? "lg:order-2 lg:col-start-8" : "lg:col-start-1")}>
                  <span className="relative block aspect-[4/5] w-full overflow-hidden border border-white/10 bg-black">
                    <img
                      src={chapter.still}
                      srcSet={chapter.still.replace(/\.webp$/, ".w640.webp") + " 640w, " + chapter.still + " " + chapter.width + "w"}
                      sizes="(max-width: 1023px) 92vw, 36vw"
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
                <Reveal delay={0.1} className={"lg:col-span-5 " + (flip ? "lg:order-1 lg:col-start-2" : "lg:col-start-8")}>
                  <span aria-hidden="true" className="text-rose-gold block font-display text-3xl font-light md:text-4xl">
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
