/*
 * The catalogue in the database.
 *
 * syncCatalogue() runs when the server starts:
 * - an entry of src/data/catalogue.ts that was never written is created;
 *   an entry deleted from /admin is not written again (SeededEntry);
 * - the photos and videos written by scripts/import-media.mjs (/media/...)
 *   follow the folders: when files are added or removed there, the list is
 *   updated; files uploaded from /admin are kept after them.
 * - the texts follow the catalogue as long as nobody edited them from /admin
 *   (seedHash: fingerprint of the texts last written from the catalogue).
 *   Texts edited from /admin are never overwritten.
 * - a piece renamed in the catalogue (RENAMED_PIECES) keeps its row.
 * - the universe of a piece (theme) follows the catalogue with its texts; a piece edited from /admin that has none yet
 *   receives the one of the catalogue.
 */
import { createHash } from "node:crypto";
import { z } from "zod";
import { defaultCatalogue } from "../src/data/catalogue.js";
import { RENAMED_PIECES } from "../src/data/pieces.js";
import { anglesOf, cleanAngles } from "../src/data/angles.js";
import { cleanAtelier } from "../src/data/atelier.js";
import { cleanDetailPoints } from "../src/data/details3d.js";
import { cleanShowcase } from "../src/data/showcase.js";
import { cleanTheme } from "../src/data/themes.js";
import { MAKING_KEYS, PIECE_TYPES, type Box, type Catalogue, type Detail, type HousePhotos, type Making, type MakingKey, type MediaItem, type Person, type Piece, type Press, type Spec, type Story, type Translations } from "../src/data/types.js";
import { Prisma } from "./generated/prisma/client.js";
import { prisma } from "./db.js";

const IMPORTED = "/media/";

/* ---------- Validation of the JSON columns (also used by the admin) ---------- */

export const MediaItemSchema = z.object({
  type: z.enum(["image", "video"]),
  src: z.string().min(1).max(500),
  poster: z.string().max(500).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  duration: z.number().nonnegative().optional(),
  audio: z.boolean().optional(),
  alt: z.string().max(300).optional(),
  caption: z.string().max(300).optional(),
  onBlack: z.boolean().optional(),
  view: z.string().max(20).optional(),
});
export const MediaListSchema = z.array(MediaItemSchema).max(200);
export const MakingSchema = z.object(Object.fromEntries(MAKING_KEYS.map((k) => [k, MediaItemSchema.optional()])) as Record<MakingKey, z.ZodOptional<typeof MediaItemSchema>>);
/** Texts written in /admin for another language, by field: { fr: { title: "..." } }. */
export const TranslationsSchema = z
  .object({ fr: z.record(z.string().max(40), z.string().max(5000)), es: z.record(z.string().max(40), z.string().max(5000)), de: z.record(z.string().max(40), z.string().max(5000)), nl: z.record(z.string().max(40), z.string().max(5000)), ar: z.record(z.string().max(40), z.string().max(5000)) })
  .partial();
export const SpecSchema = z.object({ label: z.string().max(100), value: z.string().max(300) });
export const DetailSchema = z.object({ title: z.string().max(200), text: z.string().max(1000), photo: z.string().max(500).nullable() });
export const PressSchema = z.object({
  outlet: z.string().max(200),
  title: z.string().max(300),
  url: z.string().max(500).nullable(),
  image: z.string().max(500).nullable(),
});

const EMPTY_MEDIA: MediaItem = { type: "image", src: "" };

function mediaList(v: unknown): MediaItem[] {
  const parsed = MediaListSchema.safeParse(v);
  return parsed.success ? parsed.data : [];
}

function mediaOne(v: unknown): MediaItem {
  const parsed = MediaItemSchema.safeParse(v);
  return parsed.success ? parsed.data : EMPTY_MEDIA;
}

function translationsOf(v: unknown): Translations {
  const parsed = TranslationsSchema.safeParse(v);
  return parsed.success ? parsed.data : {};
}

function makingOf(v: unknown): Making {
  const parsed = MakingSchema.safeParse(v);
  if (!parsed.success) return {};
  const out: Making = {};
  for (const step of MAKING_KEYS) if (parsed.data[step]) out[step] = parsed.data[step];
  return out;
}

function list<T>(schema: z.ZodType<T>, v: unknown): T[] {
  const parsed = z.array(schema).safeParse(v);
  return parsed.success ? parsed.data : [];
}

