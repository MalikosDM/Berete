
import BrandIcon from "@/components/BrandIcon";
import { MediaView } from "@/components/Media";
import { media } from "@/data/catalogue";
import pages from "@/data/pages.generated.json" with { type: "json" };
import stills from "@/data/mechanisms.generated.json" with { type: "json" };
import { trunkPhotos } from "@/data/trunks";
import type { MediaItem } from "@/data/types";
import { Link, useContentText, useI18n, type Messages } from "@/i18n";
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

/**
 * The Bespoke Journey (Yoni, 24/11/2026): its name and one sentence, the six steps on a fine line (each with its image, its
 * number, its title, one line and what is paid by then), then how to order and how long it takes. One version of the payment
 * and of the time everywhere: the design deposit starts the design; 50% of production at the approval of the design; the
 * balance before the handover; around ten weeks on average.
 * On a computer (6/12/2026, Malik: everything in a column of 760 px, the right half of the screen empty; Yoni: « compris en 5
 * secondes, en images »), the page fills the screen like the others: the six steps as a frieze with larger images (one line from
 * 1280 px, three by three below), « Follow your piece, live » under steps 03 and 04, the three questions on one line, The Private
 * Atelier in two columns. On a phone, the same column as before.
 */
export default function Process() {
  const { t } = useI18n();
  return (
    <>
      <section aria-labelledby="journey-title" data-journey className="bg-ink pt-24 pb-4 desk:pt-28">
        {/* One centred column of about 760 px on a phone or a tablet (25/11/2026); the width of the page on a computer (6/12/2026). */}
        <div className="wrap">
          <div className="mx-auto max-w-[760px] lg:max-w-none">
            <h1 id="journey-title" className="title-caps tracking-[0.12em] t-hero text-white">{t.process.title}</h1>
            <p className="mt-3 text-base text-bone">{t.process.quick.lead}</p>
          </div>
        </div>
      </section>
      <Timeline steps={stepsOf(t)} />
      <Questions />
      <PrivateAtelier />
      <Closing />
    </>
  );
}

