/*
 * « Le Salon », the first room of the client space (19/12/2026, direction B, « la conversation au centre »): « Welcome back,
 * <first name> », and beside it each commission as a large panel you see before you read: its title, its 3D turning slowly (else
 * its image), the ten segments, « 6 / 10 Step », the name of the step and its sentence, the one amount that remains to pay, then
 * ONE thing expected of him and its button. Under the welcome, the latest message of the conversation, the quick replies and the
 * field: a message written here goes to the conversation of that commission. None yet: an invitation to begin a creation
 * (WhatsApp). Further down, the latest photos and films of the atelier, then the doors: The Art of Setting, From the Atelier, the
 * Inspiration Board.
 */
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useLocation } from "react-router";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import Logo from "@/components/Logo";
import { MediaView } from "@/components/Media";
import { NeedCapsule, Segments, WhereLine } from "@/components/atelier/commission/Where";
import { Composer, HOUSE } from "@/components/atelier/project/Messages";
import { Skel, useSpace } from "@/components/atelier/space/Shell";
import { Msg } from "@/components/atelier/ui";
import { ART_OF_SETTING_TITLE, SETTINGS, macroOf } from "@/data/artOfSetting";
import type { MediaItem } from "@/data/types";
import { Link, useContentText, useI18n } from "@/i18n";
import { day } from "@/lib/atelier";
import { bareTitle, columnsOf, type CommissionState } from "@/lib/commission";
import { firstName, salon as fetchSalon, useSpaceCatalogue, type Salon as SalonData, type SalonCard } from "@/lib/space";
import { waLink } from "@/lib/site";
import { Jewel3D } from "@/viewer";
import { keepDot } from "@/lib/pieceName";
import "@/styles/space-1812.css";
import "@/styles/space-1912.css";

const STEPS = 10;
const TAB_OF: Record<string, string> = { approve: "design", accept: "quotation", pay: "quotation", read: "messages" };

