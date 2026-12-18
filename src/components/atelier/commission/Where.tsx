/*
 * Where his piece stands, under the jewel (18/12/2026): one sentence (data-commission-status), the ten steps of Yoni on one line
 * (data-commission-steps: done filled with their date, the current one in champagne, the next ones faded; a step opens its
 * photos and films from the atelier), then three short columns (data-commission-columns): « Done », « Next » (Berete's own
 * sentence for that step, else the house's), « We need from you » (the action, its button here; a calm sentence when nothing is
 * expected). Everything read from the commission (src/lib/commission.ts), nothing written by hand.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Play, X } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import SettingText from "@/components/SettingText";
import { SETTINGS, settingMatches, speaksOfSettings, type Setting } from "@/data/artOfSetting";
import type { MediaItem } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { day, money, type Project } from "@/lib/atelier";
import { columnsOf, statusOf, stateOf, type Need } from "@/lib/commission";

export type NeedKind = Need["kind"];

/** The page of a technique inside the client space. */
const spaceHref = (s: Pick<Setting, "slug">) => "/vip/art-of-setting/" + s.slug;

/**
 * The setting techniques the house named for this commission (its notes of the steps, its journal, its design, its quotation),
 * each a way to its sheet in The Art of Setting. Nothing named: nothing shown (never guessed).
 */
function techniquesOf(p: Project): Setting[] {
  const texts = [...p.steps.map((s) => s.note), ...p.journal.map((j) => j.note), ...p.versions.map((v) => v.changes), ...p.quotes.filter((q) => q.status !== "superseded").map((q) => q.materials)];
  const found = new Set<string>();
  for (const text of texts)
    for (const line of (text ?? "").split("\n")) for (const m of settingMatches(line, speaksOfSettings("", line))) found.add(m.slug);
  return SETTINGS.filter((s) => found.has(s.slug));
}

export function Status({ p }: { p: Project }) {
  const { t } = useI18n();
  const w = t.privateAtelier.commission;
  const sentence = useMemo(() => statusOf(stateOf(p), w), [p, w]);
  const techniques = useMemo(() => techniquesOf(p), [p]);
  return (
    <div>
      <h2 className="sr-only">{w.statusLabel}</h2>
      <p data-commission-status className="sp-fade">
        {sentence}
      </p>
      {techniques.length > 0 ? (
        <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base" data-commission-settings>
          <span className="sp-label">{t.privateAtelier.space.gallery.settings}</span>
          {techniques.map((s) => (
            <Link key={s.slug} to={spaceHref(s)} className="text-white underline decoration-[var(--champagne)]/60 decoration-1 underline-offset-[0.22em] hover:text-[var(--champagne)]" data-commission-setting={s.slug}>
              {s.name}
            </Link>
          ))}
        </p>
      ) : null}
    </div>
  );
}

/** « 18 Dec »: the day of a step, without its year (the year of the commission is plain). */
function dayMonth(value: string, intl: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(intl, { day: "numeric", month: "short" });
}

