// Still images taken from the professional films of the house (Yoni's written messages, 07/12/2026): a detail of « The Art of
// Detail » that no photo of the folder shows without repeating a photo already on the page (the side of N°14 — Astralis, the
// Black Panther of Losene Keita seen up close). Each still is one frame of the film, cropped to 2:3, never retouched.
//
// node scripts/messages-yoni-media.mjs  →  public/media/messages-yoni/<piece>/<name>.<v>.webp (+ .w640, .w160)
//                                         src/data/messages-yoni.generated.json
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { makeSizes } from "./media-sizes.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = join(ROOT, "public/media/messages-yoni");
const DATA = join(ROOT, "src/data/messages-yoni.generated.json");

/** [piece, name, film (in public/media/films), second, top of the 2:3 crop (share of the free height: 0 top, 1 bottom), alt]. */
const STILLS = [
  ["celestial-initial-medallion", "side", "celestial-initial-medallion/reveal.mp4", 7.0, 0.5, "The side of N°14 · Astralis, set along its edge with rows of round diamonds of varying sizes"],
  ["losene-keita-black-panther", "panther", "panther-champion-pendant/reveal.mp4", 13.0, 0.35, "The Black Panther up close: its open jaws and its body covered in pavé-set diamonds"],
  ["losene-keita-black-panther", "fangs-claws", "panther-champion-pendant/reveal.mp4", 20.0, 0.45, "The polished white-gold fangs and claws of the panther gripping the championship belt"],
  ["losene-keita-black-panther", "belt", "panther-champion-pendant/reveal.mp4", 16.0, 0.5, "The miniature championship belt: its yellow-gold plates, the name LASANA, diamond accents and black enamel"],
  ["losene-keita-black-panther", "contrast", "panther-champion-pendant/reveal.mp4", 21.0, 0.6, "The white-gold panther above the black-enamel belt and its engraved yellow-gold plates"],
];

/**
 * [piece, name, photo (in public), crop {left, top, width, height} in its pixels, alt]: a part of a real photo of the house. The
 * original SKP logo of Michy Batshuayi, as he wears it on his T-shirt in the photos of his creation (folder 23, p20): shown small
 * beside the engraved reverse, where Yoni asks for « the original SKP logo reference » (07/12/2026).
 */
const CROPS = [
  // FAM 1 (Yoni, 07/12/2026): two close-ups taken in its own photos, so that no photo of « Every Angle » comes back in « The Art of
  // Detail »: the six marquise-shaped diamonds among the sculpted leaves (IMG_4123, its roses), the letters FAM in rose gold.
  ["tanguy-nianzou-fam-medallion", "marquises", "public/media/yoni-2811/fam/roses.c2eba2d91e.loupe.webp", { left: 300, top: 150, width: 1600, height: 2000 }, "FAM 1 up close: marquise-shaped diamonds among the sculpted leaves and rose-gold roses"],
  ["tanguy-nianzou-fam-medallion", "letters", "public/media/yoni-2811/fam/centre.c2eba2d91e.loupe.webp", { left: 280, top: 1100, width: 1560, height: 1950 }, "The letters FAM in polished rose gold above the diamond-set surface, framed by sculpted roses"],
  // Losene Keita — Black Panther, 05 « A Father's Tribute » (Malik, 07/12/2026: LASANA, 06-09-2024 and 07h31 must all read): the
  // belt of its front photo (p10), its three plates whole and both claws, on its black (Malik, 07/12/2026: the left claw was cut).
  ["losene-keita-black-panther", "tribute", "public/media/hd/panther-champion-pendant/p10.loupe.c5a9fa410c.webp", { left: 100, top: 1470, width: 1900, height: 980 }, "The miniature championship belt: the name LASANA on the central plate, 06-09-2024 and 07h31 on the two smaller plates", true],
  ["skp-the-butterfly-effect", "skp-logo", "public/media/hd/michy-batshuayi-butterfly-chain/p20.loupe.70119d3153.webp", { left: 1792, top: 2075, width: 560, height: 560 }, "The original SKP logo: the eccentric cartoon face with its sunglasses and its teeth, as Michy Batshuayi wears it"],
];

