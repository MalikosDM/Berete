/*
 * The quotation and the payment in one block (data-project-section="quotation", 18/12/2026): the final price, what is already paid
 * with a bar of progress (the design fee already settled, deducted), what remains, what is due now and how to pay it, the PDF of
 * the quotation; beside it the quotation in force (accept it after a confirmation; its lines, materials, lead time, schedule and
 * Yoni's terms as they were frozen, the fingerprint of its PDF, in a fold), the earlier ones, then each payment and its receipt.
 * Only what the server gives (server/atelier/project.ts): the amounts are those of the quotation. The payment opens the page of
 * Stripe, the card never passes here; a demonstration shows its options, never payable. Back from Stripe (?payment=done) the
 * page waits for the notification of Stripe, the only confirmation of a payment.
 */
import { useState, type ReactNode } from "react";
import { Check, ChevronDown, FileText, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n";
import { acceptQuote, day, money, pay, type PayOption, type Project, type Quote } from "@/lib/atelier";
import { ConfirmDialog, Msg, Spinner, WhatsAppLink } from "../ui";

export type Return = { kind: "done"; confirmed: boolean; slow: boolean } | { kind: "cancelled" } | null;

/** « Accept quotation »: the confirmation that names it and its total, then the acceptance. */
export function AcceptDialog({ p, onDone, onOut, onClose }: { p: Project; onDone: () => Promise<void>; onOut: () => void; onClose: () => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.quote;
  const current = p.quotes.find((q) => q.id === p.currentQuoteId) ?? null;
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  if (!current) return null;
  const accept = async () => {
    setBusy(true);
    setNote("");
    const a = await acceptQuote(p.id, current.id);
    setBusy(false);
    if (a.state === "out") return onOut();
    if (a.state === "ok") {
      onClose();
      await onDone();
      return;
    }
    setNote(a.state === "approve-first" ? w.approveFirst : a.state === "terms-missing" ? w.termsMissing : a.state === "changed" ? w.changed : t.privateAtelier.error);
    await onDone();
  };
  return (
    <ConfirmDialog kind="accept-quote" title={w.confirmTitle} yes={w.confirmYes} busy={busy} onYes={() => void accept()} onNo={onClose}>
      <p>{w.confirmBody(current.number, money(current.totalCents, p.currency, intl))}</p>
      {note ? <Msg tone="error" className="mt-4">{note}</Msg> : null}
    </ConfirmDialog>
  );
}

export function MoneySection({ p, returned, onChanged, onOut }: { p: Project; returned: Return; onChanged: () => Promise<void>; onOut: () => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.payment;
  const q = t.privateAtelier.quote;
  const sp = t.privateAtelier.space.money;
  const c = t.privateAtelier.commission;
  const [busy, setBusy] = useState<PayOption | null>(null);
  const [note, setNote] = useState("");
  const [accepting, setAccepting] = useState(false);
  const m = p.money;
  const block = p.payment.block;
  const demo = block === "demo";
  const current = p.quotes.find((x) => x.id === p.currentQuoteId) ?? null;
  const history = p.quotes.filter((x) => x.id !== p.currentQuoteId);
  const fmt = (cents: number, currency = p.currency) => money(cents, currency, intl);
  // What is asked now: the deposit while it is not received, else the balance (nothing once all is paid, or before the payment opens).
  const dueNow = block === null || demo ? (p.payment.options.find((o) => o.kind === "deposit" || o.kind === "balance")?.amount ?? 0) : 0;
  const total = m?.total ?? current?.totalCents ?? 0;
  const credited = m?.credited ?? 0;
  const pct = total > 0 ? Math.max(0, Math.min(100, Math.round((credited / total) * 100))) : 0;

  const start = async (option: PayOption) => {
    setBusy(option);
    setNote("");
    const a = await pay(p.id, option);
    if (a.state === "ok") {
      window.location.assign(a.url);
      return;
    }
    setBusy(null);
    if (a.state === "out") return onOut();
    if (a.state === "unavailable") setNote(w.unavailable);
    else if (a.state === "error" || a.state === "bad" || a.state === "missing") setNote(t.privateAtelier.error);
    await onChanged();
  };

  return (
    <section id="payment" data-project-section="quotation" className="scroll-mt-24" aria-labelledby="money-title">
      <h2 id="money-title" className="sp-h2">
        {c.sections.money}
      </h2>

      {returned?.kind === "done" ? (
        <p role="status" className="sp-soft mt-5 flex items-start gap-3 px-5 py-4 text-base text-white" data-payment-done data-confirmed={returned.confirmed ? "true" : undefined}>
          {returned.confirmed ? <Check className="mt-0.5 size-5 shrink-0 text-[var(--champagne)]" aria-hidden="true" /> : <Spinner className="mt-0.5 size-5 shrink-0 text-[var(--champagne)]" />}
          <span>
            {returned.confirmed ? w.confirmed : w.done}
            {!returned.confirmed && returned.slow ? <span className="mt-2 block text-sm text-mist">{w.slow}</span> : null}
          </span>
        </p>
      ) : returned?.kind === "cancelled" ? (
        <p role="status" className="sp-soft mt-5 px-5 py-4 text-base text-bone" data-payment-cancelled>
          {w.cancelled}
        </p>
      ) : null}

      {!current && history.length === 0 && !m ? (
        <div className="sp-card mt-5 px-6 py-8" data-quote-none>
          <p className="sp-text max-w-xl">{c.money.none}</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          {/* The money: final price, what is paid (its bar), what remains, what is due now and how to pay it. */}
          <div className="sp-card-lg p-6 sm:p-8" data-payment data-block={block ?? "none"}>
            <dl className="grid gap-5" data-money-summary aria-label={sp.title}>
              <div>
                <dt className="sp-label">{c.money.total}</dt>
                <dd className="mt-1 font-display text-4xl text-white tabular-nums sm:text-5xl" data-money-total>
                  <bdi>{fmt(total, m?.currency)}</bdi>
                </dd>
              </div>
              {m ? (
                <>
                  <div>
                    <div className="sp-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={c.money.progress(pct)} data-money-progress={pct}>
                      <span style={{ width: pct + "%" }} />
                    </div>
                    <p className="mt-2 text-sm text-mist">{c.money.progress(pct)}</p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-base text-bone">{c.money.paid}</dt>
                      <dd className="mt-0.5 text-xl text-white tabular-nums" data-money-credited>
                        <bdi>{fmt(m.credited, m.currency)}</bdi>
                      </dd>
                      {m.designFee > 0 && p.designFee.paidAt ? (
                        <p className="mt-1 text-sm text-mist" data-money-design-fee>
                          {c.money.designFee(fmt(m.designFee, m.currency))}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <dt className="text-base text-bone">{c.money.remaining}</dt>
                      <dd className="mt-0.5 text-xl text-white tabular-nums" data-money-remaining>
                        <bdi>{fmt(m.remaining, m.currency)}</bdi>
                      </dd>
                    </div>
                  </div>
                  {dueNow > 0 ? (
                    <div className="sp-soft flex items-baseline justify-between gap-6 px-4 py-3">
                      <dt className="text-base text-[var(--champagne)]">{sp.dueNow}</dt>
                      <dd className="text-end text-xl text-white tabular-nums" data-money-due>
                        <bdi>{fmt(dueNow, m.currency)}</bdi>
                      </dd>
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="sp-text" data-payment-locked>
                  {w.locked}
                </p>
              )}
            </dl>

            {m ? (
              <div className="mt-6">
                {block === "paid" ? (
                  <p className="flex items-start gap-3 text-base text-white" data-payment-paid-all>
                    <Check className="mt-0.5 size-5 shrink-0 text-[var(--champagne)]" aria-hidden="true" /> {w.paidAll}
                  </p>
                ) : block === "off" || block === "keys" ? (
                  <div data-payment-contact={block}>
                    <WhatsAppLink message={w.contactMessage(p.title)} className="btn-line w-full sm:w-auto">
                      {w.contact}
                    </WhatsAppLink>
                  </div>
                ) : p.payment.options.length > 0 ? (
                  <div className="grid gap-3" data-pay-options>
                    {p.payment.options.map((o) => (
                      <button
                        key={o.kind}
                        type="button"
                        onClick={() => (demo ? undefined : void start(o.kind))}
                        disabled={busy !== null || demo}
                        aria-disabled={demo || undefined}
                        data-pay-option={o.kind}
                        className="group flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl bg-[var(--sp-raise-2)] px-5 py-4 text-start shadow-[0_0_0_1.5px_color-mix(in_srgb,var(--champagne)_55%,transparent)_inset] transition-colors hover:bg-[var(--sp-raise-3)] disabled:opacity-60"
                      >
                        <span className="text-sm font-semibold tracking-[0.16em] text-white uppercase">{w.options[o.kind]}</span>
                        <span className="flex items-center gap-3 text-lg text-white tabular-nums" data-pay-amount>
                          {busy === o.kind ? <Spinner /> : null}
                          <bdi>{fmt(o.amount, m.currency)}</bdi>
                        </span>
                      </button>
                    ))}
                    {demo ? (
                      <p className="text-sm text-[var(--champagne)]" data-payment-demo>
                        {sp.demo}
                      </p>
                    ) : null}
                    {busy ? (
                      <p role="status" className="text-sm text-mist">
                        {w.redirecting}
                      </p>
                    ) : null}
                    <p className="mt-1 flex items-start gap-3 text-sm text-mist">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[var(--champagne)]" aria-hidden="true" />
                      <span>
                        {w.secure}
                        {p.payment.methods.includes("bank_transfer") ? " " + w.transfer : ""}
                      </span>
                    </p>
                    {p.payment.testMode ? (
                      <p className="text-sm text-[var(--champagne)]" data-payment-test>
                        {w.testMode}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                {note ? <Msg tone="error" className="mt-4">{note}</Msg> : null}
              </div>
            ) : null}

            {current?.pdfUrl ? (
              <a href={current.pdfUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/[0.05] px-4 text-sm text-bone transition-colors hover:bg-white/10 hover:text-white" data-quote-pdf>
                <FileText className="size-4 text-[var(--champagne)]" aria-hidden="true" /> {q.pdf}
              </a>
            ) : null}
          </div>

          {/* The quotation in force */}
          {current ? (
            <article className="sp-card p-6 sm:p-7" data-quote={current.number} data-status={current.status} data-current-quote>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="font-display text-2xl text-white">{q.label(current.number)}</h3>
                <StatusTag quote={current} />
              </div>
              <p className="mt-1 text-sm text-mist">{[current.versionNumber ? q.forVersion(current.versionNumber) : "", current.sentAt ? q.sentOn(day(current.sentAt, intl)) : ""].filter(Boolean).join(" · ")}</p>

              <dl className="mt-5 grid" data-quote-lines>
                <Row label={q.price} value={fmt(current.priceCents)} />
                {current.feesCents ? <Row label={current.feesLabel.trim() || q.fees} value={fmt(current.feesCents)} /> : null}
                <Row label={q.total} value={fmt(current.totalCents)} strong data="total" />
                {p.designFee.cents ? <Row label={q.designFee} value={"− " + fmt(p.designFee.cents)} /> : null}
                {/* After the design fee: never a second « remaining » (the one amount that remains is in the summary, 19/12/2026). */}
                {p.designFee.cents ? <Row label={q.afterFee} value={fmt(Math.max(0, current.totalCents - p.designFee.cents))} strong data="after-fee" /> : null}
              </dl>

              {current.status === "sent" ? (
                <div className="mt-6">
                  <button type="button" onClick={() => setAccepting(true)} disabled={p.canAccept !== "ok"} data-accept-quote className="btn-line w-full disabled:cursor-not-allowed disabled:opacity-50">
                    <Check className="size-4" aria-hidden="true" /> {q.accept}
                  </button>
                  {p.canAccept === "approve-first" || p.canAccept === "terms-missing" ? (
                    <p className="mt-3 text-base text-bone" data-quote-blocked={p.canAccept}>
                      {p.canAccept === "approve-first" ? q.approveFirst : q.termsMissing}
                    </p>
                  ) : null}
                </div>
              ) : current.status === "accepted" ? (
                <p className="sp-soft mt-6 flex items-start gap-3 px-4 py-3 text-base text-white" data-quote-accepted>
                  <Check className="mt-0.5 size-5 shrink-0 text-[var(--champagne)]" aria-hidden="true" />
                  {q.acceptedOn(day(current.acceptedAt, intl))}
                </p>
              ) : null}

              <Fold title={q.details}>
                {current.materials.trim() ? <Block title={q.materials}>{current.materials}</Block> : null}
                {current.leadTime.trim() ? <Block title={q.leadTime}>{current.leadTime}</Block> : null}
                {current.schedule.trim() ? <Block title={q.schedule}>{current.schedule}</Block> : null}
                {current.terms.trim() ? (
                  <Block title={q.terms}>
                    <div className="max-h-72 overflow-y-auto pe-2" tabIndex={0} data-quote-terms>
                      {current.terms}
                    </div>
                  </Block>
                ) : null}
                {current.sha256 ? (
                  <p className="mt-4 text-xs text-mist">
                    {q.fingerprint}
                    <span className="mt-1 block font-mono text-[0.6875rem] leading-snug break-all text-mist/80" data-quote-sha>
                      {current.sha256}
                    </span>
                  </p>
                ) : null}
              </Fold>
            </article>
          ) : null}
        </div>
      )}

      {history.length > 0 ? (
        <div className="mt-6">
          <h3 className="sp-label">{q.history}</h3>
          <ul className="mt-3 grid gap-2">
            {history.map((x) => (
              <li key={x.id} className="sp-soft flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between" data-quote={x.number} data-status={x.status}>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="text-base text-white">{q.label(x.number)}</span>
                    <StatusTag quote={x} />
                  </p>
                  <p className="mt-0.5 text-sm text-mist">{[x.versionNumber ? q.forVersion(x.versionNumber) : "", x.sentAt ? q.sentOn(day(x.sentAt, intl)) : "", x.supersededAt ? q.supersededOn(day(x.supersededAt, intl)) : "", fmt(x.totalCents)].filter(Boolean).join(" · ")}</p>
                </div>
                {x.pdfUrl ? (
                  <a href={x.pdfUrl} target="_blank" rel="noreferrer" className="btn-quiet shrink-0" data-history-pdf>
                    <FileText className="size-4" aria-hidden="true" /> {q.pdf}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {p.payments.length > 0 ? (
        <div className="mt-6">
          <h3 className="sp-label">{sp.history}</h3>
          <ul className="mt-3 grid gap-2">
            {p.payments.map((x) => (
              <li key={x.id} className="sp-soft flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between" data-paid={x.kind}>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-baseline gap-x-4">
                    <span className="text-base text-white tabular-nums">{fmt(x.amountCents, x.currency)}</span>
                    <span className="text-xs font-semibold tracking-[0.18em] text-[var(--champagne)] uppercase">{w.kinds[x.kind] ?? x.kind}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-mist">{[x.paidAt ? w.paidOn(day(x.paidAt, intl)) : "", x.method ?? ""].filter(Boolean).join(" · ")}</p>
                </div>
                {x.receiptUrl ? (
                  <a href={x.receiptUrl} target="_blank" rel="noreferrer" className="btn-quiet shrink-0" data-receipt>
                    <FileText className="size-4" aria-hidden="true" /> {w.receipt(x.receiptNumber ?? "")}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {accepting ? <AcceptDialog p={p} onDone={onChanged} onOut={onOut} onClose={() => setAccepting(false)} /> : null}
    </section>
  );
}

function StatusTag({ quote }: { quote: Quote }) {
  const { t } = useI18n();
  return <span className={"text-xs font-semibold tracking-[0.18em] uppercase " + (quote.status === "superseded" ? "text-mist" : "text-[var(--champagne)]")}>{t.privateAtelier.quote.status[quote.status]}</span>;
}

function Row({ label, value, strong = false, data }: { label: string; value: string; strong?: boolean; data?: "total" | "after-fee" }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-2">
      <dt className={"text-base " + (strong ? "text-white" : "text-bone")}>{label}</dt>
      <dd className={"text-end tabular-nums " + (strong ? "text-lg text-white" : "text-base text-bone")} data-quote-total={data === "total" ? "" : undefined} data-quote-after-fee={data === "after-fee" ? "" : undefined}>
        <bdi>{value}</bdi>
      </dd>
    </div>
  );
}

function Fold({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-6">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex min-h-11 items-center gap-2 text-sm text-bone transition-colors hover:text-white" data-quote-details>
        <ChevronDown className={"size-4 transition-transform " + (open ? "rotate-180" : "")} aria-hidden="true" /> {title}
      </button>
      {open ? <div className="sp-fade mt-2">{children}</div> : null}
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <h4 className="sp-label">{title}</h4>
      <div className="sp-text mt-1.5 whitespace-pre-line" dir="auto">
        {children}
      </div>
    </div>
  );
}
