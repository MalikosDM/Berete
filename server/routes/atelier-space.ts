/*
 * The client space of The Private Atelier, its new rooms (15/12/2026), mounted on /api:
 *   GET  /vip/atelier/salon                          « Le Salon »: a card per commission (its 3D or its last photo, its step and
 *                                                    its day, the delivery window when Berete confirmed it), the one next action,
 *                                                    the last moment of the atelier, the messages unread; the switches
 *   GET  /vip/atelier/notifications                  the bell: what waits (the tab each one opens), read or not
 *   POST /vip/atelier/notifications/read { ids? | projectId?, tab? | all? }
 *   GET  /vip/atelier/catalogue                      the creations of the house as the site shows them (published only)
 *   GET  /vip/atelier/inspiration                    his Inspiration Board (techniques, creations, his notes), what he sent
 *   POST /vip/atelier/inspiration { kind, ref, note? }      saved (once each)
 *   PUT  /vip/atelier/inspiration/:id { note }
 *   DELETE /vip/atelier/inspiration/:id
 *   POST /vip/atelier/inspiration/send { projectId | null, note }   the board sent to the house (a commission, or a consultation)
 *   POST /vip/atelier/inspiration/explore { setting, projectId? }   « I'd love this for my piece »: on the board, and with a
 *                                                    commission, a message in its thread with the macro of the technique
 *   POST /vip/atelier/legacy { token | code | session } the older link, code or open space of a client: the creation of his access
 *   GET  /admin/atelier/inspirations                 the boards of the clients and what they sent; POST …/sends/:id/seen
 *   PUT  /admin/atelier/projects/:id/requests/:rid { reply }   the answer of the house beside the marker
 *   POST /admin/atelier/projects/:id/documents { kind, title, name, mime, data }; POST …/:did/publish; DELETE …/:did
 *   POST /admin/atelier/journal-files/:fileId/poster { data }  the still image of a film (made in the browser of the admin)
 *   GET  /admin/atelier/demo; POST /admin/atelier/demo; DELETE /admin/atelier/demo   the demonstration, made and deleted in a click
 *   POST /admin/atelier/legacy/migrate               the older spaces moved into their commissions (also at each start)
 *   GET  /admin/atelier/outbox/:id/html              an e-mail as the client sees it (the colours of the house)
 * A client sees only his own: someone else's commission, item or file answers as one that does not exist.
 */
import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { limiter } from "../security.js";
import { requireClient } from "../atelier/auth.js";
import { requireAdmin } from "./site.js";
import { atelierFiles } from "../atelier/pdf.js";
import { audit, event, notifyClient, notifyTeam, projectView, STEPS } from "../atelier/project.js";
import { atelierSettings } from "../atelier/settings.js";
import { stripeKeys } from "../atelier/stripe.js";
import { claimOlderSpace, migrateLegacySpaces } from "../atelier/legacy.js";
import { createDemo, deleteDemo, demoState } from "../atelier/demo.js";
import { htmlOf, siteOrigin } from "../atelier/mail.js";
import { readCatalogue } from "../catalogue.js";
import { SETTINGS, macroOf, settingBySlug } from "../../src/data/artOfSetting.js";
import { defaultCatalogue } from "../../src/data/catalogue.js";
import { clientFiles } from "../models/storage.js";
import { codeKey, sessionClient } from "./vip.js";
import { siteFile } from "../atelier/sitefile.js";

export const atelierSpace = Router();

const idOk = (v: string) => /^[a-z0-9]{10,40}$/i.test(v);

async function ownProjectId(req: Request, projectId: string | null | undefined): Promise<string | null> {
  if (!projectId || !idOk(projectId)) return null;
  const p = await prisma.project.findFirst({ where: { id: projectId, clientId: req.atelierClient!.clientId, archivedAt: null }, select: { id: true } });
  return p?.id ?? null;
}

/** The switches the space follows (only what works is offered). */
async function features() {
  const s = await atelierSettings();
  return { inspiration: s.features.inspiration, payment: s.features.payment && stripeKeys(), aiStudio: s.features.aiStudio && Boolean(process.env.OPENAI_API_KEY?.trim()) };
}

