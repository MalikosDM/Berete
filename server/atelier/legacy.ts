/*
 * One space, one access (15/12/2026). The older client space (/vip/<token> or its access code, 24/11/2026: the step of the
 * piece among the six of The Bespoke Journey, its estimated date, the news of the atelier, the pieces in 3D) moves into a
 * commission of The Private Atelier, once:
 *   - a project per client who has something in his older space (its step, its date, its news, its 3D), marked
 *     migratedFrom = the id of the client (run again: nothing doubled, only the news written since in the older space joins);
 *   - the step: the six of the journey onto the ten of the making (the steps reached kept with their day);
 *   - the date: the delivery window (Berete wrote it: it is confirmed);
 *   - the news: the journal of the project (the same rows, the same files: nothing copied);
 *   - the pieces in 3D: published design versions (v1, v2… in the order they were given).
 * The older link of the client (/vip/<token>) then leads to the creation of his access (an invitation made on the spot), or to
 * the sign-in page once he has one: never a dead page. Nothing is deleted.
 */
import { prisma } from "../db.js";
import { keyOf, newToken } from "./crypto.js";
import { atelierSettings } from "./settings.js";

/** The six chapters of The Bespoke Journey (0 … 5, 6 = handed over) onto the ten steps of the making (-1 before the order). */
export function stepOfStage(stage: number): number {
  if (stage >= 6) return 9;
  if (stage === 5) return 8;
  if (stage === 4) return 7;
  if (stage === 3) return 2;
  return -1;
}

export type LegacyReport = { clients: number; created: number; updated: number; updatesMoved: number; versions: number };

/** Moves every older space into its commission; safe to run again (the server runs it at each start). */
export async function migrateLegacySpaces(): Promise<LegacyReport> {
  const report: LegacyReport = { clients: 0, created: 0, updated: 0, updatesMoved: 0, versions: 0 };
  const clients = await prisma.client.findMany({
    where: { demo: false, OR: [{ stage: { gt: 0 } }, { estimatedAt: { not: null } }, { models: { some: {} } }, { updates: { some: { projectId: null } } }] },
    include: { models: { include: { model: true }, orderBy: { createdAt: "asc" } }, updates: { where: { projectId: null }, select: { id: true } }, dateChanges: { orderBy: { createdAt: "asc" } } },
  });
  for (const c of clients) {
    report.clients++;
    let project = await prisma.project.findUnique({ where: { migratedFrom: c.id }, include: { versions: true } });
    if (!project) {
      // The names of the 3D files are the codes of the workshop (ZN1059-BJ001…): never shown as the name of a commission.
      // Berete renames it in the admin.
      const title = "Your commission";
      const step = stepOfStage(c.stage);
      project = await prisma.project.create({
        data: {
          clientId: c.id,
          title,
          migratedFrom: c.id,
          step,
          deliveryFrom: c.estimatedAt,
          deliveryTo: c.estimatedAt,
          // The design fee of the older space was settled outside the site: nothing is said about it here.
          designFeeCents: 0,
        },
        include: { versions: true },
      });
      // The steps reached, dated by the last change of the older space (else today).
      const at = c.dateChanges.at(-1)?.createdAt ?? new Date();
      for (let i = 0; i <= step; i++) await prisma.projectStep.create({ data: { projectId: project.id, step: i, updatedAt: at } });
      await prisma.projectEvent.create({ data: { projectId: project.id, kind: "project-created", actor: "system", data: { from: "older-space" } } });
      report.created++;
    } else report.updated++;
    // The pieces in 3D: one published version each (never twice the same model).
    const have = new Set(project.versions.map((v) => v.modelId));
    let number = project.versions.reduce((n, v) => Math.max(n, v.number), 0);
    for (const m of c.models) {
      if (have.has(m.modelId)) continue;
      number++;
      await prisma.designVersion.create({ data: { projectId: project.id, number, modelId: m.modelId, publishedAt: m.createdAt } });
      report.versions++;
    }
    // The news of the older space: the journal of the commission (the same rows, the same files).
    if (c.updates.length) {
      const moved = await prisma.clientUpdate.updateMany({ where: { clientId: c.id, projectId: null }, data: { projectId: project.id } });
      report.updatesMoved += moved.count;
    }
  }
  return report;
}

/**
 * The older link of a client (/vip/<token>) or his older access code: the creation of his access (an invitation made now,
 * the e-mail the house knows already written) while he has none, the sign-in page once he has one.
 */
export async function claimOlderSpace(clientId: string): Promise<{ state: "invite"; token: string } | { state: "signin"; email: string } | { state: "paused" }> {
  const c = await prisma.client.findUnique({ where: { id: clientId } });
  if (!c || !c.accessEnabled) return { state: "paused" };
  if (c.passwordHash && c.loginEmail) return { state: "signin", email: c.loginEmail };
  const settings = await atelierSettings();
  const token = newToken();
  await prisma.clientInvite.create({ data: { clientId: c.id, tokenKey: keyOf("invite", token), expiresAt: new Date(Date.now() + settings.inviteDays * 86400_000) } });
  return { state: "invite", token };
}
