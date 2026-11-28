#!/usr/bin/env node
/**
 * The two scenes of the call of 28/11/2026 (Yoni and Malik), made from their masters into the files of the site:
 *
 *   musee    the opening of the home page: the black room with its plinths (decor made by AI: a decor, never a piece), the real
 *            Sirius trunk on its low plinth, and the busts of Yoni's photos with his pieces, each in a layer of its own (a link,
 *            a bubble; the admin chooses which piece stands on which plinth among the busts made here). scripts/musee-compose.py
 *            does the image work (the same light, the same blacks, shadows, grain).
 *   atelier  the top of The Atelier: the atelier of the house with its four craftsmen at their benches (decor made by AI), and
 *            each craftsman's bench in a small frame (the pages of the pieces show him beside the way to The Atelier).
 *
 *   node scripts/scene-media.mjs [--only=musee,atelier]
 *
 * Masters (never in Git): .local/yoni-2811/ia/musee-socles-ia.jpg and atelier-4-artisans-ia.jpg (MUSEE_DECOR, ATELIER_DECOR),
 * the photo of the Sirius trunk (the disk, else HERO_SOURCE), the photos of the busts (their largest copy on the site, the copy
 * of the magnifying glass). Files: public/media/pages/{musee,atelier}/…<v>.webp, listed in src/data/scenes.generated.json.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, rmSync, mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DISK = process.env.BERETE_DISK ?? "/Volumes/Disque externe";
const IA = join(ROOT, ".local", "yoni-2811", "ia");
const MUSEE_DECOR = process.env.MUSEE_DECOR ?? join(IA, "musee-socles-ia.jpg");
const ATELIER_DECOR = process.env.ATELIER_DECOR ?? join(IA, "atelier-4-artisans-ia.jpg");
const HERO_DISK = join(DISK, "Berete - Dossiers icloud", "00 Contexte Yoni", "Accueil (photo ecrin)", "accueil-ecrin-sirius-desktop.jpg");
const TRUNK = process.env.HERO_SOURCE ? resolve(process.env.HERO_SOURCE) : existsSync(HERO_DISK) ? HERO_DISK : join(ROOT, ".local", "hero-2811", "source-3200.webp");
const HD = join(ROOT, "public", "media", "hd");
const OUT = join(ROOT, "public", "media", "pages");
const DATA = join(ROOT, "src", "data", "scenes.generated.json");
const TOOL = join(ROOT, ".local", "bin", "cutout-mask");

/**
 * The busts that can stand on the plinths (the admin chooses among them): the page of the piece → its photo on the black bust
 * (folder of public/media/hd and photo). Only real photos of the piece worn on a bust of the house, the bust whole. (Sirius on
 * its bust, sirius/p27, was tried on 28/11/2026: the floor of its photo cannot be told from the velvet at the bottom, its outline
 * came ragged: left out.)
 */
export const MUSEE_BUSTS = {
  "kevin-schade-dragon-ball-pendant": "kevin-schade-dragon-ball-pendant/p20",
  "michy-batshuayi-butterfly-pendant": "michy-batshuayi-butterfly-chain/p54",
  "the-safi-link": "the-safi-link/p07",
  "malik-tillman-cross-pendant": "malik-tillman-cross-pendant/p06",
  "baguette-cuban-chain": "baguette-cuban-chain/p05",
  "angelo-stiller-as-pendant": "angelo-stiller-as-pendant/p03",
  "noah-okafor-octagon-pendant": "noah-okafor-octagon-pendant/p01",
  "lois-openda-script-pendant": "lois-openda-script-pendant/p03",
  "noah-okafor-jersey-pendant": "noah-okafor-jersey-pendant/p02",
};
const DECOR_WIDTHS = [1280, 1920, 2560, 3200];
const BUST_WIDTHS = [320, 640];
/**
 * The four craftsmen of the atelier, left to right (shares of the image, measured on it): the box that answers the pointer
 * (from above his head to the bottom), the point of his bench where the eye goes when one enters his work, and the frame of
 * his bench shown on the pages of the pieces.
 */
const ARTISANS = [
  { box: [0.01, 0.33, 0.25, 1], bench: [0.17, 0.56], crop: [0.0, 0.2, 0.3, 0.82] },
  { box: [0.28, 0.35, 0.47, 1], bench: [0.4, 0.59], crop: [0.22, 0.2, 0.52, 0.82] },
  { box: [0.545, 0.36, 0.73, 1], bench: [0.625, 0.575], crop: [0.48, 0.2, 0.78, 0.82] },
  { box: [0.79, 0.34, 0.99, 1], bench: [0.84, 0.57], crop: [0.7, 0.2, 1.0, 0.82] },
];
const ATELIER_WIDTHS = [960, 1600, 2560, 3200];

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? new Set(onlyArg.slice(7).split(",")) : null;
const want = (k) => !ONLY || ONLY.has(k);
const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : {};
const fingerprint = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);

function clear(dir) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) rmSync(join(dir, f));
}

/** The largest copy of a photo of the site (its copy for the magnifying glass, else its page copy). */
function largest(key) {
  const [dir, file] = key.split("/");
  const files = readdirSync(join(HD, dir));
  const loupe = files.find((f) => f.startsWith(file + ".loupe.") && f.endsWith(".webp"));
  const page = files.find((f) => f === file + ".webp");
  const pick = loupe ?? page;
  if (!pick) throw new Error("Missing photo: " + key);
  return join(HD, dir, pick);
}