/* ---------- Le Salon ---------- */

type View = NonNullable<Awaited<ReturnType<typeof projectView>>>;

/** The state of a commission as src/lib/commission.ts reads it (stateOf there, for the page of the commission). */
function stateOfView(v: View) {
  const quote = v.quotes.find((q) => q.id === v.currentQuoteId) ?? null;
  const open = (v.payment.block === null || v.payment.block === "demo") && v.money;
  const option = open ? (v.payment.options.find((o) => o.kind === "deposit") ?? v.payment.options.find((o) => o.kind === "balance") ?? null) : null;
  return {
    versions: v.versions.map((x) => ({ id: x.id, number: x.number, approved: x.approved, publishedAt: x.publishedAt })),
    latestVersionId: v.latestVersionId,
    approval: v.approval,
    requests: v.requests.map((r) => ({ versionId: r.versionId, answered: Boolean("reply" in r && r.reply) })),
    quote: quote ? { number: quote.number, status: quote.status, acceptedAt: quote.acceptedAt, sentAt: quote.sentAt } : null,
    depositPaid: Boolean(v.money?.depositPaid),
    paid: v.payments.filter((x) => x.status === "paid").map((x) => ({ kind: x.kind, amountCents: x.amountCents, currency: x.currency, at: x.paidAt })),
    productionAt: v.order.productionAt,
    step: v.step,
    steps: v.steps.map((s) => ({ state: s.state, updatedAt: s.updatedAt, note: s.note })),
    delivery: v.delivery,
    next: v.next,
    unread: v.unread,
    due: option && v.money ? { kind: option.kind, amount: option.amount, currency: v.money.currency } : null,
    remaining: v.money ? { amount: v.money.remaining, currency: v.money.currency } : null,
  };
}

/** The last message of a commission: who, when, its first words (never a whole message on the Salon). */
function lastMessageOf(v: View) {
  const m = [...v.thread].reverse().find((x) => x.type === "message");
  if (!m || m.type !== "message") return null;
  const body = m.body.trim();
  return { author: m.author, at: m.at, body: body.length > 160 ? body.slice(0, 157).trimEnd() + "…" : body, files: m.files.length, read: m.author === "client" || Boolean(m.readAt) };
}

atelierSpace.get("/vip/atelier/salon", requireClient, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const c = req.atelierClient!;
  const client = await prisma.client.findUnique({ where: { id: c.clientId }, include: { projects: { where: { archivedAt: null }, orderBy: { createdAt: "desc" }, select: { id: true } } } });
  if (!client) return void res.json({ state: "out" });
  const cards = [];
  for (const { id } of client.projects) {
    const v = await projectView(id, { admin: false, preview: Boolean(c.preview) });
    if (!v) continue;
    const latest = v.versions.find((x) => x.id === v.latestVersionId) ?? null;
    const reached = v.steps.filter((s) => s.state !== "pending");
    const current = v.step >= 0 ? v.steps[v.step] : null;
    // The last moment of the atelier: its first photo or film.
    const moment = v.journal.find((j) => j.files.length > 0) ?? v.journal[0] ?? null;
    const photo = v.journal.flatMap((j) => j.files).find((f) => f.kind === "image") ?? null;
    cards.push({
      id: v.id,
      title: v.title,
      demo: v.demo,
      model: latest?.model ?? null,
      photo: photo ? { url: photo.url, width: photo.width, height: photo.height } : null,
      step: v.step,
      stepLabel: current?.label ?? null,
      stepAt: current?.updatedAt ?? null,
      reached: reached.length,
      delivery: v.delivery,
      next: v.next,
      unread: v.unread,
      production: Boolean(v.order.productionAt),
      moment: moment ? { id: moment.id, date: moment.date, note: moment.note, file: moment.files[0] ?? null } : null,
      // Where it stands, in the shape the page reads (src/lib/commission.ts CommissionState): its sentence and its action.
      state: stateOfView(v),
      // The last message of the conversation (a few words) and the latest photos and films of the atelier (18/12/2026).
      lastMessage: lastMessageOf(v),
      media: v.journal.flatMap((j) => j.files.map((f) => ({ ...f, date: j.date, step: j.step ?? null }))).slice(0, 6),
    });
  }
  const [unreadBell, settings] = await Promise.all([prisma.clientNotification.count({ where: { clientId: c.clientId, readAt: null } }), features()]);
  res.json({ state: "ok", name: client.name, demo: client.demo, cards, bell: unreadBell, features: settings });
});

