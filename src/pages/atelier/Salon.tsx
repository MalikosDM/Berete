/*
 * « Le Salon », the first room of the client space (18/12/2026): « Welcome back, <first name> », then each commission as a large
 * card you see before you read (its 3D turning slowly, else its image), its sentence (where the piece stands, src/lib/commission.ts),
 * a small line of the ten steps and what is expected of him, its button in champagne. One commission: the card takes the whole
 * width; none: an invitation to begin a creation (WhatsApp). Then the news: the last message of each commission (a few words,
 * Reply) and the latest photos and films of the atelier. Then the doors, in images: The Art of Setting, From the Atelier, the
 * Inspiration Board.
 */
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { ArrowRight, MessageCircle, Play, ShieldCheck } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import Logo from "@/components/Logo";
import { MediaView } from "@/components/Media";
import { Skel, useSpace } from "@/components/atelier/space/Shell";
import { Msg } from "@/components/atelier/ui";
import { ART_OF_SETTING_TITLE, SETTINGS, macroOf } from "@/data/artOfSetting";
import type { MediaItem } from "@/data/types";
import { Link, useContentText, useI18n } from "@/i18n";
import { day, money } from "@/lib/atelier";
import { bareTitle, columnsOf, statusOf } from "@/lib/commission";
import { firstName, salon as fetchSalon, useSpaceCatalogue, type Salon as SalonData, type SalonCard } from "@/lib/space";
import { waLink } from "@/lib/site";
import { Jewel3D } from "@/viewer";
import { keepDot } from "@/lib/pieceName";
import "@/styles/space-1812.css";

const STEPS = 10;
const TAB_OF: Record<string, string> = { approve: "design", accept: "quotation", pay: "quotation", read: "messages" };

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

  const cards = data?.cards ?? [];

  return (
    <section className="wrap pt-6 lg:pt-8" data-salon data-atelier-space>
      <header className="max-w-3xl" data-salon-header>
        <p className="sp-label">{w.eyebrow}</p>
        <h1 className="sp-title mt-2" data-salon-welcome>
          {w.space.salon.welcome(firstName(me.name))}
        </h1>
        {me.demo ? (
          <p className="mt-2 text-base text-[var(--champagne)]" data-demo-note>
            {w.space.demoNote}
          </p>
        ) : null}
      </header>

      {notice === "2fa-email" || notice === "2fa-app" ? (
        <p role="status" className="sp-soft mt-6 flex max-w-2xl items-start gap-3 px-5 py-4 text-base text-bone">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[var(--champagne)]" aria-hidden="true" />
          {notice === "2fa-email" ? w.dashboard.notice2faEmail : w.dashboard.notice2faApp}
        </p>
      ) : null}

      <div className={"mt-6 grid gap-6 lg:mt-8 " + (cards.length > 1 ? "lg:grid-cols-2" : "")} data-atelier-projects>
        {failed ? (
          <Msg tone="error">{w.error}</Msg>
        ) : data === null ? (
          <Skel className="aspect-[4/5] w-full rounded-[28px] sm:aspect-[16/9]" />
        ) : cards.length === 0 ? (
          <Begin />
        ) : (
          cards.map((c, i) => <CommissionCard key={c.id} card={c} first={i === 0} wide={cards.length === 1} />)
        )}
      </div>

      {cards.length > 0 ? <News cards={cards} /> : null}

      <Doors inspiration={Boolean(me.features?.inspiration)} />
    </section>
  );
}

/* ---------- None yet: begin a creation ---------- */

function Begin() {
  const { t } = useI18n();
  const w = t.privateAtelier;
  const s = w.commission.salon;
  return (
    <div className="sp-card-lg flex flex-col items-start gap-5 px-6 py-10 sm:px-10 sm:py-14" data-empty data-salon-begin>
      <Logo variant="mark" className="h-10 w-14 opacity-90" />
      <h2 className="sp-title">{s.start}</h2>
      <p className="sp-text max-w-xl">{s.startText}</p>
      <p className="text-base text-mist">{w.dashboard.empty}</p>
      <a href={waLink(w.whatsappMessage)} target="_blank" rel="noreferrer" className="btn-primary" data-salon-start>
        <BrandIcon name="whatsapp" className="size-4" /> {s.startButton}
      </a>
    </div>
  );
}

/* ---------- A commission ---------- */

