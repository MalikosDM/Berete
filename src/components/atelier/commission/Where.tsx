/*
 * Where his piece stands (19/12/2026, direction B of the client space, chosen by Malik): under the jewel, ONE line read in one
 * look. Ten short segments (data-commission-steps: the steps done, the one in progress lit, the next ones faded; a step with
 * photos or films from the atelier opens them under the line); then « 6 / 10 Step » on one side, the name of the step in the
 * serif of the house with its sentence (where the piece is, then what comes next: data-commission-status), and on the other side
 * the one amount that remains to pay (data-remaining). Under it, ONE thing expected of him and its button (data-commission-need),
 * else a calm sentence. Everything read from the commission (src/lib/commission.ts), nothing written by hand: the same parts
 * draw the card of the Salon (src/pages/atelier/Salon.tsx).
 */
import { useMemo, useState, type ReactNode } from "react";
import { Play, X } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import SettingText from "@/components/SettingText";
import { SETTINGS, settingMatches, speaksOfSettings, type Setting } from "@/data/artOfSetting";
import type { MediaItem } from "@/data/types";
import { Link, useI18n } from "@/i18n";
import { day, money, type Project } from "@/lib/atelier";
import { STEP_COUNT, columnsOf, statusParts, type CommissionState, type Need } from "@/lib/commission";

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

/** The techniques of a commission, each linked to its sheet (nothing when the house named none). */
export function Techniques({ p }: { p: Project }) {
  const { t } = useI18n();
  const techniques = useMemo(() => techniquesOf(p), [p]);
  if (techniques.length === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-base text-mist max-md:justify-start" data-commission-settings>
      <span>{t.privateAtelier.space.gallery.settings}</span>
      {techniques.map((s) => (
        <Link key={s.slug} to={spaceHref(s)} className="text-white underline decoration-[var(--champagne)]/60 decoration-1 underline-offset-[0.22em] hover:text-[var(--champagne)]" data-commission-setting={s.slug}>
          {s.name}
        </Link>
      ))}
    </p>
  );
}

/**
 * The ten segments. `open` / `onOpen`: a step with moments of the atelier is a button (the page of a commission); the card of the
 * Salon draws them only.
 */
