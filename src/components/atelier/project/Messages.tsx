/*
 * The conversation of a commission (data-conversation, 18/12/2026): always in view, like a real chat. The messages of the house on
 * the left and his own on the right in bubbles, the photos of the atelier in the thread, the hour discreet; the decisions of the
 * commission (a version published, a quotation sent, a payment received…) as small light lines between them; « New » above the
 * first message he had not read. At its foot the composer (data-composer): a text that grows, photos or a PDF (up to 4, 10 MB
 * each; photos made lighter in the browser, src/lib/photos.ts), three quick replies, Send. A text begun and left is kept for this
 * visit (sessionStorage, per commission). The thread scrolls by itself, never the page; the messages of the house count as read
 * once they have been seen a moment (onSeen).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { ArrowUp, CheckCheck, FileText, Paperclip, X } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import Lightbox from "@/components/Lightbox";
import type { MediaItem } from "@/data/types";
import { useI18n } from "@/i18n";
import { base64Of, preparePhoto } from "@/lib/photos";
import { money, sendMessage, type Project, type ThreadEvent, type ThreadMessage } from "@/lib/atelier";
import { waLink } from "@/lib/site";
import { Msg, Spinner } from "../ui";

const MAX_FILES = 4;
/** The thread shows its latest items; the earlier ones on request. */
const SHOWN = 40;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,.heic,.heif";
const IMAGE = /^image\/(jpeg|png|webp|heic|heif)$/;
/** Seen this long in view, the messages of the house count as read. */
const SEEN_MS = 1200;

type Picked = { key: string; name: string; mime: string; blob: Blob; preview: string | null };

let picked = 0;
const newKey = () => "f" + ++picked;

