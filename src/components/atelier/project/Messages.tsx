/*
 * The conversation of a commission (data-conversation; 19/12/2026, direction B of the client space): a real conversation with the
 * house, like iMessage. « Berete » at its head (its monogram, WhatsApp beside), the messages only (the decisions of the commission,
 * a version published, a quotation sent, a payment received…, live in its History: src/components/atelier/project/History.tsx),
 * the house on the left and his own on the right, the day between them; a short thread rests at the foot, near the field, never
 * under an empty space. « New » above the first message he had not read. At its foot the composer (data-composer): a text that
 * grows, photos or a PDF (up to 4, 10 MB each; photos made lighter in the browser, src/lib/photos.ts), three quick replies, Send.
 * A text begun and left is kept for this visit (sessionStorage, per commission). The thread scrolls by itself, never the page; the
 * messages of the house count as read once they have been seen a moment (onSeen).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { ArrowUp, CheckCheck, FileText, Paperclip, X } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import Lightbox from "@/components/Lightbox";
import Logo from "@/components/Logo";
import type { MediaItem } from "@/data/types";
import { useI18n } from "@/i18n";
import { base64Of, preparePhoto } from "@/lib/photos";
import { money, sendMessage, type Project, type ThreadEvent, type ThreadMessage } from "@/lib/atelier";
import { waLink } from "@/lib/site";
import { Msg, Spinner } from "../ui";

const MAX_FILES = 4;
/** The thread shows its latest messages; the earlier ones on request. */
const SHOWN = 40;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,.heic,.heif";
const IMAGE = /^image\/(jpeg|png|webp|heic|heif)$/;
/** Seen this long in view, the messages of the house count as read. */
const SEEN_MS = 1200;
/** The name of the house at the head of the conversation (a name, never translated). */
export const HOUSE = "Berete";

type Picked = { key: string; name: string; mime: string; blob: Blob; preview: string | null };

let picked = 0;
const newKey = () => "f" + ++picked;