/** What identifies an imported file: its address and its size (a file redone under the same name changes size). */
const fileKey = (m: MediaItem) => [m.src, m.width ?? "", m.height ?? "", m.duration ?? "", m.poster ?? ""].join(",");

/**
 * The photos of a piece as Yoni chose them in the admin (25/11/2026: "tout ce que Yoni change dans l'admin doit apparaître sur
 * le site"): the base remembers the list of the catalogue it last followed (`seed`, ServerSetting "gallery-seed:<slug>:<field>").
 * When the admin changed the list since (a photo removed, the order changed), only what the catalogue changed since is applied
 * (a photo added by the import at the end, a photo gone from the folders removed): his choices and his order stay. When the
 * admin never touched it, the list follows the catalogue as before.
 */
export function mergeChosen(current: MediaItem[], defaults: MediaItem[], seed: string[] | null): MediaItem[] {
  const keys = (l: MediaItem[]) => l.filter((m) => m.src.startsWith(IMPORTED)).map(fileKey);
  const now = keys(current);
  const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");
  // Never touched since the catalogue was last followed (same files, in the order of the catalogue): it follows the catalogue.
  if (seed === null || now.join("|") === seed.join("|")) return mergeImported(current, defaults);
  const wanted = keys(defaults);
  if (sameSet(wanted, seed)) return current;
  const added = defaults.filter((m) => m.src.startsWith(IMPORTED) && !seed.includes(fileKey(m)));
  const gone = new Set(seed.filter((k) => !wanted.includes(k)));
  const kept = current.filter((m) => !m.src.startsWith(IMPORTED) || !gone.has(fileKey(m)));
  return [...kept, ...added.filter((m) => !kept.some((k) => fileKey(k) === fileKey(m)))];
}

async function seedOf(key: string): Promise<string[] | null> {
  const row = await prisma.serverSetting.findUnique({ where: { key } });
  if (!row) return null;
  try {
    const v = JSON.parse(row.value) as unknown;
    return Array.isArray(v) ? v.map(String) : null;
  } catch {
    return null;
  }
}

async function remember(key: string, list: MediaItem[]): Promise<void> {
  const value = JSON.stringify(list.filter((m) => m.src.startsWith(IMPORTED)).map(fileKey));
  await prisma.serverSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
}

/** The imported files follow the folders; the rest of the list (admin uploads) stays. */
export function mergeImported(current: MediaItem[], defaults: MediaItem[]): MediaItem[] {
  const imported = (l: MediaItem[]) => l.filter((m) => m.src.startsWith(IMPORTED)).map(fileKey).sort().join("|");
  if (imported(current) === imported(defaults)) return current;
  return [...defaults, ...current.filter((m) => !m.src.startsWith(IMPORTED))];
}

/**
 * The steps of "How it was made" of a piece edited from /admin: a step brought
 * by the import (a file of /media/, or none yet) follows the catalogue, a
 * photo chosen in the admin stays.
 */
function mergeMaking(current: Making, defaults: Making): Making {
  let out = current;
  for (const step of MAKING_KEYS) {
    const want = defaults[step];
    const have = current[step];
    if (!want || (have && (!have.src.startsWith(IMPORTED) || fileKey(have) === fileKey(want)))) continue;
    out = { ...out, [step]: want };
  }
  return out;
}

/* ---------- Rows <-> catalogue types ---------- */

type StoryRow = Awaited<ReturnType<typeof prisma.story.findMany>>[number];
type PersonRow = Awaited<ReturnType<typeof prisma.person.findMany>>[number];
type PieceRow = Awaited<ReturnType<typeof prisma.piece.findMany>>[number];
type BoxRow = Awaited<ReturnType<typeof prisma.box.findMany>>[number];

export const toStory = (r: StoryRow): Story => ({
  slug: r.slug,
  title: r.title,
  cover: r.cover,
  media: mediaList(r.media),
  people: r.people,
  pieceSlug: r.pieceSlug,
  articleUrl: r.articleUrl,
  translations: translationsOf(r.translations),
});

export const toPerson = (r: PersonRow): Person => ({
  slug: r.slug,
  name: r.name,
  kind: r.kind === "club" || r.kind === "personality" ? r.kind : "player",
  number: r.number,
  club: r.club,
  portrait: r.portrait,
  instagram: r.instagram,
  bio: r.bio,
  translations: translationsOf(r.translations),
});

