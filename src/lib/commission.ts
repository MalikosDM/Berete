/*
 * Where a commission stands, read from its real data (18/12/2026): the sentence under the piece (« Your piece is being
 * polished and finished. Next: final inspection, then delivery. »), and the three short columns of the commission page:
 * « Done », « Next », « We need from you ». Pure: the same state comes from the commission (stateOf, src/lib/atelier.ts)
 * and from a card of the Salon (server/routes/atelier-space.ts writes the same shape). Nothing is invented: a step without
 * its own sentence from Berete (admin: a note per step) takes the sentence of the house for that step, in the language of
 * the page (src/i18n/atelier/<lang>.ts, block « commission »).
 */
import type { NextAction, Project } from "@/lib/atelier";

/** The ten steps of Yoni (server/atelier/project.ts STEPS): 0 Design Approved … 9 Delivered. */
export const STEP_COUNT = 10;
/** From « Production Started »: the steps of the atelier. */
export const MAKING_FROM = 2;

export type CommissionState = {
  versions: { id: string; number: number; approved: boolean; publishedAt: string | null }[];
  latestVersionId: string | null;
  approval: { versionId: string; number: number | null; at: string | null } | null;
  /** The changes he asked, each answered or not (on which version). */
  requests: { versionId: string; answered: boolean }[];
  /** The quotation in force. */
  quote: { number: number; status: string; acceptedAt: string | null; sentAt: string | null } | null;
  depositPaid: boolean;
  /** The payments received, newest first. */
  paid: { kind: string; amountCents: number; currency: string; at: string | null }[];
  productionAt: string | null;
  step: number;
  steps: { state: "done" | "current" | "pending"; updatedAt: string | null; note: string }[];
  delivery: { from: string | null; to: string | null } | null;
  next: NextAction | null;
  unread: number;
  /** What is due now, when the payment is open (the deposit, else the balance). */
  due: { kind: "deposit" | "balance" | "full"; amount: number; currency: string } | null;
  /** What remains to pay on the commission (the one amount the client space shows as « Remaining to pay », 19/12/2026). */
  remaining?: { amount: number; currency: string } | null;
};

/** The state of a commission as the client's page reads it. */
export function stateOf(p: Project): CommissionState {
  const quote = p.quotes.find((q) => q.id === p.currentQuoteId) ?? null;
  const open = (p.payment.block === null || p.payment.block === "demo") && p.money;
  const option = open ? (p.payment.options.find((o) => o.kind === "deposit") ?? p.payment.options.find((o) => o.kind === "balance") ?? null) : null;
  return {
    versions: p.versions.map((v) => ({ id: v.id, number: v.number, approved: v.approved, publishedAt: v.publishedAt })),
    latestVersionId: p.latestVersionId,
    approval: p.approval,
    requests: p.requests.map((r) => ({ versionId: r.versionId, answered: Boolean(r.reply) })),
    quote: quote ? { number: quote.number, status: quote.status, acceptedAt: quote.acceptedAt, sentAt: quote.sentAt } : null,
    depositPaid: Boolean(p.money?.depositPaid),
    paid: p.payments.filter((x) => x.status === "paid").map((x) => ({ kind: x.kind, amountCents: x.amountCents, currency: x.currency, at: x.paidAt })).sort((a, b) => (b.at ?? "").localeCompare(a.at ?? "")),
    productionAt: p.order.productionAt,
    step: p.step,
    steps: p.steps.map((s) => ({ state: s.state, updatedAt: s.updatedAt, note: s.note })),
    delivery: p.delivery,
    next: p.next ?? null,
    unread: p.unread ?? 0,
    due: option && p.money ? { kind: option.kind, amount: option.amount, currency: p.money.currency } : null,
    remaining: p.money ? { amount: p.money.remaining, currency: p.money.currency } : null,
  };
}

/** The phase of a commission, from its first design to its delivery. */
export type Phase =
  | { kind: "design" }
  | { kind: "review"; version: number }
  | { kind: "changing" }
  | { kind: "quoting" }
  | { kind: "quote" }
  | { kind: "deposit" }
  | { kind: "confirming" }
  | { kind: "starting" }
  | { kind: "making"; step: number };

export function phaseOf(s: CommissionState): Phase {
  if (s.productionAt) return s.step >= MAKING_FROM ? { kind: "making", step: Math.min(s.step, STEP_COUNT - 1) } : { kind: "starting" };
  const latest = s.versions.find((v) => v.id === s.latestVersionId) ?? null;
  if (!latest) return { kind: "design" };
  if (!s.approval) {
    // A change he asked on the latest version, not answered yet: the house is at work on it.
    if (s.requests.some((r) => r.versionId === latest.id && !r.answered)) return { kind: "changing" };
    return { kind: "review", version: latest.number };
  }
  if (!s.quote) return { kind: "quoting" };
  if (s.quote.status !== "accepted") return { kind: "quote" };
  if (!s.depositPaid) return { kind: "deposit" };
  return { kind: "confirming" };
}

