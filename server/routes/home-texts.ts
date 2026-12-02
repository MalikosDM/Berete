import { Router } from "express";
import { z } from "zod";
import { cleanHomeTexts, HOME_BLOCKS, HOME_TEXTS_KEY, type HomeTexts } from "../../src/data/homeTexts.js";
import { cleanMusee, isMuseeVersion, MUSEE, MUSEE_DEFAULT, MUSEE_KEY, MUSEE_VERSION_DEFAULT, MUSEE_VERSION_KEY, type MuseeVersion } from "../../src/data/musee.js";
import { isLinkName, LINK_NAME_DEFAULT, LINK_NAME_KEY, type LinkName } from "../../src/lib/linkName.js";
import { cleanSafeLink, SAFE_LINK_DEFAULTS, SAFE_LINK_HOME_PHOTOS, SAFE_LINK_KEY, type SafeLinkSettings } from "../../src/data/safeLink.js";
import { forgetPageChoices } from "../pages.js";
import { prisma } from "../db.js";
import { requireAdmin } from "./site.js";

/**
 * The texts beside the pieces of the home page (src/data/homeTexts.ts), mounted on /api:
 *   GET /home-texts          the texts written in the admin ({ texts: { <block>: { <lang>: text } } }; the rest: the lines)
 *   GET /admin/home-texts    the same and the blocks of the page (the admin, « Textes de l'accueil »)
 *   PUT /admin/home-texts    { texts }: replaces them all (an empty text: back to the line of the piece)
 * Kept in the table ServerSetting (key home.texts): no migration, in the backups.
 */
export const homeTexts = Router();

async function readTexts(): Promise<HomeTexts> {
  try {
    const row = await prisma.serverSetting.findUnique({ where: { key: HOME_TEXTS_KEY } });
    return row ? cleanHomeTexts(JSON.parse(row.value)) : {};
  } catch {
    // An unreadable value (or the base not reachable): the page shows the lines of the pieces.
    return {};
  }
}

homeTexts.get("/home-texts", async (_req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.json({ texts: await readTexts() });
});

homeTexts.get("/admin/home-texts", requireAdmin, async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ blocks: HOME_BLOCKS, texts: await readTexts() });
});

const TextsIn = z.object({ texts: z.record(z.string().max(80), z.record(z.string().max(8), z.string().max(4000))) });

homeTexts.put("/admin/home-texts", requireAdmin, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const body = TextsIn.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Textes invalides." });
    return;
  }
  const texts = cleanHomeTexts(body.data.texts);
  if (Object.keys(texts).length === 0) await prisma.serverSetting.deleteMany({ where: { key: HOME_TEXTS_KEY } });
  else {
    const value = JSON.stringify(texts);
    await prisma.serverSetting.upsert({ where: { key: HOME_TEXTS_KEY }, create: { key: HOME_TEXTS_KEY, value }, update: { value } });
  }
  res.json({ texts });
});

/*
 * The museum of the opening of the home page (src/data/musee.ts), kept in ServerSetting: the pieces on its six plinths (key
 * home.musee) and its version, A or B (key home.musee.version; Yoni chooses, 29/11/2026):
 *   GET /home-musee          { musee: [six pages of pieces, left to right], version }
 *   GET /admin/home-musee    the same, the busts that can be chosen and the default choice
 *   PUT /admin/home-musee    { musee?, version? }: replaces what is given (an empty or unknown plinth: the piece of the default)
 */
async function readMusee(): Promise<string[]> {
  try {
    const row = await prisma.serverSetting.findUnique({ where: { key: MUSEE_KEY } });
    return cleanMusee(row ? JSON.parse(row.value) : null);
  } catch {
    return cleanMusee(null);
  }
}

async function readSetting<T>(key: string, ok: (v: unknown) => v is T, fallback: T): Promise<T> {
  try {
    const row = await prisma.serverSetting.findUnique({ where: { key } });
    return row && ok(row.value) ? row.value : fallback;
  } catch {
    return fallback;
  }
}

async function writeSetting(key: string, value: string, fallback: string): Promise<void> {
  if (value === fallback) await prisma.serverSetting.deleteMany({ where: { key } });
  else await prisma.serverSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  forgetPageChoices();
}