/** The day between the messages: « 30 Oct » (its year when it is not this year's). */
function dayOf(iso: string, intl: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear() !== new Date().getFullYear();
  return new Intl.DateTimeFormat(intl, year ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" }).format(d);
}
/** The hour of a message. */
function hourOf(iso: string, intl: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat(intl, { hour: "2-digit", minute: "2-digit" }).format(d);
}

/** The monogram of the house in its round (the head of the conversation, the field of a phone). */
export function HouseMark({ className = "size-11" }: { className?: string }) {
  return (
    <span className={"flex shrink-0 items-center justify-center rounded-full bg-[var(--sp-raise-3)] " + className} aria-hidden="true" data-house-mark>
      <Logo variant="mark" position="center" className="h-[55%] w-[68%] opacity-90" />
    </span>
  );
}

export function Conversation({
  p,
  onChanged,
  onOut,
  onSeen,
  active,
  head,
  reminder,
  roundWhatsApp = false,
  quietSend = false,
  className = "",
}: {
  p: Project;
  onChanged: () => Promise<void>;
  onOut: () => void;
  /** The messages of the house were seen (read them on the server). */
  onSeen: () => void;
  /** In view (the dock of a computer on screen, the panel or the screen open). */
  active: boolean;
  /** Something before the name (the way back of a phone, the close of a panel). */
  head?: ReactNode;
  /** Under the head: the step of the piece, recalled (the full screen of a phone). */
  reminder?: ReactNode;
  /** WhatsApp as a round button (a phone), else with its name. */
  roundWhatsApp?: boolean;
  /** Send in a quiet colour: the page already has its one champagne action. */
  quietSend?: boolean;
  className?: string;
}) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.messages;
  const c = t.privateAtelier.commission.chat;
  const [open, setOpen] = useState<{ items: MediaItem[]; index: number } | null>(null);
  const [all, setAll] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  // The messages only: the decisions of the commission are told in its History.
  const thread = useMemo(() => p.thread.filter((m): m is ThreadMessage => m.type === "message"), [p.thread]);
  const hidden = all ? 0 : Math.max(0, thread.length - SHOWN);
  const shown = hidden ? thread.slice(hidden) : thread;
  const unread = thread.filter((m) => m.author === "house" && !m.readAt).length;
  // « Seen by the house » under his latest message only.
  const lastMine = [...thread].reverse().find((m) => m.author === "client")?.id ?? null;

  // « New » stays above the first message he had not read when the page opened (until he leaves it).
  const [firstUnread] = useState(() => thread.find((m) => m.author === "house" && !m.readAt)?.id ?? null);

  // At the end of the thread when it opens, and when a message comes (his own or the house's); at « New » when there is one.
  const last = thread[thread.length - 1]?.id ?? "";
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const mark = el.querySelector<HTMLElement>("[data-unread-divider]");
    if (mark && unread > 0) el.scrollTop = Math.max(0, mark.offsetTop - el.offsetTop - 16);
    else el.scrollTop = el.scrollHeight;
    // When a message is added, or the conversation comes into view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last, active]);

  // Seen a moment in view: read.
  useEffect(() => {
    if (!active || unread === 0) return undefined;
    const timer = window.setTimeout(onSeen, SEEN_MS);
    return () => window.clearTimeout(timer);
  }, [active, unread, onSeen]);

  // The day shown above a message when it is not the day of the one before.
  const days = shown.map((m, i) => {
    const d = dayOf(m.at, intl);
    return i > 0 && dayOf(shown[i - 1]!.at, intl) === d ? null : d;
  });
  return (
    <div data-conversation data-unread={unread} className={className}>
      <header className="flex shrink-0 items-center gap-3 px-4 pt-4 pb-3 sm:px-5">
        {head}
        <HouseMark />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[1.75rem] leading-tight text-white" data-conversation-title>
            {HOUSE}
          </h2>
          <p className={"truncate text-base " + (roundWhatsApp && unread === 0 ? "sr-only" : "text-mist")}>
            {unread > 0 ? (
              <span className="text-[var(--champagne)]" data-unread-count={unread}>
                {c.unread(unread)}
              </span>
            ) : (
              c.intro
            )}
          </p>
        </div>
        <a
          href={waLink(t.privateAtelier.whatsappProject(p.title))}
          target="_blank"
          rel="noreferrer"
          aria-label={t.privateAtelier.whatsappHouse}
          title={t.privateAtelier.whatsappHouse}
          className={"inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--sp-raise-3)] text-base text-white transition-colors hover:bg-[#352a22] " + (roundWhatsApp ? "size-12" : "min-h-12 px-5")}
          data-conversation-whatsapp
        >
          <BrandIcon name="whatsapp" className="size-5" /> {roundWhatsApp ? null : <span>WhatsApp</span>}
        </a>
      </header>
      {reminder}

      <div ref={scroller} className="px-3 pb-2 sm:px-4" data-thread-scroll tabIndex={0} role="region" aria-label={c.title}>
        {thread.length === 0 ? <p className="sp-text mx-auto mt-auto max-w-sm px-2 pb-6 text-center">{c.empty}</p> : null}
        {hidden ? (
          <div className="flex justify-center pt-2">
            <button type="button" onClick={() => setAll(true)} className="min-h-11 rounded-full bg-white/[0.05] px-4 text-base text-bone hover:text-white" data-thread-earlier={hidden}>
              {w.earlier}
            </button>
          </div>
        ) : null}
        <ol className="grid gap-2.5 pt-2" data-thread aria-live="polite">
          {shown.map((m, i) => {
            return (
              <ThreadItem
                key={m.id}
                m={m}
                day={days[i] ?? null}
                newMark={m.id === firstUnread ? c.newMark : null}
                seen={m.id === lastMine && Boolean(m.readAt)}
                onOpen={(items, index) => setOpen({ items, index })}
                intl={intl}
              />
            );
          })}
        </ol>
      </div>

      <Composer projectId={p.id} onChanged={onChanged} onOut={onOut} quiet={quietSend} />
      {open ? <Lightbox items={open.items} index={open.index} onIndex={(index) => setOpen({ ...open, index })} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

function ThreadItem({ m, day, newMark, seen, onOpen, intl }: { m: ThreadMessage; day: string | null; newMark: string | null; seen: boolean; onOpen: (items: MediaItem[], index: number) => void; intl: string }) {
  return (
    <>
      {day ? (
        <li className="pt-2 pb-0.5 text-center text-base text-mist" data-thread-day>
          <time dateTime={m.at}>{day}</time>
        </li>
      ) : null}
      {newMark ? (
        <li className="flex items-center justify-center py-1" data-unread-divider>
          <span className="rounded-full bg-[color-mix(in_srgb,var(--champagne)_18%,transparent)] px-3 py-1 text-base text-[var(--champagne)]">{newMark}</span>
        </li>
      ) : null}
      <Message m={m} seen={seen} onOpen={onOpen} intl={intl} />
    </>
  );
}

function Message({ m, seen, onOpen, intl }: { m: ThreadMessage; seen: boolean; onOpen: (items: MediaItem[], index: number) => void; intl: string }) {
  const { t } = useI18n();
  const w = t.privateAtelier.messages;
  const mine = m.author === "client";
  const photos = m.files.filter((f) => f.kind === "image" && /^image\/(jpeg|png|webp)$/.test(f.mime));
  const others = m.files.filter((f) => !photos.includes(f));
  const items: MediaItem[] = photos.map((f) => ({ type: "image", src: f.url, alt: w.photoAlt(f.name) }));
  const hour = hourOf(m.at, intl);
  return (
    <li className={"flex flex-col " + (mine ? "items-end" : "items-start")} data-message={m.id} data-author={m.author}>
      {photos.length > 0 ? (
        <ul className={"mb-1 grid w-[min(20rem,80%)] gap-1.5 " + (photos.length > 1 ? "grid-cols-2" : "")}>
          {photos.map((f, i) => (
            <li key={f.id}>
              <button type="button" onClick={() => onOpen(items, i)} aria-label={w.openPhoto} className="block w-full cursor-zoom-in overflow-hidden rounded-2xl" data-message-photo>
                <img src={f.url} alt={w.photoAlt(f.name)} loading="lazy" decoding="async" className={"w-full object-cover " + (photos.length > 1 ? "aspect-square" : "max-h-80")} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {m.body || others.length > 0 ? (
        <div className={"bubble " + (mine ? "bubble-client" : "bubble-house")} title={hour}>
          {m.body ? (
            <p className="whitespace-pre-line" dir="auto">
              {m.body}
            </p>
          ) : null}
          {others.length > 0 ? (
            <ul className={"grid gap-1 " + (m.body ? "mt-2" : "")}>
              {others.map((f) => (
                <li key={f.id}>
                  <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-base break-all text-bone underline decoration-white/30 underline-offset-4 hover:text-white" data-message-file>
                    <FileText className="size-4 shrink-0 text-[var(--champagne)]" aria-hidden="true" /> {f.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <span className="sr-only">
            {(mine ? w.you : w.house) + ", "}
            <time dateTime={m.at}>{hour}</time>
          </span>
        </div>
      ) : null}
      {seen ? (
        <p className="mt-1 inline-flex items-center gap-1 px-1 text-base text-mist" data-message-seen>
          <CheckCheck className="size-4 text-[var(--champagne)]" aria-hidden="true" /> {t.privateAtelier.space.messages.seen}
        </p>
      ) : null}
    </li>
  );
}

/** A decision of the commission in one human sentence (null: nothing to say to the client). */
export function useEventText(): (e: ThreadEvent) => string | null {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.messages.events;
  return (e) => {
    const d = e.data ?? {};
    const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
    switch (e.kind) {
      case "project-created":
        return w.projectCreated;
      case "version-published":
        return w.versionPublished(s(d.version));
      case "change-requested":
        return w.changeRequested(s(d.version));
      case "design-approved":
        return w.designApproved(s(d.version));
      case "quote-sent":
        return w.quoteSent(s(d.quote));
      case "quote-accepted":
        return w.quoteAccepted(s(d.quote));
      case "quote-superseded":
        return w.quoteSuperseded(s(d.quote), s(d.by));
      case "payment-confirmed": {
        const amount = typeof d.amountCents === "number" && typeof d.currency === "string" ? money(d.amountCents, d.currency, intl) : "";
        const kinds = t.privateAtelier.payment.kinds as Record<string, string>;
        const kind = typeof d.kind === "string" ? kinds[d.kind] : "";
        return w.paymentConfirmed([amount, kind ? "(" + kind + ")" : ""].filter(Boolean).join(" "));
      }
      case "payment-review":
        return w.paymentReview;
      case "order-accepted":
        return w.orderAccepted;
      case "production-authorized":
        return w.productionAuthorized;
      case "step": {
        const label = typeof d.step === "number" ? t.privateAtelier.making.steps[d.step] : undefined;
        return w.step(label ?? s(d.label));
      }
      case "journal":
        return w.journal;
      case "delivery":
        return w.delivery;
      default:
        return null;
    }
  };
}

/**
 * The field of the conversation: quick replies, photos or a PDF, the text, Send. Also on the Salon (19/12/2026): a message
 * written there goes to the conversation of that commission. `quiet`: Send in ivory (the page has its one champagne action).
 */
export function Composer({ projectId, onChanged, onOut, quiet = false, id }: { projectId: string; onChanged: () => Promise<void>; onOut: () => void; quiet?: boolean; id?: string }) {
  const { t } = useI18n();
  const w = t.privateAtelier.messages;
  const c = t.privateAtelier.commission.chat;
  const draftKey = "bj-draft-" + projectId;
  const area = useRef<HTMLTextAreaElement>(null);
  // The draft of this commission, back when he returns.
  const [body, setBodyNow] = useState(() => {
    try {
      return typeof window === "undefined" ? "" : (sessionStorage.getItem(draftKey) ?? "");
    } catch {
      return "";
    }
  });
  const [kept, setKept] = useState(() => body !== "");
  const setBody = (text: string) => {
    setBodyNow(text);
    try {
      if (text.trim()) sessionStorage.setItem(draftKey, text);
      else sessionStorage.removeItem(draftKey);
    } catch {
      /* no storage */
    }
  };
  const [files, setFiles] = useState<Picked[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  // The text grows with what he writes (about five lines, then it scrolls).
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [body]);

  const quick = useMemo(() => [c.quick.love, c.quick.change, c.quick.call], [c]);
  const put = (text: string) => {
    setBody(body.trim() ? body.trimEnd() + " " + text : text);
    setKept(false);
    window.requestAnimationFrame(() => area.current?.focus());
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = [...(e.target.files ?? [])];
    e.target.value = "";
    if (chosen.length === 0) return;
    setNote("");
    if (files.length + chosen.length > MAX_FILES) setNote(w.tooMany);
    setPreparing(true);
    const added: Picked[] = [];
    for (const file of chosen.slice(0, Math.max(0, MAX_FILES - files.length))) {
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (isPdf) {
        if (file.size > MAX_BYTES) setNote(w.tooBig(file.name));
        else added.push({ key: newKey(), name: file.name, mime: "application/pdf", blob: file, preview: null });
        continue;
      }
      const type = file.type || (/\.(heic|heif)$/i.test(file.name) ? "image/heic" : "");
      if (!IMAGE.test(type)) {
        setNote(w.badType(file.name));
        continue;
      }
      const light = await preparePhoto(file);
      if (light && light.blob.size <= MAX_BYTES) added.push({ key: newKey(), name: light.name, mime: light.type, blob: light.blob, preview: light.preview });
      else if (file.size <= MAX_BYTES) added.push({ key: newKey(), name: file.name, mime: type, blob: file, preview: null });
      else setNote(w.tooBig(file.name));
    }
    setFiles((list) => [...list, ...added].slice(0, MAX_FILES));
    setPreparing(false);
  };

  const remove = (key: string) =>
    setFiles((list) => {
      const gone = list.find((f) => f.key === key);
      if (gone?.preview) URL.revokeObjectURL(gone.preview);
      return list.filter((f) => f.key !== key);
    });

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy || preparing || (!body.trim() && files.length === 0)) return;
    setBusy(true);
    setNote("");
    const attachments = await Promise.all(files.map(async (f) => ({ name: f.name, mime: f.mime, data: await base64Of(f.blob) })));
    const a = await sendMessage(projectId, body.trim(), attachments);
    setBusy(false);
    if (a.state === "out") return onOut();
    if (a.state !== "ok") return setNote(w.failed);
    files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
    setBody("");
    setKept(false);
    setFiles([]);
    await onChanged();
  };

  // Enter sends on a computer (Shift + Enter: a new line); a phone keeps Enter for a new line.
  const onKey = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
      e.preventDefault();
      void submit();
    }
  };

  const empty = !body.trim() && files.length === 0;
  return (
    <form onSubmit={submit} className="shrink-0 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4" data-composer>
      <div className="-mx-1 mb-2 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none]" role="group" aria-label={c.quickLabel} data-quick-replies>
        {quick.map((q) => (
          <button key={q} type="button" onClick={() => put(q)} className="min-h-12 shrink-0 rounded-full bg-[var(--sp-raise-2)] px-5 text-base whitespace-nowrap text-white transition-colors hover:bg-[var(--sp-raise-3)]" data-quick-reply>
            {q}
          </button>
        ))}
      </div>
      {files.length > 0 ? (
        <ul className="mb-2 flex flex-wrap gap-2" data-attached>
          {files.map((f) => (
            <li key={f.key} className="flex items-center gap-2 rounded-2xl bg-white/[0.05] py-1 ps-1 pe-1" data-attached-file>
              {f.preview ? (
                <img src={f.preview} alt="" className="size-11 rounded-xl object-cover" />
              ) : (
                <span className="flex size-11 items-center justify-center rounded-xl bg-white/[0.06]">
                  <FileText className="size-5 text-[var(--champagne)]" aria-hidden="true" />
                </span>
              )}
              <span className="max-w-32 truncate text-sm text-bone">{f.name}</span>
              <button type="button" onClick={() => remove(f.key)} aria-label={w.remove(f.name)} className="flex size-11 items-center justify-center rounded-full text-mist hover:text-white">
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-end gap-1.5 rounded-[2rem] bg-[var(--sp-raise-2)] p-1.5 shadow-[0_1px_0_rgb(255_240_228/0.05)_inset] focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--champagne)_65%,transparent)]" data-composer-box>
        <label className={"inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-mist transition-colors hover:bg-white/[0.06] hover:text-white " + (files.length >= MAX_FILES || preparing ? "pointer-events-none opacity-50" : "")} title={c.attach}>
          {preparing ? <Spinner /> : <Paperclip className="size-5" aria-hidden="true" />}
          <span className="sr-only">{preparing ? w.preparing : c.attach}</span>
          <input type="file" accept={ACCEPT} multiple onChange={(e) => void pick(e)} disabled={files.length >= MAX_FILES || preparing} className="sr-only" data-attach />
        </label>
        <label className="min-w-0 flex-1">
          <span className="sr-only">{w.label}</span>
          <textarea
            ref={area}
            id={id}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            maxLength={6000}
            dir="auto"
            placeholder={c.placeholder}
            className="block max-h-40 min-h-12 w-full resize-none rounded-none px-1 py-3 text-base leading-snug text-white placeholder:text-mist/75 focus:outline-none"
            data-composer-body
            data-bare
          />
        </label>
        <button
          type="submit"
          disabled={busy || preparing || empty}
          aria-label={c.send}
          title={c.send}
          className={"inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-[filter,opacity,background-color] hover:brightness-107 disabled:opacity-45 " + (quiet ? "bg-[var(--sp-raise-3)] text-white" : "bg-[linear-gradient(135deg,var(--champagne-light),var(--champagne)_45%,var(--champagne-deep))] text-ink")}
          data-send={quiet ? "quiet" : "champagne"}
        >
          {busy ? <Spinner /> : <ArrowUp className="size-5" aria-hidden="true" />}
        </button>
      </div>
      {kept && body.trim() ? (
        <p className="mt-1.5 px-2 text-base text-mist" data-draft-kept>
          {t.privateAtelier.space.messages.draft}
        </p>
      ) : null}
      {note ? (
        <Msg tone="error" className="mt-2">
          {note}
        </Msg>
      ) : null}
    </form>
  );
}
