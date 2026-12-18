/*
 * A commission in The Private Atelier (/vip/project/<id>, data-client-project), on ONE page since 18/12/2026 (prompt of Malik
 * « refonte de l'expérience »): opening it, he sees in one look, without a click nor a scroll, where his piece is, what is done,
 * what comes next, what is expected of him, and he can write to Berete at once.
 *
 *   Computer (1200 px and more): on the left (about 60 %) the piece in 3D, large, with no frame; under it its sentence, the ten
 *   steps and three short columns (Done, Next, We need from you); on the right (40 %) the conversation, always in view, its
 *   thread scrolling by itself. Further down: the design (its versions), the quotation and the payment, the journal of the
 *   atelier, the documents.
 *   Tablet (768 to 1199 px): the conversation slides in from the side, its button and the count of what is unread always in view.
 *   Phone: the 3D, the sentence, the steps (scrolled to the one in progress), what is expected of him; a bar at the foot (Piece,
 *   Progress, Messages with its count, More); Messages opens full screen like a real chat, the keyboard never over the composer.
 *
 * The older addresses of the tabs still lead to their place (/vip/project/<id>/<tab>: a link of an e-mail, of the bell):
 * design, quotation, making, documents scroll to their section; messages opens the conversation. Back from the page of Stripe
 * (?payment=done) the page reads the commission every 3 seconds for a minute, until the payment shows as received.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useParams, useSearchParams } from "react-router";
import { ArrowLeft, ChevronRight, Gem, LayoutGrid, MessageCircle, Route as RouteIcon, X } from "lucide-react";
import { SpaceGate, Skel, useSpace } from "@/components/atelier/space/Shell";
import { Msg } from "@/components/atelier/ui";
import { ApproveDialog, DesignSection, Stage, versionOf } from "@/components/atelier/project/Design";
import { DocumentsSection } from "@/components/atelier/project/Documents";
import { Conversation } from "@/components/atelier/project/Messages";
import { Moments } from "@/components/atelier/project/Moments";
import { AcceptDialog, MoneySection, type Return } from "@/components/atelier/project/Money";
import { Columns, Status, StepRail, type NeedKind } from "@/components/atelier/commission/Where";
import { Link, useI18n } from "@/i18n";
import { markRead, project as fetchProject, type Project } from "@/lib/atelier";
import { bareTitle } from "@/lib/commission";
import { noticesChanged, readNotices, tabOf } from "@/lib/space";
import { keepDot } from "@/lib/pieceName";
import "@/styles/space-1812.css";

type State = { s: "loading" } | { s: "ok"; p: Project } | { s: "out" } | { s: "missing" } | { s: "error" };
type Layout = "desk" | "tablet" | "phone";

const POLL_MS = 3000;
const POLL_FOR_MS = 60_000;
/** A payment received this recently counts as the one he just made (the notification of Stripe may come before the page). */
const RECENT_MS = 30 * 60_000;
/** The section of each older tab. */
const PLACE: Record<string, string> = { design: "design", quotation: "payment", making: "journal", documents: "documents" };

