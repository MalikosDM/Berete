/*
 * The Inspiration Board as the pages of the space read it (15/12/2026): what the client saved (techniques, creations), a
 * button to save or unsave one, shared by The Art of Setting and From the Atelier. Behind the switch of the house (admin):
 * when it is off, nothing of it shows.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useI18n } from "@/i18n";
import { board, removeItem, saveItem, type BoardItem } from "@/lib/space";
import { Spinner } from "../ui";
import { useSpace } from "./Shell";

type BoardState = {
  on: boolean;
  items: BoardItem[];
  find: (kind: BoardItem["kind"], ref: string) => BoardItem | undefined;
  toggle: (kind: BoardItem["kind"], ref: string) => Promise<void>;
  set: (items: BoardItem[]) => void;
  reload: () => Promise<void>;
};

const BoardContext = createContext<BoardState | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const { me } = useSpace();
  const on = Boolean(me.features?.inspiration);
  const [items, setItems] = useState<BoardItem[]>([]);
  const reload = useCallback(async () => {
    if (!on) return;
    const a = await board();
    if (a.state === "ok") setItems(a.items);
  }, [on]);
  useEffect(() => {
    // A load from the server: its state is set when the answer comes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);
  const find = useCallback((kind: BoardItem["kind"], ref: string) => items.find((i) => i.kind === kind && i.ref === ref), [items]);
  const toggle = useCallback(
    async (kind: BoardItem["kind"], ref: string) => {
      const had = items.find((i) => i.kind === kind && i.ref === ref);
      const a = had ? await removeItem(had.id) : await saveItem(kind, ref);
      if (a.state === "ok" && "items" in a) setItems(a.items);
    },
    [items],
  );
  return <BoardContext.Provider value={{ on, items, find, toggle, set: setItems, reload }}>{children}</BoardContext.Provider>;
}

export function useBoard(): BoardState {
  const b = useContext(BoardContext);
  if (!b) throw new Error("useBoard outside BoardProvider");
  return b;
}

/** Save a technique or a creation to the board (or take it off): a quiet line, the state said in words. */
export function SaveButton({ kind, refId, className = "" }: { kind: BoardItem["kind"]; refId: string; className?: string }) {
  const { t } = useI18n();
  const w = t.privateAtelier.space.inspiration;
  const b = useBoard();
  const [busy, setBusy] = useState(false);
  if (!b.on) return null;
  const saved = Boolean(b.find(kind, refId));
  return (
    <button
      type="button"
      onClick={async () => {
        setBusy(true);
        await b.toggle(kind, refId);
        setBusy(false);
      }}
      aria-pressed={saved}
      disabled={busy}
      data-board-save={kind + ":" + refId}
      data-saved={saved ? "true" : undefined}
      className={"btn-secondary disabled:opacity-60 " + (saved ? "text-rose-light" : "") + " " + className}
    >
      {busy ? <Spinner /> : saved ? <BookmarkCheck className="size-4" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />} {saved ? w.saved : w.save}
    </button>
  );
}
