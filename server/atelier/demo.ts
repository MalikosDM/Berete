/*
 * The demonstration of The Private Atelier (15/12/2026): a client « Demo » and his commission, made in one click in the admin
 * and deleted in one click, to show the space as a client lives it. Built only from the real data of a piece of the house:
 * its real 3D model, its real making photos and its making-of film (copied into the files of the demonstration), its name.
 * Genki Dama first; it has no 3D model, so the piece that has one (the VfB Stuttgart ring, model « 0542 »). Everything
 * else is marked DEMO: the two versions, the quotation (round fictitious amounts, DEMO terms, never Yoni's), the payment of
 * the deposit (never a real payment: no Stripe, no receipt by e-mail), the messages. The demonstration never sends an e-mail
 * (server/atelier/project.ts: notifyClient) and never opens a page of payment (paymentBlock: "demo").
 * The password of the demonstration is made here and shown once in the admin, never written anywhere else.
 */
import path from "node:path";
import { randomBytes, randomInt } from "node:crypto";
import { prisma } from "../db.js";
import { defaultCatalogue } from "../../src/data/catalogue.js";
import { completeMakingOf } from "../../src/data/making.js";
import { MAKING_STEPS } from "../../src/data/types.js";
import { clientFiles } from "../models/storage.js";
import { hashPassword, keyOf, newToken } from "./crypto.js";
import { atelierFiles, quotePdf, receiptPdf } from "./pdf.js";
import { moneyOf } from "./money.js";
import { versionLabel } from "./project.js";
import { siteFile } from "./sitefile.js";

export const DEMO_EMAIL = "demo@berete.invalid";
const DEMO_NAME = "Demo";

/** The pieces tried in this order: Genki Dama first (with its 3D model if it has one), then a piece that has one. */
const CHOICES: { slug: string; model?: RegExp }[] = [{ slug: "kevin-schade-dragon-ball-pendant" }, { slug: "vfb-stuttgart-dfb-pokal-2025", model: /^0542\b/ }];

/** The steps of the making of the site onto the ten of the commission (the moment of the journal). */
const STEP_OF: Record<string, number> = { sketch: 0, raw: 3, preparation: 4, setting: 4, parts: 3, assembly: 3, polishing: 5, finishing: 5, delivery: 8, worn: 9 };

const MIME: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", avif: "image/avif", mp4: "video/mp4" };

/** A readable password made of plain words and figures (shown once in the admin). */
function demoPassword(): string {
  const words = ["atelier", "diamond", "rosegold", "bespoke", "sketch", "polish", "setting", "brilliance", "velvet", "signet"];
  const pick = () => words[randomInt(words.length)]!;
  return pick() + "-" + pick() + "-" + randomBytes(3).toString("hex") + "-" + randomInt(10, 99);
}

export async function demoState(): Promise<{ exists: boolean; clientId: string | null; projectId: string | null; email: string; piece: string | null }> {
  const c = await prisma.client.findFirst({ where: { demo: true }, include: { projects: { select: { id: true, title: true } } } });
  return { exists: Boolean(c), clientId: c?.id ?? null, projectId: c?.projects[0]?.id ?? null, email: DEMO_EMAIL, piece: c?.projects[0]?.title ?? null };
}

export async function deleteDemo(): Promise<number> {
  const demos = await prisma.client.findMany({ where: { demo: true }, select: { id: true } });
  for (const d of demos) {
    clientFiles.removeClient(d.id);
    atelierFiles.removeClient(d.id);
    await prisma.client.delete({ where: { id: d.id } }).catch(() => null);
  }
  return demos.length;
}