/** A piece as the base holds it: the texts of its photos ("Every Angle") only those written in the base. */
const storedPiece = (r: PieceRow): Piece => ({
  slug: r.slug,
  title: r.title,
  type: (PIECE_TYPES as readonly string[]).includes(r.type) ? (r.type as Piece["type"]) : "pendant",
  line: r.line,
  story: r.story,
  client: r.client,
  clientPublic: r.clientPublic,
  cover: mediaOne(r.cover),
  gallery: mediaList(r.gallery),
  handover: mediaList(r.handover),
  specs: list<Spec>(SpecSchema, r.specs),
  details: list<Detail>(DetailSchema, r.details),
  press: list<Press>(PressSchema, r.press),
  people: r.people,
  boxSlug: r.boxSlug,
  featured: r.featured,
  draft: r.draft,
  published: r.published,
  theme: cleanTheme(r.theme),
  showcase: cleanShowcase(r.showcase),
  atelier: cleanAtelier(r.atelier),
  detailPoints: cleanDetailPoints(r.detailPoints),
  angles: cleanAngles(r.angles),
  making: makingOf(r.making),
  translations: translationsOf(r.translations),
});

/** A piece for the site and the admin: a photo without a text of its own in the base takes the one of the catalogue. */
export const toPiece = (r: PieceRow): Piece => {
  const p = storedPiece(r);
  return { ...p, angles: anglesOf(p.slug, p.angles) };
};

export const toBox = (r: BoxRow): Box => ({
  slug: r.slug,
  name: r.name,
  description: r.description,
  images: mediaList(r.images),
  pieceSlug: r.pieceSlug,
  published: r.published,
  translations: translationsOf(r.translations),
});

const order = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];

/** The photos of The House sent from /admin, by place. */
export async function readHouse(): Promise<HousePhotos> {
  const rows = await prisma.housePhoto.findMany();
  const out: HousePhotos = {};
  for (const r of rows) {
    const photo = MediaItemSchema.safeParse(r.photo);
    if (photo.success) out[r.key] = photo.data;
  }
  return out;
}

/** The whole catalogue, unpublished pieces included (the admin, the redirects). */
export async function readCatalogue(): Promise<Catalogue> {
  const [stories, people, pieces, boxes, house] = await Promise.all([
    prisma.story.findMany({ orderBy: order }),
    prisma.person.findMany({ orderBy: order }),
    prisma.piece.findMany({ orderBy: order }),
    prisma.box.findMany({ orderBy: order }),
    readHouse(),
  ]);
  return { stories: stories.map(toStory), people: people.map(toPerson), pieces: pieces.map(toPiece), boxes: boxes.map(toBox), house };
}

/* ---------- Sync from src/data/catalogue.ts ---------- */

/** JSON with sorted keys: the base does not keep the order of the keys. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
  if (v !== null && typeof v === "object") {
    return "{" + Object.keys(v).filter((k) => (v as Record<string, unknown>)[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + stable((v as Record<string, unknown>)[k])).join(",") + "}";
  }
  return JSON.stringify(v) ?? "null";
}

const fingerprint = (v: unknown) => createHash("sha1").update(stable(v)).digest("hex");

/* The texts of each kind: what the admin edits, apart from the imported media. */
const storyTexts = (s: Story) => ({ title: s.title, people: s.people, pieceSlug: s.pieceSlug, articleUrl: s.articleUrl });
// A field added later counts only when it is filled: the fingerprints of the rows written before it stay the same.
const personTexts = (p: Person) => ({ name: p.name, kind: p.kind, number: p.number, club: p.club, portrait: p.portrait, instagram: p.instagram || undefined, bio: p.bio });
const pieceTexts = (p: Piece) => ({
  title: p.title,
  type: p.type,
  line: p.line,
  story: p.story,
  client: p.client,
  clientPublic: p.clientPublic,
  specs: p.specs,
  details: p.details.length > 0 ? p.details : undefined,
  press: p.press,
  people: p.people,
  boxSlug: p.boxSlug,
  featured: p.featured,
  draft: p.draft,
  published: p.published === false ? false : undefined,
  theme: p.theme ?? undefined,
  showcase: p.showcase ?? undefined,
  atelier: p.atelier ?? undefined,
  detailPoints: p.detailPoints ?? undefined,
  angles: Object.keys(p.angles).length > 0 ? p.angles : undefined,
  making: p.making,
});
const boxTexts = (b: Box) => ({ name: b.name, description: b.description, pieceSlug: b.pieceSlug, published: b.published === false ? false : undefined });

