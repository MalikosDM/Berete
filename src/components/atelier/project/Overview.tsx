/*
 * The overview of a commission (data-project-section="overview", 15/12/2026): his piece large (the 3D of the latest version
 * Berete published, turning slowly; else the last photo of the atelier), the one next step for him, the delivery window only
 * when the house set it, then the ten steps of Yoni (across on a computer, down on a phone), each with its state, its day and a
 * photo of the atelier when one was published for it; the step in progress breathes, the line of a validated step is traced in
 * rose gold. Under them, the first concepts of the AI studio when his request became this commission (inspiration only).
 */
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import Logo from "@/components/Logo";
import { useI18n } from "@/i18n";
import { Link } from "@/i18n";
import { day, type JournalFile, type Project } from "@/lib/atelier";
import { Jewel3D } from "@/viewer";
import { SectionHead } from "../ui";

export function OverviewSection({ p }: { p: Project }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.space;
  const latest = p.versions.find((v) => v.id === p.latestVersionId) ?? null;
  const photo = p.journal.flatMap((j) => j.files).find((f) => f.kind === "image") ?? null;
  const base = "/vip/project/" + p.id;
  const from = p.delivery?.from ?? null;
  const to = p.delivery?.to ?? null;
  const when = from && to && from !== to ? w.making.between(day(from, intl), day(to, intl)) : from || to ? w.making.on(day(from ?? to, intl)) : "";
  const next = p.next ?? null;
  const unread = p.unread ?? 0;
  const nextLabel = next ? (next.kind === "read" ? s.salon.next.read(unread) : s.salon.next[next.kind]) : null;
  const production = Boolean(p.order.productionAt);

  // A photo of the atelier for a step: the first of the moments published for it.
  const photoOf = (step: number): JournalFile | null => {
    for (const j of p.journal) {
      if (j.step !== step) continue;
      const f = j.files.find((x) => x.kind === "image") ?? j.files.find((x) => x.kind === "video" && x.poster);
      if (f) return f;
    }
    return null;
  };

  return (
    <section data-project-section="overview" className="pb-16 lg:pb-20" aria-labelledby="overview-title">
      <h2 id="overview-title" className="sr-only">
        {s.tabs.overview}
      </h2>

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="relative aspect-[4/5] overflow-hidden border border-white/10 bg-ink-soft sm:aspect-[4/3] lg:col-span-7" data-overview-visual={latest?.model ? "3d" : photo ? "photo" : "none"}>
          {latest?.model ? (
            <div className="absolute inset-0">
              <Jewel3D model={latest.model} words={t.viewer} bare alone autoRotate recenter className="h-full" />
            </div>
          ) : photo ? (
            <img src={photo.url} alt={s.salon.photoAlt(p.title)} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center">
              <Logo variant="mark" position="center" className="h-14 w-20 opacity-30" />
              <p className="max-w-sm text-base text-bone">{s.overview.noDesign}</p>
            </div>
          )}
          {latest ? (
            <Link to={base + "/design"} className="absolute end-3 bottom-3 inline-flex min-h-11 items-center gap-2 border border-white/20 bg-ink/70 px-4 text-sm font-medium tracking-[0.16em] text-white uppercase backdrop-blur-sm hover:border-rose-light hover:text-rose-light" data-overview-design>
              {s.overview.latestDesign} · v{latest.number} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="flex flex-col gap-8 lg:col-span-5">
          <div className="border border-white/10 px-6 py-6" data-overview-next={next?.kind ?? (production ? "artisans" : "waiting")}>
            <p className="text-xs font-medium tracking-[0.22em] text-mist uppercase">{s.salon.nextTitle}</p>
            {next && nextLabel ? (
              <Link to={base + "/" + next.tab} className="btn-primary mt-4 w-full" data-overview-action={next.kind}>
                {nextLabel}
              </Link>
            ) : (
              <p className="piece-text mt-3">{production ? s.salon.artisans : s.salon.waiting}</p>
            )}
          </div>
          {when ? (
            <div className="border-t border-white/10 pt-6" data-delivery>
              <p className="text-xs font-medium tracking-[0.22em] text-mist uppercase">{s.overview.estimated}</p>
              <p className="title-caps t-sub mt-3 tracking-[0.1em] text-white">{when}</p>
            </div>
          ) : null}
          {unread > 0 ? (
            <Link to={base + "/messages"} className="inline-flex min-h-11 items-center gap-2 text-base text-white hover:text-rose-light" data-unread={unread}>
              <MessageCircle className="size-4 text-rose-light" aria-hidden="true" /> {w.dashboard.unread(unread)}
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-16 lg:mt-20">
        <SectionHead eyebrow="" title={s.overview.progress} />
        <ol className="mt-10 grid lg:grid-cols-10 lg:gap-0" data-steps data-step-reached={p.step}>
          {p.steps.map((st, i) => {
            const last = i === p.steps.length - 1;
            const f = st.state !== "pending" ? photoOf(st.index) : null;
            const src = f ? (f.kind === "image" ? f.url : (f.poster ?? null)) : null;
            return (
              <li key={st.index} className="flex gap-5 lg:flex-col lg:gap-4" data-step={st.index} data-state={st.state} aria-current={st.state === "current" ? "step" : undefined}>
                <span className="flex flex-col items-center lg:flex-row" aria-hidden="true">
                  <span
                    className={
                      "flex size-5 shrink-0 items-center justify-center rounded-full border " +
                      (st.state === "done" ? "border-rose-light bg-rose-light text-ink" : st.state === "current" ? "space-pulse border-rose-light" : "border-white/25")
                    }
                  >
                    {st.state === "done" ? <Check className="size-3" strokeWidth={2.5} /> : st.state === "current" ? <span className="size-2 rounded-full bg-rose-light" /> : null}
                  </span>
                  {!last ? (
                    <span className="relative my-2 w-px flex-1 bg-white/12 lg:mx-2 lg:my-0 lg:h-px lg:w-auto">
                      {st.state === "done" ? <span className="space-line absolute inset-0 bg-rose-gold" style={{ animationDelay: i * 90 + "ms" }} /> : null}
                    </span>
                  ) : null}
                </span>
                <div className={"min-w-0 lg:pe-3 " + (!last ? "pb-8 lg:pb-0" : "")}>
                  <p className={"text-xs font-medium tracking-[0.2em] uppercase " + (st.state === "pending" ? "text-white/45" : "text-rose-light")}>
                    <span className="tabular-nums">{String(st.index + 1).padStart(2, "0")}</span>
                    <span className="mx-1.5 opacity-60 lg:hidden">·</span>
                    <span className="lg:hidden">{w.making.state[st.state]}</span>
                  </p>
                  <h3 className={"title-caps mt-2 text-base leading-snug break-words lg:text-[0.8125rem] lg:tracking-[0.08em] " + (st.state === "current" ? "text-white" : st.state === "done" ? "text-bone" : "text-white/50")}>{w.making.steps[st.index] ?? st.label}</h3>
                  {st.updatedAt ? <p className="mt-1 text-sm text-mist">{day(st.updatedAt, intl, "short")}</p> : null}
                  {src ? (
                    <Link to={base + "/making?step=" + st.index} className="mt-3 block aspect-square w-24 overflow-hidden border border-white/10 lg:w-full" data-step-photo={st.index} aria-label={s.overview.stepPhoto(w.making.steps[st.index] ?? st.label)}>
                      <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
                    </Link>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {p.concepts && p.concepts.length > 0 ? (
        <div className="mt-16 border-t border-white/10 pt-14 lg:mt-20" data-concepts>
          <SectionHead eyebrow="" title={s.overview.concepts} />
          <p className="mt-4 max-w-2xl text-base text-bone">{t.studio.notice}</p>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {p.concepts.map((c) => (
              <li key={c.id} data-concept={c.id}>
                <span className="relative block aspect-square overflow-hidden border border-white/10 bg-ink-soft">
                  <img src={c.url} alt={t.studio.alt(c.prompt)} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  <span className="absolute start-2 top-2 bg-ink/75 px-2 py-1 text-xs tracking-[0.08em] text-white backdrop-blur-sm">{t.studio.aiLabel}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
