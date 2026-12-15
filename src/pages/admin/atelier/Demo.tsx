import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, Play, RefreshCw, Trash2 } from "lucide-react";
import { adminCall, btn, btnMain } from "../ui";
import { Block, CopyButton, ErrorLine, useFail, type Go } from "./shared";

/*
 * « Démonstration » (15/12/2026): a client « Demo » and his commission, made from the real data of a piece of the house (its
 * 3D model, its making photos and film), to show the client space as a client lives it. Everything is marked DEMO; no real
 * payment, no e-mail. Its password is made by the server and shown here once only: kept in this screen while it is open,
 * never saved in the browser, never written anywhere. « Supprimer la démo » takes everything away.
 */

type State = { exists: boolean; clientId: string | null; projectId: string | null; email: string; piece: string | null };
type Made = { email: string; password: string; projectId: string; piece: string; signin: string };

export default function Demo({ token, onExpired, go }: { token: string; onExpired: () => void; go: Go }) {
  const [state, setState] = useState<State | null>(null);
  const [made, setMade] = useState<Made | null>(null);
  const [busy, setBusy] = useState("");
  const [err, fail, setErr] = useFail(onExpired);

  const load = async () => setState((await adminCall(token, "GET", "/api/admin/atelier/demo")) as unknown as State);

  useEffect(() => {
    let alive = true;
    adminCall(token, "GET", "/api/admin/atelier/demo").then(
      (r) => alive && setState(r as unknown as State),
      (x: unknown) => alive && fail(x),
    );
    return () => {
      alive = false;
    };
  }, [token, fail]);

  const create = async () => {
    if (state?.exists && !window.confirm("Refaire la démonstration ? L'ancienne est supprimée et un nouveau mot de passe est créé.")) return;
    setBusy("create");
    setErr("");
    setMade(null);
    try {
      const r = (await adminCall(token, "POST", "/api/admin/atelier/demo")) as unknown as Made;
      setMade({ email: r.email, password: r.password, projectId: r.projectId, piece: r.piece, signin: r.signin });
      await load();
    } catch (x) {
      fail(x);
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    if (!window.confirm("Supprimer la démonstration ? Le client « Demo », sa commande et ses fichiers sont effacés.")) return;
    setBusy("delete");
    setErr("");
    try {
      await adminCall(token, "DELETE", "/api/admin/atelier/demo");
      setMade(null);
      await load();
    } catch (x) {
      fail(x);
    } finally {
      setBusy("");
    }
  };

  return (
    <Block
      title="Démonstration"
      intro="Un client « Demo » et sa commande, faits avec les vraies photos, le vrai film et le vrai modèle 3D d'une pièce de la maison, pour montrer l'espace client tel qu'un client le vit. Tout y est marqué DEMO : aucun vrai paiement, aucun e-mail."
      data-admin-demo={state?.exists ? "1" : "0"}
    >
      {!state ? (
        <p className="flex items-center gap-2 text-base text-bone" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Chargement
        </p>
      ) : state.exists ? (
        <div className="grid gap-2 text-base">
          <p className="text-white">
            La démonstration existe : <span className="text-rose-light">{state.piece}</span>
          </p>
          <p className="break-all text-bone">E-mail de connexion : {state.email}</p>
          {!made ? <p className="text-mist">Le mot de passe n'est plus affiché. Pour en avoir un nouveau, refaites la démonstration.</p> : null}
        </div>
      ) : (
        <p className="text-base text-bone">Aucune démonstration pour l'instant.</p>
      )}

      {made ? (
        <div className="grid gap-3 border border-rose-light bg-rose-deep/20 p-4 sm:p-5" data-admin-demo-made>
          <p className="text-base text-white">Démonstration prête. Pour entrer dans l'espace client :</p>
          <dl className="grid gap-3 text-base">
            <div className="grid gap-1">
              <dt className="text-mist">Adresse</dt>
              <dd className="break-all text-white">{made.signin}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-mist">E-mail</dt>
              <dd className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="block min-h-12 flex-1 border border-white/20 px-4 py-3 break-all text-white">{made.email}</code>
                <CopyButton text={made.email} label="Copier l'e-mail" />
              </dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-mist">Mot de passe</dt>
              <dd className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="block min-h-12 flex-1 border border-white/20 px-4 py-3 break-all text-white" data-admin-demo-password>
                  {made.password}
                </code>
                <CopyButton text={made.password} label="Copier" />
              </dd>
            </div>
          </dl>
          <p className="text-base text-rose-light">Ce mot de passe ne sera plus affiché.</p>
        </div>
      ) : null}

      <ErrorLine text={err} />
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btnMain + " w-full sm:w-auto"} onClick={() => void create()} disabled={busy !== ""} data-admin-demo-create>
          {busy === "create" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : state?.exists ? <RefreshCw className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />} {state?.exists ? "Refaire la démo" : "Créer la démo"}
        </button>
        {state?.exists && state.clientId && state.projectId ? (
          <button type="button" className={btn + " w-full sm:w-auto"} onClick={() => go({ nav: "clients", clientId: state.clientId, projectId: state.projectId })} data-admin-demo-open>
            Ouvrir la commande de démonstration <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        {state?.exists ? (
          <button type="button" className={btn + " w-full sm:w-auto"} onClick={() => void remove()} disabled={busy !== ""} data-admin-demo-delete>
            {busy === "delete" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />} Supprimer la démo
          </button>
        ) : null}
      </div>
      {busy === "create" ? <p className="text-base text-mist">Préparation des photos et du film de la pièce : quelques secondes.</p> : null}
    </Block>
  );
}