/**
 * The new texts of the catalogue, when the base still holds the texts last
 * written from it (or texts written before fingerprints existed); null when
 * nothing changes or when the texts were edited from /admin.
 */
function textUpdate<T>(current: T, wanted: T, seedHash: string | null): { texts: T; seedHash: string } | null {
  const target = fingerprint(wanted);
  if (seedHash === target) return null;
  // Already the texts of the catalogue (a column added by a migration, for instance): they follow it from now on.
  const untouched = seedHash === null || fingerprint(current) === seedHash || fingerprint(current) === target;
  return untouched ? { texts: wanted, seedHash: target } : null;
}

async function once(key: string, seeded: Set<string>, create: () => Promise<unknown>): Promise<void> {
  if (seeded.has(key)) return;
  await create();
  await prisma.seededEntry.create({ data: { key } });
}

/**
 * A piece renamed in the catalogue keeps its row and the links to it. A piece merged into another one that stays in the
 * catalogue, unpublished (the twisted chain of Kevin Schade in BRT Flowers, 24/11/2026), keeps its own row: a removed piece
 * is never deleted.
 */
async function applyRenames(cat: Catalogue): Promise<void> {
  for (const [from, target] of Object.entries(RENAMED_PIECES)) {
    // A part of another piece leads to a place on its page ("…#worn-as-pendant"): the piece is the address before "#".
    const to = target.split("#")[0]!;
    const old = await prisma.piece.findUnique({ where: { slug: from }, select: { id: true } });
    if (old !== null && !cat.pieces.some((p) => p.slug === from)) {
      const taken = await prisma.piece.findUnique({ where: { slug: to }, select: { id: true } });
      if (taken === null) await prisma.piece.update({ where: { id: old.id }, data: { slug: to } });
      else await prisma.piece.delete({ where: { id: old.id } });
    }
    await prisma.story.updateMany({ where: { pieceSlug: from }, data: { pieceSlug: to } });
    await prisma.box.updateMany({ where: { pieceSlug: from }, data: { pieceSlug: to } });
  }
}

/**
 * (13/12/2026, Yoni: his room of rose gold behind The Safi Link) The universe moved by the catalogue for a piece whose texts were
 * edited in the admin (it no longer follows the catalogue): from the old preset to the one of the catalogue, once.
 */
// from: the universe the piece must still have to take the new one; null (the rooms of Yoni, evening of 13/12/2026: « remplace les
// anciens univers »): whatever universe it has, once.
const THEME_MOVES: Record<string, { from: string | null; key: string }> = {
  "the-safi-link": { from: "safe-link", key: "theme-move:1312:the-safi-link" },
  "bosnia-and-herzegovina-world-cup-2026-ring": { from: null, key: "theme-move:1312soir:bosnia" },
  "vfb-stuttgart-dfb-pokal-2025": { from: null, key: "theme-move:1312soir:vfb" },
  "kevin-schade-dragon-ball-pendant": { from: null, key: "theme-move:1312soir:genki" },
};