function CommissionCard({ card, first, wide }: { card: SalonCard; first: boolean; wide: boolean }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.space.salon;
  const c = w.commission;
  const base = "/vip/project/" + card.id;
  const sentence = card.state ? statusOf(card.state, c) : card.step >= 0 ? (w.making.steps[card.step] ?? "") : s.preparing;
  const need = useMemo(
    () => (card.state ? (columnsOf(card.state, c, w.making.steps, { money: (x, cur) => money(x, cur, intl), day: (d) => day(d, intl, "short") }).needed[0] ?? null) : null),
    [card.state, c, w.making.steps, intl],
  );
  const poster = card.model?.poster ?? null;
  // One 3D on the Salon: the first commission's; the others show their image.
  const visual = first && card.model ? "3d" : poster ? "poster" : card.photo ? "photo" : "none";
  const stepLine = card.step >= 0 ? s.stepOf(card.step + 1, STEPS) + " · " + (w.making.steps[card.step] ?? "") : s.preparing;

  return (
    <article className={"sp-card-lg grid overflow-hidden " + (wide ? "lg:grid-cols-12" : "")} data-salon-card={card.id} data-project-link={card.id} data-step={card.step}>
      <Link
        to={base}
        tabIndex={-1}
        aria-hidden="true"
        className={"relative block aspect-[4/5] overflow-hidden bg-[radial-gradient(70%_70%_at_50%_45%,rgb(255_240_228/0.07),transparent_70%)] sm:aspect-[4/3] " + (wide ? "lg:col-span-7 lg:aspect-auto lg:min-h-[26rem]" : "")}
        data-salon-visual={visual}
      >
        {visual === "3d" && card.model ? (
          <span className="absolute inset-0">
            <Jewel3D model={card.model} words={t.viewer} bare alone autoRotate className="h-full" />
          </span>
        ) : visual === "poster" && poster ? (
          <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-6" />
        ) : visual === "photo" && card.photo ? (
          <img src={card.photo.url} alt={s.photoAlt(card.title)} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center">
            <Logo variant="mark" position="center" className="h-16 w-24 opacity-30" />
          </span>
        )}
        {card.demo ? (
          <span className="absolute start-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-[var(--champagne)] backdrop-blur-sm" data-demo-badge>
            {w.space.demo}
          </span>
        ) : null}
      </Link>

      <div className={"flex flex-col gap-5 p-6 sm:p-8 " + (wide ? "lg:col-span-5" : "")}>
        <div>
          <h2 className="font-display text-[1.75rem] leading-tight text-white sm:text-[2rem]">{keepDot(bareTitle(card.title))}</h2>
          <p className="mt-3 font-display text-xl leading-snug text-bone" data-salon-status>
            {sentence}
          </p>
          <MiniRail reached={card.step} label={stepLine} />
          <p className="mt-2 text-sm text-mist">
            {stepLine}
            {card.stepAt ? " · " + s.since(day(card.stepAt, intl, "short")) : ""}
          </p>
        </div>

        <div className={"rounded-2xl px-5 py-4 " + (need ? "bg-[color-mix(in_srgb,var(--champagne)_12%,transparent)]" : "bg-white/[0.03]")} data-salon-next={need?.kind ?? (card.production ? "artisans" : "waiting")}>
          <p className={"sp-label " + (need ? "!text-[var(--champagne)]" : "")}>{c.columns.needed}</p>
          {need ? (
            <>
              <p className="mt-1.5 text-base text-white">{need.text}</p>
              <Link to={base + "/" + TAB_OF[need.kind]} className={(first ? "btn-primary" : "btn-line") + " mt-3 w-full sm:w-auto"} data-salon-action={need.kind}>
                {c.buttons[need.kind]}
              </Link>
            </>
          ) : (
            <p className="sp-text mt-1.5">{card.production ? s.artisans : c.nothing}</p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          {card.unread > 0 ? (
            <Link to={base + "/messages"} className="inline-flex min-h-11 items-center gap-2 text-base text-white hover:text-[var(--champagne)]" data-unread={card.unread}>
              <MessageCircle className="size-4 text-[var(--champagne)]" aria-hidden="true" /> {w.dashboard.unread(card.unread)}
            </Link>
          ) : (
            <span />
          )}
          <Link to={base} className="btn-quiet" data-salon-open>
            {s.open} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** The ten steps in small: done filled, the current in champagne. */
function MiniRail({ reached, label }: { reached: number; label: string }) {
  return (
    <div className="mt-5 flex items-center gap-1.5" role="img" aria-label={label} data-gauge data-reached={reached}>
      {Array.from({ length: STEPS }, (_, i) => (
        <span
          key={i}
          className={"h-1.5 flex-1 rounded-full " + (i < reached ? "bg-bone/70" : i === reached ? "bg-[var(--champagne)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--champagne)_22%,transparent)]" : "bg-white/10")}
          data-gauge-step={i}
        />
      ))}
    </div>
  );
}

/* ---------- The news ---------- */

function News({ cards }: { cards: SalonCard[] }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.commission.salon;
  const messages = cards.filter((c) => c.lastMessage).map((c) => ({ card: c, m: c.lastMessage! }));
  const media = cards.flatMap((c) => (c.media ?? []).map((f) => ({ card: c, f }))).slice(0, 6);
  if (messages.length === 0 && media.length === 0) return null;
  return (
    <section className="mt-12 lg:mt-16" aria-labelledby="salon-news" data-salon-news>
      <h2 id="salon-news" className="sp-h2">
        {s.news}
      </h2>
      <div className={"mt-5 grid gap-6 " + (messages.length > 0 && media.length > 0 ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "")}>
        {messages.length > 0 ? (
          <div className="grid content-start gap-3">
            <p className="sp-label">{s.lastMessage}</p>
            {messages.map(({ card, m }) => (
              <div key={card.id} className="sp-card p-5" data-salon-message={card.id}>
                <p className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-mist">
                  <span className="font-semibold tracking-[0.14em] text-bone">{m.author === "house" ? w.messages.house : w.messages.you}</span>
                  <time dateTime={m.at}>{day(m.at, intl, "short")}</time>
                </p>
                {cards.length > 1 ? <p className="mt-1 text-sm text-mist">{keepDot(bareTitle(card.title))}</p> : null}
                <p className={"mt-2 line-clamp-3 text-base leading-relaxed " + (m.read ? "text-bone" : "text-white")} dir="auto">
                  {m.body || "…"}
                </p>
                <Link to={"/vip/project/" + card.id + "/messages"} className="btn-line mt-4" data-salon-reply>
                  <MessageCircle className="size-4" aria-hidden="true" /> {s.reply}
                </Link>
              </div>
            ))}
          </div>
        ) : null}
        {media.length > 0 ? (
          <div className="min-w-0">
            <p className="sp-label">{s.photos}</p>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3" data-salon-photos>
              {media.map(({ card, f }) => (
                <li key={f.id}>
                  <Link to={"/vip/project/" + card.id + "/making"} className="group relative block aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-[var(--sp-raise)]" data-salon-moment>
                    {f.kind === "image" ? (
                      <img src={f.url} alt={w.journal.photoAlt(day(f.date, intl))} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    ) : f.poster ? (
                      <img src={f.poster} alt={w.journal.videoAlt(day(f.date, intl))} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    ) : (
                      <video src={f.url + "#t=0.1"} muted playsInline preload="metadata" className="h-full w-full object-cover" aria-label={w.journal.videoAlt(day(f.date, intl))} />
                    )}
                    {f.kind === "video" ? <Play className="absolute start-3 top-3 size-4 text-white/85" aria-hidden="true" /> : null}
                    {typeof f.step === "number" && f.step >= 0 ? <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2.5 text-sm text-white">{w.making.steps[f.step]}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ---------- The doors ---------- */

function Doors({ inspiration }: { inspiration: boolean }) {
  const { t } = useI18n();
  const tc = useContentText();
  const w = t.privateAtelier.space;
  const cat = useSpaceCatalogue();
  const macro = cat ? macroOf(SETTINGS[0]!, cat.localized.pieces) : undefined;
  const pieces = cat?.localized.pieces ?? [];
  const piece = pieces.find((p) => p.featured) ?? pieces[0];
  const third = pieces.find((p) => p !== piece && p.cover);
  const doors: { to: string; title: string; line: string; item?: MediaItem; key: string }[] = [
    { to: "/vip/art-of-setting", title: tc(ART_OF_SETTING_TITLE), line: w.salon.settingsDoor, item: macro, key: "settings" },
    { to: "/vip/from-the-atelier", title: w.nav.atelier, line: w.salon.atelierDoor, item: piece?.cover, key: "atelier" },
    ...(inspiration ? [{ to: "/vip/inspiration", title: w.nav.inspiration, line: w.salon.inspirationDoor, item: third?.cover, key: "inspiration" }] : []),
  ];
  return (
    <nav className={"mt-12 grid gap-5 lg:mt-16 " + (doors.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")} aria-label={t.privateAtelier.space.nav.menu} data-salon-doors>
      {doors.map((d) => (
        <Link key={d.key} to={d.to} className="group relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-[var(--sp-raise)] shadow-[var(--sp-shadow)] sm:aspect-[16/11] md:aspect-[4/5] lg:aspect-[16/12]" data-salon-door={d.key}>
          {d.item ? (
            <span className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-[1.04]">
              <MediaView item={d.item} alt="" fit="cover" sizes="(max-width: 767px) 92vw, 32vw" frame={16 / 12} />
            </span>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center">
              <Logo variant="mark" position="center" className="h-14 w-20 opacity-40" />
            </span>
          )}
          <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_7_5/0.92)_8%,rgb(10_7_5/0.35)_55%,transparent)]" aria-hidden="true" />
          <span className="absolute inset-x-0 bottom-0 p-6">
            <span className="block font-display text-[1.75rem] leading-tight text-white transition-colors group-hover:text-[var(--champagne)]">{d.title}</span>
            <span className="mt-1.5 block text-base text-bone">{d.line}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
