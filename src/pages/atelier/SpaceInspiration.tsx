/*
 * The Inspiration Board of the client (/vip/inspiration, 15/12/2026): the techniques and the creations he saved, each with his
 * own note; sent to the house in one gesture, for one of his commissions (a message in its thread) or as a new consultation.
 * The house reads it in the admin (Private Atelier → Inspiration). Behind the switch of the house: off, the page leads back to
 * the Salon.
 */
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Bookmark, Send, Trash2 } from "lucide-react";
import { MediaView } from "@/components/Media";
import PieceThumb from "@/components/PieceThumb";
import { macroOf, settingBySlug } from "@/data/artOfSetting";
import { defaultCatalogue } from "@/data/catalogue";
import { similarPieces } from "@/data/relations";
import type { Piece } from "@/data/types";
import { Link, Navigate, useI18n } from "@/i18n";
import { day } from "@/lib/atelier";
import { KeepCase, keepDot } from "@/lib/pieceName";
import { frameSizes } from "@/lib/responsive";
import { board, noteItem, removeItem, saveItem, sendBoard, useSpaceCatalogue, type Board, type BoardItem } from "@/lib/space";
import "@/styles/space-1812.css";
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
  const c = t.privateAtelier.commission.board;
  const { me } = useSpace();
  const cat = useSpaceCatalogue();
  const [data, setData] = useState<Board | null>(null);
  const on = Boolean(me.features?.inspiration);
  useEffect(() => {
    if (!on) return;
    void board().then((a) => a.state === "ok" && setData(a));
  }, [on]);
  // What the house proposes: real public creations, those near the ones he saved first, never one already on his board.
  const suggestions = useMemo(() => {
    if (!cat || !data) return [];
    const pieces = cat.localized.pieces.filter((p) => Boolean(p.cover?.src));
    const saved = new Set(data.items.filter((i) => i.kind === "piece").map((i) => i.ref));
    const near = pieces.filter((p) => saved.has(p.slug)).flatMap((p) => similarPieces(cat.localized, p, 4));
    const order = [...near, ...pieces.filter((p) => p.featured), ...pieces];
    const out: Piece[] = [];
    for (const p of order) if (!saved.has(p.slug) && !out.includes(p) && out.length < 6) out.push(p);
    return out;
  }, [cat, data]);
  if (!on) return <Navigate to="/vip" replace />;
  if (!data || !cat) return <SpaceSkeleton />;
  const empty = data.items.length === 0;

  return (
    <section className="wrap pt-6 lg:pt-10" data-space-inspiration aria-labelledby="space-inspiration-title">
      <p className="sp-label">{t.privateAtelier.eyebrow}</p>
      <h1 id="space-inspiration-title" className="sp-title mt-2">
        {t.privateAtelier.space.nav.inspiration}
      </h1>
      <p className="sp-text mt-3 max-w-2xl">{empty ? c.emptyText : w.intro}</p>

      {empty ? (
        <div className="mt-6 flex flex-wrap gap-3" data-board-empty>
          <Link to="/vip/from-the-atelier" className="btn-line">
            {c.explore} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          <Link to="/vip/art-of-setting" className="btn-quiet">
            {t.privateAtelier.space.nav.settings} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-12">
          <div className="min-w-0">
            <h2 className="sp-label">{c.saved}</h2>
            {/* A mosaic: the images at their own height, two or three columns. */}
            <ul className="mt-4 columns-1 gap-5 sm:columns-2 xl:columns-3 [&>li]:mb-5 [&>li]:break-inside-avoid" data-board-items>
              {data.items.map((item, i) => (
                <Item key={item.id} item={item} cat={cat.localized} onBoard={setData} tall={i % 3 === 0} />
              ))}
            </ul>
          </div>
          <SendPanel onBoard={setData} />
        </div>
      )}

      {suggestions.length > 0 ? (
        <div className={empty ? "mt-8" : "mt-16"} data-board-house>
          <h2 className="sp-label">{c.house}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6" data-board-suggestions>
            {suggestions.map((p, i) => (
              <Suggestion key={p.slug} piece={p} tall={empty && (i === 0 || i === 4)} onBoard={setData} />
            ))}
          </ul>
        </div>
      ) : null}

      {data.sends.length > 0 ? (
        <div className="sp-soft mt-16 px-6 py-5" data-board-history>
          <h2 className="sp-label">{w.history}</h2>
          <ul className="mt-3 grid gap-2">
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

/** A creation the house proposes: its image, its name, a button to keep it on the board. */
function Suggestion({ piece, tall, onBoard }: { piece: Piece; tall: boolean; onBoard: (b: Board) => void }) {
  const { t } = useI18n();
  const w = t.privateAtelier.space.inspiration;
  const g = t.privateAtelier.space.gallery;
  const [busy, setBusy] = useState(false);
  const keep = async () => {
    setBusy(true);
    const a = await saveItem("piece", piece.slug);
    setBusy(false);
    if (a.state === "ok" && "items" in a) onBoard(a);
  };
  return (
    <li className={tall ? "md:row-span-2" : ""} data-board-suggestion={piece.slug}>
      <div className="group relative h-full overflow-hidden rounded-[24px] bg-[var(--sp-raise)] shadow-[var(--sp-shadow)]">
        <Link to={"/vip/from-the-atelier/" + piece.slug} className="block h-full">
          <span className={"relative block h-full overflow-hidden " + (tall ? "aspect-[4/5] md:aspect-auto md:min-h-full" : "aspect-[4/5]")}>
            <span className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-[1.03]">
              <PieceThumb piece={piece} sizes={"(max-width: 767px) 46vw, " + frameSizes(0.33, 48)} />
            </span>
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(10_7_5/0.9),transparent)]" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 p-4 pe-14 sm:p-5 sm:pe-16">
              <span className="block text-sm text-bone">{g.types[piece.type] ?? ""}</span>
              <span className="mt-0.5 block font-display text-xl leading-tight text-white sm:text-2xl">
                <KeepCase title={piece.title}>{keepDot}</KeepCase>
              </span>
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => void keep()}
          disabled={busy}
          aria-label={w.save + " · " + piece.title}
          className="sp-float absolute end-3 bottom-3 flex size-11 items-center justify-center rounded-full text-[var(--champagne)] transition-colors hover:text-white disabled:opacity-60"
          data-board-save={"piece:" + piece.slug}
        >
          {busy ? <Spinner /> : <Bookmark className="size-5" aria-hidden="true" />}
        </button>
      </div>
    </li>
  );
}