export async function syncCatalogue(cat: Catalogue = defaultCatalogue): Promise<void> {
  const seeded = new Set((await prisma.seededEntry.findMany({ select: { key: true } })).map((e) => e.key));
  await applyRenames(cat);

  for (const [i, s] of cat.stories.entries()) {
    const row = await prisma.story.findUnique({ where: { slug: s.slug } });
    if (row === null) {
      await once("story:" + s.slug, seeded, () =>
        prisma.story.create({
          data: { slug: s.slug, title: s.title, cover: s.cover, media: s.media, people: s.people, pieceSlug: s.pieceSlug, articleUrl: s.articleUrl, sortOrder: i + 1, seedHash: fingerprint(storyTexts(s)) },
        }),
      );
      continue;
    }
    await mark("story:" + s.slug, seeded);
    const current = mediaList(row.media);
    const media = mergeImported(current, s.media);
    const cover = row.cover === "" || row.cover.startsWith(IMPORTED) ? s.cover : row.cover;
    const texts = textUpdate(storyTexts(toStory(row)), storyTexts(s), row.seedHash);
    if (media !== current || cover !== row.cover || texts) {
      await prisma.story.update({ where: { id: row.id }, data: { media, cover, ...(texts ? { ...texts.texts, seedHash: texts.seedHash } : {}) } });
    }
  }

  for (const [i, p] of cat.people.entries()) {
    const row = await prisma.person.findUnique({ where: { slug: p.slug } });
    if (row === null) {
      await once("person:" + p.slug, seeded, () => prisma.person.create({ data: { ...p, sortOrder: i + 1, seedHash: fingerprint(personTexts(p)) } }));
      continue;
    }
    await mark("person:" + p.slug, seeded);
    const texts = textUpdate(personTexts(toPerson(row)), personTexts(p), row.seedHash);
    if (texts) await prisma.person.update({ where: { id: row.id }, data: { ...texts.texts, seedHash: texts.seedHash } });
  }

  // Yoni ordered the pieces (or the trunks) in the admin: their order is his from then on (server/routes/site.ts, reorder).
  const piecesOrdered = (await prisma.serverSetting.findUnique({ where: { key: "admin-ordered:pieces" } })) !== null;
  const boxesOrdered = (await prisma.serverSetting.findUnique({ where: { key: "admin-ordered:boxes" } })) !== null;
  for (const [i, p] of cat.pieces.entries()) {
    const row = await prisma.piece.findUnique({ where: { slug: p.slug } });
    if (row === null) {
      await once("piece:" + p.slug, seeded, () => prisma.piece.create({ data: { ...p, theme: p.theme ?? Prisma.DbNull, showcase: p.showcase ?? Prisma.DbNull, atelier: p.atelier ?? Prisma.DbNull, detailPoints: p.detailPoints ?? Prisma.DbNull, sortOrder: i + 1, seedHash: fingerprint(pieceTexts(p)) } }));
      continue;
    }
    await mark("piece:" + p.slug, seeded);
    const currentGallery = mediaList(row.gallery);
    const currentHandover = mediaList(row.handover);
    const gallery = mergeChosen(currentGallery, p.gallery, await seedOf("gallery-seed:" + p.slug + ":gallery"));
    const handover = mergeChosen(currentHandover, p.handover, await seedOf("gallery-seed:" + p.slug + ":handover"));
    const cover = mediaOne(row.cover);
    const nextCover = cover.src === "" || (cover.src.startsWith(IMPORTED) && fileKey(cover) !== fileKey(p.cover)) ? p.cover : cover;
    // The texts as the base holds them (the texts of the photos of the catalogue are not added to them here).
    const texts = textUpdate(pieceTexts(storedPiece(row)), pieceTexts(p), row.seedHash);
    // A piece that follows the catalogue gets its steps with its texts; an edited one still gets the imported photos.
    const currentMaking = makingOf(row.making);
    const making = texts ? currentMaking : mergeMaking(currentMaking, p.making);
    // A piece edited from the admin keeps its texts, but receives its universe if it has none yet.
    const theme = !texts && row.theme === null && p.theme ? { theme: p.theme } : {};
    if (gallery !== currentGallery || handover !== currentHandover || nextCover !== cover || making !== currentMaking || texts || "theme" in theme) {
      await prisma.piece.update({
        where: { id: row.id },
        // A piece that follows the catalogue also follows its order.
        // Published again in the catalogue (24/11/2026: its "published" left out of its texts means published): published here too.
        // The order of the pieces: the one of the catalogue until Yoni orders them in the admin (then his order stays).
        data: { gallery, handover, cover: nextCover, ...theme, ...(making !== currentMaking ? { making } : {}), ...(texts ? { ...texts.texts, published: texts.texts.published ?? true, seedHash: texts.seedHash, ...(piecesOrdered ? {} : { sortOrder: i + 1 }) } : {}) },
      });
    }
    // A new universe given by the catalogue to a piece edited from the admin (THEME_MOVES): taken once, only if the piece still has
    // exactly the universe it had from the catalogue before (an other universe chosen in the admin stays).
    const move = THEME_MOVES[p.slug];
    if (move && p.theme && !seeded.has(move.key)) {
      const now = await prisma.piece.findUnique({ where: { id: row.id }, select: { theme: true } });
      const t = now?.theme as Record<string, unknown> | null | undefined;
      if (move.from === null || (t && typeof t === "object" && t.preset === move.from && Object.keys(t).length === 1)) await prisma.piece.update({ where: { id: row.id }, data: { theme: p.theme } });
      await prisma.seededEntry.create({ data: { key: move.key } });
      seeded.add(move.key);
    }
    // The list of the catalogue now followed, to know later what the admin changed.
    await remember("gallery-seed:" + p.slug + ":gallery", p.gallery);
    await remember("gallery-seed:" + p.slug + ":handover", p.handover);
  }

  for (const [i, b] of cat.boxes.entries()) {
    const row = await prisma.box.findUnique({ where: { slug: b.slug } });
    if (row === null) {
      await once("box:" + b.slug, seeded, () => prisma.box.create({ data: { ...b, sortOrder: i + 1, seedHash: fingerprint(boxTexts(b)) } }));
      continue;
    }
    await mark("box:" + b.slug, seeded);
    const current = mediaList(row.images);
    const images = mergeImported(current, b.images);
    const texts = textUpdate(boxTexts(toBox(row)), boxTexts(b), row.seedHash);
    if (images !== current || texts) await prisma.box.update({ where: { id: row.id }, data: { images, ...(texts ? { ...texts.texts, published: texts.texts.published ?? true, seedHash: texts.seedHash, ...(boxesOrdered ? {} : { sortOrder: i + 1 }) } : {}) } });
  }
}

