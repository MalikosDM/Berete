import { Fragment } from "react";
import { Numbered } from "@/lib/pieceName";
import { ArrowRight } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import { MediaView } from "@/components/Media";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import { HOUSE_QUOTES_AFTER, housePagePhotos } from "@/data/house";
import type { MediaItem } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { waLink } from "@/lib/site";
import { useWhatsAppMessage } from "@/lib/whatsapp";

/**
 * A personal photo of Yoni, only when there is one (never an empty frame). `top`: framed from its top, so that a portrait
 * keeps the whole head (the 4:5 frame only trims the bottom). `eager`: the photo of the top of the page, loaded at once.
 */
function HousePhoto({ photo, alt, className = "", top = false, eager = false }: { photo: MediaItem | null; alt: string; className?: string; top?: boolean; eager?: boolean }) {
  if (!photo) return null;
  return (
    <Reveal mask className={className}>
      <figure data-house-photo className="overflow-hidden bg-ink-soft">
        <MediaView item={photo} alt={photo.alt || alt} fit="cover" eager={eager} sizes="(max-width: 1023px) 100vw, 40vw" className={"aspect-[4/5]" + (top ? " object-top" : "")} />
      </figure>
    </Reveal>
  );
}

/**
 * The House (/about): the story of Yoni Berete, founder and creative director, in his own words (src/i18n/house). An
 * editorial page: the opening, then the chapters of his story, three of his quotes set apart (01 The Identity,
 * 02 The Philosophy, 03 The Journey), and the signature of the house.
 */
export default function About() {
  const { t } = useI18n();
  const waMessage = useWhatsAppMessage();
  const cat = useCatalogue();
  const house = t.house;
  // Every photo once on the page (6/12/2026): one already shown higher leaves its place empty.
  const { portrait, chapters, quotes } = housePagePhotos(cat);

  return (
    <article data-house>
      {/* The opening: the house, its founder, his line */}
      <section aria-label={t.about.founderLabel} className="relative bg-ink pt-28 pb-12 sm:pt-32 lg:pt-36 lg:pb-16">
        <div className={"wrap grid gap-10  " + (portrait ? "lg:grid-cols-12 lg:items-end lg:gap-12" : "")}>
          <div className={portrait ? "lg:col-span-7" : "max-w-5xl"}>
            {/* The name of the page is the name of the menu (24/11/2026); then its founder, small and thin. */}
            <h1 className="title-caps tracking-[0.12em] t-hero leading-[1.1] text-white">{t.nav.about}</h1>
            <p className="mt-4">
              <span className="title-caps block t-sub tracking-[0.1em] text-white">{house.name}</span>
              <span className="mt-1 block font-display t-sub font-light tracking-[0.06em] text-rose-light">{house.role}</span>
            </p>
            <Reveal delay={0.15}>
              <p className="mt-7 max-w-2xl font-display t-lead font-light italic leading-[1.25] text-white [text-wrap:balance]">{house.tagline}</p>
            </Reveal>
            <Reveal delay={0.25}>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist">{t.about.lead}</p>
            </Reveal>
          </div>
          <HousePhoto photo={portrait} alt={t.about.founderPortrait} top eager className="lg:col-span-4 lg:col-start-9" />
        </div>
        <div className="wrap">
          <div className="rule-rose mt-10 origin-left animate-draw rtl:origin-right lg:mt-12" aria-hidden="true" />
        </div>
      </section>

      {/* The chapters of his story, with his quotes */}
      <section aria-labelledby="house-chapters" className="bg-ink pb-20 lg:pb-28">
        <div className="wrap">
          <h2 id="house-chapters" className="title-caps tracking-[0.12em] t-title pt-6 ">{t.about.chapters}</h2>
          <ol className="mt-6">
            {house.chapters.map((chapter, i) => {
              const photo = chapters[i] ?? null;
              const q = HOUSE_QUOTES_AFTER.indexOf(i as (typeof HOUSE_QUOTES_AFTER)[number]);
              const quote = q >= 0 ? house.quotes[q] : undefined;
              const quotePhoto = q >= 0 ? (quotes[q] ?? null) : null;
              return (
                <Fragment key={i}>
                  <li data-house-chapter={i + 1} className="grid gap-8 border-t border-white/12 py-14 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
                    <div className="lg:col-span-4">
                      <span aria-hidden="true" className="text-rose-gold block font-display text-3xl font-light leading-none lg:text-4xl">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="title-caps mt-4 t-sub leading-[1.25] tracking-[0.1em] text-white [text-wrap:balance]"><Numbered title={chapter.title} /></h3>
                      <HousePhoto photo={photo} alt={chapter.title} className="mt-7 max-w-xs" />
                    </div>
                    <div className="max-w-2xl space-y-5 lg:col-span-7 lg:col-start-6">
                      {chapter.paragraphs.map((paragraph, k) => (
                        <Reveal key={k} delay={Math.min(k, 3) * 0.04}>
                          <p className={"text-base leading-[1.8] " + (k === 0 ? "text-white" : "text-bone")}>{paragraph}</p>
                        </Reveal>
                      ))}
                    </div>
                  </li>
                  {quote ? (
                    <li data-house-quote={q + 1} className="border-y border-rose-light/30 bg-white/[0.025] py-20 sm:py-24 lg:py-32">
                      <div className={"grid gap-12 " + (quotePhoto ? "lg:grid-cols-12 lg:items-center lg:gap-16" : "")}>
                        <figure className={quotePhoto ? "lg:col-span-7" : "mx-auto max-w-4xl px-2 text-center"}>
                          <p className="eyebrow"><Numbered title={t.about.quoteNumber(q + 1, quote.label)} /></p>
                          <blockquote className="mt-7">
                            <p data-house-quote-text className="font-display text-[1.625rem] font-light italic leading-[1.3] text-white [text-wrap:balance] sm:text-[2rem] lg:text-[2.25rem]">
                              {t.about.quoted(quote.text)}
                            </p>
                          </blockquote>
                          <figcaption className={"mt-8 flex items-center gap-4 text-base uppercase tracking-[0.2em] text-rose-light lg:text-[0.75rem] " + (quotePhoto ? "" : "justify-center")}>
                            <span className="rule-rose w-12" aria-hidden="true" />
                            {house.name}
                          </figcaption>
                        </figure>
                        <HousePhoto photo={quotePhoto} alt={t.about.quoteNumber(q + 1, quote.label)} className="lg:col-span-4 lg:col-start-9" />
                      </div>
                    </li>
                  ) : null}
                </Fragment>
              );
            })}
          </ol>

          {/* The last lines: his legacy, then the signature of the house */}
          <div className="border-t border-white/12 pt-14 text-center lg:pt-16">
            <Reveal>
              <SplitHeading as="p" className="mx-auto max-w-3xl t-lead leading-[1.3] tracking-[0.08em] text-white [text-wrap:balance]">
                {house.closing}
              </SplitHeading>
            </Reveal>
            <p className="mt-6 font-display t-sub font-light italic text-rose-light">{house.signature}</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center gap-3 border border-rose-light/55 px-6 text-base font-normal uppercase tracking-[0.16em] text-white transition-colors hover:border-rose-light hover:text-rose-light lg:min-h-11 lg:text-[0.75rem]"
              >
                {t.common.startPiece}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
              <a
                href={waLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center gap-3 border border-white/35 px-6 text-base font-normal uppercase tracking-[0.16em] text-white transition-colors hover:border-rose-light hover:text-rose-light lg:min-h-11 lg:text-[0.75rem]"
              >
                <BrandIcon name="whatsapp" className="size-5" />
                {t.common.chatWhatsapp}
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