/* ---------- The bell ---------- */

atelierSpace.get("/vip/atelier/notifications", requireClient, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const rows = await prisma.clientNotification.findMany({ where: { clientId: req.atelierClient!.clientId }, orderBy: { createdAt: "desc" }, take: 40, include: { project: { select: { title: true } } } });
  res.json({
    state: "ok",
    unread: rows.filter((r) => !r.readAt).length,
    items: rows.map((r) => ({ id: r.id, kind: r.kind, tab: r.tab, projectId: r.projectId, project: r.project?.title ?? null, data: r.data, at: r.createdAt, read: Boolean(r.readAt) })),
  });
});

atelierSpace.post("/vip/atelier/notifications/read", requireClient, async (req, res) => {
  const body = z.object({ ids: z.array(z.string().max(40)).max(100).optional(), projectId: z.string().max(40).optional(), tab: z.string().max(20).optional(), all: z.boolean().optional() }).safeParse(req.body ?? {});
  if (!body.success) return void res.status(400).json({ state: "bad" });
  const where = { clientId: req.atelierClient!.clientId, readAt: null } as Record<string, unknown>;
  if (body.data.ids) where.id = { in: body.data.ids };
  else if (body.data.projectId) {
    where.projectId = body.data.projectId;
    if (body.data.tab) where.tab = body.data.tab;
  } else if (!body.data.all) return void res.json({ state: "ok", count: 0 });
  const r = await prisma.clientNotification.updateMany({ where, data: { readAt: new Date() } });
  res.json({ state: "ok", count: r.count });
});

/* ---------- The creations of the house ---------- */

atelierSpace.get("/vip/atelier/catalogue", requireClient, async (_req, res) => {
  res.setHeader("Cache-Control", "private, no-cache");
  res.json(await readCatalogue());
});

/* ---------- The Inspiration Board ---------- */

const KINDS = ["setting", "piece"] as const;

async function knownRef(kind: string, ref: string): Promise<boolean> {
  if (kind === "setting") return Boolean(settingBySlug(ref));
  if (kind !== "piece" || !/^[a-z0-9-]{2,120}$/.test(ref)) return false;
  // A published creation only (a piece hidden in the admin is hidden here too).
  const p = await prisma.piece.findUnique({ where: { slug: ref }, select: { published: true } });
  return Boolean(p?.published);
}

async function boardOf(clientId: string) {
  const [items, sends] = await Promise.all([
    prisma.inspirationItem.findMany({ where: { clientId }, orderBy: { createdAt: "desc" } }),
    prisma.inspirationSend.findMany({ where: { clientId }, orderBy: { createdAt: "desc" }, take: 10, include: { project: { select: { title: true } } } }),
  ]);
  return {
    items: items.map((i) => ({ id: i.id, kind: i.kind, ref: i.ref, note: i.note, at: i.createdAt })),
    sends: sends.map((s) => ({ id: s.id, at: s.createdAt, project: s.project?.title ?? null, count: Array.isArray(s.items) ? s.items.length : 0 })),
  };
}

async function inspirationOn(res: Response): Promise<boolean> {
  if ((await atelierSettings()).features.inspiration) return true;
  res.status(404).json({ state: "off" });
  return false;
}

atelierSpace.get("/vip/atelier/inspiration", requireClient, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!(await inspirationOn(res))) return;
  res.json({ state: "ok", ...(await boardOf(req.atelierClient!.clientId)) });
});

