/*
 * The Inspiration Board of the client (/vip/inspiration, 15/12/2026): the techniques and the creations he saved, each with his
 * own note; sent to the house in one gesture, for one of his commissions (a message in its thread) or as a new consultation.
 * The house reads it in the admin (Private Atelier → Inspiration). Behind the switch of the house: off, the page leads back to
 * the Salon.
 */
import { useEffect, useState } from "react";
import { ArrowRight, Send, Trash2 } from "lucide-react";
import { MediaView } from "@/components/Media";
import PieceThumb from "@/components/PieceThumb";
import { macroOf, settingBySlug } from "@/data/artOfSetting";
import { defaultCatalogue } from "@/data/catalogue";
import { Link, Navigate, useI18n } from "@/i18n";
import { day } from "@/lib/atelier";
import { KeepCase, keepDot } from "@/lib/pieceName";
import { frameSizes } from "@/lib/responsive";
import { board, noteItem, removeItem, sendBoard, useSpaceCatalogue, type Board, type BoardItem } from "@/lib/space";
import { SpaceGate, SpaceSkeleton, useSpace } from "@/components/atelier/space/Shell";
import { Msg, Spinner } from "@/components/atelier/ui";
import { spaceSettingHref } from "./SpaceSettings";

export default function SpaceInspirationPage() {
  return (
    <SpaceGate area="inspiration">
      <BoardPage />
    </SpaceGate>
  );
}

