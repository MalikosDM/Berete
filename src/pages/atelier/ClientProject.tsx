/*
 * A commission in The Private Atelier (/vip/project/<id>/<tab>, data-client-project), in tabs since 15/12/2026: Overview, Design,
 * Quotation & Payment, The Making, Messages, Documents, each at its own address (back, reload and a link from an e-mail land on
 * the same tab). On a computer the tabs stand in a thin column on the side; on a phone in a bar fixed at the foot, for the thumb.
 * A rose gold dot marks a tab where something waits for him (an action, a message, news of the bell); opening the tab reads it.
 * Only what Berete published for him. Back from the page of Stripe (?payment=done) the page reads the commission every 3 seconds
 * for a minute, until the payment shows as received (?payment=cancelled: a calm word).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useSearchParams } from "react-router";
import { ArrowLeft, Box, ChevronRight, FileText, Gem, Hammer, MessageCircle, Receipt } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import { SpaceGate, Skel, useSpace } from "@/components/atelier/space/Shell";
import { Msg, WhatsAppLink } from "@/components/atelier/ui";
import { DesignSection } from "@/components/atelier/project/Design";
import { DocumentsSection } from "@/components/atelier/project/Documents";
import { MakingSection } from "@/components/atelier/project/Making";
import { MessagesSection } from "@/components/atelier/project/Messages";
import { Moments } from "@/components/atelier/project/Moments";
import { OverviewSection } from "@/components/atelier/project/Overview";
import { PaymentSection, type Return } from "@/components/atelier/project/Payment";
import { QuoteSection } from "@/components/atelier/project/Quote";
import { Link, useI18n } from "@/i18n";
import { markRead, project as fetchProject, type Project } from "@/lib/atelier";
import { notifications, noticesChanged, readNotices, tabOf, TABS, type Tab } from "@/lib/space";
import { keepDot } from "@/lib/pieceName";
import { waLink } from "@/lib/site";

type State = { s: "loading" } | { s: "ok"; p: Project } | { s: "out" } | { s: "missing" } | { s: "error" };

const POLL_MS = 3000;
const POLL_FOR_MS = 60_000;
/** A payment received this recently counts as the one he just made (the notification of Stripe may come before the page). */
const RECENT_MS = 30 * 60_000;

const ICONS: Record<Tab, typeof Gem> = { overview: Gem, design: Box, quotation: Receipt, making: Hammer, messages: MessageCircle, documents: FileText };

export default function ClientProject() {
  return (
    <SpaceGate area="project">
      <ProjectRoom />
    </SpaceGate>
  );
}