/** The words the functions below need (the block « commission » of src/i18n/atelier/<lang>.ts). */
export type CommissionWords = {
  status: {
    design: string;
    review: (n: string) => string;
    changing: string;
    quoting: string;
    quote: string;
    deposit: string;
    confirming: string;
    starting: string;
    steps: string[];
    then: string[];
  };
  stepDefaults: string[];
  items: { approved: (n: string) => string; accepted: (n: string) => string; paid: (amount: string) => string; published: (n: string) => string };
  doneNone: string;
  delivery: (range: string) => string;
  actions: {
    approve: (n: string) => string;
    accept: (n: string) => string;
    deposit: (amount: string) => string;
    balance: (amount: string) => string;
    full: (amount: string) => string;
    read: (n: number) => string;
  };
};

/** The sentence under the piece: where it is, then what comes next. */
export function statusOf(s: CommissionState, w: CommissionWords): string {
  return statusParts(s, w).filter(Boolean).join(" ");
}

/** The same sentence in its two parts: where the piece is, and what comes next (empty when the phase says both at once). */
export function statusParts(s: CommissionState, w: CommissionWords): [string, string] {
  const ph = phaseOf(s);
  switch (ph.kind) {
    case "design":
      return [w.status.design, ""];
    case "review":
      return [w.status.review(String(ph.version)), ""];
    case "changing":
      return [w.status.changing, ""];
    case "quoting":
      return [w.status.quoting, ""];
    case "quote":
      return [w.status.quote, ""];
    case "deposit":
      return [w.status.deposit, ""];
    case "confirming":
      return [w.status.confirming, ""];
    case "starting":
      return [w.status.starting, ""];
    case "making":
      return [w.status.steps[ph.step] ?? "", w.status.then[ph.step] ?? ""];
  }
}

export type Item = { key: string; text: string; at: string | null };
export type Need = { kind: "approve" | "accept" | "pay" | "read"; text: string };

/**
 * The three columns. Done: the last three things done (the steps of the atelier with their date, the design approved, the
 * quotation accepted, each payment received). Next: the next step and its sentence (Berete's own, else the house's).
 * We need from you: the action the server asks of him (approve, accept, pay), and the messages he has not read.
 */
export function columnsOf(
  s: CommissionState,
  w: CommissionWords,
  stepLabels: string[],
  fmt: { money: (cents: number, currency: string) => string; day: (iso: string | null) => string },
): { done: Item[]; next: { step: number; title: string; text: string; delivery: string | null } | null; needed: Need[] } {
  const done: Item[] = [];
  if (s.approval) done.push({ key: "approved", text: w.items.approved(String(s.approval.number ?? "")), at: s.approval.at });
  if (s.quote?.status === "accepted") done.push({ key: "accepted", text: w.items.accepted(String(s.quote.number)), at: s.quote.acceptedAt });
  s.paid.forEach((x, i) => done.push({ key: "paid-" + i, text: w.items.paid(fmt.money(x.amountCents, x.currency)), at: x.at }));
  s.steps.forEach((st, i) => {
    if (i >= MAKING_FROM && st.state === "done") done.push({ key: "step-" + i, text: stepLabels[i] ?? "", at: st.updatedAt });
  });
  if (done.length === 0) {
    const first = [...s.versions].sort((a, b) => a.number - b.number)[0];
    if (first) done.push({ key: "published", text: w.items.published(String(first.number)), at: first.publishedAt });
  }
  done.sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));

  // The next step of the ten: the first one not done (none once delivered).
  const nextIndex = s.steps.findIndex((st) => st.state !== "done");
  const index = nextIndex < 0 ? -1 : s.steps[nextIndex]!.state === "current" && nextIndex < STEP_COUNT - 1 ? nextIndex + 1 : nextIndex;
  const range = s.delivery && (s.delivery.from || s.delivery.to) ? [s.delivery.from, s.delivery.to].filter(Boolean).map((d) => fmt.day(d!)).join(" · ") : "";
  const next =
    index < 0
      ? null
      : {
          step: index,
          title: stepLabels[index] ?? "",
          text: s.steps[index]?.note.trim() || w.stepDefaults[index] || "",
          delivery: range ? w.delivery(range) : null,
        };

  const needed: Need[] = [];
  const latest = s.versions.find((v) => v.id === s.latestVersionId) ?? null;
  if (s.next?.kind === "approve" && latest) needed.push({ kind: "approve", text: w.actions.approve(String(latest.number)) });
  else if (s.next?.kind === "accept" && s.quote) needed.push({ kind: "accept", text: w.actions.accept(String(s.quote.number)) });
  else if (s.next?.kind === "pay" && s.due) needed.push({ kind: "pay", text: w.actions[s.due.kind](fmt.money(s.due.amount, s.due.currency)) });
  if (s.unread > 0) needed.push({ kind: "read", text: w.actions.read(s.unread) });

  return { done: done.slice(0, 3), next, needed };
}

/** A title without the mark of the demonstration (« DEMO · »): the page says DEMO once, in its corner. */
export const bareTitle = (title: string) => title.replace(/^\s*DEMO\s*·\s*/i, "");
