/*
 * The frame of the client space of The Private Atelier (15/12/2026): the client signed in (else the one door, CLIENT ACCESS:
 * his e-mail and his password, or a sign-in link; the access code of the older space leads to the creation of his access),
 * then a thin bar: the mark of the house towards the Salon, The Art of Setting, From the Atelier, the Inspiration Board (when
 * the house turned it on), the bell, the security of his access and signing out; WhatsApp of the house always at hand. The
 * look of the site: black, white, a restrained rose gold, fine lines, a lot of air.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { Bell, LogOut, ShieldCheck, X } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import Logo from "@/components/Logo";
import { SignInPanel } from "@/components/atelier/SignIn";
import { Spinner, WhatsAppLink } from "@/components/atelier/ui";
import { Link, useI18n } from "@/i18n";
import { atelierMe, moment, signout, type Me } from "@/lib/atelier";
import { PRIVATE_ONLY } from "@/lib/private";
import { waLink } from "@/lib/site";
import { claimLegacy, notifications, NOTICES_CHANGED, noticesChanged, readNotices, type Notice } from "@/lib/space";
import { vipLeave, vipMe } from "@/lib/models";
import "@/styles/space-1512.css";

export type Area = "salon" | "project" | "settings" | "atelier" | "inspiration" | "security";

type Space = {
  me: Me;
  refresh: () => Promise<void>;
  /** A bar fixed at the foot of a phone (the tabs of a commission): WhatsApp stands above it. */
  setFootBar: (on: boolean) => void;
};
const SpaceContext = createContext<Space | null>(null);

export function useSpace(): Space {
  const s = useContext(SpaceContext);
  if (!s) throw new Error("useSpace outside SpaceGate");
  return s;
}

type GateState = { s: "loading" } | { s: "in"; me: Me } | { s: "out" };