function ProjectRoom() {
  const { id = "", tab: tabParam } = useParams();
  const tab = tabOf(tabParam);
  const { t } = useI18n();
  const w = t.privateAtelier;
  const { setFootBar, refresh: refreshMe } = useSpace();
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState<State>({ s: "loading" });
  const back = params.get("payment");
  const [returned, setReturned] = useState<Return>(back === "done" ? { kind: "done", confirmed: false, slow: false } : back === "cancelled" ? { kind: "cancelled" } : null);
  // The tabs where news of the bell waits for him (a moment of the atelier, a document…).
  const [noticed, setNoticed] = useState<Set<string>>(new Set());
  const top = useRef<HTMLDivElement>(null);

  const load = useCallback(async (): Promise<Project | null> => {
    const a = await fetchProject(id);
    if (a.state === "ok") {
      setState({ s: "ok", p: a.project });
      return a.project;
    }
    setState(a.state === "out" ? { s: "out" } : a.state === "missing" ? { s: "missing" } : { s: "error" });
    return null;
  }, [id]);

  const reload = useCallback(async () => {
    await load();
  }, [load]);

  useEffect(() => {
    // A load from the server: its state is set when the answer comes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // The session is over: the gate shows the door again.
  useEffect(() => {
    if (state.s === "out") void refreshMe();
  }, [state.s, refreshMe]);

  // The bar of the tabs at the foot of a phone (WhatsApp then stands above it).
  useEffect(() => {
    setFootBar(true);
    return () => setFootBar(false);
  }, [setFootBar]);

  // The news of the bell, tab by tab, for this commission.
  const readBell = useCallback(async () => {
    const a = await notifications();
    if (a.state === "ok") setNoticed(new Set(a.items.filter((n) => !n.read && n.projectId === id).map((n) => n.tab)));
  }, [id]);
  useEffect(() => {
    // A load from the server: its state is set when the answer comes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void readBell();
  }, [readBell]);

  // Opening a tab reads what waited there: its news, and the messages of the house on the tab Messages.
  const loaded = state.s === "ok";
  useEffect(() => {
    if (!loaded) return;
    let alive = true;
    void (async () => {
      const p = state.s === "ok" ? state.p : null;
      let changed = false;
      if (noticed.has(tab)) {
        await readNotices({ projectId: id, tab });
        changed = true;
      }
      if (tab === "messages" && p?.thread.some((m) => m.type === "message" && m.author === "house" && !m.readAt)) {
        await markRead(id);
        changed = true;
      }
      if (alive && changed) {
        noticesChanged();
        await Promise.all([readBell(), tab === "messages" ? load() : Promise.resolve(null)]);
      }
    })();
    return () => {
      alive = false;
    };
    // Once per tab opened (the state of the commission read inside).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, loaded, id]);

  // A new tab starts at the top of the commission (when the page had gone further down).
  const firstTab = useRef(true);
  useEffect(() => {
    if (firstTab.current) {
      firstTab.current = false;
      return;
    }
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }, [tab]);

  // Back from Stripe: the payment confirmed only by its notification; the page asks every 3 s, a minute at most.
  const polling = returned?.kind === "done" && !returned.confirmed;
  useEffect(() => {
    if (!polling) return undefined;
    const started = Date.now();
    let stopped = false;
    let timer = 0;
    const paidRecently = (p: Project) => p.payments.some((x) => x.status === "paid" && x.paidAt && Date.now() - new Date(x.paidAt).getTime() < RECENT_MS);
    const tick = async () => {
      const p = await load();
      if (stopped) return;
      if (p && paidRecently(p)) {
        setReturned({ kind: "done", confirmed: true, slow: false });
        return;
      }
      if (Date.now() - started >= POLL_FOR_MS) {
        setReturned({ kind: "done", confirmed: false, slow: true });
        return;
      }
      timer = window.setTimeout(() => void tick(), POLL_MS);
    };
    timer = window.setTimeout(() => void tick(), 0);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [polling, load]);

  // The word of the return stays on the page, the address loses its ?payment= (a reload does not wait again).
  useEffect(() => {
    if (!back || polling) return;
    const next = new URLSearchParams(params);
    next.delete("payment");
    setParams(next, { replace: true });
  }, [back, polling, params, setParams]);

  const dots = useMemo(() => {
    const p = state.s === "ok" ? state.p : null;
    const set = new Set<Tab>();
    if (p?.pending?.design) set.add("design");
    if (p?.pending?.quotation) set.add("quotation");
    if (p?.pending?.messages) set.add("messages");
    for (const n of noticed) if ((TABS as readonly string[]).includes(n) && n !== tab) set.add(n as Tab);
    if (tab === "messages") set.delete("messages");
    return set;
  }, [state, noticed, tab]);

  if (state.s === "loading") {
    return (
      <div className="wrap pt-6" data-client-project-loading>
        <Skel className="h-10 w-2/3 max-w-lg" />
        <div className="mt-10 grid gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14">
          <Skel className="hidden h-72 lg:block" />
          <Skel className="aspect-[4/5] w-full sm:aspect-[16/9]" />
        </div>
      </div>
    );
  }

  if (state.s === "out") return null;

  if (state.s === "missing" || state.s === "error") {
    return (
      <section className="mx-auto max-w-xl px-5 pt-14 pb-24 sm:px-8" data-client-project-missing>
        <p className="eyebrow">{w.eyebrow}</p>
        <Msg tone="error" className="mt-6">
          {state.s === "missing" ? w.project.missing : w.error}
        </Msg>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          {state.s === "error" ? (
            <button type="button" onClick={() => void reload()} className="btn-primary">
              {w.retry}
            </button>
          ) : null}
          <Link to="/vip" className="btn-quiet" data-back>
            <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" /> {w.space.nav.salon}
          </Link>
        </div>
      </section>
    );
  }

  const p = state.p;
  const out = () => setState({ s: "out" });
  const href = (to: Tab) => "/vip/project/" + p.id + (to === "overview" ? "" : "/" + to);

  return (
    <div ref={top} className="wrap scroll-mt-20 pt-3 lg:pt-6" data-client-project={p.id} data-tab={tab} data-demo={p.demo ? "true" : undefined}>
      {/* Where he is (16/12/2026): a thin line « The Salon › the commission », in place of a large button back to the Salon. On a
          phone, WhatsApp at its end (the bubble of the space is not drawn in a commission: it covered the page above the bar of
          the tabs); a computer keeps « WhatsApp the house » beside the name and the bubble in the corner. */}
      <div className="flex min-w-0 items-center gap-3" data-crumb-row>
        <nav aria-label={w.space.breadcrumb} className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase sm:text-sm" data-breadcrumb>
          <Link to="/vip" className="inline-flex min-h-11 shrink-0 items-center text-mist transition-colors hover:text-white" data-back>
            {w.space.nav.salon}
          </Link>
          <ChevronRight className="size-3.5 shrink-0 text-mist rtl:-scale-x-100" aria-hidden="true" />
          <span className="min-w-0 truncate text-white/80" aria-current="page">{p.title}</span>
          {p.demo ? <span className="ms-1 shrink-0 border border-rose-light/50 px-2 py-0.5 text-[0.6875rem] tracking-[0.2em] text-rose-light sm:hidden" data-demo-badge>{w.space.demo}</span> : null}
        </nav>
        <a
          href={waLink(w.whatsappProject(p.title))}
          target="_blank"
          rel="noreferrer"
          aria-label={w.whatsappHouse}
          title={w.whatsappHouse}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-rose-light/45 text-rose-light transition-colors hover:border-rose-light hover:text-white lg:hidden"
          data-crumb-whatsapp
        >
          <BrandIcon name="whatsapp" className="size-5" />
        </a>
      </div>
      <header className="mt-3 flex flex-col gap-5 lg:mt-5 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="title-caps min-w-0 text-[1.375rem] leading-tight tracking-[0.1em] text-balance break-words sm:text-[1.75rem] lg:t-title" data-project-title>{keepDot(p.title)}</h1>
        <WhatsAppLink message={w.whatsappProject(p.title)} className="btn-quiet hidden shrink-0 lg:inline-flex" data-project-whatsapp>
          {w.whatsappHouse}
        </WhatsAppLink>
      </header>

      <div className="mt-5 lg:mt-8 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14">
        {/* Computer: the tabs in a thin column, kept in view. */}
        <nav className="hidden lg:block" aria-label={w.space.tabs.label}>
          <ul className="sticky top-20 grid border-s border-white/10" data-tabs="side">
            {TABS.map((to) => {
              const on = to === tab;
              return (
                <li key={to}>
                  <Link
                    to={href(to)}
                    aria-current={on ? "page" : undefined}
                    data-tab-link={to}
                    data-tab-dot={dots.has(to) ? "true" : undefined}
                    className={"relative -ms-px flex min-h-12 items-center justify-between gap-3 border-s ps-5 pe-2 text-sm font-medium tracking-[0.16em] uppercase transition-colors " + (on ? "border-rose-light text-white" : "border-transparent text-mist hover:text-white")}
                  >
                    <span>{w.space.tabs[to]}</span>
                    {dots.has(to) ? (
                      <span className="size-2 shrink-0 rounded-full bg-rose-light" aria-hidden="true" title={w.space.tabs.action} />
                    ) : null}
                    {dots.has(to) ? <span className="sr-only">{w.space.tabs.action}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div key={tab} className="space-tab min-w-0" data-tab-panel={tab}>
          {tab === "overview" ? <OverviewSection p={p} /> : null}
          {tab === "design" ? <DesignSection p={p} onChanged={reload} onOut={out} /> : null}
          {tab === "quotation" ? (
            <>
              <QuoteSection p={p} onChanged={reload} onOut={out} />
              <PaymentSection p={p} returned={returned} onChanged={reload} onOut={out} />
            </>
          ) : null}
          {tab === "making" ? (
            <>
              <MakingSection p={p} />
              <Moments p={p} />
            </>
          ) : null}
          {tab === "messages" ? <MessagesSection p={p} onChanged={reload} onOut={out} /> : null}
          {tab === "documents" ? <DocumentsSection p={p} /> : null}
        </div>
      </div>

      {/* Phone: the tabs in a bar at the foot, for the thumb; the tab open says its name. Put in the body of the page: a
          parent that moves (an entrance) would carry it away from the foot of the screen. */}
      {createPortal(
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/12 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label={w.space.tabs.label}>
        <ul className="flex" data-tabs="bar">
          {TABS.map((to) => {
            const on = to === tab;
            const Icon = ICONS[to];
            return (
              <li key={to} className={on ? "min-w-0 flex-[2.6]" : "min-w-11 flex-1"}>
                <Link
                  to={href(to)}
                  aria-current={on ? "page" : undefined}
                  aria-label={on ? undefined : w.space.tabs[to] + (dots.has(to) ? ", " + w.space.tabs.action : "")}
                  data-tab-link={to}
                  data-tab-dot={dots.has(to) ? "true" : undefined}
                  className={"relative flex h-16 items-center justify-center gap-2 px-1 transition-colors " + (on ? "text-white" : "text-mist")}
                >
                  <span className="relative">
                    <Icon className={"size-5 " + (on ? "text-rose-light" : "")} aria-hidden="true" />
                    {dots.has(to) ? <span className="absolute -end-1 -top-1 size-2 rounded-full bg-rose-light" aria-hidden="true" /> : null}
                  </span>
                  {on ? <span className="truncate text-base">{w.space.tabs.short[to]}</span> : null}
                  {on ? <span className="absolute inset-x-3 top-0 h-px bg-rose-gold" aria-hidden="true" /> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>,
      document.body,
      )}
    </div>
  );
}