async function encode(input, dir, stem, widths, v, { avif = true, quality = 82 } = {}) {
  const out = { webp: [], avif: [] };
  for (const w of widths) {
    const base = sharp(input).resize({ width: w, kernel: "lanczos3" });
    const webp = stem + "-" + w + "." + v + ".webp";
    await base.clone().webp({ quality, alphaQuality: 90 }).toFile(join(dir, webp));
    out.webp.push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + webp });
    if (avif) {
      const a = stem + "-" + w + "." + v + ".avif";
      await base.clone().avif({ quality: 56, effort: 4 }).toFile(join(dir, a));
      out.avif.push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + a });
    }
  }
  return out;
}

if (want("musee")) {
  for (const f of [MUSEE_DECOR, TRUNK]) if (!existsSync(f)) throw new Error("Missing: " + f);
  if (!existsSync(TOOL)) execFileSync("swiftc", ["-O", join(ROOT, "scripts", "cutout-mask.swift"), "-o", TOOL], { stdio: "inherit" });
  const tmp = join(tmpdir(), "berete-musee");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  // Each photo flat (PNG), then the outline macOS finds in it (the trunk; the jewel on each bust).
  const flat = async (file, name) => {
    const png = join(tmp, name + ".png");
    await sharp(file).rotate().png({ compressionLevel: 1 }).toFile(png);
    execFileSync(TOOL, [png, join(tmp, name + "-mask.png")], { stdio: "ignore" });
    return png;
  };
  const trunk = await flat(TRUNK, "trunk");
  const args = [];
  const sources = [readFileSync(MUSEE_DECOR), readFileSync(TRUNK), readFileSync(join(ROOT, "scripts", "musee-compose.py"))];
  for (const [slug, key] of Object.entries(MUSEE_BUSTS)) {
    const file = largest(key);
    sources.push(readFileSync(file));
    const png = await flat(file, slug);
    args.push(slug + "=" + png + ":" + png.replace(/\.png$/, "-mask.png"));
  }
  execFileSync("python3", ["-I", join(ROOT, "scripts", "musee-compose.py"), MUSEE_DECOR, trunk, trunk.replace(/\.png$/, "-mask.png"), tmp, ...args], { stdio: ["ignore", "inherit", "inherit"] });
  const meta = JSON.parse(readFileSync(join(tmp, "musee.json"), "utf8"));
  const v = fingerprint(Buffer.concat(sources));
  const dir = join(OUT, "musee");
  clear(dir);
  const decor = await encode(join(tmp, "decor.png"), dir, "decor", DECOR_WIDTHS, v, { quality: 80 });
  const busts = {};
  for (const slug of Object.keys(MUSEE_BUSTS)) {
    const files = await encode(join(tmp, "bust-" + slug + ".png"), dir, "bust-" + slug, BUST_WIDTHS, v, { avif: false, quality: 84 });
    busts[slug] = { ratio: meta.busts[slug].ratio, webp: files.webp, src: files.webp.at(-1).src, photo: MUSEE_BUSTS[slug] };
  }
  rmSync(tmp, { recursive: true, force: true });
  data.musee = { version: v, width: meta.width, height: meta.height, decor, plinths: meta.plinths, trunk: meta.trunk, busts };
  console.log("  + public/media/pages/musee (" + Object.keys(busts).length + " busts)");
}

if (want("atelier")) {
  if (!existsSync(ATELIER_DECOR)) throw new Error("Missing: " + ATELIER_DECOR);
  const original = readFileSync(ATELIER_DECOR);
  const v = fingerprint(Buffer.concat([original, Buffer.from(JSON.stringify(ARTISANS))]));
  const dir = join(OUT, "atelier");
  clear(dir);
  const { width, height } = await sharp(original).metadata();
  // Its blacks are the black of the page (#0a0a0a), its lights untouched (a lift of the darkest values only).
  const lifted = await sharp(original).linear(245 / 255, 10).png({ compressionLevel: 1 }).toBuffer();
  const decor = await encode(lifted, dir, "atelier", ATELIER_WIDTHS, v, { quality: 80 });
  // Its blurred copy, behind the film of the making-of (the window of The Atelier): small, the blur does the rest.
  const room = await encode(await sharp(lifted).resize({ width: 960 }).blur(6).modulate({ brightness: 0.62 }).toBuffer(), dir, "atelier-room", [960], v, { quality: 70 });
  const artisans = [];
  for (const [i, a] of ARTISANS.entries()) {
    const [x0, y0, x1, y1] = a.crop;
    const region = { left: Math.round(x0 * width), top: Math.round(y0 * height), width: Math.round((x1 - x0) * width), height: Math.round((y1 - y0) * height) };
    const crop = await encode(await sharp(lifted).extract(region).toBuffer(), dir, "artisan-" + (i + 1), [320, 640], v, { avif: false });
    artisans.push({ box: a.box, bench: a.bench, crop: { webp: crop.webp, src: crop.webp.at(-1).src, width: region.width, height: region.height } });
  }
  data.atelier = { version: v, width, height, decor, room: room.webp[0].src, artisans, video: null };
  console.log("  + public/media/pages/atelier (" + artisans.length + " craftsmen)");
}

await writeFile(DATA, JSON.stringify(data, null, 1) + "\n");
console.log("  = src/data/scenes.generated.json");
