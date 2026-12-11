
import type { CSSProperties, ReactNode } from "react";
import { useLocation } from "react-router";
import { ChevronDown } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import { FilmFrame } from "@/components/FeatureFilm";
import { MediaView } from "@/components/Media";
import "@/styles/journey-1112.css";
import { media } from "@/data/catalogue";
import pages from "@/data/pages.generated.json" with { type: "json" };
import stills from "@/data/mechanisms.generated.json" with { type: "json" };
import { trunkPhotos } from "@/data/trunks";
import type { MediaItem } from "@/data/types";
import type { FeatureFilmData } from "@/data/featureFilms";
import journeyFilms from "@/data/journey-films.generated.json" with { type: "json" };
import { Link, useContentText, useI18n, useLocale, type Messages } from "@/i18n";
import { HAS_SERVER, waLink } from "@/lib/site";
import { useAtelierPublic } from "@/lib/atelierPublic";
import { PRIVATE_ATELIER, PRIVATE_JOURNEY } from "@/data/yoni2711";
import { useWhatsAppMessage } from "@/lib/whatsapp";

/* The words of each step are in src/i18n (process.steps), with what is paid by then. */
function stepsOf(t: Messages) {
  return t.process.steps.map((words, i) => ({ n: i + 1, ...words }));
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

const picture = (key: keyof typeof pages): MediaItem | null => {
  const p = pages[key] as { src?: string; width?: number; height?: number; webp?: { w: number; src: string }[] } | undefined;
  if (!p?.src) return null;
  // (09/12/2026) The width of the file shown, not of the original (4 176 px for a file of 1 200: the browser asked for a copy of
  // 1 080 px that is never made, a broken image).
  const file = p.webp?.find((x) => x.src === p.src)?.w;
  const width = file ?? p.width;
  const height = file && p.width && p.height ? Math.round((p.height * file) / p.width) : p.height;
  return { type: "image", src: p.src, width, height };
};
const trunk = (slug: string, i: number): MediaItem | null => {
  const p = trunkPhotos(slug)[i];
  return p ? { type: "image", ...p } : null;
};

/**
 * The real images of the four steps at the top: the sketch, the design in 3D, the atelier, the trunk; and those of the six
 * steps of the timeline, never the same photo twice on the page (Yoni, 24/11/2026).
 */
const TIMELINE_IMAGES: (MediaItem | null)[] = [
  picture("journey-consultation"),
  media.sketches?.["vfb-stuttgart-dfb-pokal-2025"] ?? media.sketches?.["malik-tillman-cross-pendant"] ?? null,
  stills["journey-design"] ? { type: "image", src: stills["journey-design"].image, width: stills["journey-design"].width, height: stills["journey-design"].height } : null,
  media.groups["atelier"]?.[0] ?? null,
  picture("journey-shoot"),
  trunk("sirius", 1) ?? trunk("tulips-on-tour", 1),
];
/**
 * Where each small image leads, to see more of it (Yoni, 24/11/2026: "ceux qui veulent voir ces images iront dans l'Atelier,
 * dans les Signature Trunks…"): the sketch and the design, the making in The Atelier; the shoot in The Creations; the handover
 * in Signature Trunks. The consultation has no page of its own.
 */
const TIMELINE_LINKS: (string | null)[] = [null, "/atelier", "/atelier", "/atelier", "/creations", "/boxes"];

/** The film of the whole journey, one per language of the site (scripts/journey-film.mjs → journey-films.generated.json). */
type JourneyFilms = Partial<Record<string, FeatureFilmData>>;
const FILMS = journeyFilms as JourneyFilms;

/**
 * The Bespoke Journey (Yoni, two video calls of 10/12/2026: « beaucoup trop de texte »): a big title, then a big zone for the film
 * of the whole journey (a voice-over film, up to the client space where the client receives the 3D and approves it, made apart in
 * several languages: scripts/journey-film.mjs, one file per language dropped in .local/journey-films/). Until that film exists
 * the zone shows the six steps in images, a short title each, without the long paragraphs. The texts of the page do not go away:
 * they are, word for word, in the questions at the bottom (Frequently Asked Questions), each one opened by a click. Then
 * « Begin Your Creation », filled.
 */
export default function Process() {
  const { t } = useI18n();
  return (
    <>
      <section aria-labelledby="journey-title" data-journey className="bg-ink pt-24 pb-6 desk:pt-28">
        <div className="wrap text-center">
          <h1 id="journey-title" className="title-caps tracking-[0.12em] t-hero text-white">{t.process.title}</h1>
          <p className="piece-lead mx-auto mt-4 max-w-2xl">{t.process.quick.lead}</p>
        </div>
      </section>
      <JourneyZone steps={stepsOf(t)} />
      <Faq steps={stepsOf(t)} />
      <Closing />
    </>
  );
}

/**
 * The big zone at the top: the film of the journey in the language of the page (else in English), played on a click with its
 * voice; without a film, the six steps in images, each with its number and its short title (its image leads where more of it is
 * seen). Every image whole, in its own proportions, on the black of the page (no frame, so no band around it).
 */
function JourneyZone({ steps }: { steps: ReturnType<typeof stepsOf> }) {
  const { t } = useI18n();
  const locale = useLocale();
  const film = FILMS[locale] ?? FILMS.en ?? null;
  return (
    <section aria-label={film ? t.process.journeyFilm : t.process.overviewTitle} data-journey-zone={film ? "film" : "steps"} className="bg-ink pb-16 lg:pb-20">
      <div className="wrap-wide">
        {film ? (
          <div data-journey-film className="mx-auto w-full max-w-[min(100%,calc((100svh-12rem)*1.7778))]">
            <FilmFrame film={film} label={t.process.journeyFilm} manual tall="min(78svh, 56rem" className="mx-auto" />
          </div>
        ) : (
          // (11/12/2026, Yoni) One line, every photo the same height and whole in its own shape, the titles aligned under them
          // (src/styles/journey-1112.css); on a phone a clean swipe.
          <ol data-timeline-list className="journey-strip border-y border-white/10 py-10 lg:py-12">
            {steps.map((s, i) => {
              const image = TIMELINE_IMAGES[i];
              const to = TIMELINE_LINKS[i];
              const ratio = image?.width && image.height ? image.width / image.height : 1;
              const picture = image ? (
                <span data-timeline-frame className="relative block overflow-hidden">
                  <MediaView item={{ ...image, onBlack: false }} alt={s.title} fit="contain" sizes="(min-width: 1024px) 20vw, 60vw" />
                </span>
              ) : null;
              return (
                <li key={s.n} data-timeline-step={s.n} style={{ "--r": ratio.toFixed(4) } as CSSProperties} className="flex flex-col items-center text-center">
                  {to ? (
                    <Link to={to} data-timeline-link={to} aria-label={s.title} className="block w-full transition-opacity duration-500 hover:opacity-85">
                      {picture}
                    </Link>
                  ) : (
                    picture
                  )}
                  <span aria-hidden="true" className="mt-5 flex size-[1.375rem] items-center justify-center rounded-full border border-rose-light/70">
                    <span className="bg-rose-gold block size-1.5 rounded-full" />
                  </span>
                  <h2 className="mt-3 flex flex-col items-center gap-1">
                    <span className="text-rose-gold font-display text-2xl leading-none [font-variant-numeric:lining-nums]">{pad(s.n)}</span>
                    <span data-timeline-title className="title-caps t-sub tracking-[0.1em] text-white [text-wrap:balance]">{s.title}</span>
                  </h2>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

/** One question of the page: its answer opens under it (a plain <details>: it works before the page is alive, and by keyboard). */
function Question({ q, id, data, open = false, children }: { q: string; id?: string; data: string; open?: boolean; children: ReactNode }) {
  return (
    <details id={id} data-faq={data} open={open || undefined} className="group scroll-mt-28 border-b border-white/10">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-start [&::-webkit-details-marker]:hidden">
        <span className="title-caps t-sub tracking-[0.1em] text-white">{q}</span>
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-rose-light transition-transform duration-500 group-open:rotate-180" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

/**
 * Frequently Asked Questions: every text the page had, word for word, one question each (how to order, how long, how the price is
 * set, the six steps with what is paid by then, the client space, The Private Atelier of Yoni). The Private Atelier keeps its
 * address (/process#private-atelier, from the home page): it opens by itself when the page is reached by it.
 */
function Faq({ steps }: { steps: ReturnType<typeof stepsOf> }) {
  const { t } = useI18n();
  const { hash } = useLocation();
  const text = "text-base leading-relaxed text-bone";
  return (
    <section aria-labelledby="journey-faq-title" data-journey-faq className="border-t border-white/10 bg-ink">
      <div className="wrap py-16 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 id="journey-faq-title" className="title-caps text-center tracking-[0.12em] t-title text-white">{t.process.faqTitle}</h2>
          <div data-journey-questions className="mt-10 border-t border-white/10">
            <Question q={t.process.quick.orderQ} data="order">
              <p data-journey-order className={text}>{t.process.quick.orderA}</p>
            </Question>
            <Question q={t.process.quick.timeQ} data="time">
              <p data-journey-time className={text}>{t.process.quick.timeA}</p>
            </Question>
            {/* How the price is set (Yoni, 25/11/2026): what it depends on, never a figure. */}
            <Question q={t.process.price.title} data="price">
              <ul data-journey-price className="grid gap-2">
                {t.process.price.items.map((item) => (
                  <li key={item} className={"flex gap-3 " + text}>
                    <span aria-hidden="true" className="mt-[0.7em] inline-block h-px w-4 shrink-0 bg-rose-light" />
                    {item}
                  </li>
                ))}
              </ul>
            </Question>
            <Question q={t.process.overviewTitle} data="steps">
              <ol className="grid gap-5">
                {steps.map((s, i) => (
                  <li key={s.n} data-faq-step={s.n}>
                    <p className="flex items-baseline gap-3">
                      <span className="text-rose-gold font-display text-lg leading-none [font-variant-numeric:lining-nums]">{pad(s.n)}</span>
                      <span className="title-caps t-sub tracking-[0.1em] text-white">{s.title}</span>
                    </p>
                    <p className={"mt-1.5 " + text}>{i === 3 && HAS_SERVER ? t.process.liveWithSpace : s.text}</p>
                    {i === 1 && HAS_SERVER ? <p data-timeline-space className={"mt-1.5 " + text}>{t.process.spaceAfterDeposit}</p> : null}
                    <p className="mt-1.5 flex items-center gap-3 text-base text-rose-light">
                      <span className="inline-block h-px w-6 bg-rose-light" aria-hidden="true" />
                      {s.payNote}
                    </p>
                  </li>
                ))}
              </ol>
            </Question>
            {/* The client space (Yoni, 25/11/2026): a signature of the house. */}
            <Question q={t.process.live.title} data="live">
              <p data-timeline-live className={text}>{t.process.live.text}</p>
            </Question>
            <PrivateAtelier open={hash === "#private-atelier"} />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The Private Atelier (Yoni, 27/11/2026, his words): the private space where a client follows his commission, then the whole
 * journey in short, each step only when it really works (its switch in the admin). Hidden without the server, or when Berete
 * switches the texts off. One question of the page since 10/12/2026, its words unchanged.
 */
function PrivateAtelier({ open }: { open: boolean }) {
  const { t } = useI18n();
  const tc = useContentText();
  const pub = useAtelierPublic();
  if (!pub.server || !pub.siteTexts) return null;
  const steps = PRIVATE_JOURNEY.filter((j) => !j.when || pub[j.when]);
  return (
    <Question q={tc(PRIVATE_ATELIER.title)} id="private-atelier" data="private-atelier" open={open}>
      <div data-private-atelier>
        <p data-private-atelier-lead className="piece-lead">{tc(PRIVATE_ATELIER.lead)}</p>
        {PRIVATE_ATELIER.paragraphs.map((p) => (
          <p key={p} data-private-atelier-text className="piece-text mt-4">{tc(p)}</p>
        ))}
        <p data-private-atelier-closing className="piece-lead mt-6">{tc(PRIVATE_ATELIER.closing)}</p>
        <ol data-private-journey className="mt-8 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
          {steps.map((j, i) => (
            <li key={j.key} data-private-step={j.key} className={"bg-ink p-5" + (steps.length % 2 === 1 && i === steps.length - 1 ? " sm:col-span-2" : "")}>
              <p className="flex items-baseline gap-3">
                <span aria-hidden="true" className="font-display text-rose-light">{pad(i + 1)}</span>
                <span className="title-caps t-sub tracking-[0.1em] text-white">{tc(j.title)}</span>
              </p>
              <p className="mt-2 text-base leading-relaxed text-bone">{tc(j.text)}</p>
              {j.key === "inspiration" ? (
                <Link to="/create" data-private-studio-link className="btn-secondary mt-3">
                  {t.studio.title} <span aria-hidden="true">→</span>
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
        {pub.clientAccess ? (
          <Link to="/vip" data-cta data-private-atelier-access className="btn-secondary mt-8">
            {t.privateAtelier.nav}
          </Link>
        ) : null}
      </div>
    </Question>
  );
}

function Closing() {
  const { t } = useI18n();
  const waMessage = useWhatsAppMessage();
  return (
    <section aria-labelledby="process-cta" className="border-t border-white/10 bg-ink">
      <div className="wrap flex flex-col items-center py-20 text-center lg:py-24">
        <h2 id="process-cta" className="title-caps tracking-[0.12em] t-title ">
          {t.common.yourStory}
        </h2>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-x-8">
          <Link to="/contact" data-cta className="btn-primary">
            {t.common.startPiece}
          </Link>
          <a href={waLink(waMessage)} target="_blank" rel="noreferrer" data-cta className="btn-secondary">
            <BrandIcon name="whatsapp" className="size-4" />
            {t.common.whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}