/** A phone (under 768 px): the card says its step on one line and keeps its button; the field rests at the foot of the screen. */
function subscribePhone(cb: () => void) {
  const m = window.matchMedia("(max-width: 767px)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function usePhone(): boolean {
  return useSyncExternalStore(subscribePhone, () => window.matchMedia("(max-width: 767px)").matches, () => false);
}

export default function Salon() {
  const { t } = useI18n();
  const w = t.privateAtelier;
  const { me, setFootBar } = useSpace();
  const [data, setData] = useState<SalonData | null>(null);
  const [failed, setFailed] = useState(false);
  const notice = (useLocation().state as { notice?: string } | null)?.notice;
  const phone = usePhone();

  const load = useCallback(async () => {
    const a = await fetchSalon();
    if (a.state === "ok") setData(a);
    else setFailed(true);
  }, []);
  useEffect(() => {
    // A load from the server: its state is set when the answer comes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const cards = useMemo(() => data?.cards ?? [], [data]);
  // The latest message of his commissions (the newest first), its field under it.
  const talk = useMemo(() => [...cards].filter((c) => c.lastMessage).sort((a, b) => (b.lastMessage!.at ?? "").localeCompare(a.lastMessage!.at ?? ""))[0] ?? cards[0] ?? null, [cards]);

  // A field to write to Berete on the Salon: no bubble of WhatsApp over it (WhatsApp stands in the head of each conversation).
  const writing = cards.length > 0;
  useEffect(() => {
    setFootBar(writing);
    return () => setFootBar(false);
  }, [writing, setFootBar]);

  return (
    <section className="wrap pt-5 lg:pt-8" data-salon data-atelier-space>
      <div className={"salon-top " + (cards.length > 0 ? "salon-top-cards" : "")} data-salon-first>
        <div className="salon-side">
          <header data-salon-header>
            <h1 className="salon-welcome" data-salon-welcome>
              {w.space.salon.welcome(firstName(me.name))}
            </h1>
            {me.demo ? (
              <p className="mt-3 text-base text-bone" data-demo-note>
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

          {/* A computer: the latest message and the field under the welcome. */}
          {talk && !phone ? <SalonTalk card={talk} several={cards.length > 1} onSent={load} /> : null}
        </div>

        <div className="grid content-start gap-5" data-atelier-projects>
          {failed ? (
            <Msg tone="error">{w.error}</Msg>
          ) : data === null ? (
            <Skel className="aspect-[4/5] w-full rounded-[28px] sm:aspect-[16/11]" />
          ) : cards.length === 0 ? (
            <Begin />
          ) : (
            cards.map((c, i) => <CommissionCard key={c.id} card={c} first={i === 0} phone={phone} />)
          )}
        </div>

        {/* A phone: the latest message under the card, the field at the foot of the screen. */}
        {talk && phone ? <SalonTalk card={talk} several={cards.length > 1} onSent={load} /> : null}
      </div>

      {cards.length > 0 ? <News cards={cards} /> : null}

      <Doors inspiration={Boolean(me.features?.inspiration)} />
    </section>
  );
}

/* ---------- The latest message and the field ---------- */

function SalonTalk({ card, several, onSent }: { card: SalonCard; several: boolean; onSent: () => Promise<void> }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const m = card.lastMessage ?? null;
  const hasAction = Boolean(card.state && columnsOf(card.state, w.commission, w.making.steps, { money: () => "", day: () => "" }).needed.some((n) => n.kind !== "read"));
  return (
    <div className="salon-talk" data-salon-message={card.id}>
      {m ? (
        <>
          <p className="text-base text-mist">
            {(m.author === "house" ? HOUSE : w.messages.you) + " · " + day(m.at, intl, "short").replace(/\s*\d{4}$/, "")}
            {several ? " · " + keepDot(bareTitle(card.title)) : ""}
          </p>
          <div className={"bubble mt-3 " + (m.author === "house" ? "bubble-house" : "bubble-client ms-auto")} dir="auto" data-salon-last={m.author}>
            <p className={"line-clamp-4 " + (m.read ? "" : "text-white")}>{m.body || "…"}</p>
          </div>
        </>
      ) : null}
      <div className="salon-field mt-3">
        <Composer projectId={card.id} onChanged={onSent} onOut={() => window.location.reload()} quiet={hasAction} id={"salon-field-" + card.id} />
      </div>
      <Link to={"/vip/project/" + card.id + "/messages"} className="mt-4 inline-flex min-h-11 items-center gap-2 text-base text-white transition-colors hover:text-[var(--champagne)] max-md:hidden" data-salon-reply>
        {w.space.salon.open} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
      </Link>
    </div>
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

function CommissionCard({ card, first, phone }: { card: SalonCard; first: boolean; phone: boolean }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.space.salon;
  const c = w.commission;
  const base = "/vip/project/" + card.id;
  const poster = card.model?.poster ?? null;
  // One 3D on the Salon: the first commission's; the others show their image.
  const visual = first && card.model ? "3d" : poster ? "poster" : card.photo ? "photo" : "none";
  const state: CommissionState | null = card.state ?? null;
  const stepLine = card.step >= 0 ? s.stepOf(card.step + 1, STEPS) + " · " + (w.making.steps[card.step] ?? "") : s.preparing;
  const need = useMemo(() => (state ? (columnsOf(state, c, w.making.steps, { money: () => "", day: (d) => day(d, intl, "short") }).needed[0] ?? null) : null), [state, c, w.making.steps, intl]);
  const action = (kind: string, label: string) => (
    <Link to={base + "/" + TAB_OF[kind]} className={(first ? "btn-primary" : "btn-line") + " need-button"} data-salon-action={kind}>
      {label}
    </Link>
  );

  return (
    <div className="grid gap-4" data-salon-card={card.id} data-project-link={card.id} data-step={card.step}>
      <article className="piece-panel salon-card">
        <h2 className="salon-card-title">
          <Link to={base} className="transition-colors hover:text-[var(--champagne)]" data-salon-open>
            {keepDot(bareTitle(card.title))}
          </Link>
          {card.demo ? (
            <span className="demo-pill ms-3 inline-block translate-y-[-0.2em] rounded-full bg-white/[0.07] px-3 py-1 align-middle font-sans text-xs font-semibold tracking-[0.2em] text-bone" data-demo-badge>
              {w.space.demo}
            </span>
          ) : null}
        </h2>
        <Link to={base} tabIndex={-1} aria-hidden="true" className="salon-visual" data-salon-visual={visual}>
          {visual === "3d" && card.model ? (
            <span className="absolute inset-0">
              <Jewel3D model={card.model} words={t.viewer} bare alone autoRotate fill={0.96} className="h-full" />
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
        </Link>
        {state ? (
          phone ? (
            <div className="px-[1.125rem] pb-[1.125rem]">
              <p className="text-base text-mist" data-salon-step>
                {stepLine}
              </p>
              <div className="mt-3">
                <Segments state={state} />
              </div>
              {need && need.kind !== "read" ? <div className="mt-4 grid" data-salon-next={need.kind}>{action(need.kind, c.buttons[need.kind])}</div> : null}
            </div>
          ) : (
            <div className="piece-where">
              <Segments state={state} />
              <WhereLine state={state} />
            </div>
          )
        ) : (
          <p className="px-6 pb-6 text-base text-bone sm:px-8" data-salon-step>
            {stepLine}
          </p>
        )}
      </article>
      {state && !phone ? (
        <div data-salon-next={need?.kind ?? (card.production ? "artisans" : "waiting")}>
          <NeedCapsule state={state} production={card.production} action={(n) => action(n.kind, c.buttons[n.kind])} />
        </div>
      ) : null}
    </div>
  );
}

/* ---------- The news ---------- */

function News({ cards }: { cards: SalonCard[] }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const s = w.commission.salon;
  const media = cards.flatMap((c) => (c.media ?? []).map((f) => ({ card: c, f }))).slice(0, 6);
  if (media.length === 0) return null;
  return (
    <section className="mt-14 lg:mt-20" aria-labelledby="salon-news" data-salon-news>
      <h2 id="salon-news" className="sp-h2">
        {s.photos}
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" data-salon-photos>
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
              {typeof f.step === "number" && f.step >= 0 ? <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2.5 text-base text-white">{w.making.steps[f.step]}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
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