function subscribeLayout(cb: () => void) {
  const a = window.matchMedia("(min-width: 1200px)");
  const b = window.matchMedia("(min-width: 768px)");
  a.addEventListener("change", cb);
  b.addEventListener("change", cb);
  return () => {
    a.removeEventListener("change", cb);
    b.removeEventListener("change", cb);
  };
}
const layoutNow = (): Layout => (window.matchMedia("(min-width: 1200px)").matches ? "desk" : window.matchMedia("(min-width: 768px)").matches ? "tablet" : "phone");
function useLayout(): Layout {
  return useSyncExternalStore(subscribeLayout, layoutNow, () => "desk");
}

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function scrollToPlace(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
}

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
  const c = w.commission;
  const { setFootBar, refresh: refreshMe } = useSpace();
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState<State>({ s: "loading" });
  const back = params.get("payment");
  const [returned, setReturned] = useState<Return>(back === "done" ? { kind: "done", confirmed: false, slow: false } : back === "cancelled" ? { kind: "cancelled" } : null);
  const layout = useLayout();
  const [chatOpen, setChatOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [version, setVersion] = useState<string | null>(null);
  const [asking, setAsking] = useState<"approve" | "accept" | null>(null);
  const dock = useRef<HTMLDivElement>(null);
  const [dockSeen, setDockSeen] = useState(false);
  const inlineOpen = useRef<HTMLSpanElement>(null);
  const [inlineSeen, setInlineSeen] = useState(true);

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

  // No bubble of WhatsApp on this page (it is in the head of the conversation); a phone has its bar at the foot.
  useEffect(() => {
    setFootBar(true);
    return () => setFootBar(false);
  }, [setFootBar]);

  // The page shows everything at once: the news of the bell for this commission are read when it opens (the messages, once seen).
  const loaded = state.s === "ok";
  useEffect(() => {
    if (!loaded) return;
    void (async () => {
      for (const tabName of ["design", "quotation", "making", "documents", "overview"]) await readNotices({ projectId: id, tab: tabName });
      noticesChanged();
    })();
  }, [loaded, id]);

  // The older address of a tab: its place on the page (once the commission is drawn).
  useEffect(() => {
    if (!loaded) return;
    if (tab === "messages") {
      // A computer keeps the conversation in view; elsewhere it opens.
      if (layoutNow() === "desk") window.requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>("[data-chat-dock] [data-composer-body]")?.focus({ preventScroll: true }));
      // Opening the conversation the address asked for, once the page is drawn.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      else setChatOpen(true);
      return;
    }
    const place = PLACE[tab];
    if (place) window.setTimeout(() => scrollToPlace(place), 60);
  }, [tab, loaded]);

  // The dock of a computer, seen: its messages count as read after a moment.
  useEffect(() => {
    const el = dock.current;
    if (!el || layout !== "desk") return undefined;
    const io = new IntersectionObserver(([e]) => setDockSeen(Boolean(e?.isIntersecting && e.intersectionRatio > 0.4)), { threshold: [0, 0.4, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [layout, loaded]);

  // A tablet: the button of the title line in view, or the floating one.
  useEffect(() => {
    const el = inlineOpen.current;
    if (!el || layout !== "tablet") return undefined;
    const io = new IntersectionObserver(([e]) => setInlineSeen(Boolean(e?.isIntersecting)), { rootMargin: "-56px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [layout, loaded]);

  const seen = useCallback(async () => {
    const p = state.s === "ok" ? state.p : null;
    if (!p?.thread.some((m) => m.type === "message" && m.author === "house" && !m.readAt)) return;
    await markRead(id);
    await readNotices({ projectId: id, tab: "messages" });
    noticesChanged();
    await load();
  }, [state, id, load]);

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

  // Back from Stripe: the page at its payment.
  useEffect(() => {
    if (loaded && returned) window.setTimeout(() => scrollToPlace("payment"), 300);
    // Once, when the commission is drawn after the return.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // A panel or the full screen of the conversation, or the sheet « More »: Escape closes it; the page under a full screen stays still.
  useEffect(() => {
    if (!chatOpen && !moreOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setChatOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    const lock = layout === "phone" && chatOpen;
    const overflow = document.body.style.overflow;
    if (lock) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      if (lock) document.body.style.overflow = overflow;
    };
  }, [chatOpen, moreOpen, layout]);

  const unread = useMemo(() => (state.s === "ok" ? state.p.thread.filter((m) => m.type === "message" && m.author === "house" && !m.readAt).length : 0), [state]);

  if (state.s === "loading") {
    return (
      <div className="wrap pt-5" data-client-project-loading>
        <Skel className="h-9 w-2/3 max-w-lg" />
        <div className="commission-top mt-6">
          <div className="grid gap-5">
            <Skel className="aspect-[4/5] w-full rounded-[28px] sm:aspect-[16/9]" />
            <Skel className="h-8 w-4/5" />
            <Skel className="h-16 w-full" />
          </div>
          <Skel className="hidden h-[70svh] rounded-[28px] xl:block" />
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
  const shownVersion = versionOf(p, version);

  const act = (kind: NeedKind) => {
    if (kind === "approve") setAsking("approve");
    else if (kind === "accept") setAsking("accept");
    else if (kind === "pay") scrollToPlace("payment");
    else if (layout === "desk") document.querySelector<HTMLTextAreaElement>("[data-chat-dock] [data-composer-body]")?.focus();
    else setChatOpen(true);
  };

  const conversation = (mode: Layout, head?: ReactNode) => (
    <Conversation p={p} onChanged={reload} onOut={out} onSeen={() => void seen()} active={mode === "desk" ? dockSeen : chatOpen} head={head} className="h-full" />
  );

  return (
    <div className="wrap pt-3 lg:pt-5" data-client-project={p.id} data-tab={tab} data-layout={layout} data-demo={p.demo ? "true" : undefined}>
      <div className="commission-top">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4" data-commission-main>
          {/* Where he is: « The Salon › the commission », the title of the piece in the serif of the house. */}
          <div className="flex min-w-0 items-center gap-x-3">
            <div className="flex min-w-0 flex-1 items-center gap-x-2 gap-y-1 sm:flex-wrap sm:gap-x-3">
              <nav aria-label={w.space.breadcrumb} className="flex min-w-0 items-center gap-2 text-sm" data-breadcrumb>
                <Link to="/vip" aria-label={w.space.nav.salon} className="-ms-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center text-mist transition-colors hover:text-white sm:ms-0 sm:min-w-0 sm:justify-start" data-back>
                  <ArrowLeft className="size-5 sm:hidden rtl:-scale-x-100" aria-hidden="true" />
                  <span className="hidden sm:inline">{w.space.nav.salon}</span>
                </Link>
                <ChevronRight className="hidden size-3.5 shrink-0 text-mist sm:block rtl:-scale-x-100" aria-hidden="true" />
              </nav>
              <h1 className="min-w-0 font-display text-[1.375rem] leading-tight text-white sm:text-[2rem]" data-project-title>
                {keepDot(bareTitle(p.title))}
              </h1>
              {p.demo ? (
                <span className="shrink-0 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.2em] text-[var(--champagne)] sm:px-3 sm:py-1 sm:text-xs" data-demo-badge>
                  {w.space.demo}
                </span>
              ) : null}
            </div>
            {/* A tablet: the conversation at the end of the title line; once that line has left the screen, a button that floats. */}
            {layout === "tablet" ? (
              <span ref={inlineOpen} className="shrink-0">
                <ChatButton unread={unread} open={chatOpen} onOpen={() => setChatOpen(true)} />
              </span>
            ) : null}
          </div>
          <Stage p={p} version={shownVersion} />
          <div id="progress" className="grid min-w-0 scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-4" data-commission-where>
            <Status p={p} />
            <StepRail p={p} />
            <Columns p={p} onAction={act} chatInView={layout === "desk"} />
          </div>
        </div>
        {layout === "desk" ? (
          <aside ref={dock} className="commission-chat-dock sp-card-lg overflow-hidden" aria-label={c.chat.title} data-chat-dock>
            {conversation("desk")}
          </aside>
        ) : null}
      </div>

      <div className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-16 pb-28 sm:pb-12 lg:mt-20 lg:gap-20">
        <DesignSection
          p={p}
          chosen={version}
          onChoose={(v) => {
            setVersion(v);
            window.setTimeout(() => document.querySelector("[data-commission-main]")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }), 30);
          }}
          onChanged={reload}
          onOut={out}
        />
        <MoneySection p={p} returned={returned} onChanged={reload} onOut={out} />
        <Moments p={p} />
        <DocumentsSection p={p} />
      </div>

      {asking === "approve" ? <ApproveDialog p={p} onDone={reload} onOut={out} onClose={() => setAsking(null)} /> : null}
      {asking === "accept" ? <AcceptDialog p={p} onDone={reload} onOut={out} onClose={() => setAsking(null)} /> : null}

      {/* Tablet: the conversation slides in from the side; its button and its count always in view. */}
      {layout === "tablet"
        ? createPortal(
            <div data-space-portal>
              {inlineSeen ? null : (
                <span className="sp-fade fixed end-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50">
                  <ChatButton unread={unread} open={chatOpen} onOpen={() => setChatOpen(true)} float />
                </span>
              )}
              <div className={"fixed inset-0 z-[75] bg-black/50 transition-opacity duration-300 " + (chatOpen ? "opacity-100" : "pointer-events-none opacity-0")} onClick={() => setChatOpen(false)} aria-hidden="true" />
              <div
                role="dialog"
                aria-modal="true"
                aria-label={c.chat.title}
                aria-hidden={chatOpen ? undefined : true}
                inert={!chatOpen}
                data-open={chatOpen ? "true" : "false"}
                className="chat-panel sp-float fixed inset-y-0 end-0 z-[80] flex w-[min(30rem,92vw)] flex-col rounded-s-[28px] pt-[env(safe-area-inset-top)]"
                data-chat-panel
              >
                {conversation(
                  "tablet",
                  <button type="button" onClick={() => setChatOpen(false)} aria-label={c.chat.close} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-mist hover:bg-white/5 hover:text-white" data-conversation-close>
                    <X className="size-5" aria-hidden="true" />
                  </button>,
                )}
              </div>
            </div>,
            document.body,
          )
        : null}

      {/* Phone: the bar at the foot, the conversation full screen, the sheet « More ». */}
      {layout === "phone"
        ? createPortal(
            <div data-space-portal>
              <PhoneBar
                unread={unread}
                onPiece={() => window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" })}
                onProgress={() => scrollToPlace("progress")}
                onMessages={() => setChatOpen(true)}
                onMore={() => setMoreOpen((m) => !m)}
                chatOpen={chatOpen}
                moreOpen={moreOpen}
              />
              {moreOpen ? (
                <More
                  onClose={() => setMoreOpen(false)}
                  onGo={(place) => {
                    setMoreOpen(false);
                    window.setTimeout(() => scrollToPlace(place), 30);
                  }}
                />
              ) : null}
              {chatOpen ? (
                <PhoneChat>
                  {conversation(
                    "phone",
                    <button type="button" onClick={() => setChatOpen(false)} aria-label={c.chat.close} className="-ms-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-bone hover:bg-white/5" data-conversation-close>
                      <ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>,
                  )}
                </PhoneChat>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/** « Messages » and the count of what is unread (a tablet): at the end of the title line, or floating once that line is gone. */
function ChatButton({ unread, open, onOpen, float = false }: { unread: number; open: boolean; onOpen: () => void; float?: boolean }) {
  const { t } = useI18n();
  const c = t.privateAtelier.commission;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-expanded={open}
      aria-label={c.chat.open + (unread ? ", " + c.chat.unread(unread) : "")}
      className={"inline-flex min-h-12 items-center gap-2.5 rounded-full ps-4 pe-5 text-base text-white transition-colors " + (float ? "sp-float" : "bg-white/[0.06] hover:bg-white/[0.1]")}
      data-conversation-open={float ? "float" : "inline"}
    >
      <MessageCircle className="size-5 text-[var(--champagne)]" aria-hidden="true" /> {c.chat.title}
      {unread > 0 ? (
        <span className="flex min-w-6 items-center justify-center rounded-full bg-[var(--champagne)] px-1.5 text-sm leading-6 font-semibold text-ink tabular-nums" data-conversation-badge={unread}>
          {unread}
        </span>
      ) : null}
    </button>
  );
}

/** The bar at the foot of a phone: Piece, Progress, Messages (its count), More. */
function PhoneBar({ unread, onPiece, onProgress, onMessages, onMore, chatOpen, moreOpen }: { unread: number; onPiece: () => void; onProgress: () => void; onMessages: () => void; onMore: () => void; chatOpen: boolean; moreOpen: boolean }) {
  const { t } = useI18n();
  const n = t.privateAtelier.commission.nav;
  const items: { key: string; label: string; Icon: typeof Gem; on: () => void; pressed?: boolean; badge?: number }[] = [
    { key: "piece", label: n.piece, Icon: Gem, on: onPiece },
    { key: "progress", label: n.progress, Icon: RouteIcon, on: onProgress },
    { key: "messages", label: n.messages, Icon: MessageCircle, on: onMessages, pressed: chatOpen, badge: unread },
    { key: "more", label: n.more, Icon: LayoutGrid, on: onMore, pressed: moreOpen },
  ];
  return (
    <nav className="sp-float fixed inset-x-0 bottom-0 z-50 rounded-t-[22px] pb-[env(safe-area-inset-bottom)]" aria-label={n.label} data-phone-bar>
      <ul className="flex" data-tabs="bar">
        {items.map(({ key, label, Icon, on, pressed, badge }) => (
          <li key={key} className="min-w-0 flex-1">
            <button
              type="button"
              onClick={on}
              aria-pressed={pressed}
              aria-label={label + (badge ? ", " + t.privateAtelier.commission.chat.unread(badge) : "")}
              className={"relative flex h-16 w-full flex-col items-center justify-center gap-1 px-1 text-xs transition-colors " + (pressed ? "text-white" : "text-mist hover:text-white")}
              data-bar={key}
            >
              <span className="relative">
                <Icon className={"size-5 " + (pressed ? "text-[var(--champagne)]" : "")} aria-hidden="true" />
                {badge ? (
                  <span className="absolute -end-2.5 -top-2 flex min-w-[1.125rem] items-center justify-center rounded-full bg-[var(--champagne)] px-1 text-[0.6875rem] leading-[1.125rem] font-semibold text-ink tabular-nums" aria-hidden="true" data-bar-badge={badge}>
                    {badge > 9 ? "9+" : badge}
                  </span>
                ) : null}
              </span>
              <span className="truncate">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** « More »: the design, the quotation and the payment, the journal, the documents. */
function More({ onClose, onGo }: { onClose: () => void; onGo: (place: string) => void }) {
  const { t } = useI18n();
  const s = t.privateAtelier.commission.sections;
  const links = [
    { place: "design", label: s.design },
    { place: "payment", label: s.money },
    { place: "journal", label: s.journal },
    { place: "documents", label: s.documents },
  ];
  return (
    <>
      <div className="fixed inset-0 z-[45] bg-black/40" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-label={t.privateAtelier.commission.nav.more} className="sp-float sp-fade fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[48] rounded-[24px] p-2" data-more-sheet>
        <ul className="grid">
          {links.map((l) => (
            <li key={l.place}>
              <button type="button" onClick={() => onGo(l.place)} className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl px-4 text-start text-base text-white hover:bg-white/5" data-more-link={l.place}>
                {l.label} <ChevronRight className="size-4 text-mist rtl:-scale-x-100" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** The conversation full screen on a phone, as high as what the keyboard leaves (visualViewport): the composer never under it. */
function PhoneChat({ children }: { children: ReactNode }) {
  const [box, setBox] = useState<{ h: number; top: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const update = () => setBox({ h: vv.height, top: vv.offsetTop });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="sp-fade fixed inset-x-0 top-0 z-[85] flex flex-col bg-[var(--sp-ground)] pt-[env(safe-area-inset-top)]"
      style={{ height: box ? box.h + "px" : "100dvh", transform: box ? "translateY(" + box.top + "px)" : undefined }}
      data-chat-screen
    >
      {children}
    </div>
  );
}