const readVersion = () => readSetting<MuseeVersion>(MUSEE_VERSION_KEY, isMuseeVersion, MUSEE_VERSION_DEFAULT);

homeTexts.get("/home-musee", async (_req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.json({ musee: await readMusee(), version: await readVersion() });
});

homeTexts.get("/admin/home-musee", requireAdmin, async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ musee: await readMusee(), version: await readVersion(), busts: Object.keys(MUSEE?.busts ?? {}).filter((s) => cleanMusee([s])[0] === s), defaults: MUSEE_DEFAULT });
});

const MuseeIn = z.object({ musee: z.array(z.string().max(120)).max(6).optional(), version: z.enum(["a", "b"]).optional() });

homeTexts.put("/admin/home-musee", requireAdmin, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const body = MuseeIn.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Choix invalide." });
    return;
  }
  if (body.data.musee) {
    const musee = cleanMusee(body.data.musee);
    if (musee.every((s, i) => s === MUSEE_DEFAULT[i])) await prisma.serverSetting.deleteMany({ where: { key: MUSEE_KEY } });
    else {
      const value = JSON.stringify(musee);
      await prisma.serverSetting.upsert({ where: { key: MUSEE_KEY }, create: { key: MUSEE_KEY, value }, update: { value } });
    }
  }
  if (body.data.version) await writeSetting(MUSEE_VERSION_KEY, body.data.version, MUSEE_VERSION_DEFAULT);
  res.json({ musee: await readMusee(), version: await readVersion() });
});

/*
 * The page of the signature chain (brief « The Safe Link » of Yoni, 2/12/2026; src/data/safeLink.ts):
 *   GET /safe-link           { links, homePhoto }: the pieces of the cards « The Flower Link » and « The Butterfly Link », the
 *                            photo of its block on the home page
 *   GET /admin/safe-link     the same, its name (« The Safi Link » or « “The Safe Link„ ») and what can be chosen
 *   PUT /admin/safe-link     { name?, flower?, butterfly?, homePhoto? }
 * Its name (key piece.the-safi-link.name) is written by the server in every page it sends (server/pages.ts); the rest is kept
 * under piece.the-safi-link.settings.
 */
const readName = () => readSetting<LinkName>(LINK_NAME_KEY, isLinkName, LINK_NAME_DEFAULT);

async function readSafeLink(): Promise<SafeLinkSettings> {
  try {
    const row = await prisma.serverSetting.findUnique({ where: { key: SAFE_LINK_KEY } });
    return cleanSafeLink(row ? JSON.parse(row.value) : null);
  } catch {
    return cleanSafeLink(null);
  }
}

homeTexts.get("/safe-link", async (_req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.json(await readSafeLink());
});

homeTexts.get("/admin/safe-link", requireAdmin, async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ name: await readName(), ...(await readSafeLink()), defaults: SAFE_LINK_DEFAULTS, homePhotos: SAFE_LINK_HOME_PHOTOS });
});

const SafeLinkIn = z.object({
  name: z.enum(["safi", "safe"]).optional(),
  flower: z.string().max(120).optional(),
  butterfly: z.string().max(120).optional(),
  homePhoto: z.string().max(40).optional(),
});

homeTexts.put("/admin/safe-link", requireAdmin, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const body = SafeLinkIn.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Choix invalide." });
    return;
  }
  const { name, ...rest } = body.data;
  if (name) await writeSetting(LINK_NAME_KEY, name, LINK_NAME_DEFAULT);
  if (Object.keys(rest).length > 0) {
    const next = cleanSafeLink({ ...(await readSafeLink()), ...rest });
    const value = JSON.stringify(next);
    if (value === JSON.stringify(SAFE_LINK_DEFAULTS)) await prisma.serverSetting.deleteMany({ where: { key: SAFE_LINK_KEY } });
    else await prisma.serverSetting.upsert({ where: { key: SAFE_LINK_KEY }, create: { key: SAFE_LINK_KEY, value }, update: { value } });
  }
  res.json({ name: await readName(), ...(await readSafeLink()) });
});
