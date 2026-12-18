/*
 * The moments of the atelier for his piece (data-moments, 15/12/2026), newest first: the day, the step, one line of the atelier,
 * the photos and the films of HIS piece in large. A photo opens full screen with the magnifying glass of the site (its HD file);
 * a film shows its still image and plays only when he presses play, never with a sound of its own accord. Filters by step (the
 * steps that have moments; ?step=<n> in the address). « View as stories »: the moments one after the other, full screen, a touch
 * on the right for the next, on the left for the one before, a swipe down to close.
 */
import SettingText from "@/components/SettingText";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import type { MediaItem } from "@/data/types";
import { useI18n } from "@/i18n";
import { day, type JournalEntry, type JournalFile, type Project } from "@/lib/atelier";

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
  const chip = (on: boolean) => "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm whitespace-nowrap transition-colors " + (on ? "bg-white text-ink font-semibold" : "bg-white/[0.05] text-bone hover:bg-white/10 hover:text-white");
  // Grouped by step, the newest step first; inside a step, the newest moment first (18/12/2026).
  const groups = useMemo(() => {
    const out: { step: number | null; entries: JournalEntry[] }[] = [];
    for (const entry of shown) {
      const key = typeof entry.step === "number" ? entry.step : null;
      const g = out.find((x) => x.step === key);
      if (g) g.entries.push(entry);
      else out.push({ step: key, entries: [entry] });
    }
    return out;
  }, [shown]);

  return (
    <section id="journal" data-project-section="journal" className="scroll-mt-24" aria-labelledby="moments-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="moments-title" className="sp-h2">
            {w.commission.sections.journal}
          </h2>
          {p.journal.length > 0 ? <p className="mt-1 text-sm text-mist">{w.commission.journal.newest}</p> : null}
        </div>
        {slides.length > 0 ? (
          <button type="button" onClick={() => setStory(0)} className="btn-line" data-stories-open>
            <Play className="size-4" aria-hidden="true" /> {s.stories}
          </button>
        ) : null}
      </div>

      <div data-journal data-moments>
        {steps.length > 0 ? (
          <div className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label={s.filter} data-moment-filters>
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
          <div className="sp-card mt-5 px-6 py-7" data-journal-empty>
            <p className="sp-text max-w-xl">{w.commission.journal.empty}</p>
          </div>
        ) : shown.length === 0 ? (
          <p className="sp-text mt-6 max-w-2xl">{s.none}</p>
        ) : (
          <div className="mt-6 grid gap-10">
            {groups.map((g) => (
              <div key={g.step ?? "none"} data-journal-step={g.step ?? undefined}>
                {g.step !== null ? <h3 className="font-display text-2xl text-white">{w.making.steps[g.step]}</h3> : null}
                <ol className="mt-4 grid gap-8">
                  {g.entries.map((entry) => (
                    <Moment key={entry.id} entry={entry} onOpen={(items, index) => setOpen({ items, index })} />
                  ))}
                </ol>
              </div>
            ))}
          </div>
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
      <p className="text-sm text-mist">
        <time dateTime={entry.date ?? undefined}>{date}</time>
      </p>
      {entry.note ? (
        <p className="sp-text mt-1 max-w-3xl whitespace-pre-line" dir="auto">
          <SettingText text={entry.note} href={(s) => "/vip/art-of-setting/" + s.slug} />
        </p>
      ) : null}
      {photos.length > 0 ? (
        <ul className={"mt-4 grid gap-3 " + (single ? "" : "grid-cols-2 lg:grid-cols-3")}>
          {photos.map((f, i) => (
            <li key={f.id}>
              <button type="button" onClick={() => onOpen(items, i)} aria-label={w.journal.openPhoto} className="group block w-full cursor-zoom-in overflow-hidden rounded-[1.375rem] bg-[var(--sp-raise)]" data-journal-photo>
                <img
                  src={f.url}
                  alt={w.journal.photoAlt(date)}
                  width={f.width ?? undefined}
                  height={f.height ?? undefined}
                  loading="lazy"
                  decoding="async"
                  className={"block w-full object-cover transition-transform duration-700 group-hover:scale-[1.015] " + (single ? "h-auto max-h-[70svh]" : "aspect-[4/5] h-full")}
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
          className="mt-4 block max-h-[70svh] w-full rounded-[1.375rem] bg-black"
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
          <span key={n} className={"h-0.5 flex-1 rounded-full " + (n <= i ? "bg-[var(--champagne)]" : "bg-white/20")} />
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
