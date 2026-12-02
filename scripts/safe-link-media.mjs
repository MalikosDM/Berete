#!/usr/bin/env node
/**
 * The close-ups of the page of the signature chain (brief « The Safe Link » of Yoni, 2/12/2026): Every Angle asks for « a front
 * composition showcasing the distinctive link design », The Art of Detail for « a close-up showing the halo construction » and
 * « the interplay of metal colors and diamond surfaces », The Language of Links for « authentic images… with the link construction
 * clearly visible ». No other photo of the chain exists: each is a crop of a real photo of folder 16 (its loupe copy, 2133 × 3200,
 * made from the original by scripts/extra-media.mjs), framed 4:5 on one part of it. Nothing is retouched, nothing generated: the
 * stones, the links, their proportions are the photo's.
 *
 *   node scripts/safe-link-media.mjs
 *
 * Written in public/media/pages/safe-link/<name>.<v>.webp (with its copies .w160, .w640, .w1080 when it is wide enough),
 * listed in src/data/safelink.generated.json.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { saveLoupes } from "./loupe.mjs";
import { MARGIN, SIZES, sizedPath } from "./media-sizes.mjs";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const EXTRA = join(ROOT, "src", "data", "extra.generated.json");
const OUT = join(ROOT, "public", "media", "pages", "safe-link");
const DATA = join(ROOT, "src", "data", "safelink.generated.json");

/** Each crop: the photo of the chain it comes from, and its box (shares of the photo: x, y, width; the height makes it 4:5). */
const CROPS = {
  // The left of the necklace on its bust, from the front: three flowers and the links between them.
  composition: { from: "front", box: [0.07, 0.47, 0.46] },
  // The flower up close: its pear and its marquises, each in its halo.
  halo: { from: "flower", box: [0.25, 0.29, 0.4] },
  // The right of the necklace, from the side: rose gold and diamonds, flower after link.
  contrast: { from: "side", box: [0.58, 0.32, 0.37] },
  // The fall of the necklace at three quarters: its links one after the other, depth and volume (its third photo of Every Angle).
  depth: { from: "three-quarter", box: [0.36, 0.49, 0.5] },
  // Its card in The Language of Links (2/12/2026, Malik: the whole chain, framed like the cards of the Flower Link and the Butterfly
  // Link): the whole necklace at three quarters, as wide in its frame as theirs (88 % of it), its top at the same height (18.5 %).
  // (Its only real photo of the whole chain that is neither its Vision photo, from the side, nor its first of Every Angle, from
  // the front.)
  card: { from: "three-quarter", box: [0.029, 0.12, 0.952] },
};

/**
 * The wide frames of its block on the home page (2/12/2026, Malik: « one powerful photograph », the whole width of the block on a
 * computer): a strong close-up, whole, from its photo (rows y0 to y1 of it, its whole width); its studio black, plain on the left
 * of the jewel, raised to the black of the page (#0a0a0a: no edge to the frame) and prolonged on the left up to 16:9, where its
 * name and its way in are written. The jewel itself is the photo's, untouched.
 */
const WIDE = {
  // A flower of the chain, whole: its pear, its marquises, each in its halo; the links above and below it.
  "wide-flower": { from: "flower", rows: [0.18, 0.72] },
  // Its clasp, whole: the flower of marquises around the BRT mark.
  "wide-clasp": { from: "clasp", rows: [0.21, 0.76] },
};
const PAGE = 10;

const extras = JSON.parse(readFileSync(EXTRA, "utf8"))["the-safi-link"];
const tmp = join(dirname(OUT), "." + basename(OUT) + ".tmp");
await rm(tmp, { recursive: true, force: true });
await mkdir(tmp, { recursive: true });
const made = [];
for (const [name, { from, box }] of Object.entries(CROPS)) {
  const src = join(ROOT, "public", extras[from].src.replace(/\.webp$/, ".loupe.webp"));
  const meta = await sharp(src).metadata();
  const [x, y, w] = box;
  const width = Math.round(w * meta.width);
  const height = Math.round((width * 5) / 4);
  const left = Math.round(x * meta.width);
  const top = Math.round(y * meta.height);
  if (left + width > meta.width || top + height > meta.height) throw new Error(name + ": the box leaves the photo");
  const img = sharp(src).extract({ left, top, width, height });
  const out = join(tmp, name + ".webp");
  const done = await img.clone().webp({ quality: 86, effort: 6 }).toFile(out);
  for (const size of SIZES) {
    if (done.width < size.width * MARGIN) continue;
    await img.clone().resize(size.width, null, { kernel: "lanczos3" }).webp({ quality: size.quality, effort: 6 }).toFile(sizedPath(out, size.width));
  }
  made.push({ name, from, width: done.width, height: done.height });
}
for (const [name, { from, rows }] of Object.entries(WIDE)) {
  const src = join(ROOT, "public", extras[from].src.replace(/\.webp$/, ".loupe.webp"));
  const meta = await sharp(src).metadata();
  const top = Math.round(rows[0] * meta.height);
  const height = Math.round((rows[1] - rows[0]) * meta.height);
  const width = Math.round((height * 16) / 9);
  if (width < meta.width) throw new Error(name + ": already wider than 16:9");
  // The photo, its blacks raised to the black of the page; on its left (plain studio black, before the jewel), the grain of the
  // velvet fading out towards its edges (FADE of its width on the left), so that the prolonged black meets it without a seam.
  const { data, info } = await sharp(src).extract({ left: 0, top, width: meta.width, height }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const pad = width - info.width;
  const pix = Buffer.alloc(width * info.height * 3, PAGE);
  const FADE = 0.16 * info.width;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      // (The right edge too, its last 6 %: plain velvet, the jewel stops before it.)
      const k = Math.min(1, x / FADE, (info.width - 1 - x) / (0.06 * info.width));
      const ramp = k * k * (3 - 2 * k);
      for (let c = 0; c < 3; c++) {
        const v = PAGE + (data[(y * info.width + x) * 3 + c] * (255 - PAGE)) / 255;
        pix[(y * width + pad + x) * 3 + c] = Math.round(PAGE + (v - PAGE) * ramp);
      }
    }
  const img = sharp(pix, { raw: { width, height: info.height, channels: 3 } });
  const out = join(tmp, name + ".webp");
  const done = await img.clone().webp({ quality: 84, effort: 6 }).toFile(out);
  for (const size of SIZES) {
    if (done.width < size.width * MARGIN) continue;
    await img.clone().resize(size.width, null, { kernel: "lanczos3" }).webp({ quality: size.quality, effort: 6 }).toFile(sizedPath(out, size.width));
  }
  made.push({ name, from, width: done.width, height: done.height });
}
const files = (await readdir(tmp)).sort();
const hash = createHash("sha256");
for (const f of files) hash.update(f + "\0").update(readFileSync(join(tmp, f)));
const v = hash.digest("hex").slice(0, 10);
for (const f of files) await rename(join(tmp, f), join(tmp, f.replace(/^([^.]+)\./, "$1." + v + ".")));
await rm(OUT, { recursive: true, force: true });
await rename(tmp, OUT);
const base = "/media/pages/safe-link/";
const data = Object.fromEntries(made.map((m) => [m.name, { src: base + m.name + "." + v + ".webp", width: m.width, height: m.height, from: m.from }]));
await writeFile(DATA, JSON.stringify({ version: v, crops: data }, null, 1) + "\n");
// No loupe copy: each crop is already the photo at its full resolution.
await saveLoupes([], [base]);
console.log("  + safe-link (" + v + "): " + made.map((m) => m.name + " " + m.width + "×" + m.height).join(", "));
