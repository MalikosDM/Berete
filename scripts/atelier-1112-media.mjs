#!/usr/bin/env node
/**
 * The trunk photos Yoni sent that were not on the site yet (10/12/2026, Yoni: "add all the trunks, even those that do not
 * open"): each photo whole (never cropped), its long side at most 1600 px (never enlarged), WebP, a versioned name, in
 * public/media/atelier-1112/boxes/; their list in src/data/atelier-1112.generated.json (read by src/data/trunks.ts). Then
 * `npm run media:sizes` makes their smaller copies.
 *
 *   node scripts/atelier-1112-media.mjs
 *
 * The originals are only read: WhatsApp photos of Yoni (~/Site Yoni/02 Échanges avec Yoni/02 WhatsApp du 22-23 novembre (photos,
 * captures, fichiers 3D Rhino), BERETE_WA_DIR: another folder) and on the external disk (BERETE_DISK).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUT = join(ROOT, "public", "media", "atelier-1112", "boxes");
const DATA = join(ROOT, "src", "data", "atelier-1112.generated.json");
const DISK = process.env.BERETE_DISK ?? "/Volumes/Disque externe";
const WA = process.env.BERETE_WA_DIR ?? join(homedir(), "Site Yoni", "02 Échanges avec Yoni", "02 WhatsApp du 22-23 novembre (photos, captures, fichiers 3D Rhino)");
const WA_DISK = join(DISK, "Berete - Dossiers icloud", "00 Contexte Yoni", "WhatsApp Yoni (depuis Telechargements)");
const LONG = 1600;

/** Each photo: its box, its name on the site, its original. */
const PHOTOS = [
  // The Sirius trunk closed, its mask, in the workshop (21/11/2026).
  { box: "sirius", name: "workshop", file: join(WA_DISK, "WhatsApp Image 2026-11-21 at 16.28.24.jpeg") },
  // A black trunk with rose gold corners and studs, a photograph on its front; open: the BRT mark in its lid (23/11/2026).
  { box: "portrait-trunk", name: "front", file: join(WA, "WhatsApp Image 2026-11-23 at 16.35.11.jpeg") },
  { box: "portrait-trunk", name: "open", file: join(WA, "WhatsApp Image 2026-11-23 at 16.35.10.jpeg") },
];

const missing = PHOTOS.filter((p) => !existsSync(p.file));
if (missing.length > 0) {
  console.error("Missing (plug in the disk?):\n" + missing.map((p) => "  " + p.file).join("\n"));
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const data = {};
const kept = new Set();
for (const p of PHOTOS) {
  const buf = await sharp(p.file).rotate().resize(LONG, LONG, { fit: "inside", kernel: "lanczos3", withoutEnlargement: true }).webp({ quality: 84, effort: 6 }).toBuffer({ resolveWithObject: true });
  const v = createHash("sha256").update(buf.data).digest("hex").slice(0, 10);
  const name = p.box + "-" + p.name + "." + v + ".webp";
  writeFileSync(join(OUT, name), buf.data);
  kept.add(name);
  (data[p.box] ??= {})[p.name] = { src: "/media/atelier-1112/boxes/" + name, width: buf.info.width, height: buf.info.height };
  console.log("  + " + name + " (" + buf.info.width + " x " + buf.info.height + ")");
}
// The files of an older run (another version) go, with their smaller copies.
for (const f of readdirSync(OUT)) {
  const photo = f.replace(/\.w\d+\.webp$/, ".webp");
  if (!kept.has(photo)) rmSync(join(OUT, f));
}
const before = existsSync(DATA) ? readFileSync(DATA, "utf8") : "";
const after = JSON.stringify(data, null, 2) + "\n";
if (before !== after) writeFileSync(DATA, after);
console.log("  = src/data/atelier-1112.generated.json");