function BoardPage() {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.space.inspiration;
  const { me } = useSpace();
  const cat = useSpaceCatalogue();
  const [data, setData] = useState<Board | null>(null);
  const on = Boolean(me.features?.inspiration);
  useEffect(() => {
    if (!on) return;
    void board().then((a) => a.state === "ok" && setData(a));
  }, [on]);
  if (!on) return <Navigate to="/vip" replace />;
  if (!data || !cat) return <SpaceSkeleton />;

  return (
    <section className="wrap pt-10 lg:pt-14" data-space-inspiration aria-labelledby="space-inspiration-title">
      <h1 id="space-inspiration-title" className="title-caps t-hero tracking-[0.1em] text-white">
        {t.privateAtelier.space.nav.inspiration}
      </h1>
      <p className="piece-text mt-5 max-w-2xl">{w.intro}</p>

      {data.items.length === 0 ? (
        <div className="mt-12 grid gap-6 border border-white/10 p-8 sm:p-10" data-board-empty>
          <p className="piece-text">{w.empty}</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/vip/art-of-setting" className="btn-secondary">
              {t.privateAtelier.space.nav.settings} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
            <Link to="/vip/from-the-atelier" className="btn-secondary">
              {t.privateAtelier.space.nav.atelier} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-16">
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2" data-board-items>
            {data.items.map((item) => (
              <Item key={item.id} item={item} cat={cat.localized} onBoard={setData} />
            ))}
          </ul>
          <SendPanel onBoard={setData} />
        </div>
      )}

      {data.sends.length > 0 ? (
        <div className="mt-16 border-t border-white/10 pt-10" data-board-history>
          <h2 className="text-xs font-medium tracking-[0.22em] text-mist uppercase">{w.history}</h2>
          <ul className="mt-4 grid gap-2">
            {data.sends.map((s) => (
              <li key={s.id} className="text-base text-bone" data-board-sent={s.id}>
                {w.sentLine(day(s.at, intl), s.project, s.count)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function Item({ item, cat, onBoard }: { item: BoardItem; cat: NonNullable<ReturnType<typeof useSpaceCatalogue>>["localized"]; onBoard: (b: Board) => void }) {
  const { t } = useI18n();
  const w = t.privateAtelier.space.inspiration;
  const [note, setNote] = useState(item.note);
  const [busy, setBusy] = useState<"note" | "remove" | null>(null);
  const [saved, setSaved] = useState(false);
  const setting = item.kind === "setting" ? settingBySlug(item.ref) : undefined;
  const piece = item.kind === "piece" ? cat.pieces.find((p) => p.slug === item.ref) : undefined;
  // A creation hidden since in the admin: not shown (the board keeps it, the house may publish it again).
  if (!setting && !piece) return null;
  const macro = setting ? macroOf(setting, [...cat.pieces, ...defaultCatalogue.pieces]) : undefined;
  const href = setting ? spaceSettingHref(setting) : "/vip/from-the-atelier/" + piece!.slug;

  const keep = async () => {
    setBusy("note");
    const a = await noteItem(item.id, note.trim());
    setBusy(null);
    if (a.state === "ok" && "items" in a) {
      setSaved(true);
      onBoard(a);
    }
  };
  const drop = async () => {
    setBusy("remove");
    const a = await removeItem(item.id);
    setBusy(null);
    if (a.state === "ok" && "items" in a) onBoard(a);
  };

  return (
    <li className="grid content-start gap-4" data-board-item={item.kind + ":" + item.ref}>
      <Link to={href} className="group block">
        <span className="relative block aspect-[4/5] overflow-hidden bg-ink">
          {setting && macro ? <MediaView item={macro} alt={setting.name} fit="cover" sizes={"(max-width: 639px) 92vw, " + frameSizes(0.33, 90)} frame={4 / 5} /> : null}
          {piece ? <PieceThumb piece={piece} sizes={"(max-width: 639px) 92vw, " + frameSizes(0.33, 90)} /> : null}
        </span>
        <span className="mt-4 block text-xs font-medium tracking-[0.22em] text-rose-light uppercase">{setting ? w.setting : w.creation}</span>
        <span className="title-caps mt-1 block text-lg leading-snug tracking-[0.08em] break-words text-white transition-colors group-hover:text-rose-light">
          {setting ? setting.name : <KeepCase title={piece!.title}>{keepDot}</KeepCase>}
        </span>
      </Link>
      <label className="block text-sm text-bone">
        {w.note}
        <textarea
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setSaved(false);
          }}
          rows={3}
          maxLength={1000}
          dir="auto"
          placeholder={w.notePlaceholder}
          className="mt-2 block w-full border border-white/25 bg-ink px-4 py-3 text-base text-white placeholder:text-mist/50 focus:border-rose-light focus:outline-none"
          data-board-note
        />
      </label>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" onClick={() => void keep()} disabled={busy !== null || note.trim() === item.note} className="btn-secondary disabled:opacity-50" data-board-note-save>
          {busy === "note" ? <Spinner /> : null} {w.saveNote}
        </button>
        <button type="button" onClick={() => void drop()} disabled={busy !== null} className="btn-secondary text-mist hover:text-white disabled:opacity-50" data-board-remove>
          {busy === "remove" ? <Spinner /> : <Trash2 className="size-4" aria-hidden="true" />} {w.remove}
        </button>
        {saved ? (
          <span className="text-sm text-rose-light" role="status" data-board-note-saved>
            {w.noteSaved}
          </span>
        ) : null}
      </div>
    </li>
  );
}

/** Send the whole board to the house: for one of the commissions (its thread), or as a new consultation. */
function SendPanel({ onBoard }: { onBoard: (b: Board) => void }) {
  const { t } = useI18n();
  const w = t.privateAtelier.space.inspiration;
  const { me } = useSpace();
  const [to, setTo] = useState<string>(me.projects[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"sent" | "wait" | "error" | null>(null);
  const send = async () => {
    setBusy(true);
    setDone(null);
    const a = await sendBoard(to || null, note.trim());
    setBusy(false);
    if (a.state === "ok" && "items" in a) {
      onBoard(a);
      setNote("");
      setDone("sent");
    } else setDone(a.state === "wait" ? "wait" : "error");
  };
  return (
    <aside className="grid content-start gap-5 border border-white/15 p-6 lg:sticky lg:top-28 lg:self-start" data-board-send aria-labelledby="board-send-title">
      <h2 id="board-send-title" className="eyebrow">
        {w.sendTitle}
      </h2>
      <label className="block text-sm text-bone">
        {w.to}
        <select value={to} onChange={(e) => setTo(e.target.value)} className="mt-2 block min-h-12 w-full border border-white/20 bg-ink px-3 text-base text-white focus:border-rose-light focus:outline-none" data-board-to>
          {me.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
          <option value="">{w.newConsultation}</option>
        </select>
      </label>
      <label className="block text-sm text-bone">
        {w.message}
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} dir="auto" className="mt-2 block w-full border border-white/25 bg-ink px-4 py-3 text-base text-white focus:border-rose-light focus:outline-none" data-board-message />
      </label>
      <button type="button" onClick={() => void send()} disabled={busy} className="btn-primary w-full disabled:opacity-60" data-board-send-go>
        {busy ? <Spinner /> : <Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />} {w.send}
      </button>
      {done === "sent" ? (
        <Msg tone="ok">
          <span data-board-sent-ok>{w.sent}</span>
        </Msg>
      ) : done ? (
        <Msg tone="error">{done === "wait" ? w.wait : t.privateAtelier.error}</Msg>
      ) : null}
    </aside>
  );
}