export function Segments({ state, media, open = null, onOpen }: { state: CommissionState; media?: (step: number) => boolean; open?: number | null; onOpen?: (step: number | null) => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.commission;
  const labels = t.privateAtelier.making.steps;
  return (
    <ol className="seg-bar" role="list" aria-label={w.rail.title} data-commission-steps={state.step}>
      {state.steps.map((s, i) => {
        const word = s.state === "done" ? (s.updatedAt ? w.rail.doneOn(day(s.updatedAt, intl, "short")) : w.rail.current) : s.state === "current" ? w.rail.current : w.rail.pending;
        const name = (labels[i] ?? "") + ", " + word;
        const has = Boolean(onOpen && media?.(i));
        return (
          <li key={i} data-step={i} data-state={s.state} aria-current={s.state === "current" ? "step" : undefined} title={name}>
            {has ? (
              <button type="button" onClick={() => onOpen!(open === i ? null : i)} aria-expanded={open === i} aria-label={name} className="seg-hit" data-step-open={i}>
                <span className="seg" aria-hidden="true" />
              </button>
            ) : (
              <span className="seg-hit">
                <span className="seg" aria-hidden="true" />
                <span className="sr-only">{name}</span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The line under the segments: « 6 / 10 Step », the name of the step and its sentence, the amount that remains to pay. `extra`:
 * what the page adds under the sentence (the techniques of the commission). `compact`: the card of the Salon on a phone (the
 * step and its number on one small line, no amount).
 */
export function WhereLine({ state, extra, title = true }: { state: CommissionState; extra?: ReactNode; title?: boolean }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.commission;
  const labels = t.privateAtelier.making.steps;
  const [now, then] = useMemo(() => statusParts(state, w), [state, w]);
  const cols = useMemo(() => columnsOf(state, w, labels, { money: (c, cur) => money(c, cur, intl), day: (d) => day(d, intl, "short") }), [state, w, labels, intl]);
  const n = state.step >= 0 ? state.step + 1 : 0;
  // Berete's own sentence for the next step (admin: a note per step), when he wrote one; else the sentence says it already.
  const next = cols.next;
  const note = next ? (state.steps[next.step]?.note ?? "").trim() : "";
  const remaining = state.remaining && state.remaining.amount > 0 ? state.remaining : null;
  return (
    <div className="where-line" data-where-line>
      {n > 0 ? (
        <p className="where-count" data-step-count={n}>
          <span className="where-num">
            <span className="text-white">{n}</span>
            <span className="where-of"> / {STEP_COUNT}</span>
          </span>
          <span className="where-cap">{w.step}</span>
        </p>
      ) : null}
      <div className="where-mid">
        {title && n > 0 ? (
          <h2 className="where-title" data-step-name>
            {labels[state.step]}
          </h2>
        ) : null}
        <p className="where-sentence" data-commission-status>
          <span className="text-white">{now}</span>
          {then ? (
            <>
              {" "}
              <span className="where-then text-mist">{then}</span>
            </>
          ) : null}
        </p>
        {next && note ? (
          <p className="mt-1.5 text-base leading-snug text-bone" data-next-step={next.step}>
            <span className="text-mist">{next.title} · </span>
            <span dir="auto" data-next-text>
              <SettingText text={note} href={spaceHref} />
            </span>
          </p>
        ) : null}
        {next?.delivery ? (
          <p className="mt-1 text-base text-mist" data-delivery>
            {next.delivery}
          </p>
        ) : null}
        {extra}
      </div>
      {remaining ? (
        <p className="where-money" data-remaining={remaining.amount}>
          <bdi className="where-amount">{money(remaining.amount, remaining.currency, intl)}</bdi>
          <span className="where-cap">{w.money.remaining}</span>
        </p>
      ) : null}
    </div>
  );
}

/**
 * « We need from you »: the one thing expected of him and its button, else a calm sentence. `chatInView` (a computer, the
 * conversation always beside): its unread messages are already counted there, « read the new message » is not repeated here.
 * `action`: the button (a button on the page of the commission, a link on the Salon).
 */
export function NeedCapsule({ state, production = false, chatInView = false, action }: { state: CommissionState; production?: boolean; chatInView?: boolean; action: (need: Need) => ReactNode }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.commission;
  const cols = useMemo(() => columnsOf(state, w, t.privateAtelier.making.steps, { money: (c, cur) => money(c, cur, intl), day: (d) => day(d, intl, "short") }), [state, w, t, intl]);
  const needed = chatInView ? cols.needed.filter((n) => n.kind !== "read") : cols.needed;
  const first = needed[0] ?? null;
  return (
    <div className="need-capsule" data-commission-need data-has={first ? "true" : "false"}>
      {first ? (
        <>
          <p className="need-text" data-need={first.kind}>
            <span className="text-mist">{w.columns.needed} · </span>
            <span className="text-white">{first.text}</span>
          </p>
          {action(first)}
        </>
      ) : (
        <p className="need-text text-bone" data-needed-none>
          {production ? t.privateAtelier.space.salon.artisans : w.nothing}
        </p>
      )}
    </div>
  );
}

/** The photos and films of one step, under the segments (with Berete's note for that step, when he wrote one). */
export function StepMoments({ p, step, onClose }: { p: Project; step: number; onClose: () => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const entries = p.journal.filter((j) => j.step === step && j.files.length > 0);
  const files = entries.flatMap((e) => e.files.map((f) => ({ f, e })));
  const photos = files.filter((x) => x.f.kind === "image");
  const items: MediaItem[] = photos.map(({ f, e }) => ({ type: "image", src: f.url, width: f.width ?? undefined, height: f.height ?? undefined, alt: w.journal.photoAlt(day(e.date, intl)) }));
  const note = p.steps[step]?.note.trim();
  const [lightbox, setLightbox] = useState<number | null>(null);
  return (
    <div className="sp-soft sp-fade mt-4 p-4 sm:p-5" data-step-panel={step}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base text-mist">{w.commission.rail.media}</p>
          <p className="mt-0.5 font-display text-2xl text-white">{w.making.steps[step]}</p>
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