/** Makes the demonstration again from nothing; its password and its invitation link, to show once. */
export async function createDemo(origin: string): Promise<{ password: string; invite: string; projectId: string; piece: string }> {
  await deleteDemo();
  const models = await prisma.model3D.findMany({ where: { status: "ready" }, orderBy: { createdAt: "asc" } });
  let pieceSlug = CHOICES[0]!.slug;
  let modelId: string | null = null;
  for (const choice of CHOICES) {
    const linked = models.find((m) => m.pieceSlug === choice.slug) ?? (choice.model ? models.find((m) => choice.model!.test(m.name)) : undefined);
    if (linked) {
      pieceSlug = choice.slug;
      modelId = linked.id;
      break;
    }
  }
  const piece = defaultCatalogue.pieces.find((p) => p.slug === pieceSlug)!;
  const title = "DEMO · " + piece.title;
  const password = demoPassword();
  const client = await prisma.client.create({
    data: {
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      loginEmail: DEMO_EMAIL,
      passwordHash: await hashPassword(password),
      activatedAt: new Date(),
      demo: true,
      token: newToken(),
      codeKey: keyOf("demo-code", newToken()),
    },
  });
  const day = (offset: number) => new Date(Date.now() - offset * 86400_000);
  const project = await prisma.project.create({
    data: { clientId: client.id, title, demo: true, designFeeCents: 100000, designFeePaidAt: day(60), designFeeMethod: "DEMO", allowedMetals: ["yellow-gold", "white-gold", "rose-gold"], allowedStones: ["white", "red", "black"] },
  });
  // Two versions of the real model (the second the latest), a change asked on the first with the answer of the house.
  const v1 = await prisma.designVersion.create({ data: { projectId: project.id, number: 1, modelId, changes: "", publishedAt: day(50) } });
  const v2 = await prisma.designVersion.create({ data: { projectId: project.id, number: 2, modelId, changes: "DEMO · A second version, shown here as an example of what changed.", publishedAt: day(42) } });
  await prisma.changeRequest.create({ data: { projectId: project.id, versionId: v1.id, comment: "DEMO · An example of a change asked on the 3D.", point: { x: 0, y: 0, z: 0 }, reply: "DEMO · An example of the answer of the house.", repliedAt: day(44), createdAt: day(48) } });
  await prisma.designApproval.create({ data: { projectId: project.id, versionId: v2.id, clientId: client.id, email: DEMO_EMAIL, ip: "DEMO", userAgent: "DEMO", createdAt: day(40) } });
  // The quotation DEMO: round fictitious amounts, frozen as a PDF like a real one.
  const priceCents = 2_000_000;
  const terms = "DEMO · These are not the commercial terms of BERETE. This quotation is an example for the demonstration.";
  const sentAt = day(38);
  const q = await prisma.quote.create({ data: { projectId: project.id, number: 1, versionId: v2.id, status: "sent", materials: "DEMO", priceCents, feesCents: 0, feesLabel: "", leadTime: "DEMO", schedule: "DEMO", terms, sentAt } });
  const pdf = await quotePdf({ number: 1, projectTitle: title, clientName: DEMO_NAME, version: versionLabel(2, v2.publishedAt), materials: "DEMO", priceCents, feesCents: 0, feesLabel: "", designFeeCents: 100000, currency: "EUR", leadTime: "DEMO", schedule: "DEMO", terms, sentAt });
  atelierFiles.write(client.id, project.id, "quote-" + q.id + ".pdf", pdf.data);
  await prisma.quote.update({ where: { id: q.id }, data: { status: "accepted", acceptedAt: day(37), acceptedEmail: DEMO_EMAIL, acceptedIp: "DEMO", acceptedUa: "DEMO", pdfSha256: pdf.sha256 } });
  // The deposit, marked paid for the demonstration (never Stripe), its receipt DEMO.
  const m = moneyOf({ currency: "EUR", priceCents, feesCents: 0, designFeeCents: 100000, paidCents: 0 });
  const paidAt = day(36);
  const pay = await prisma.payment.create({ data: { projectId: project.id, quoteId: q.id, kind: "deposit", amountCents: m.deposit, currency: "EUR", status: "paid", method: "DEMO", paidAt, receiptNumber: "DEMO-0001" } });
  const after = moneyOf({ currency: "EUR", priceCents, feesCents: 0, designFeeCents: 100000, paidCents: m.deposit });
  const r = await receiptPdf({ number: "DEMO-0001", projectTitle: title, clientName: DEMO_NAME, kind: "DEMO · 50% deposit", amountCents: m.deposit, currency: "EUR", paidAt, method: "DEMO", quoteNumber: 1, totalCents: after.total, creditedCents: after.credited, remainingCents: after.remaining });
  atelierFiles.write(client.id, project.id, "receipt-" + pay.id + ".pdf", r.data);
  await prisma.payment.update({ where: { id: pay.id }, data: { receiptSha256: r.sha256 } });
  await prisma.project.update({ where: { id: project.id }, data: { orderAcceptedAt: day(35), productionAt: day(35) } });
  // The journal: the real making photos of the piece, each at its step, then its making-of film; the steps they reach.
  let top = 1;
  let n = 0;
  const steps = MAKING_STEPS.filter((k) => piece.making?.[k]);
  for (const key of steps) {
    const item = piece.making![key]!;
    const step = STEP_OF[key] ?? 3;
    if (step >= 8) continue;
    const data = siteFile(item.src);
    if (!data) continue;
    const ext = item.src.split(".").pop()!.toLowerCase();
    const at = day(30 - n * 4);
    const u = await prisma.clientUpdate.create({ data: { clientId: client.id, projectId: project.id, note: "DEMO · " + key.charAt(0).toUpperCase() + key.slice(1), date: at, step, draft: false, createdAt: at } });
    const f = await prisma.clientUpdateFile.create({ data: { updateId: u.id, position: 0, kind: "image", mime: MIME[ext] ?? "image/webp", ext, name: path.basename(item.src), size: data.length, width: item.width ?? null, height: item.height ?? null } });
    clientFiles.write(client.id, f.id, ext, data);
    top = Math.max(top, step);
    n++;
  }
  const film = completeMakingOf(piece.slug, piece.atelier);
  const filmData = film ? siteFile(film.mobile || film.src) : null;
  if (film && filmData) {
    const at = day(30 - n * 4);
    const u = await prisma.clientUpdate.create({ data: { clientId: client.id, projectId: project.id, note: "DEMO · The making-of", date: at, step: top, draft: false, createdAt: at } });
    const f = await prisma.clientUpdateFile.create({ data: { updateId: u.id, position: 0, kind: "video", mime: "video/mp4", ext: "mp4", name: path.basename(film.mobile || film.src), size: filmData.length, width: film.width, height: film.height, posterExt: null } });
    clientFiles.write(client.id, f.id, "mp4", filmData);
    const posterSrc = film.posters[film.poster] ?? film.posters[0] ?? "";
    const poster = posterSrc ? siteFile(posterSrc) : null;
    if (poster) {
      const pext = posterSrc.split(".").pop()!.toLowerCase();
      clientFiles.write(client.id, f.id + "-poster", pext, poster);
      await prisma.clientUpdateFile.update({ where: { id: f.id }, data: { posterExt: pext } });
    }
  }
  for (let i = 0; i <= top; i++) await prisma.projectStep.create({ data: { projectId: project.id, step: i } });
  await prisma.project.update({ where: { id: project.id }, data: { step: top } });
  // A few messages both ways (DEMO), and the decisions in the thread.
  const msgs: [string, string, number][] = [
    ["house", "DEMO · Welcome to your Private Atelier. This conversation is an example.", 49],
    ["client", "DEMO · An example of a message of the client.", 47],
    ["house", "DEMO · An example of an answer of the house.", 20],
  ];
  for (const [author, body, ago] of msgs) await prisma.projectMessage.create({ data: { projectId: project.id, author, body, createdAt: day(ago), readAt: author === "house" && ago > 30 ? day(ago - 1) : null } });
  const ev = (kind: string, ago: number, data: Record<string, unknown> = {}) => prisma.projectEvent.create({ data: { projectId: project.id, kind, actor: "demo", data: data as object, createdAt: day(ago) } });
  await ev("project-created", 60);
  await ev("version-published", 50, { version: 1 });
  await ev("change-requested", 48, { version: 1 });
  await ev("version-published", 42, { version: 2 });
  await ev("design-approved", 40, { version: 2 });
  await ev("quote-sent", 38, { quote: 1 });
  await ev("quote-accepted", 37, { quote: 1 });
  await ev("payment-confirmed", 36, { kind: "deposit", amountCents: m.deposit, currency: "EUR", receipt: "DEMO-0001" });
  await ev("order-accepted", 35);
  await ev("production-authorized", 35);
  // The bell: two things waiting (the house's message, the last moment of the journal).
  await prisma.clientNotification.create({ data: { clientId: client.id, projectId: project.id, kind: "message", tab: "messages", data: { what: "DEMO" } } });
  await prisma.clientNotification.create({ data: { clientId: client.id, projectId: project.id, kind: "journal", tab: "making", data: { what: "DEMO" } } });
  return { password, invite: origin + "/vip", projectId: project.id, piece: piece.title };
}
