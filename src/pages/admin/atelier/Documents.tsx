import { useRef, useState, type FormEvent } from "react";
import { FileText, LoaderCircle, Send, Trash2, Upload } from "lucide-react";
import { base64Of, preparePhoto } from "@/lib/photos";
import { adminCall, btn, btnMain, iconBtn, inputCls } from "../ui";
import type { Section } from "./ProjectPage";
import { Block, DOC_KIND_FR, ErrorLine, labelCls, Saved, Tag, useFail, useFlash, when } from "./shared";
import { mb } from "./upload";

/*
 * The documents of a commission (15/12/2026): what Berete chooses to give the client in his space, beside the quotations
 * and the receipts the site makes itself: a certificate, a care guide, the PDF of a version, another document. Only what
 * Berete sends: the site never writes a certificate. A document waits as a draft (the client does not see it) until
 * « Publier » (the client is told); « Supprimer » takes it away for good.
 */

const MAX_BYTES = 20 * 1024 * 1024;
const KINDS = ["certificate", "care", "version", "other"] as const;
const SENT_AS_IS = /^(application\/pdf|image\/jpeg|image\/png|image\/webp)$/;

export default function Documents({ token, project: p, reload, onExpired }: Section) {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("certificate");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState("");
  const [err, fail, setErr] = useFail(onExpired);
  const [saved, flash] = useFlash();
  const input = useRef<HTMLInputElement>(null);
  const docs = p.documents ?? [];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!title.trim()) return setErr("Donnez un titre au document (le client le lit, en anglais de préférence).");
    if (!file) return setErr("Choisissez un PDF ou une photo.");
    setBusy("send");
    try {
      // A PDF or a JPEG / PNG / WebP photo goes as it is (20 MB at most); another photo (HEIC of an iPhone) is made a JPEG.
      const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      let blob: Blob = file;
      let mime = pdf ? "application/pdf" : file.type;
      let name = file.name;
      if (!pdf && !SENT_AS_IS.test(mime)) {
        const photo = await preparePhoto(file);
        if (!photo || !SENT_AS_IS.test(photo.type)) throw new Error("Ce fichier n'est ni un PDF ni une photo lisible.");
        if (photo.preview) URL.revokeObjectURL(photo.preview);
        blob = photo.blob;
        mime = photo.type;
        name = photo.name;
      }
      if (blob.size > MAX_BYTES) throw new Error("Trop lourd (" + mb(blob.size) + ", 20 Mo au plus).");
      await adminCall(token, "POST", "/api/admin/atelier/projects/" + p.id + "/documents", { kind, title: title.trim(), name, mime, data: await base64Of(blob) });
      setTitle("");
      setFile(null);
      if (input.current) input.current.value = "";
      await reload();
      flash("added");
    } catch (x) {
      fail(x);
    } finally {
      setBusy("");
    }
  };

  const publish = async (id: string) => {
    setBusy("p" + id);
    setErr("");
    try {
      await adminCall(token, "POST", "/api/admin/atelier/projects/" + p.id + "/documents/" + id + "/publish");
      await reload();
      flash("published");
    } catch (x) {
      fail(x);
    } finally {
      setBusy("");
    }
  };

  const remove = async (id: string, name: string) => {
    if (!window.confirm("Supprimer le document « " + name + " » ? Le client ne le verra plus.")) return;
    setBusy("d" + id);
    setErr("");
    try {
      await adminCall(token, "DELETE", "/api/admin/atelier/projects/" + p.id + "/documents/" + id);
      await reload();
    } catch (x) {
      fail(x);
    } finally {
      setBusy("");
    }
  };

  return (
    <Block
      id="documents"
      title="Documents"
      intro="Ce que vous donnez au client dans son espace, en plus des devis et des reçus que le site fait lui-même : un certificat, un guide d'entretien, le PDF d'une version. Seulement ce que vous envoyez : le site n'écrit jamais de certificat."
      data-admin-documents
    >
      <form onSubmit={submit} className="grid gap-4 border border-rose-light/30 p-4 sm:p-5" data-admin-doc-upload>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelCls}>
            Sorte de document
            <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as (typeof KINDS)[number])} className={inputCls}>
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {DOC_KIND_FR[k]}
                </option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            Titre (le client le lit)
            <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} className={inputCls} placeholder="Certificate of authenticity" autoComplete="off" />
          </label>
        </div>
        <label className={btn + " w-full cursor-pointer sm:w-auto sm:justify-self-start"}>
          <Upload className="size-4" aria-hidden="true" /> {file ? "Changer le fichier" : "Choisir un PDF ou une photo"}
          <input ref={input} type="file" accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {file ? (
          <p className="flex items-center gap-2 text-base break-all text-bone">
            <FileText className="size-4 shrink-0 text-rose-light" aria-hidden="true" /> {file.name} · {mb(file.size)}
          </p>
        ) : null}
        <p className="text-base text-mist">Un PDF ou une photo, 20 Mo au plus. Le document reste en brouillon jusqu'à « Publier ».</p>
        <ErrorLine text={err} />
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className={btnMain} disabled={busy === "send"}>
            {busy === "send" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Upload className="size-4" aria-hidden="true" />} Ajouter (brouillon)
          </button>
          <Saved show={saved === "added"} text="Document ajouté en brouillon" />
          <Saved show={saved === "published"} text="Publié : le client est prévenu" />
        </div>
      </form>

      {docs.length === 0 ? <p className="text-base text-mist">Aucun document pour l'instant.</p> : null}
      <ul className="grid gap-3">
        {docs.map((d) => (
          <li key={d.id} className="grid gap-3 border border-white/10 p-4 sm:flex sm:items-center sm:justify-between" data-admin-doc={d.id} data-admin-doc-published={d.publishedAt ? "1" : "0"}>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-base text-white">
                <span className="break-words">{d.title}</span> {d.publishedAt ? <Tag tone="good">Publié</Tag> : <Tag tone="wait">Brouillon</Tag>}
              </p>
              <p className="mt-1 text-base break-all text-mist">
                {DOC_KIND_FR[d.kind] ?? d.kind} · {d.name} · {mb(d.size)} · {d.publishedAt ? "publié le " + when(d.publishedAt) : "ajouté le " + when(d.createdAt)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={d.url} target="_blank" rel="noreferrer" className={btn}>
                <FileText className="size-4" aria-hidden="true" /> Ouvrir
              </a>
              {!d.publishedAt ? (
                <button type="button" className={btnMain} onClick={() => void publish(d.id)} disabled={busy === "p" + d.id} data-admin-doc-publish={d.id}>
                  {busy === "p" + d.id ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />} Publier
                </button>
              ) : null}
              <button type="button" aria-label={"Supprimer " + d.title} className={iconBtn} onClick={() => void remove(d.id, d.title)} disabled={busy === "d" + d.id} data-admin-doc-delete={d.id}>
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Block>
  );
}
