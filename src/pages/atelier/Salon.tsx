/*
 * « Le Salon » (15/12/2026), the first room of the client space: « Welcome back » and the mark of the house, then a large card
 * for each commission (its 3D turning slowly, else the last photo of the atelier; its name; the step reached and its day; a
 * discreet gauge over the ten steps; the delivery window only when the house set it), the one next step for him (or « Your piece
 * is in the hands of our artisans »), the latest moment of the atelier and the messages unread. Then the doors: The Art of Setting,
 * From the Atelier, the Inspiration Board.
 */
import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";
import { MediaView } from "@/components/Media";
import { Skel, useSpace } from "@/components/atelier/space/Shell";
import { Msg } from "@/components/atelier/ui";
import { ART_OF_SETTING_TITLE, SETTINGS, macroOf } from "@/data/artOfSetting";
import type { MediaItem } from "@/data/types";
import { Link, useContentText, useI18n } from "@/i18n";
import { day } from "@/lib/atelier";
import { firstName, salon as fetchSalon, useSpaceCatalogue, type Salon as SalonData, type SalonCard } from "@/lib/space";
import { Jewel3D } from "@/viewer";

const STEPS = 10;

export default function Salon() {
  const { t } = useI18n();
  const w = t.privateAtelier;
  const { me } = useSpace();
  const [data, setData] = useState<SalonData | null>(null);
  const [failed, setFailed] = useState(false);
  const notice = (useLocation().state as { notice?: string } | null)?.notice;

  useEffect(() => {
    let alive = true;
    void fetchSalon().then((a) => {
      if (!alive) return;
      if (a.state === "ok") setData(a);
      else setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="wrap pt-14 lg:pt-20" data-salon data-atelier-space>
      <header className="flex flex-col items-center text-center">
        <Logo variant="mark" position="center" className="h-12 w-16 sm:h-14 sm:w-20" />
        <p className="eyebrow mt-8">{w.eyebrow}</p>
        <h1 className="title-caps mt-4 t-hero tracking-[0.12em] break-words" data-salon-welcome>
          {w.space.salon.welcome(firstName(me.name))}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-bone">{w.space.salon.intro}</p>
        {me.demo ? <p className="mt-4 text-sm text-rose-light" data-demo-note>{w.space.demoNote}</p> : null}
      </header>

      {notice === "2fa-email" || notice === "2fa-app" ? (
        <p role="status" className="mx-auto mt-10 flex max-w-2xl items-start gap-3 border border-rose-light/30 px-5 py-4 text-base text-bone">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-rose-light" aria-hidden="true" />
          {notice === "2fa-email" ? w.dashboard.notice2faEmail : w.dashboard.notice2faApp}
        </p>
      ) : null}

      <div className="mt-14 grid gap-10 lg:mt-20 lg:gap-14" data-atelier-projects>
        {failed ? (
          <Msg tone="error">{w.error}</Msg>
        ) : data === null ? (
          <Skel className="aspect-[4/5] w-full sm:aspect-[16/9]" />
        ) : data.cards.length === 0 ? (
          <p className="piece-text mx-auto max-w-2xl text-center" data-empty>
            {w.dashboard.empty}
          </p>
        ) : (
          data.cards.map((c) => <CommissionCard key={c.id} card={c} />)
        )}
      </div>

      <Doors inspiration={Boolean(me.features?.inspiration)} />
    </section>
  );
}

/* ---------- A commission ---------- */

function CommissionCard({ card }: { card: SalonCard }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.space.salon;
  const base = "/vip/project/" + card.id;
  const stepName = card.step >= 0 ? (w.making.steps[card.step] ?? card.stepLabel ?? "") : s.preparing;
  const from = card.delivery?.from ?? null;
  const to = card.delivery?.to ?? null;
  const when = from && to && from !== to ? w.making.between(day(from, intl), day(to, intl)) : from || to ? w.making.on(day(from ?? to, intl)) : "";
  const nextLabel = card.next ? (card.next.kind === "read" ? s.next.read(card.unread) : s.next[card.next.kind]) : null;
  const m = card.moment;

  return (
    <article className="grid border border-white/10 bg-ink lg:grid-cols-12" data-salon-card={card.id} data-project-link={card.id} data-step={card.step}>
      {/* Its 3D, turning slowly; else the last photo of the atelier. */}
      <div className="relative aspect-[4/5] overflow-hidden bg-ink-soft sm:aspect-[4/3] lg:col-span-7 lg:aspect-auto lg:min-h-[32rem]" data-salon-visual={card.model ? "3d" : card.photo ? "photo" : "none"}>
        {card.model ? (
          <div className="absolute inset-0">
            <Jewel3D model={card.model} words={t.viewer} bare alone autoRotate className="h-full" />
          </div>
        ) : card.photo ? (
          <img src={card.photo.url} alt={s.photoAlt(card.title)} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Logo variant="mark" position="center" className="h-16 w-24 opacity-30" />
          </div>
        )}
        {card.demo ? <span className="absolute start-4 top-4 border border-rose-light/50 bg-ink/70 px-2 py-0.5 text-xs font-medium tracking-[0.2em] text-rose-light">{w.space.demo}</span> : null}
      </div>

      <div className="flex flex-col gap-8 p-6 sm:p-10 lg:col-span-5">
        <div>
          <p className="text-xs font-medium tracking-[0.22em] text-rose-light uppercase">{card.step >= 0 ? s.stepOf(card.step + 1, STEPS) : s.preparing}</p>
          <h2 className="title-caps mt-3 t-title tracking-[0.1em] break-words text-white">{card.title}</h2>
          {card.step >= 0 ? (
            <p className="mt-3 text-base text-bone">
              <span className="text-white">{stepName}</span>
              {card.stepAt ? <span className="text-mist"> · {s.since(day(card.stepAt, intl))}</span> : null}
            </p>
          ) : null}
          <Gauge reached={card.step} label={card.step >= 0 ? s.stepOf(card.step + 1, STEPS) : s.preparing} />
          {when ? (
            <p className="mt-5 text-sm text-mist" data-salon-delivery>
              <span className="text-xs font-medium tracking-[0.22em] text-mist uppercase">{w.making.delivery}</span>
              <span className="ms-3 text-base text-white">{when}</span>
            </p>
          ) : null}
        </div>

        <div className="border-t border-white/10 pt-6" data-salon-next={card.next?.kind ?? (card.production ? "artisans" : "waiting")}>
          <p className="text-xs font-medium tracking-[0.22em] text-mist uppercase">{s.nextTitle}</p>
          {card.next && nextLabel ? (
            <Link to={base + "/" + card.next.tab} className="btn-primary mt-4 w-full sm:w-auto" data-salon-action={card.next.kind}>
              {nextLabel}
            </Link>
          ) : (
            <p className="piece-text mt-3">{card.production ? s.artisans : s.waiting}</p>
          )}
        </div>

        {m && m.file ? (
          <Link to={base + "/making"} className="group flex items-center gap-4 border-t border-white/10 pt-6" data-salon-moment>
            <span className="relative block size-20 shrink-0 overflow-hidden bg-ink-soft">
              {m.file.kind === "image" ? (
                <img src={m.file.url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : m.file.poster ? (
                <img src={m.file.poster} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              ) : (
                <video src={m.file.url + "#t=0.1"} muted playsInline preload="metadata" className="h-full w-full object-cover" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-medium tracking-[0.22em] text-rose-light uppercase">{s.latest}</span>
              {m.note ? <span className="mt-1 line-clamp-2 block text-base text-bone" dir="auto">{m.note}</span> : null}
              {m.date ? <span className="mt-1 block text-sm text-mist">{day(m.date, intl)}</span> : null}
            </span>
          </Link>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          {card.unread > 0 ? (
            <Link to={base + "/messages"} className="inline-flex min-h-11 items-center gap-2 text-base text-white hover:text-rose-light" data-unread={card.unread}>
              <MessageCircle className="size-4 text-rose-light" aria-hidden="true" /> {w.dashboard.unread(card.unread)}
            </Link>
          ) : (
            <span />
          )}
          <Link to={base} className="btn-secondary" data-salon-open>
            {s.open} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Ten fine marks, the steps reached in rose gold, the step in progress breathing. */
export function Gauge({ reached, label }: { reached: number; label: string }) {
  return (
    <div className="mt-6 flex gap-1.5" role="img" aria-label={label} data-gauge data-reached={reached}>
      {Array.from({ length: STEPS }, (_, i) => (
        <span key={i} className={"h-[3px] flex-1 rounded-full " + (i < reached ? "bg-rose-light/80" : i === reached ? "space-pulse bg-rose-light" : "bg-white/12")} data-gauge-step={i} />
      ))}
    </div>
  );
}

/* ---------- The doors ---------- */

function Doors({ inspiration }: { inspiration: boolean }) {
  const { t } = useI18n();
  const tc = useContentText();
  const w = t.privateAtelier.space;
  const cat = useSpaceCatalogue();
  const macro = cat ? macroOf(SETTINGS[0]!, cat.localized.pieces) : undefined;
  const piece = cat?.localized.pieces.find((p) => p.featured) ?? cat?.localized.pieces[0];
  const doors: { to: string; title: string; line: string; item?: MediaItem; key: string }[] = [
    { to: "/vip/art-of-setting", title: tc(ART_OF_SETTING_TITLE), line: w.salon.settingsDoor, item: macro, key: "settings" },
    { to: "/vip/from-the-atelier", title: w.nav.atelier, line: w.salon.atelierDoor, item: piece?.cover, key: "atelier" },
    ...(inspiration ? [{ to: "/vip/inspiration", title: w.nav.inspiration, line: w.salon.inspirationDoor, key: "inspiration" }] : []),
  ];
  return (
    <nav className={"mt-20 grid gap-6 border-t border-white/10 pt-14 lg:mt-28 " + (doors.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")} aria-label={t.privateAtelier.space.nav.menu} data-salon-doors>
      {doors.map((d) => (
        <Link key={d.key} to={d.to} className="group block" data-salon-door={d.key}>
          <span className="relative block aspect-[16/10] overflow-hidden border border-white/10 bg-ink-soft transition-colors duration-500 group-hover:border-rose-light/50">
            {d.item ? (
              <span className="absolute inset-0 opacity-85 transition-transform duration-[1200ms] group-hover:scale-[1.03]">
                <MediaView item={d.item} alt="" fit="cover" sizes="(max-width: 767px) 92vw, 32vw" frame={16 / 10} />
              </span>
            ) : (
              <span className="absolute inset-0 flex items-center justify-center">
                <Logo variant="mark" position="center" className="h-14 w-20 opacity-40" />
              </span>
            )}
          </span>
          <span className="title-caps mt-5 block t-sub tracking-[0.12em] text-white transition-colors group-hover:text-rose-light">{d.title}</span>
          <span className="mt-2 block text-base text-bone">{d.line}</span>
        </Link>
      ))}
    </nav>
  );
}