/** The hour of a message, or its day and hour when it is not today. */
function when(iso: string, intl: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const same = d.toDateString() === new Date().toDateString();
  return new Intl.DateTimeFormat(intl, same ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

export function Conversation({
  p,
  onChanged,
  onOut,
  onSeen,
  active,
  head,
  className = "",
}: {
  p: Project;
  onChanged: () => Promise<void>;
  onOut: () => void;
  /** The messages of the house were seen (read them on the server). */
  onSeen: () => void;
  /** In view (the dock of a computer on screen, the panel or the screen open). */
  active: boolean;
  /** Something before the title (the way back of a phone, the close of a panel). */
  head?: ReactNode;
  className?: string;
}) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.messages;
  const c = t.privateAtelier.commission.chat;
  const [open, setOpen] = useState<{ items: MediaItem[]; index: number } | null>(null);
  const [all, setAll] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const hidden = all ? 0 : Math.max(0, p.thread.length - SHOWN);
  const shown = hidden ? p.thread.slice(hidden) : p.thread;
  const unread = p.thread.filter((m) => m.type === "message" && m.author === "house" && !m.readAt).length;

  // « New » stays above the first message he had not read when the page opened (until he leaves it).
  const [firstUnread] = useState(() => p.thread.find((m) => m.type === "message" && m.author === "house" && !m.readAt)?.id ?? null);

  // At the end of the thread when it opens, and when a message comes (his own or the house's); at « New » when there is one.
  const last = p.thread[p.thread.length - 1]?.id ?? "";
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

  return (
    <div data-conversation data-unread={unread} className={className}>
      <header className="flex shrink-0 items-center gap-3 px-4 pt-4 pb-3 sm:px-5">
        {head}
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl leading-tight text-white">{c.title}</h2>
          <p className="truncate text-sm text-mist">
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
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white/[0.06] px-4 text-sm text-bone transition-colors hover:bg-white/10 hover:text-white"
          data-conversation-whatsapp
        >
          <BrandIcon name="whatsapp" className="size-4 text-[var(--champagne)]" /> <span>WhatsApp</span>
        </a>
      </header>

      <div ref={scroller} className="px-3 pb-3 sm:px-4" data-thread-scroll tabIndex={0} role="region" aria-label={c.title}>
        {p.thread.length === 0 ? <p className="sp-text mx-auto max-w-sm px-2 pt-10 text-center">{c.empty}</p> : null}
        {hidden ? (
          <div className="flex justify-center pt-2">
            <button type="button" onClick={() => setAll(true)} className="min-h-11 rounded-full bg-white/[0.05] px-4 text-sm text-bone hover:text-white" data-thread-earlier={hidden}>
              {w.earlier}
            </button>
          </div>
        ) : null}
        <ol className="grid gap-2.5 pt-2" data-thread aria-live="polite">
          {shown.map((item) => (
            <ThreadItem key={item.id} item={item} newMark={item.id === firstUnread ? c.newMark : null} onOpen={(items, index) => setOpen({ items, index })} intl={intl} />
          ))}
        </ol>
      </div>

      <Composer p={p} onChanged={onChanged} onOut={onOut} />
      {open ? <Lightbox items={open.items} index={open.index} onIndex={(index) => setOpen({ ...open, index })} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

function ThreadItem({ item, newMark, onOpen, intl }: { item: ThreadMessage | ThreadEvent; newMark: string | null; onOpen: (items: MediaItem[], index: number) => void; intl: string }) {
  return (
    <>
      {newMark ? (
        <li className="flex items-center justify-center py-1" data-unread-divider>
          <span className="rounded-full bg-[color-mix(in_srgb,var(--champagne)_18%,transparent)] px-3 py-1 text-xs font-semibold tracking-[0.16em] text-[var(--champagne)] uppercase">{newMark}</span>
        </li>
      ) : null}
      {item.type === "message" ? <Message m={item} onOpen={onOpen} intl={intl} /> : <Event e={item} intl={intl} />}
    </>
  );
}

function Message({ m, onOpen, intl }: { m: ThreadMessage; onOpen: (items: MediaItem[], index: number) => void; intl: string }) {
  const { t } = useI18n();
  const w = t.privateAtelier.messages;
  const mine = m.author === "client";
  const photos = m.files.filter((f) => f.kind === "image" && /^image\/(jpeg|png|webp)$/.test(f.mime));
  const others = m.files.filter((f) => !photos.includes(f));
  const items: MediaItem[] = photos.map((f) => ({ type: "image", src: f.url, alt: w.photoAlt(f.name) }));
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
        <div className={"bubble " + (mine ? "bubble-client" : "bubble-house")}>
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
        </div>
      ) : null}
      <p className="mt-1 flex flex-wrap items-center gap-1.5 px-1 text-xs text-mist">
        {mine ? null : <span className="font-semibold tracking-[0.14em]">BERETE ·</span>}
        <time dateTime={m.at}>{when(m.at, intl)}</time>
        {mine && m.readAt ? (
          <span className="inline-flex items-center gap-1" data-message-seen>
            · <CheckCheck className="size-3.5 text-[var(--champagne)]" aria-hidden="true" /> {t.privateAtelier.space.messages.seen}
          </span>
        ) : null}
      </p>
    </li>
  );
}

/** A decision of the commission in one human sentence (null: nothing to say to the client). */
function useEventText(): (e: ThreadEvent) => string | null {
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

function Event({ e, intl }: { e: ThreadEvent; intl: string }) {
  const text = useEventText()(e);
  if (!text) return null;
  return (
    <li className="flex justify-center px-4 py-1.5" data-thread-event={e.kind}>
      <p className="max-w-[90%] text-center text-sm leading-snug text-mist">
        {text}{" "}
        <time dateTime={e.at} className="whitespace-nowrap text-mist/70">
          {when(e.at, intl)}
        </time>
      </p>
    </li>
  );
}

function Composer({ p, onChanged, onOut }: { p: Project; onChanged: () => Promise<void>; onOut: () => void }) {
  const { t } = useI18n();
  const w = t.privateAtelier.messages;
  const c = t.privateAtelier.commission.chat;
  const draftKey = "bj-draft-" + p.id;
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
    const a = await sendMessage(p.id, body.trim(), attachments);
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
          <button key={q} type="button" onClick={() => put(q)} className="min-h-11 shrink-0 rounded-full bg-white/[0.06] px-4 text-sm whitespace-nowrap text-bone transition-colors hover:bg-white/10 hover:text-white" data-quick-reply>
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
      <div className="flex items-end gap-1.5 rounded-[1.5rem] bg-[var(--sp-raise-2)] p-1.5 shadow-[0_1px_0_rgb(255_240_228/0.05)_inset] focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--champagne)_65%,transparent)]" data-composer-box>
        <label className={"inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-mist transition-colors hover:bg-white/[0.06] hover:text-white " + (files.length >= MAX_FILES || preparing ? "pointer-events-none opacity-50" : "")} title={c.attach}>
          {preparing ? <Spinner /> : <Paperclip className="size-5" aria-hidden="true" />}
          <span className="sr-only">{preparing ? w.preparing : c.attach}</span>
          <input type="file" accept={ACCEPT} multiple onChange={(e) => void pick(e)} disabled={files.length >= MAX_FILES || preparing} className="sr-only" data-attach />
        </label>
        <label className="min-w-0 flex-1">
          <span className="sr-only">{w.label}</span>
          <textarea
            ref={area}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            maxLength={6000}
            dir="auto"
            placeholder={c.placeholder}
            className="block max-h-40 min-h-11 w-full resize-none rounded-none px-1 py-2.5 text-base leading-snug text-white placeholder:text-mist/60 focus:outline-none"
            data-composer-body
            data-bare
          />
        </label>
        <button type="submit" disabled={busy || preparing || empty} aria-label={c.send} title={c.send} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--champagne-light),var(--champagne)_45%,var(--champagne-deep))] text-ink transition-[filter,opacity] hover:brightness-107 disabled:opacity-35" data-send>
          {busy ? <Spinner /> : <ArrowUp className="size-5" aria-hidden="true" />}
        </button>
      </div>
      {kept && body.trim() ? (
        <p className="mt-1.5 px-2 text-sm text-mist" data-draft-kept>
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