atelierSpace.post("/vip/atelier/inspiration", requireClient, async (req, res) => {
  if (!(await inspirationOn(res))) return;
  const body = z.object({ kind: z.enum(KINDS), ref: z.string().max(120), note: z.string().max(1000).optional() }).safeParse(req.body);
  if (!body.success || !(await knownRef(body.data.kind, body.data.ref))) return void res.status(400).json({ state: "bad" });
  const clientId = req.atelierClient!.clientId;
  const count = await prisma.inspirationItem.count({ where: { clientId } });
  if (count >= 120) return void res.status(400).json({ state: "full" });
  await prisma.inspirationItem.upsert({
    where: { clientId_kind_ref: { clientId, kind: body.data.kind, ref: body.data.ref } },
    create: { clientId, kind: body.data.kind, ref: body.data.ref, note: body.data.note?.trim() ?? "" },
    update: body.data.note === undefined ? {} : { note: body.data.note.trim() },
  });
  res.json({ state: "ok", ...(await boardOf(clientId)) });
});

atelierSpace.put("/vip/atelier/inspiration/:id", requireClient, async (req, res) => {
  if (!(await inspirationOn(res))) return;
  const body = z.object({ note: z.string().max(1000) }).safeParse(req.body);
  const r = body.success ? await prisma.inspirationItem.updateMany({ where: { id: String(req.params.id), clientId: req.atelierClient!.clientId }, data: { note: body.data.note.trim() } }) : { count: 0 };
  if (r.count === 0) return void res.status(404).json({ state: "missing" });
  res.json({ state: "ok", ...(await boardOf(req.atelierClient!.clientId)) });
});

atelierSpace.delete("/vip/atelier/inspiration/:id", requireClient, async (req, res) => {
  if (!(await inspirationOn(res))) return;
  const r = await prisma.inspirationItem.deleteMany({ where: { id: String(req.params.id), clientId: req.atelierClient!.clientId } });
  if (r.count === 0) return void res.status(404).json({ state: "missing" });
  res.json({ state: "ok", ...(await boardOf(req.atelierClient!.clientId)) });
});

const sendTries = limiter(10, 60);

/** The words of the thread, in English (the language of the commissions), for a saved item. */
function itemLine(kind: string, ref: string, note: string): string {
  const name = kind === "setting" ? (settingBySlug(ref)?.name ?? ref) : (defaultCatalogue.pieces.find((p) => p.slug === ref)?.title ?? ref);
  return "· " + (kind === "setting" ? "Setting: " : "Creation: ") + name + (note ? " (" + note + ")" : "");
}

atelierSpace.post("/vip/atelier/inspiration/send", requireClient, async (req, res) => {
  if (!(await inspirationOn(res))) return;
  if (!sendTries.hit(req)) return void res.status(429).json({ state: "wait" });
  const body = z.object({ projectId: z.string().max(40).nullable(), note: z.string().max(2000).default("") }).safeParse(req.body);
  if (!body.success) return void res.status(400).json({ state: "bad" });
  const c = req.atelierClient!;
  const projectId = body.data.projectId ? await ownProjectId(req, body.data.projectId) : null;
  if (body.data.projectId && !projectId) return void res.status(404).json({ state: "missing" });
  const items = await prisma.inspirationItem.findMany({ where: { clientId: c.clientId }, orderBy: { createdAt: "asc" } });
  if (items.length === 0) return void res.status(400).json({ state: "empty" });
  const list = items.map((i) => ({ kind: i.kind, ref: i.ref, note: i.note }));
  const send = await prisma.inspirationSend.create({ data: { clientId: c.clientId, projectId, items: list, note: body.data.note.trim() } });
  if (projectId) {
    const text = "The client shared their Inspiration Board:\n" + list.map((i) => itemLine(i.kind, i.ref, i.note)).join("\n") + (body.data.note.trim() ? "\n\n" + body.data.note.trim() : "");
    await prisma.projectMessage.create({ data: { projectId, author: "client", body: text.slice(0, 6000) } });
    await event(projectId, "inspiration-sent", "client", { count: list.length, sendId: send.id });
  }
  await audit(req, "client:" + c.clientId, "inspiration-sent", projectId ?? "", { count: list.length });
  await notifyTeam("Inspiration Board reçu : " + c.name, c.name + " a envoyé son Inspiration Board (" + list.length + (list.length > 1 ? " éléments" : " élément") + ")" + (projectId ? " pour sa commande." : " pour une nouvelle consultation."));
  res.json({ state: "ok", ...(await boardOf(c.clientId)) });
});