/** The ten steps; a step with moments of the atelier opens them under the line. */
export function StepRail({ p }: { p: Project }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.commission;
  const labels = t.privateAtelier.making.steps;
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const current = p.steps.findIndex((s) => s.state === "current");

  // On a phone the line scrolls sideways: the step in progress in view.
  useEffect(() => {
    const el = list.current;
    if (!el || current < 0) return;
    const li = el.children[current] as HTMLElement | undefined;
    if (li && el.scrollWidth > el.clientWidth) el.scrollLeft = li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2;
  }, [current]);

  const mediaOf = (step: number) => p.journal.filter((j) => j.step === step && j.files.length > 0);

  return (
    <div data-commission-steps={p.step}>
      <h3 className="sp-label">{w.rail.title}</h3>
      <ol ref={list} className="commission-rail mt-3" role="list">
        {p.steps.map((s) => {
          const has = mediaOf(s.index).length > 0;
          const stateWord = s.state === "done" ? (s.updatedAt ? w.rail.doneOn(day(s.updatedAt, intl, "short")) : w.rail.current) : s.state === "current" ? w.rail.current : w.rail.pending;
          const body = (
            <>
              <span className="rail-dot" aria-hidden="true" />
              <span className={"rail-label rail-name mt-2 block pe-1.5 " + (s.state === "current" ? "font-semibold text-white" : s.state === "done" ? "text-bone" : "text-mist")}>{labels[s.index]}</span>
              <span className={"rail-label rail-when mt-0.5 block " + (s.state === "current" ? "text-[var(--champagne)]" : "text-mist")}>{s.state === "done" && s.updatedAt ? dayMonth(s.updatedAt, intl) : s.state === "current" ? w.rail.current : ""}</span>
            </>
          );
          return (
            <li key={s.index} data-step={s.index} data-state={s.state} aria-current={s.state === "current" ? "step" : undefined}>
              {has ? (
                <button type="button" onClick={() => setOpen((o) => (o === s.index ? null : s.index))} aria-expanded={open === s.index} aria-label={labels[s.index] + ", " + stateWord} className="block w-full rounded-xl pb-1 text-start transition-colors hover:bg-white/[0.03]" data-step-open={s.index}>
                  {body}
                </button>
              ) : (
                <div className="pb-1">
                  <span className="sr-only">{stateWord}</span>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {open !== null ? <StepMoments p={p} step={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

/** The photos and films of one step, under the line. */
function StepMoments({ p, step, onClose }: { p: Project; step: number; onClose: () => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const entries = p.journal.filter((j) => j.step === step && j.files.length > 0);
  const files = entries.flatMap((e) => e.files.map((f) => ({ f, e })));
  const photos = files.filter((x) => x.f.kind === "image");
  const items: MediaItem[] = photos.map(({ f, e }) => ({ type: "image", src: f.url, width: f.width ?? undefined, height: f.height ?? undefined, alt: w.journal.photoAlt(day(e.date, intl)) }));
  const note = p.steps[step]?.note.trim();
  const [lightbox, setLightbox] = useState<number | null>(null);
  return (
    <div className="sp-card sp-fade mt-4 p-4 sm:p-5" data-step-panel={step}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="sp-label">{w.commission.rail.media}</p>
          <p className="mt-1 font-display text-xl text-white">{w.making.steps[step]}</p>
          {note ? (
            <p className="sp-text mt-1 whitespace-pre-line" dir="auto">
              <SettingText text={note} href={spaceHref} />
            </p>
          ) : null}
        </div>
        <button type="button" onClick={onClose} aria-label={w.commission.rail.close} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-mist hover:bg-white/5 hover:text-white">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <ul className="mt-4 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
        {files.map(({ f, e }) => {
          const i = photos.findIndex((x) => x.f.id === f.id);
          return (
            <li key={f.id} className="shrink-0">
              {f.kind === "image" ? (
                <button type="button" onClick={() => setLightbox(i)} aria-label={w.journal.openPhoto} className="block cursor-zoom-in overflow-hidden rounded-2xl">
                  <img src={f.url} alt={w.journal.photoAlt(day(e.date, intl))} loading="lazy" decoding="async" className="h-40 w-32 object-cover sm:h-48 sm:w-40" />
                </button>
              ) : (
                <div className="relative overflow-hidden rounded-2xl">
                  <video src={f.poster ? f.url : f.url + "#t=0.1"} poster={f.poster ?? undefined} controls playsInline preload={f.poster ? "none" : "metadata"} aria-label={w.journal.videoAlt(day(e.date, intl))} className="h-40 w-auto max-w-72 bg-black object-cover sm:h-48" />
                  <Play className="pointer-events-none absolute start-2 top-2 size-4 text-white/80" aria-hidden="true" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {lightbox !== null && items.length > 0 ? <Lightbox items={items} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} /> : null}
    </div>
  );
}

/** Done, Next, We need from you. `chatInView` (a computer, the conversation always beside): its unread messages are already
 * counted there, « read the new message » is not repeated here. */
export function Columns({ p, onAction, chatInView = false }: { p: Project; onAction: (kind: NeedKind) => void; chatInView?: boolean }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.commission;
  const cols = useMemo(
    () => columnsOf(stateOf(p), w, t.privateAtelier.making.steps, { money: (c, cur) => money(c, cur, intl), day: (d) => day(d, intl, "short") }),
    [p, w, t, intl],
  );
  const needed = chatInView ? cols.needed.filter((n) => n.kind !== "read") : cols.needed;
  const first = needed[0] ?? null;
  return (
    <div className="commission-columns" data-commission-columns>
      <section className="sp-card p-4 xl:p-5" data-column="done" aria-labelledby="col-done">
        <h3 id="col-done" className="sp-label">{w.columns.done}</h3>
        <ul className="mt-2.5 grid gap-2">
          {cols.done.length === 0 ? <li className="sp-text">{w.doneNone}</li> : null}
          {cols.done.map((d) => (
            <li key={d.key} className="flex items-start gap-2.5" data-done={d.key}>
              <Check className="mt-1 size-4 shrink-0 text-bone" aria-hidden="true" />
              <span className="min-w-0 text-[0.9375rem] leading-snug text-white">
                {d.text}
                {d.at ? <span className="text-sm whitespace-nowrap text-mist"> · {dayMonth(d.at, intl)}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sp-card p-4 xl:p-5" data-column="next" aria-labelledby="col-next">
        <h3 id="col-next" className="sp-label">{w.columns.next}</h3>
        {cols.next ? (
          <div className="mt-2.5" data-next-step={cols.next.step}>
            <p className="font-display text-xl leading-tight text-white">{cols.next.title}</p>
            {cols.next.text ? (
              <p className="mt-1 text-[0.9375rem] leading-snug whitespace-pre-line text-bone" dir="auto" data-next-text>
                <SettingText text={cols.next.text} href={spaceHref} />
              </p>
            ) : null}
            {cols.next.delivery ? <p className="mt-2 text-sm text-mist" data-delivery>{cols.next.delivery}</p> : null}
          </div>
        ) : (
          <p className="sp-text mt-3">{t.privateAtelier.commission.status.steps[9]}</p>
        )}
      </section>

      <section className="sp-card p-4 xl:p-5" data-column="needed" data-has={first ? "true" : "false"} aria-labelledby="col-needed">
        <h3 id="col-needed" className={"sp-label " + (first ? "!text-[var(--champagne)]" : "")}>{w.columns.needed}</h3>
        {first ? (
          <>
            {/* The first thing expected and its button, then anything else (smaller), never between them. */}
            <p className="mt-2.5 text-[0.9375rem] leading-snug text-white" data-need={first.kind}>
              {first.text}
            </p>
            <button type="button" onClick={() => onAction(first.kind)} className="btn-primary mt-3 w-full" data-needed-action={first.kind}>
              {w.buttons[first.kind]}
            </button>
            {needed.length > 1 ? (
              <ul className="mt-3 grid gap-1.5">
                {needed.slice(1).map((n) => (
                  <li key={n.kind} className="text-sm leading-snug text-bone" data-need={n.kind}>
                    {n.text}
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <p className="mt-2.5 text-[0.9375rem] leading-snug text-bone" data-needed-none>
            {w.nothing}
          </p>
        )}
      </section>
    </div>
  );
}
