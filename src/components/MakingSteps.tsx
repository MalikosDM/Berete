import { TitleLines } from "@/lib/pieceName";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ZoomIn } from "lucide-react";
import { Lightbox } from "@/components/HorizontalGallery";
import { MediaView } from "@/components/Media";
import Reveal from "@/components/Reveal";
import { makingSteps } from "@/data/making";
import type { MakingStep, MediaItem, Piece } from "@/data/types";
import { useI18n } from "@/i18n";
import { frameSizes } from "@/lib/responsive";

/**
 * "The Making of a Masterpiece": only the real steps of a piece (src/data/making.ts), each with its own photo or film; a step
 * without one is left out, a piece without any shows nothing. Since 24/11/2026 (Yoni: no making-of on the pages of the
 * pieces) it lives in The Atelier, with the making-of film of the piece (src/pages/Atelier.tsx, /atelier?piece=<slug>). The
 * photos of the steps open full screen.
 */
/** The file of a photo whatever its copy (its size, its version): the same photo is never shown twice on a page. */
export const photoKey = (src: string) =>
  src
    .replace(/[?#].*$/, "")
    .replace(/\.(webp|avif|jpe?g|png|mp4)$/i, "")
    .replace(/\.(w\d+|loupe)$/, "")
    .replace(/\.[0-9a-f]{10}$/, "")
    .replace(/-(\d{3,4})$/, "");

/** exclude: the photos the page already shows elsewhere (its galleries, its trunk): a step showing one of them is left out. */
export default function MakingSteps({ piece, boxImage, title, id = "making-title", compact = false, exclude }: { piece: Piece; boxImage?: MediaItem; title?: string; id?: string; compact?: boolean; exclude?: Set<string> }) {
  const { t } = useI18n();
  const STEPS: Record<MakingStep, { title: string; text: string }> = t.piece.steps;
  // At the foot of a page, a photo already shown above it (a worn photo of the Circle, a photo of its trunk…) is left out once the
  // page is drawn: never the same photo twice on a page (Yoni).
  const [shown, setShown] = useState<Set<string> | null>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!compact || !ref.current) return undefined;
    const own = ref.current;
    const look = () =>
      setShown(
        new Set(
          [...document.querySelectorAll("main img, main video")]
            .filter((e) => !own.contains(e) && !e.closest("[data-similar], [data-piece-nav]"))
            .flatMap((e) => [e.getAttribute("src") ?? "", e.getAttribute("poster") ?? ""])
            .filter((x) => x && !x.startsWith("data:"))
            .map((x) => photoKey(x.replace(/^https?:\/\/[^/]+/, ""))),
        ),
      );
    look();
    // Once more as it comes near (the sections above may draw their photos later: the catalogue of the server, the galleries).
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && look(), { rootMargin: "800px 0px" });
    io.observe(own);
    return () => io.disconnect();
  }, [compact, piece.slug]);
  const steps = makingSteps(piece, boxImage).filter((s) => !exclude?.has(photoKey(s.item.src)) && !shown?.has(photoKey(s.item.src)) && !(s.item.poster && shown?.has(photoKey(s.item.poster))));
  // Every photo of the steps in the full screen viewer, the second photo of a step right after its first.
  const viewable = steps.flatMap((s) => (s.more ? [s.item, s.more] : [s.item]));
  const indexOf = (item: MediaItem) => viewable.indexOf(item);
  const [open, setOpen] = useState<number | null>(null);
  if (steps.length === 0) return null;
  const count = steps.length;
  // One row up to six cards; more (since 21/11/2026, up to ten steps): two rows.
  const columns = ["lg:grid-cols-3", "lg:grid-cols-3", "lg:grid-cols-3", "lg:grid-cols-3", "lg:grid-cols-4", "lg:grid-cols-5", "lg:grid-cols-6", "lg:grid-cols-4", "lg:grid-cols-4", "lg:grid-cols-5", "lg:grid-cols-5", "lg:grid-cols-6"][Math.min(count, 11)]!;
  // At the foot of a page, one or two steps (1/12/2026, Yoni: an image alone on the left, nothing on the right): each photo beside
  // its words, from the left edge of the frame of the site, under the title (12/12/2026, one grid for the whole site).
  const few = compact && count <= 2;
  // Their photos on a computer: one column of the frame of the site (12/12/2026: the steps span the frame, wider than 20vw).
  const n = Number(/\d+/.exec(columns)![0]);
  const photoSizes = "(max-width: 639px) 72vw, (max-width: 1023px) 44vw, " + (few ? "20vw" : frameSizes(1 / n, Math.round((n - 1) * 22.5)));
  return (
    // compact: at the foot of the page of its piece (28/11/2026), a sober row inside the section of The Atelier.
    <section ref={ref} aria-labelledby={id} data-making data-making-compact={compact ? "" : undefined} className={compact ? "py-12 lg:py-14" : "border-y border-white/10 py-16 lg:py-20"}>
      <div className={compact ? "wrap" : "mx-auto max-w-frame px-5 sm:px-8 lg:px-12"}>
        <p className="eyebrow">{t.piece.makingEyebrow}</p>
        <h2 id={id} className={"title-caps tracking-[0.12em] mt-4 " + (compact ? "t-sub" : "t-title")}>
          {title ? <TitleLines title={title} /> : t.piece.makingTitle}
        </h2>
      </div>
      <ol data-making-few={few ? "" : undefined} data-making-pair={few && count === 2 ? "" : undefined} className={few ? "mt-8 grid gap-8 px-5 sm:px-8 lg:mx-auto lg:max-w-frame lg:px-12 " + (count === 2 ? "lg:grid-cols-2" : "lg:grid-cols-[minmax(0,52rem)]") : "no-scrollbar " + (compact ? "mt-8" : "mt-10") + " flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 sm:px-8 lg:mx-auto lg:grid lg:gap-6 lg:overflow-visible " + "lg:max-w-frame lg:px-12 " + columns}>
        {steps.map(({ step, item, more }, i) => (
          <li key={step} data-making-step={step} className={few ? "" : (compact ? "w-[58vw] sm:w-[36vw]" : "w-[72vw] sm:w-[44vw]") + " shrink-0 snap-start lg:w-auto"}>
            <Reveal delay={i * 0.08} className={few ? "grid items-center gap-6 sm:grid-cols-[minmax(0,15rem)_1fr]" : "relative"}>
              <div className="relative">
              <button
                type="button"
                onClick={() => setOpen(indexOf(item))}
                // The name read aloud starts with the words shown on the photo ("The first sketch").
                aria-label={(item.caption ? item.caption + " · " : "") + t.gallery.open(item.alt ?? STEPS[step].title)}
                data-making-open={step}
                className={"group relative block w-full cursor-zoom-in overflow-hidden border border-white/10 bg-ink-soft text-start " + (compact ? "aspect-[4/5]" : "aspect-[3/4]")}
              >
                {/* Inside its button, the photo is named by the button. */}
                <MediaView item={item} alt="" fit="cover" sizes={photoSizes} frame={compact ? 4 / 5 : 3 / 4} />
                <span className="absolute bottom-3 start-3 bg-ink/75 px-3 py-1 text-base text-bone backdrop-blur-sm">{item.caption ?? t.piece.thisPiece}</span>
                <span className="absolute end-3 bottom-3 inline-flex size-12 items-center justify-center rounded-full border border-white/30 bg-ink/60 text-white transition-colors group-hover:border-rose-light group-hover:text-rose-light">
                  <ZoomIn className="size-5" aria-hidden="true" />
                </span>
              </button>
              {more ? (
                // A second moment of the same step (21/11/2026): a smaller photo in the corner of the first, opened the same way.
                <button
                  type="button"
                  onClick={() => setOpen(indexOf(more))}
                  aria-label={(more.caption ? more.caption + " · " : "") + t.gallery.open(more.alt ?? STEPS[step].title)}
                  data-making-more={step}
                  className="group/more absolute end-3 top-3 block aspect-square w-[38%] cursor-zoom-in overflow-hidden border border-white/40 bg-ink-soft shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-colors hover:border-rose-light"
                >
                  <MediaView item={more} alt="" fit="cover" sizes="(max-width: 639px) 28vw, (max-width: 1023px) 17vw, 8vw" />
                </button>
              ) : null}
              </div>
              <div>
                <p className={(few ? "" : "mt-5 ") + "flex items-baseline gap-3"}>
                  <span className="text-rose-gold font-display text-xl">{String(i + 1).padStart(2, "0")}</span>
                  <span data-card-name className="title-caps text-2xl tracking-[0.12em] text-white">{STEPS[step].title}</span>
                </p>
                <p className="mt-3 text-base text-bone">{STEPS[step].text}</p>
              </div>
            </Reveal>
          </li>
        ))}
        {few ? null : <li aria-hidden="true" className="w-1 shrink-0 lg:hidden" />}
      </ol>
      {open !== null ? createPortal(<Lightbox items={viewable} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </section>
  );
}