atelierSpace.post("/vip/atelier/inspiration/explore", requireClient, async (req, res) => {
  if (!(await inspirationOn(res))) return;
  if (!sendTries.hit(req)) return void res.status(429).json({ state: "wait" });
  const body = z.object({ setting: z.string().max(80), projectId: z.string().max(40).nullable().optional() }).safeParse(req.body);
  const setting = body.success ? settingBySlug(body.data.setting) : undefined;
  if (!body.success || !setting) return void res.status(400).json({ state: "bad" });
  const c = req.atelierClient!;
  // A commission that is not his: nothing saved, nothing posted.
  const projectId = body.data.projectId ? await ownProjectId(req, body.data.projectId) : null;
  if (body.data.projectId && !projectId) return void res.status(404).json({ state: "missing" });
  await prisma.inspirationItem.upsert({ where: { clientId_kind_ref: { clientId: c.clientId, kind: "setting", ref: setting.slug } }, create: { clientId: c.clientId, kind: "setting", ref: setting.slug }, update: {} });
  if (projectId) {
    // A clean message in the thread, with the macro of the technique (a real close-up of a piece of the house).
    const msg = await prisma.projectMessage.create({ data: { projectId, author: "client", body: "The client would like to explore the " + setting.name + " for this piece." } });
    const macro = macroOf(setting, defaultCatalogue.pieces);
    const data = macro ? siteFile(macro.src) : null;
    if (macro && data) {
      const ext = macro.src.split(".").pop()!.toLowerCase();
      const mime = ext === "webp" ? "image/webp" : ext === "png" ? "image/png" : "image/jpeg";
      const row = await prisma.projectMessageFile.create({ data: { messageId: msg.id, kind: "image", mime, ext, name: setting.slug + "." + ext, size: data.length } });
      atelierFiles.write(c.clientId, projectId, "msg-" + row.id + "." + ext, data);
    }
    await event(projectId, "inspiration-setting", "client", { setting: setting.slug, name: setting.name });
    await notifyTeam("Technique de serti demandée : " + c.name, c.name + " aimerait explorer le " + setting.name + " pour sa pièce.");
  }
  await audit(req, "client:" + c.clientId, "inspiration-setting", projectId ?? "", { setting: setting.slug });
  res.json({ state: "ok", posted: Boolean(projectId), ...(await boardOf(c.clientId)) });
});

/* ---------- The older link or code of a client ---------- */

const legacyTries = limiter(10, 15);

atelierSpace.post("/vip/atelier/legacy", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const body = z.object({ token: z.string().max(80).optional(), code: z.string().max(40).optional(), session: z.boolean().optional() }).safeParse(req.body);
  if (!body.success || !legacyTries.allowed(req)) return void res.json({ state: body.success ? "wait" : "missing" });
  const { token, code, session } = body.data;
  // The older space already open on this device (its cookie), else its personal link, else its access code.
  const opened = session ? sessionClient(req) : null;
  const client = opened
    ? await prisma.client.findUnique({ where: { id: opened } })
    : token && /^[A-Za-z0-9_-]{20,64}$/.test(token)
      ? await prisma.client.findUnique({ where: { token } })
      : code && code.replace(/[^0-9A-Za-z]/g, "").length >= 8
        ? await prisma.client.findUnique({ where: { codeKey: codeKey(code) } })
        : null;
  if (!client || client.demo) {
    legacyTries.hit(req);
    await new Promise((r) => setTimeout(r, 500));
    return void res.json({ state: "missing" });
  }
  // His older space moves into his commission first (nothing is lost), then the way to his access.
  await migrateLegacySpaces();
  const claim = await claimOlderSpace(client.id);
  res.json(claim.state === "signin" ? { state: "signin", email: claim.email } : claim);
});

/* ---------- Admin ---------- */

export const atelierSpaceAdmin = Router();
atelierSpaceAdmin.use("/admin/atelier", requireAdmin);