/** An entry already in the base counts as written: deleting it later from /admin is final. */
async function mark(key: string, seeded: Set<string>): Promise<void> {
  if (seeded.has(key)) return;
  await prisma.seededEntry.create({ data: { key } });
  seeded.add(key);
}

/*
 * What the admin changed on a piece, against the version of the site (1/12/2026, Malik: a piece once edited in the admin no longer
 * follows the code, so a correction made in the code may never show on the site): for each piece, the fields that differ from the
 * catalogue — its texts, its universe, its steps (the parts the code no longer writes once edited), its photos (their list or their
 * order). An empty list: the piece follows the site.
 */
const srcs = (l: MediaItem[]) => l.map((m) => m.src);
export async function pieceDrift(): Promise<Record<string, string[]>> {
  const rows = await prisma.piece.findMany();
  const out: Record<string, string[]> = {};
  for (const row of rows) {
    const p = defaultCatalogue.pieces.find((x) => x.slug === row.slug);
    if (!p) continue;
    const mine = pieceTexts(storedPiece(row)) as Record<string, unknown>;
    const site = pieceTexts(p) as Record<string, unknown>;
    const fields = [...new Set([...Object.keys(mine), ...Object.keys(site)])].filter((k) => fingerprint(mine[k] ?? null) !== fingerprint(site[k] ?? null));
    if (fingerprint(srcs(mediaList(row.gallery))) !== fingerprint(srcs(p.gallery))) fields.push("gallery");
    if (fingerprint(srcs(mediaList(row.handover))) !== fingerprint(srcs(p.handover))) fields.push("handover");
    out[row.slug] = fields;
  }
  return out;
}

/** « Revenir à la version du site »: the piece takes back every text, its universe, its steps and its photos from the catalogue. */
export async function followSite(slug: string): Promise<boolean> {
  const row = await prisma.piece.findUnique({ where: { slug } });
  const p = defaultCatalogue.pieces.find((x) => x.slug === slug);
  if (!row || !p) return false;
  const texts = pieceTexts(p);
  await prisma.piece.update({
    where: { id: row.id },
    data: {
      title: p.title,
      type: p.type,
      line: p.line,
      story: p.story,
      client: p.client,
      clientPublic: p.clientPublic,
      specs: p.specs,
      details: p.details,
      press: p.press,
      people: p.people,
      boxSlug: p.boxSlug,
      featured: p.featured,
      draft: p.draft,
      published: p.published !== false,
      theme: p.theme ?? Prisma.DbNull,
      showcase: p.showcase ?? Prisma.DbNull,
      atelier: p.atelier ?? Prisma.DbNull,
      detailPoints: p.detailPoints ?? Prisma.DbNull,
      angles: p.angles,
      making: p.making,
      gallery: p.gallery,
      handover: p.handover,
      cover: p.cover,
      seedHash: fingerprint(texts),
    },
  });
  await remember("gallery-seed:" + slug + ":gallery", p.gallery);
  await remember("gallery-seed:" + slug + ":handover", p.handover);
  return true;
}