/** A page of the space: the client signed in, in the frame of the space; else the door. */
export function SpaceGate({ area, children, whatsapp }: { area: Area; children: ReactNode; whatsapp?: string }) {
  const [state, setState] = useState<GateState>({ s: "loading" });
  const [footBar, setFootBar] = useState(false);
  const navigate = useNavigate();
  const { path } = useI18n();

  const load = useCallback(async () => {
    const me = await atelierMe();
    if (me.state === "ok") return setState({ s: "in", me });
    // The older space still open on this device: his access to create (an invitation made for him), never a dead page.
    const older = await vipMe();
    if (older.state === "ok") {
      const a = await claimLegacy({ session: true });
      if (a.state === "invite") return void navigate(path("/vip/invite/" + a.token), { replace: true, state: { moved: true } });
    }
    setState({ s: "out" });
  }, [navigate, path]);

  useEffect(() => {
    // A load from the server: its state is set when the answer comes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (state.s === "loading") return <SpaceSkeleton />;
  if (state.s === "out") return <SpaceDoor onSignedIn={() => void load()} />;
  return (
    <SpaceContext.Provider value={{ me: state.me, refresh: load, setFootBar }}>
      <SpaceFrame area={area} me={state.me} onOut={() => setState({ s: "out" })} footBar={footBar} whatsapp={whatsapp}>
        {children}
      </SpaceFrame>
    </SpaceContext.Provider>
  );
}

/* ---------- The frame ---------- */

function SpaceFrame({ area, me, onOut, footBar, whatsapp, children }: { area: Area; me: Me; onOut: () => void; footBar: boolean; whatsapp?: string; children: ReactNode }) {
  const { t } = useI18n();
  const w = t.privateAtelier;
  const links: { area: Area; to: string; label: string }[] = [
    { area: "salon", to: "/vip", label: w.space.nav.salon },
    { area: "settings", to: "/vip/art-of-setting", label: w.space.nav.settings },
    { area: "atelier", to: "/vip/from-the-atelier", label: w.space.nav.atelier },
    ...(me.features?.inspiration ? [{ area: "inspiration" as Area, to: "/vip/inspiration", label: w.space.nav.inspiration }] : []),
  ];
  const leave = async () => {
    await Promise.all([signout(), vipLeave()]);
    onOut();
  };
  const link = (l: (typeof links)[number], extra = "") => {
    const on = l.area === area || (area === "project" && l.area === "salon");
    return (
      <Link
        key={l.area}
        to={l.to}
        aria-current={on ? "page" : undefined}
        data-space-link={l.area}
        className={"space-link inline-flex min-h-11 shrink-0 items-center text-sm font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-colors " + (on ? "text-white" : "text-mist hover:text-white") + " " + extra}
      >
        {l.label}
      </Link>
    );
  };

  return (
    <div data-space-shell data-space-area={area} className={(PRIVATE_ONLY ? "pt-6" : "pt-24 lg:pt-28") + " " + (footBar ? "pb-36 lg:pb-24" : "pb-24")}>
      <header className="wrap">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
          <Link to="/vip" className="flex min-h-11 min-w-0 items-center gap-3" data-space-home aria-label={w.space.nav.salon}>
            {PRIVATE_ONLY ? null : <Logo variant="mark" className="h-7 w-9 shrink-0" />}
            {/* On a narrow phone the name of the space goes on two lines rather than pushing the icons out of the screen. */}
            <span className="eyebrow min-w-0 leading-snug sm:whitespace-nowrap">{w.eyebrow}</span>
          </Link>
          <nav className="hidden items-center gap-8 lg:flex" aria-label={w.space.nav.menu}>
            {links.map((l) => link(l))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {me.demo ? (
              <span className="me-1 hidden border border-rose-light/50 px-2 py-0.5 text-xs font-medium tracking-[0.2em] text-rose-light sm:inline-block" data-demo-badge>
                {w.space.demo}
              </span>
            ) : null}
            <BellButton />
            <Link to="/vip/security" aria-current={area === "security" ? "page" : undefined} aria-label={w.space.nav.security} title={w.space.nav.security} className={"inline-flex size-11 items-center justify-center rounded-full transition-colors " + (area === "security" ? "text-rose-light" : "text-mist hover:text-white")} data-space-link="security">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </Link>
            <button type="button" onClick={() => void leave()} aria-label={w.space.nav.signout} title={w.space.nav.signout} className="inline-flex size-11 items-center justify-center rounded-full text-mist transition-colors hover:text-white" data-signout>
              <LogOut className="size-5 rtl:-scale-x-100" aria-hidden="true" />
            </button>
          </div>
        </div>
        <nav className="flex flex-wrap items-center gap-x-6 pt-1 lg:hidden" aria-label={w.space.nav.menu}>
          {links.map((l) => link(l))}
          {/* On a narrow phone the DEMO mark leaves the top line (it ran into the name of the space) and closes the menu. */}
          {me.demo ? (
            <span className="border border-rose-light/50 px-2 py-0.5 text-xs font-medium tracking-[0.2em] text-rose-light sm:hidden" data-demo-badge>
              {w.space.demo}
            </span>
          ) : null}
        </nav>
      </header>

      <div className="space-in">{children}</div>

      {/* WhatsApp of the house, always at hand (above the bar of the tabs on a phone). */}
      <a
        href={waLink(whatsapp ?? w.whatsappMessage)}
        target="_blank"
        rel="noreferrer"
        aria-label={w.whatsappHouse}
        title={w.whatsappHouse}
        className={"fixed end-4 z-40 flex size-14 items-center justify-center rounded-full border border-rose-light/55 bg-ink/90 text-rose-light shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:border-rose-light hover:text-white " + (footBar ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-6" : "bottom-[max(1.25rem,env(safe-area-inset-bottom))]")}
        data-whatsapp-float
      >
        <BrandIcon name="whatsapp" className="size-6" />
      </a>
    </div>
  );
}

/* ---------- The bell ---------- */

/** Where a notice leads: the very tab of the commission. */
export const noticeHref = (n: Pick<Notice, "projectId" | "tab">) => (n.projectId ? "/vip/project/" + n.projectId + "/" + n.tab : "/vip");

function BellButton() {
  const { t, intl, path } = useI18n();
  const w = t.privateAtelier.space.bell;
  const navigate = useNavigate();
  const [items, setItems] = useState<Notice[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const where = useLocation().pathname;

  const load = useCallback(async () => {
    const a = await notifications();
    if (a.state === "ok") {
      setItems(a.items);
      setUnread(a.unread);
    }
  }, []);

  useEffect(() => {
    // A load from the server: its state is set when the answer comes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const again = () => void load();
    window.addEventListener(NOTICES_CHANGED, again);
    window.addEventListener("focus", again);
    const timer = window.setInterval(() => document.visibilityState === "visible" && void load(), 90_000);
    return () => {
      window.removeEventListener(NOTICES_CHANGED, again);
      window.removeEventListener("focus", again);
      window.clearInterval(timer);
    };
  }, [load, where]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node) && !button.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const go = async (n: Notice) => {
    setOpen(false);
    if (!n.read) {
      await readNotices({ ids: [n.id] });
      noticesChanged();
    }
    navigate(path(noticeHref(n)));
  };
  const readAll = async () => {
    await readNotices({ all: true });
    noticesChanged();
  };

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={w.open(unread)}
        title={w.title}
        data-bell
        data-bell-count={unread}
        className={"relative inline-flex size-11 items-center justify-center rounded-full transition-colors " + (open ? "text-rose-light" : "text-mist hover:text-white")}
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute end-1 top-1 flex min-w-[1.125rem] items-center justify-center rounded-full bg-rose-gold px-1 text-[0.6875rem] leading-[1.125rem] font-semibold text-ink tabular-nums" aria-hidden="true">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          ref={box}
          role="dialog"
          aria-label={w.title}
          data-bell-panel
          className="fixed inset-x-3 top-20 z-[80] max-h-[70svh] overflow-y-auto border border-white/12 bg-ink-soft shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[24rem]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <p className="text-xs font-medium tracking-[0.22em] text-rose-light uppercase">{w.title}</p>
            <div className="flex items-center gap-1">
              {unread > 0 ? (
                <button type="button" onClick={() => void readAll()} className="min-h-11 px-2 text-sm text-mist underline decoration-white/25 underline-offset-4 hover:text-white" data-bell-read-all>
                  {w.readAll}
                </button>
              ) : null}
              <button type="button" onClick={() => setOpen(false)} aria-label={t.privateAtelier.space.making.close} className="inline-flex size-11 items-center justify-center text-mist hover:text-white">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          {items === null ? (
            <p className="flex items-center gap-3 px-5 py-6 text-base text-bone">
              <Spinner /> {t.privateAtelier.space.loading}
            </p>
          ) : items.length === 0 ? (
            <p className="px-5 py-6 text-base text-bone">{w.empty}</p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id} className="border-b border-white/6 last:border-b-0">
                  <button type="button" onClick={() => void go(n)} data-notice={n.kind} data-notice-tab={n.tab} data-notice-read={n.read ? "true" : "false"} className="flex w-full items-start gap-3 px-5 py-4 text-start transition-colors hover:bg-white/[0.03]">
                    <span className={"mt-2 size-1.5 shrink-0 rounded-full " + (n.read ? "bg-transparent" : "bg-rose-light")} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className={"block text-base leading-snug " + (n.read ? "text-bone" : "text-white")}>{w.kinds[n.kind] ?? w.kinds.house}</span>
                      <span className="mt-1 block text-sm text-mist">
                        {n.project ? <span className="break-words">{n.project} · </span> : null}
                        <time dateTime={n.at}>{moment(n.at, intl)}</time>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- Loading ---------- */

/** The shape of the page while it comes (thin lines that breathe; still with « reduce motion »). */
export function SpaceSkeleton({ rows = 3 }: { rows?: number }) {
  const { t } = useI18n();
  return (
    <div className={(PRIVATE_ONLY ? "pt-6" : "pt-24 lg:pt-28") + " wrap pb-24"} role="status" aria-label={t.privateAtelier.space.loading} data-space-skeleton>
      <div className="space-skel h-11 w-full max-w-sm" />
      <div className="space-skel mt-14 h-10 w-3/4 max-w-xl" />
      <div className="space-skel mt-4 h-5 w-1/2 max-w-md" />
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="space-skel aspect-[4/3] w-full" />
        ))}
      </div>
    </div>
  );
}

/** A block that waits inside a page. */
export function Skel({ className = "" }: { className?: string }) {
  return <div className={"space-skel " + className} aria-hidden="true" />;
}

/* ---------- The door: CLIENT ACCESS ---------- */

export function SpaceDoor({ onSignedIn, lost = false }: { onSignedIn: () => void; lost?: boolean }) {
  const { t } = useI18n();
  const w = t.privateAtelier.signin;
  return (
    <section className={"mx-auto max-w-xl px-5 pb-24 sm:px-8 " + (PRIVATE_ONLY ? "pt-12" : "pt-36 lg:pt-44")} data-atelier-login>
      <p className="eyebrow">{t.privateAtelier.nav}</p>
      <h1 className="title-caps mt-4 t-hero tracking-[0.12em]">{w.title}</h1>
      <p className="mt-5 text-base text-bone">{lost ? t.vip.linkMissing : w.intro}</p>
      <div className="mt-10">
        <SignInPanel onSignedIn={onSignedIn} />
      </div>
      <p className="mt-6 text-sm text-mist">{w.byInvitation}</p>
      <LegacyCode />
      <div className="mt-10 border-t border-white/10 pt-6">
        <WhatsAppLink message={t.privateAtelier.whatsappMessage}>{t.privateAtelier.whatsappHouse}</WhatsAppLink>
      </div>
    </section>
  );
}

/** The access code of the older space: it leads to the creation of his access (or to signing in, when he has one). */
function LegacyCode() {
  const { t, path } = useI18n();
  const w = t.vip;
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote("");
    const a = await claimLegacy({ code });
    setBusy(false);
    if (a.state === "invite") return navigate(path("/vip/invite/" + a.token));
    if (a.state === "signin") return setNote(t.privateAtelier.space.legacy.hasAccess);
    if (a.state === "paused") return setNote(t.privateAtelier.space.legacy.paused);
    if (a.state === "wait") return setNote(t.privateAtelier.signin.wait);
    setNote(w.wrong);
  };

  return (
    <div className="mt-14 border-t border-white/10 pt-8" data-vip-login>
      <h2 className="text-xs font-medium tracking-[0.22em] text-mist uppercase">{t.privateAtelier.signin.legacyTitle}</h2>
      <p className="mt-3 text-sm text-mist">{t.privateAtelier.signin.legacyIntro}</p>
      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <label className="block text-base text-bone">
          {w.code}
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="XXXX-XXXX"
            className="mt-2 block min-h-12 w-full border border-white/20 bg-ink px-4 text-base tracking-[0.2em] text-white placeholder:text-mist/50 focus:border-rose-light focus:outline-none"
          />
        </label>
        <button type="submit" disabled={busy || code.replace(/[^0-9A-Z]/g, "").length < 8} className="btn-secondary min-h-12 justify-center border border-white/20 px-6 disabled:opacity-50">
          {busy ? <Spinner /> : null} {w.enter}
        </button>
        <span className="text-sm text-mist sm:col-span-2">{w.codeHint}</span>
        {note ? (
          <p role="alert" className="text-base text-rose-light sm:col-span-2" data-legacy-note>
            {note}
          </p>
        ) : null}
      </form>
    </div>
  );
}