atelierSpaceAdmin.get("/admin/atelier/inspirations", async (_req, res) => {
  const [items, sends] = await Promise.all([
    prisma.inspirationItem.findMany({ orderBy: { updatedAt: "desc" }, include: { client: { select: { id: true, name: true, demo: true } } } }),
    prisma.inspirationSend.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { client: { select: { id: true, name: true } }, project: { select: { id: true, title: true } } } }),
  ]);
  const name = (kind: string, ref: string) => (kind === "setting" ? (settingBySlug(ref)?.name ?? ref) : (defaultCatalogue.pieces.find((p) => p.slug === ref)?.title ?? ref));
  const boards = new Map<string, { client: { id: string; name: string; demo: boolean }; items: { id: string; kind: string; ref: string; name: string; note: string; at: Date }[] }>();
  for (const i of items) {
    const b = boards.get(i.clientId) ?? { client: i.client, items: [] };
    b.items.push({ id: i.id, kind: i.kind, ref: i.ref, name: name(i.kind, i.ref), note: i.note, at: i.updatedAt });
    boards.set(i.clientId, b);
  }
  res.json({
    boards: [...boards.values()],
    sends: sends.map((s) => ({ id: s.id, at: s.createdAt, seenAt: s.seenAt, note: s.note, client: s.client, project: s.project, items: (Array.isArray(s.items) ? (s.items as { kind: string; ref: string; note: string }[]) : []).map((i) => ({ ...i, name: name(i.kind, i.ref) })) })),
  });
});

atelierSpaceAdmin.post("/admin/atelier/inspirations/sends/:id/seen", async (req, res) => {
  await prisma.inspirationSend.updateMany({ where: { id: String(req.params.id), seenAt: null }, data: { seenAt: new Date() } });
  res.json({ ok: true });
});

atelierSpaceAdmin.put("/admin/atelier/projects/:id/requests/:rid", async (req, res) => {
  const body = z.object({ reply: z.string().trim().max(2000) }).safeParse(req.body);
  if (!body.success) return void res.status(400).json({ error: "Réponse trop longue." });
  const r = await prisma.changeRequest.findFirst({ where: { id: String(req.params.rid), projectId: String(req.params.id) } });
  if (!r) return void res.status(404).json({ error: "Demande introuvable." });
  await prisma.changeRequest.update({ where: { id: r.id }, data: { reply: body.data.reply, repliedAt: body.data.reply ? new Date() : null } });
  await audit(req, "admin", "change-replied", r.projectId, { request: r.id });
  if (body.data.reply) await notifyClient(r.projectId, "The house answered your request on the design", { kind: "reply", tab: "design" });
  res.json({ ok: true });
});

const DOC_KINDS = ["certificate", "care", "version", "other"] as const;
const DOC_MIME: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

atelierSpaceAdmin.post("/admin/atelier/projects/:id/documents", async (req, res) => {
  const body = z.object({ kind: z.enum(DOC_KINDS), title: z.string().trim().min(1).max(160), name: z.string().trim().min(1).max(200), mime: z.string().max(60), data: z.string().max(28_000_000) }).safeParse(req.body);
  if (!body.success) return void res.status(400).json({ error: "Document incomplet (titre, fichier PDF ou photo)." });
  const p = await prisma.project.findUnique({ where: { id: String(req.params.id) } });
  if (!p) return void res.status(404).json({ error: "Commande introuvable." });
  const ext = DOC_MIME[body.data.mime];
  const buf = Buffer.from(body.data.data, "base64");
  const head = buf.subarray(0, 12);
  const real = ext === "pdf" ? head.subarray(0, 4).toString() === "%PDF" : ext === "jpg" ? head[0] === 0xff && head[1] === 0xd8 : ext === "png" ? head[0] === 0x89 && head[1] === 0x50 : ext === "webp" ? head.subarray(8, 12).toString() === "WEBP" : false;
  if (!ext || !real || buf.length === 0 || buf.length > 20 * 1024 * 1024) return void res.status(400).json({ error: "Un PDF ou une photo (JPEG, PNG, WebP), 20 Mo au plus." });
  const d = await prisma.projectDocument.create({ data: { projectId: p.id, kind: body.data.kind, title: body.data.title, mime: body.data.mime, ext, name: body.data.name, size: buf.length } });
  atelierFiles.write(p.clientId, p.id, "doc-" + d.id + "." + ext, buf);
  await audit(req, "admin", "document-added", p.id, { document: d.id, kind: d.kind });
  res.json({ ok: true, id: d.id });
});