function Item({ item, cat, onBoard, tall }: { item: BoardItem; cat: NonNullable<ReturnType<typeof useSpaceCatalogue>>["localized"]; onBoard: (b: Board) => void; tall: boolean }) {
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
    <li className="sp-card grid content-start gap-4 overflow-hidden pb-5" data-board-item={item.kind + ":" + item.ref}>
      <Link to={href} className="group block">
        <span className={"relative block overflow-hidden bg-[var(--sp-raise-2)] " + (tall ? "aspect-[4/5]" : "aspect-square")}>
          {setting && macro ? <MediaView item={macro} alt={setting.name} fit="cover" sizes={"(max-width: 639px) 92vw, " + frameSizes(0.33, 90)} frame={tall ? 4 / 5 : 1} /> : null}
          {piece ? <PieceThumb piece={piece} sizes={"(max-width: 639px) 92vw, " + frameSizes(0.33, 90)} /> : null}
        </span>
        <span className="sp-label mt-4 block px-5">{setting ? w.setting : w.creation}</span>
        <span className="mt-1 block px-5 font-display text-2xl leading-tight break-words text-white transition-colors group-hover:text-[var(--champagne)]">
          {setting ? setting.name : <KeepCase title={piece!.title}>{keepDot}</KeepCase>}
        </span>
      </Link>
      <label className="block px-5 text-sm text-bone">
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
          className="mt-2 block w-full px-4 py-3 text-base text-white placeholder:text-mist/60 focus:outline-none"
          data-board-note
        />
      </label>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5">
        <button type="button" onClick={() => void keep()} disabled={busy !== null || note.trim() === item.note} className="btn-line disabled:opacity-50" data-board-note-save>
          {busy === "note" ? <Spinner /> : null} {w.saveNote}
        </button>
        <button type="button" onClick={() => void drop()} disabled={busy !== null} className="btn-quiet text-mist hover:text-white disabled:opacity-50" data-board-remove>
          {busy === "remove" ? <Spinner /> : <Trash2 className="size-4" aria-hidden="true" />} {w.remove}
        </button>
        {saved ? (
          <span className="text-sm text-[var(--champagne)]" role="status" data-board-note-saved>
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
    <aside className="sp-card-lg grid content-start gap-5 p-6 lg:sticky lg:top-28 lg:self-start" data-board-send aria-labelledby="board-send-title">
      <h2 id="board-send-title" className="font-display text-2xl text-white">
        {w.sendTitle}
      </h2>
      <label className="block text-sm text-bone">
        {w.to}
        <select value={to} onChange={(e) => setTo(e.target.value)} className="mt-2 block min-h-12 w-full px-3 text-base text-white focus:outline-none" data-board-to>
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
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} dir="auto" className="mt-2 block w-full px-4 py-3 text-base text-white focus:outline-none" data-board-message />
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
