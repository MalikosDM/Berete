/*
 * The documents of a commission (data-project-section="documents", 18/12/2026): a calm grid, an icon for each kind (quotation,
 * receipt, care guide, certificate, design version), each by its signed link that expires: the quotations sent (their PDF
 * frozen), the receipts of the payments, and what Berete uploaded in the admin. A certificate or a care guide appears only when
 * the house uploaded one: nothing is ever made up. Empty: what will arrive and when.
 */
import { Award, FileText, HeartHandshake, Image as ImageIcon, Layers, Receipt } from "lucide-react";
import { useI18n } from "@/i18n";
import { day, type Project } from "@/lib/atelier";

type Row = { key: string; kind: string; title: string; at: string | null; url: string; image: boolean; size: number | null };

const ICONS: Record<string, typeof FileText> = { quote: FileText, receipt: Receipt, certificate: Award, care: HeartHandshake, version: Layers };

function sizeOf(bytes: number, intl: string): string {
  const mb = bytes / (1024 * 1024);
  const n = new Intl.NumberFormat(intl, { maximumFractionDigits: mb >= 10 ? 0 : 1 });
  return mb >= 1 ? n.format(mb) + " MB" : n.format(Math.max(1, Math.round(bytes / 1024))) + " KB";
}

export function rowsOf(p: Project, w: { quote: { label: (n: number) => string }; payment: { receipt: (n: string) => string } }): Row[] {
  return [
    ...(p.documents ?? []).map((x) => ({ key: "d" + x.id, kind: x.kind, title: x.title, at: x.publishedAt ?? x.createdAt, url: x.url, image: x.mime.startsWith("image/"), size: x.size })),
    ...p.quotes.filter((q) => q.pdfUrl && q.status !== "superseded").map((q) => ({ key: "q" + q.id, kind: "quote", title: w.quote.label(q.number), at: q.sentAt, url: q.pdfUrl!, image: false, size: null })),
    ...p.payments.filter((x) => x.receiptUrl).map((x) => ({ key: "r" + x.id, kind: "receipt", title: w.payment.receipt(x.receiptNumber ?? ""), at: x.paidAt, url: x.receiptUrl!, image: false, size: null })),
  ].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
}

export function DocumentsSection({ p }: { p: Project }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier;
  const d = w.space.documents;
  const c = w.commission;
  const rows = rowsOf(p, w);

  return (
    <section id="documents" data-project-section="documents" className="scroll-mt-24" aria-labelledby="documents-title">
      <h2 id="documents-title" className="sp-h2">
        {c.sections.documents}
      </h2>
      {rows.length === 0 ? (
        <div className="sp-card mt-5 flex items-start gap-5 px-6 py-7 sm:px-8" data-documents-empty>
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/[0.05]">
            <FileText className="size-6 text-[var(--champagne)]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-2xl leading-tight text-white">{c.documents.empty}</p>
            <p className="sp-text mt-2 max-w-xl">{c.documents.later}</p>
          </div>
        </div>
      ) : (
        <>
          <p className="sp-text mt-2 max-w-2xl">{d.intro}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-documents>
            {rows.map((r) => {
              const Icon = r.image ? ImageIcon : (ICONS[r.kind] ?? FileText);
              return (
                <li key={r.key} data-document={r.kind}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="sp-card group flex h-full items-start gap-4 p-5 transition-colors hover:bg-[var(--sp-raise-2)]" data-document-open>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/[0.05]">
                      <Icon className="size-6 text-[var(--champagne)]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="sp-label block">{d.kinds[r.kind] ?? d.kinds.other}</span>
                      <span className="mt-1 block text-base break-words text-white group-hover:underline group-hover:decoration-white/30 group-hover:underline-offset-4" dir="auto">
                        {r.title}
                      </span>
                      <span className="mt-1 block text-sm text-mist">{[day(r.at, intl), r.size ? sizeOf(r.size, intl) : ""].filter(Boolean).join(" · ")}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