atelierSpaceAdmin.post("/admin/atelier/projects/:id/documents/:did/publish", async (req, res) => {
  const d = await prisma.projectDocument.findFirst({ where: { id: String(req.params.did), projectId: String(req.params.id) } });
  if (!d) return void res.status(404).json({ error: "Document introuvable." });
  if (!d.publishedAt) {
    await prisma.projectDocument.update({ where: { id: d.id }, data: { publishedAt: new Date() } });
    await audit(req, "admin", "document-published", d.projectId, { document: d.id });
    await notifyClient(d.projectId, "A new document is waiting for you", { kind: "document", tab: "documents" });
  }
  res.json({ ok: true });
});

atelierSpaceAdmin.delete("/admin/atelier/projects/:id/documents/:did", async (req, res) => {
  const d = await prisma.projectDocument.findFirst({ where: { id: String(req.params.did), projectId: String(req.params.id) }, include: { project: true } });
  if (!d) return void res.status(404).json({ error: "Document introuvable." });
  await prisma.projectDocument.delete({ where: { id: d.id } });
  const file = atelierFiles.path(d.project.clientId, d.projectId, "doc-" + d.id + "." + d.ext);
  if (file) (await import("node:fs")).rmSync(file, { force: true });
  await audit(req, "admin", "document-deleted", d.projectId, { document: d.id });
  res.json({ ok: true });
});

atelierSpaceAdmin.post("/admin/atelier/journal-files/:fileId/poster", async (req, res) => {
  const body = z.object({ data: z.string().max(4_000_000) }).safeParse(req.body);
  const f = await prisma.clientUpdateFile.findUnique({ where: { id: String(req.params.fileId) }, include: { update: true } });
  if (!body.success || !f || f.kind !== "video") return void res.status(400).json({ error: "Image d'attente refusée." });
  const buf = Buffer.from(body.data.data, "base64");
  if (!(buf[0] === 0xff && buf[1] === 0xd8) || buf.length > 3 * 1024 * 1024) return void res.status(400).json({ error: "Une image JPEG, 3 Mo au plus." });
  clientFiles.write(f.update.clientId, f.id + "-poster", "jpg", buf);
  await prisma.clientUpdateFile.update({ where: { id: f.id }, data: { posterExt: "jpg" } });
  res.json({ ok: true });
});

atelierSpaceAdmin.get("/admin/atelier/demo", async (_req, res) => {
  res.json(await demoState());
});

atelierSpaceAdmin.post("/admin/atelier/demo", async (req, res) => {
  const made = await createDemo(siteOrigin());
  await audit(req, "admin", "demo-created", made.projectId, { piece: made.piece });
  // The password is shown once, here, and written nowhere (never in a log).
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, email: (await demoState()).email, password: made.password, projectId: made.projectId, piece: made.piece, signin: made.invite });
});

atelierSpaceAdmin.delete("/admin/atelier/demo", async (req, res) => {
  const n = await deleteDemo();
  await audit(req, "admin", "demo-deleted", "", { count: n });
  res.json({ ok: true, deleted: n });
});

atelierSpaceAdmin.post("/admin/atelier/legacy/migrate", async (req, res) => {
  const r = await migrateLegacySpaces();
  await audit(req, "admin", "legacy-migrated", "", r);
  res.json({ ok: true, ...r });
});

atelierSpaceAdmin.get("/admin/atelier/outbox/:id/html", async (req, res) => {
  const m = await prisma.outboxEmail.findUnique({ where: { id: String(req.params.id) } });
  if (!m) return void res.status(404).send("");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src https: data:");
  res.type("html").send(htmlOf(m.text));
});

export const STEP_LABELS = STEPS;
export const ALL_SETTINGS = SETTINGS;
