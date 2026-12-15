/*
 * The documents of a commission (data-project-section="documents", 15/12/2026): everything the house published for it, each by
 * its signed link that expires (the quotations sent, their PDF frozen; the receipts of the payments; and what Berete uploaded in
 * the admin: a version in PDF, a certificate, a care guide). A certificate or a care guide appears only when the house uploaded
 * one: nothing is ever made up here.
 */
import { FileText, Image as ImageIcon } from "lucide-react";
import { useI18n } from "@/i18n";
import { day, type Project } from "@/lib/atelier";
import { SectionHead } from "../ui";

type Row = { key: string; kind: string; title: string; at: string | null; url: string; image: boolean; size: number | null };

function sizeOf(bytes: number, intl: string): string {
  const mb = bytes / (1024 * 1024);
  const n = new Intl.NumberFormat(intl, { maximumFractionDigits: mb >= 10 ? 0 : 1 });
  return mb >= 1 ? n.format(mb) + " MB" : n.format(Math.max(1, Math.round(bytes / 1024))) + " KB";
}

export function DocumentsSection({ p }: { p: Project }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const d = w.space.documents;
  const rows: Row[] = [
    ...(p.documents ?? []).map((x) => ({ key: "d" + x.id, kind: x.kind, title: x.title, at: x.publishedAt ?? x.createdAt, url: x.url, image: x.mime.startsWith("image/"), size: x.size })),
    ...p.quotes.filter((q) => q.pdfUrl && q.status !== "superseded").map((q) => ({ key: "q" + q.id, kind: "quote", title: w.quote.label(q.number), at: q.sentAt, url: q.pdfUrl!, image: false, size: null })),
    ...p.payments.filter((x) => x.receiptUrl).map((x) => ({ key: "r" + x.id, kind: "receipt", title: w.payment.receipt(x.receiptNumber ?? ""), at: x.paidAt, url: x.receiptUrl!, image: false, size: null })),
  ].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));

  return (
    <section data-project-section="documents" className="pb-16 lg:pb-20" aria-labelledby="documents-title">
      <SectionHead id="documents-title" eyebrow="" title={d.title} />
      <p className="mt-4 max-w-2xl text-base text-bone">{d.intro}</p>
      {rows.length === 0 ? (
        <p className="piece-text mt-10 max-w-2xl" data-documents-empty>
          {d.empty}
        </p>
      ) : (
        <ul className="mt-10 divide-y divide-white/10 border-y border-white/10" data-documents>
          {rows.map((r) => (
            <li key={r.key} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between" data-document={r.kind}>
              <div className="flex min-w-0 items-start gap-4">
                {r.image ? <ImageIcon className="mt-1 size-5 shrink-0 text-rose-light" aria-hidden="true" /> : <FileText className="mt-1 size-5 shrink-0 text-rose-light" aria-hidden="true" />}
                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.22em] text-rose-light uppercase">{d.kinds[r.kind] ?? d.kinds.other}</p>
                  <p className="mt-1 text-base break-words text-white" dir="auto">
                    {r.title}
                  </p>
                  <p className="mt-1 text-sm text-mist">{[day(r.at, intl), r.size ? sizeOf(r.size, intl) : ""].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
              <a href={r.url} target="_blank" rel="noreferrer" className="btn-secondary shrink-0" data-document-open>
                {d.open}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