/**
 * [key, name, film (in public/media), second, crop, alt]: one frame of a film of a story, cropped, never retouched. The T of Marcus
 * Thuram with its rose-gold hand (« The Evolution of a Signature », Malik, 07/12/2026: its card was empty), held up in the showroom
 * of the house: the whole T, above the name of the account written on the story. Under its own key (not the page of a piece: it is
 * a photo of the evolution, never one of its details).
 */
const FRAMES = [
  ["marcus-thuram-evolution", "rose-gold-hand", "media/stories/marcus-thuram/06.mp4", 8.0, { left: 0, top: 172, width: 720, height: 900 }, "The T with a Rose-Gold Hand: Marcus Thuram's diamond-set T pendant, a sculpted rose-gold hand gripping its stem"],
];

/** One image written in its three sizes, its version in its name. */
async function save(piece, name, image, alt, onBlack) {
  const dir = join(OUT, piece);
  mkdirSync(dir, { recursive: true });
  const meta = await sharp(image).metadata();
  const v = createHash("sha1").update(image).digest("hex").slice(0, 10);
  for (const f of readdirSync(dir)) if (f.startsWith(name + ".")) rmSync(join(dir, f));
  const base = join(dir, name + "." + v);
  await sharp(image).webp({ quality: 88 }).toFile(base + ".webp");
  await sharp(image).resize({ width: 640 }).webp({ quality: 78 }).toFile(base + ".w640.webp");
  await sharp(image).resize({ width: 160 }).webp({ quality: 75 }).toFile(base + ".w160.webp");
  data[piece] ??= {};
  data[piece][name] = { type: "image", src: "/media/messages-yoni/" + piece + "/" + name + "." + v + ".webp", width: meta.width, height: meta.height, alt, onBlack };
  return meta;
}

const data = {};
for (const [piece, name, photo, box, alt, onBlack = false] of CROPS) {
  const image = await sharp(join(ROOT, photo)).extract(box).png().toBuffer();
  await save(piece, name, image, alt, onBlack);
  console.log("  " + piece + "/" + name + " (" + photo.split("/").pop() + ") " + box.width + "×" + box.height);
}
for (const [piece, name, film, at, top, alt] of STILLS) {
  const frame = execFileSync("ffmpeg", ["-v", "error", "-ss", String(at), "-i", join(ROOT, "public/media/films", film), "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], { maxBuffer: 64 << 20 });
  const meta = await sharp(frame).metadata();
  const w = meta.width;
  const h = Math.min(meta.height, Math.round((w * 3) / 2));
  const y = Math.round((meta.height - h) * top);
  const cropped = await sharp(frame).extract({ left: 0, top: y, width: w, height: h }).png().toBuffer();
  await save(piece, name, cropped, alt, true);
  console.log("  " + piece + "/" + name + " (" + film + " à " + at + " s) " + w + "×" + h);
}
for (const [key, name, film, at, box, alt] of FRAMES) {
  const frame = execFileSync("ffmpeg", ["-v", "error", "-ss", String(at), "-i", join(ROOT, "public", film), "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], { maxBuffer: 64 << 20 });
  const cropped = await sharp(frame).extract(box).png().toBuffer();
  await save(key, name, cropped, alt, false);
  console.log("  " + key + "/" + name + " (" + film + " à " + at + " s) " + box.width + "×" + box.height);
}
writeFileSync(DATA, JSON.stringify(data, null, 1) + "\n");
console.log("  = src/data/messages-yoni.generated.json");
// (07/12/2026: the page asked for their copies of 1080 px, never made: three photos broken online on the iPhone.)
await makeSizes();

