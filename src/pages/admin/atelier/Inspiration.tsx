import { useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, Gem, LoaderCircle, RefreshCw, Sparkles } from "lucide-react";
import { macroOf, settingBySlug } from "@/data/artOfSetting";
import { defaultCatalogue } from "@/data/catalogue";
import { adminCall, btn, btnMain } from "../ui";
import { ErrorLine, Loading, Tag, useFail, when, type Go } from "./shared";

/*
 * « Inspiration » (15/12/2026): what the clients keep on their Inspiration Board in their space (techniques of The Art of
 * Setting, creations of the house, their notes), and what they sent to the house: for a commission (the message also stands
 * in its thread) or for a new consultation. « Marquer comme vu » once read.
 */

type Item = { id?: string; kind: string; ref: string; name: string; note: string; at?: string };
type Board = { client: { id: string; name: string; demo: boolean }; items: Item[] };
type Sent = { id: string; at: string; seenAt: string | null; note: string; client: { id: string; name: string }; project: { id: string; title: string } | null; items: Item[] };

/** The small image of an item: the macro of the technique, the cover of the creation (the real photos of the house). */
function useThumb(): (kind: string, ref: string) => string | null {
  return useMemo(() => {
    const pieces = defaultCatalogue.pieces;
    return (kind: string, ref: string) => {
      if (kind === "setting") {
        const s = settingBySlug(ref);
        return s ? (macroOf(s, pieces)?.src ?? null) : null;
      }
      return pieces.find((p) => p.slug === ref)?.cover.src ?? null;
    };
  }, []);
}

const hrefOf = (kind: string, ref: string) => (kind === "setting" ? "/atelier/art-of-setting/" + ref : "/pieces/" + ref);

export default function Inspiration({ token, onExpired, go }: { token: string; onExpired: () => void; go: Go }) {
  const [data, setData] = useState<{ boards: Board[]; sends: Sent[] } | null>(null);
  const [round, setRound] = useState(0);
  const [busy, setBusy] = useState("");
  const [err, fail] = useFail(onExpired);

  useEffect(() => {
    let alive = true;
    adminCall(token, "GET", "/api/admin/atelier/inspirations").then(
      (d) => alive && setData(d as unknown as { boards: Board[]; sends: Sent[] }),
      (x: unknown) => alive && fail(x),
    );
    return () => {
      alive = false;
    };
  }, [token, fail, round]);

  const seen = async (id: string) => {
    setBusy(id);
    try {
      await adminCall(token, "POST", "/api/admin/atelier/inspirations/sends/" + id + "/seen");
      setRound((n) => n + 1);
    } catch (x) {
      fail(x);
    } finally {
      setBusy("");
    }
  };

  if (!data) return err ? <ErrorLine text={err} /> : <Loading />;

  return (
    <div className="grid gap-6" data-admin-inspiration>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-3xl text-base text-mist">Ce que les clients gardent dans leur Inspiration Board (des techniques de serti, des créations de la maison, leurs notes) et ce qu'ils vous ont envoyé.</p>
        <button type="button" className={btn} onClick={() => setRound((n) => n + 1)}>
          <RefreshCw className="size-4" aria-hidden="true" /> Actualiser
        </button>
      </div>
      <ErrorLine text={err} />

      <section className="grid gap-4 border border-white/15 p-4 sm:p-7" data-admin-inspiration-sends>
        <h3 className="title-caps t-sub tracking-[0.12em]">Envoyés à la maison</h3>
        {data.sends.length === 0 ? <p className="text-base text-mist">Aucun envoi pour l'instant.</p> : null}
        <ul className="grid gap-4">
          {data.sends.map((s) => (
            <li key={s.id} className={"grid gap-3 border p-4 " + (s.seenAt ? "border-white/10" : "border-rose-light/60")} data-admin-send={s.id} data-admin-send-unseen={s.seenAt ? "0" : "1"}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-base text-white">
                    {s.client.name} <span className="text-mist">· {when(s.at)}</span>
                  </p>
                  <p className="mt-1 text-base text-bone">{s.project ? "Pour sa commande « " + s.project.title + " »" : "Pour une nouvelle consultation"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {s.seenAt ? <Tag tone="good">Vu le {when(s.seenAt)}</Tag> : <Tag tone="wait">Nouveau</Tag>}
                  {s.project ? (
                    <button type="button" className={btn} onClick={() => go({ nav: "clients", clientId: s.client.id, projectId: s.project!.id })}>
                      Ouvrir la commande
                    </button>
                  ) : null}
                  {!s.seenAt ? (
                    <button type="button" className={btnMain} onClick={() => void seen(s.id)} disabled={busy === s.id} data-admin-send-seen={s.id}>
                      {busy === s.id ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} Marquer comme vu
                    </button>
                  ) : null}
                </div>
              </div>
              {s.note ? <p className="border-l-2 border-rose-light/60 pl-3 text-base whitespace-pre-line text-white">{s.note}</p> : null}
              <Items items={s.items} />
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 border border-white/15 p-4 sm:p-7" data-admin-inspiration-boards>
        <h3 className="title-caps t-sub tracking-[0.12em]">Les Inspiration Boards</h3>
        {data.boards.length === 0 ? <p className="text-base text-mist">Aucun client n'a encore rien gardé.</p> : null}
        <ul className="grid gap-5">
          {data.boards.map((b) => (
            <li key={b.client.id} className="grid gap-3 border-t border-white/10 pt-4" data-admin-board={b.client.id}>
              <p className="flex flex-wrap items-center gap-2 text-base text-white">
                {b.client.name} {b.client.demo ? <Tag>Démonstration</Tag> : null}
                <span className="text-mist">· {b.items.length + (b.items.length > 1 ? " éléments" : " élément")}</span>
              </p>
              <Items items={b.items} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Items({ items }: { items: Item[] }) {
  const thumb = useThumb();
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((i, n) => {
        const src = thumb(i.kind, i.ref);
        return (
          <li key={(i.id ?? "") + i.kind + i.ref + n} className="flex gap-3 border border-white/10 p-3" data-admin-board-item={i.kind}>
            {src ? <img src={src} alt="" loading="lazy" className="size-20 shrink-0 bg-ink-soft object-cover" /> : <span className="flex size-20 shrink-0 items-center justify-center bg-ink-soft text-rose-light">{i.kind === "setting" ? <Sparkles className="size-5" aria-hidden="true" /> : <Gem className="size-5" aria-hidden="true" />}</span>}
            <div className="min-w-0">
              <p className="text-base text-mist">{i.kind === "setting" ? "Technique de serti" : "Création"}</p>
              <a href={hrefOf(i.kind, i.ref)} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1 text-base break-words text-white underline decoration-white/30 underline-offset-4 hover:text-rose-light">
                {i.name} <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
              </a>
              {i.note ? <p className="mt-1 text-base whitespace-pre-line break-words text-bone">« {i.note} »</p> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
