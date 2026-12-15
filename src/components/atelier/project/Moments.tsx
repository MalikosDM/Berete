/*
 * The moments of the atelier for his piece (data-moments, 15/12/2026), newest first: the day, the step, one line of the atelier,
 * the photos and the films of HIS piece in large. A photo opens full screen with the magnifying glass of the site (its HD file);
 * a film shows its still image and plays only when he presses play, never with a sound of its own accord. Filters by step (the
 * steps that have moments; ?step=<n> in the address). « View as stories »: the moments one after the other, full screen, a touch
 * on the right for the next, on the left for the one before, a swipe down to close.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import type { MediaItem } from "@/data/types";
import { useI18n } from "@/i18n";
import { day, type JournalEntry, type JournalFile, type Project } from "@/lib/atelier";
import { SectionHead } from "../ui";

type Slide = { entry: JournalEntry; file: JournalFile };

export function Moments({ p }: { p: Project }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.space.making;
  const [params, setParams] = useSearchParams();
  const raw = params.get("step");
  const step = raw !== null && /^\d$/.test(raw) ? Number(raw) : null;
  const [open, setOpen] = useState<{ items: MediaItem[]; index: number } | null>(null);
  const [story, setStory] = useState<number | null>(null);

  const steps = useMemo(() => [...new Set(p.journal.map((j) => j.step).filter((x): x is number => typeof x === "number"))].sort((a, b) => a - b), [p.journal]);
  const shown = step === null ? p.journal : p.journal.filter((j) => j.step === step);
  const slides: Slide[] = useMemo(() => shown.flatMap((entry) => entry.files.map((file) => ({ entry, file }))), [shown]);

  const filter = (n: number | null) => {
    const next = new URLSearchParams(params);
    if (n === null) next.delete("step");
    else next.set("step", String(n));
    setParams(next, { replace: true });
  };
  const chip = (on: boolean) => "inline-flex min-h-11 shrink-0 items-center border px-4 text-sm tracking-[0.08em] whitespace-nowrap transition-colors " + (on ? "border-rose-light text-white" : "border-white/15 text-bone hover:border-rose-light/60");

  return (
    <section data-project-section="journal" className="border-t border-white/10 py-16 lg:py-20" aria-labelledby="moments-title">
      <SectionHead id="moments-title" eyebrow="" title={s.moments}>
        {slides.length > 0 ? (
          <button type="button" onClick={() => setStory(0)} className="btn-secondary" data-stories-open>
            <Play className="size-4" aria-hidden="true" /> {s.stories}
          </button>
        ) : null}
      </SectionHead>

      <div data-journal data-moments>
        {steps.length > 0 ? (
          <div className="-mx-1 mt-8 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label={s.filter} data-moment-filters>
            <button type="button" onClick={() => filter(null)} aria-pressed={step === null} className={chip(step === null)} data-moment-filter="all">
              {s.all}
            </button>
            {steps.map((n) => (
              <button key={n} type="button" onClick={() => filter(n)} aria-pressed={step === n} className={chip(step === n)} data-moment-filter={n}>
                {w.making.steps[n]}
              </button>
            ))}
          </div>
        ) : null}

        {p.journal.length === 0 ? (
          <p className="piece-text mt-8 max-w-2xl">{w.journal.empty}</p>
        ) : shown.length === 0 ? (
          <p className="piece-text mt-8 max-w-2xl">{s.none}</p>
        ) : (
          <ol className="mt-10 grid gap-16">
            {shown.map((entry) => (
              <Moment key={entry.id} entry={entry} onOpen={(items, index) => setOpen({ items, index })} />
            ))}
          </ol>
        )}
      </div>

      {open ? <Lightbox items={open.items} index={open.index} onIndex={(index) => setOpen({ ...open, index })} onClose={() => setOpen(null)} /> : null}
      {story !== null && slides.length > 0 ? <Stories slides={slides} start={story} onClose={() => setStory(null)} intl={intl} /> : null}
    </section>
  );
}

function Moment({ entry, onOpen }: { entry: JournalEntry; onOpen: (items: MediaItem[], index: number) => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const date = day(entry.date, intl);
  const photos = entry.files.filter((f) => f.kind === "image");
  const films = entry.files.filter((f) => f.kind === "video");
  const items: MediaItem[] = photos.map((f) => ({ type: "image", src: f.url, width: f.width ?? undefined, height: f.height ?? undefined, alt: w.journal.photoAlt(date) }));
  const single = photos.length === 1;
  return (
    <li data-journal-entry={entry.id} data-moment-step={entry.step ?? undefined}>
      <p className="flex flex-wrap items-baseline gap-x-3 text-xs font-medium tracking-[0.22em] uppercase">
        <time dateTime={entry.date ?? undefined} className="text-rose-light">
          {date}
        </time>
        {typeof entry.step === "number" ? <span className="text-mist">{w.making.steps[entry.step]}</span> : null}
      </p>
      {entry.note ? <p className="piece-text mt-3 max-w-3xl whitespace-pre-line" dir="auto">{entry.note}</p> : null}
      {photos.length > 0 ? (
        <ul className={"mt-6 grid gap-3 " + (single ? "" : "sm:grid-cols-2")}>
          {photos.map((f, i) => (
            <li key={f.id}>
              <button type="button" onClick={() => onOpen(items, i)} aria-label={w.journal.openPhoto} className="group block w-full cursor-zoom-in overflow-hidden bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-light" data-journal-photo>
                <img
                  src={f.url}
                  alt={w.journal.photoAlt(date)}
                  width={f.width ?? undefined}
                  height={f.height ?? undefined}
                  loading="lazy"
                  decoding="async"
                  className={"block w-full object-cover transition-transform duration-700 group-hover:scale-[1.015] " + (single ? "h-auto max-h-[80svh]" : "aspect-[4/5] h-full")}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {films.map((f) => (
        // Its still image first; played only when he presses play, never with a sound of its own accord.
        <video
          key={f.id}
          src={f.poster ? f.url : f.url + "#t=0.1"}
          poster={f.poster ?? undefined}
          controls
          playsInline
          preload={f.poster ? "none" : "metadata"}
          aria-label={w.journal.videoAlt(date)}
          className="mt-6 block max-h-[80svh] w-full bg-ink-soft"
          style={f.width && f.height ? { aspectRatio: f.width + " / " + f.height } : undefined}
          data-journal-video
          data-poster={f.poster ? "true" : undefined}
        />
      ))}
    </li>
  );
}

/** The moments as stories, full screen: thin bars of progress, a touch right or left, a swipe down to close, Escape, the arrows. */
function Stories({ slides, start, onClose, intl }: { slides: Slide[]; start: number; onClose: () => void; intl: string }) {
  const { t } = useI18n();
  const w = t.privateAtelier;
  const s = w.space.making;
  const [i, setI] = useState(Math.min(start, slides.length - 1));
  const box = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[i]!;
  const go = (d: number) => setI((n) => Math.max(0, Math.min(slides.length - 1, n + d)));

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
    // Once, when the stories open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={s.moments}
      data-stories
      data-story={i}
      className="fixed inset-0 z-[95] flex flex-col bg-black outline-none"
      onTouchStart={(e) => {
        const f = e.touches[0];
        if (f) touch.current = { x: f.clientX, y: f.clientY };
      }}
      onTouchEnd={(e) => {
        const from = touch.current;
        const f = e.changedTouches[0];
        touch.current = null;
        if (!from || !f) return;
        const dx = f.clientX - from.x;
        const dy = f.clientY - from.y;
        if (dy > 80 && Math.abs(dy) > Math.abs(dx)) onClose();
        else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex gap-1 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]" aria-hidden="true">
        {slides.map((_, n) => (
          <span key={n} className={"h-0.5 flex-1 rounded-full " + (n <= i ? "bg-rose-light" : "bg-white/20")} />
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <p className="min-w-0 truncate text-sm text-bone">
          <span className="text-rose-light">{day(slide.entry.date, intl)}</span>
          {typeof slide.entry.step === "number" ? <span> · {w.making.steps[slide.entry.step]}</span> : null}
        </p>
        <span className="shrink-0 text-sm text-mist tabular-nums">{s.counter(i + 1, slides.length)}</span>
        <button type="button" onClick={onClose} aria-label={s.close} className="inline-flex size-11 shrink-0 items-center justify-center text-white" data-stories-close>
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        {slide.file.kind === "image" ? (
          <img key={slide.file.id} src={slide.file.url} alt={w.journal.photoAlt(day(slide.entry.date, intl))} className="space-tab absolute inset-0 h-full w-full object-contain" />
        ) : (
          <video key={slide.file.id} src={slide.file.url} poster={slide.file.poster ?? undefined} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full object-contain" aria-label={w.journal.videoAlt(day(slide.entry.date, intl))} data-story-video />
        )}
        {/* A touch on the side: the next, or the one before (the film keeps its own controls in the middle). */}
        <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label={s.previous} className="absolute inset-y-0 start-0 flex w-1/5 items-center justify-start ps-2 text-white/70 disabled:opacity-0" data-story-prev>
          <ChevronLeft className="size-7 rtl:-scale-x-100" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => go(1)} disabled={i === slides.length - 1} aria-label={s.next} className="absolute inset-y-0 end-0 flex w-1/5 items-center justify-end pe-2 text-white/70 disabled:opacity-0" data-story-next>
          <ChevronRight className="size-7 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      </div>

      {slide.entry.note ? (
        <p className="max-h-[30svh] overflow-y-auto px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-base leading-relaxed text-white" dir="auto">
          {slide.entry.note}
        </p>
      ) : (
        <div className="pb-[max(1.25rem,env(safe-area-inset-bottom))]" />
      )}
    </div>
  );
}