function Timeline({ steps }: { steps: ReturnType<typeof stepsOf> }) {
  const { t } = useI18n();
  return (
    <section aria-label={t.process.overviewTitle} data-timeline className="bg-ink pt-8 pb-14 lg:pt-10 lg:pb-16">
      <div className="wrap">
        {/* A phone, a tablet: the steps under each other on a fine vertical line. A computer: a frieze, the fine line across the
            top joining their points, three steps a line, six from 1280 px; « Follow your piece, live » between 03 and 04 (centred
            under them on one line). */}
        <ol data-timeline-list className="relative mx-auto max-w-[760px] lg:grid lg:max-w-none lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14 xl:grid-cols-6 xl:gap-x-6 xl:gap-y-10">
          {/* The fine line that joins the steps. */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 start-[0.6875rem] w-px bg-white/15 lg:hidden" />
          {steps.map((s, i) => {
            const image = TIMELINE_IMAGES[i];
            const live = i === 2 ? <LiveStep key="live" /> : null;
            const to = TIMELINE_LINKS[i];
            const text = i === 3 && HAS_SERVER ? t.process.liveWithSpace : s.text;
            const frame = image ? <MediaView item={image} alt={s.title} fit="cover" sizes="(min-width: 1280px) 24rem, (min-width: 1024px) 30vw, 11rem" /> : null;
            // On a computer, the fine line from its point to the next step (none after the last of a line).
            const across = i === 5 ? "" : i === 2 ? " xl:block" : " lg:block";
            return [
              <li key={s.n} data-timeline-step={s.n} className="relative grid grid-cols-[1.375rem_1fr] gap-x-5 pb-10 last:pb-0 sm:gap-x-7 lg:block lg:self-start lg:pb-0">
                <span aria-hidden="true" className={"absolute top-[0.6875rem] start-[1.375rem] end-[-2rem] hidden h-px bg-white/15 xl:end-[-1.5rem]" + across} />
                <span aria-hidden="true" className="relative z-10 mt-1.5 flex size-[1.375rem] items-center justify-center rounded-full border border-rose-light/70 bg-ink lg:mt-0">
                  <span className="bg-rose-gold block size-1.5 rounded-full" />
                </span>
                <div className="grid gap-4 sm:grid-cols-[9rem_1fr] sm:gap-6 lg:mt-6 lg:grid-cols-1 lg:gap-5">
                  {to ? (
                    <Link to={to} data-timeline-link={to} aria-label={s.title} className="relative block aspect-[4/3] w-36 overflow-hidden border border-white/10 bg-ink-soft transition-opacity duration-500 hover:opacity-85 sm:w-full xl:aspect-[4/5]">
                      {frame}
                    </Link>
                  ) : (
                    <div className="relative aspect-[4/3] w-36 overflow-hidden border border-white/10 bg-ink-soft sm:w-full xl:aspect-[4/5]">{frame}</div>
                  )}
                  <div>
                    <h2 className="flex items-baseline gap-3">
                      <span className="text-rose-gold font-display text-xl leading-none">{pad(s.n)}</span>
                      <span className="title-caps t-sub tracking-[0.1em] text-white lg:[text-wrap:balance]">{s.title}</span>
                    </h2>
                    <p className="mt-2 text-base leading-relaxed text-bone">{text}</p>
                    {i === 1 && HAS_SERVER ? <p data-timeline-space className="mt-1.5 text-base leading-relaxed text-bone">{t.process.spaceAfterDeposit}</p> : null}
                    <p className="mt-2 flex items-center gap-3 text-base text-rose-light">
                      <span className="inline-block h-px w-6 bg-rose-light" aria-hidden="true" />
                      {s.payNote}
                    </p>
                  </div>
                </div>
              </li>,
            ].concat(live ? [live] : []);
          })}
        </ol>
      </div>
    </section>
  );
}

/**
 * The client space set apart in the timeline (Yoni, 25/11/2026): a signature of the house, in a plain frame — the client sees the
 * design of the piece in 3D, approves it, then follows every step of its making in photos and videos, without having to ask.
 */
function LiveStep() {
  const { t } = useI18n();
  return (
    // A computer: a whole line between the two lines of steps; on one line of six, under 03 and 04 (after them in the grid).
    <li data-timeline-live className="relative grid grid-cols-[1.375rem_1fr] gap-x-5 pb-10 sm:gap-x-7 lg:col-span-3 lg:block lg:pb-0 xl:order-1 xl:col-span-2 xl:col-start-3">
      <span aria-hidden="true" className="relative z-10 mt-6 flex size-[1.375rem] items-center justify-center rounded-full border border-rose-light bg-ink lg:hidden">
        <span className="bg-rose-gold block size-2 rounded-full" />
      </span>
      <div className="border border-rose-light/40 bg-ink-soft/60 p-5 sm:p-6 lg:px-8 xl:px-6 xl:text-center">
        <p className="eyebrow">{t.common.signature}</p>
        <h2 className="title-caps mt-2 t-sub tracking-[0.1em] text-white">{t.process.live.title}</h2>
        <p className="mt-2 text-base leading-relaxed text-bone">{t.process.live.text}</p>
      </div>
    </li>
  );
}

/** How to order, how long it takes: one answer each, the same everywhere. */
function Questions() {
  const { t } = useI18n();
  return (
    <section aria-label={t.process.quick.orderQ} data-journey-questions className="bg-ink pb-14 lg:pb-16">
      <div className="wrap">
        {/* The three questions on one line on a computer (6/12/2026). */}
        <dl className="mx-auto grid max-w-[760px] gap-px border border-white/10 bg-white/10 md:grid-cols-2 lg:max-w-none lg:grid-cols-3">
          <div data-journey-order className="bg-ink p-6">
            <dt className="title-caps t-sub tracking-[0.1em] text-white">{t.process.quick.orderQ}</dt>
            <dd className="mt-2 text-base leading-relaxed text-bone">{t.process.quick.orderA}</dd>
          </div>
          <div data-journey-time className="bg-ink p-6">
            <dt className="title-caps t-sub tracking-[0.1em] text-white">{t.process.quick.timeQ}</dt>
            <dd className="mt-2 text-base leading-relaxed text-bone">{t.process.quick.timeA}</dd>
          </div>
          {/* How the price is set (Yoni, 25/11/2026): what it depends on, never a figure. */}
          <div data-journey-price className="bg-ink p-6 md:col-span-2 lg:col-span-1">
            <dt className="title-caps t-sub tracking-[0.1em] text-white">{t.process.price.title}</dt>
            <dd className="mt-2">
              <ul className="grid gap-2">
                {t.process.price.items.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-relaxed text-bone">
                    <span aria-hidden="true" className="mt-[0.7em] inline-block h-px w-4 shrink-0 bg-rose-light" />
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

/**
 * The Private Atelier (Yoni, 27/11/2026, his words): the private space where a client follows his commission, then the whole
 * journey in short, each step only when it really works (its switch in the admin). Hidden without the server, or when Berete
 * switches the texts off.
 */
function PrivateAtelier() {
  const { t } = useI18n();
  const tc = useContentText();
  const pub = useAtelierPublic();
  if (!pub.server || !pub.siteTexts) return null;
  const steps = PRIVATE_JOURNEY.filter((j) => !j.when || pub[j.when]);
  return (
    <section id="private-atelier" aria-labelledby="private-atelier-title" data-private-atelier className="scroll-mt-28 border-t border-white/10 bg-ink">
      <div className="wrap py-16 lg:py-20">
        {/* A computer: his words on the left, the journey in short on the right (6/12/2026). */}
        <div className="mx-auto max-w-[760px] lg:grid lg:max-w-none lg:grid-cols-12 lg:items-center lg:gap-x-16">
          <div className="lg:col-span-7">
            <h2 id="private-atelier-title" className="title-caps tracking-[0.12em] t-title text-white">{tc(PRIVATE_ATELIER.title)}</h2>
            <p data-private-atelier-lead className="piece-lead mt-5">{tc(PRIVATE_ATELIER.lead)}</p>
            {PRIVATE_ATELIER.paragraphs.map((p) => (
              <p key={p} data-private-atelier-text className="piece-text mt-5">{tc(p)}</p>
            ))}
            <p data-private-atelier-closing className="piece-lead mt-8">{tc(PRIVATE_ATELIER.closing)}</p>
          </div>
          <div className="lg:col-span-5">
          <ol data-private-journey className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:mt-0 lg:grid-cols-1">
            {steps.map((j, i) => (
              <li key={j.key} data-private-step={j.key} className={"bg-ink p-5" + (steps.length % 2 === 1 && i === steps.length - 1 ? " sm:col-span-2 lg:col-span-1" : "")}>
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
        </div>
      </div>
    </section>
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
