#!/usr/bin/env node
/**
 * The two scenes of the call of 28/11/2026 (Yoni and Malik), made from their masters into the files of the site:
 *
 *   musee    the opening of the home page: the black room with its thin plinths (decor made by AI: a decor, never a piece), in two
 *            versions (Yoni chooses, 29/11/2026): A, the Safi Link on its bust on the central plinth; B, the room all black and the
 *            real Sirius trunk on the floor in the middle. The busts with Yoni's pieces, each in a layer of its own (a link, a bubble;
 *            the admin chooses which piece stands on which plinth among the busts made here). scripts/musee-compose.py makes the
 *            room (the same light, the same blacks, shadows, grain); scripts/musee-busts.py the busts (07/12/2026: remade by AI from
 *            the real photos of Yoni, validated by Malik, taken as they are: their outline without its white, the light of the room).
 *   atelier  the top of The Atelier (29/11/2026, Yoni: « quelque chose de sombre, qu'on ne voit pas trop les gens mais qu'on les voit
 *            derrière »): the dark atelier, a walnut bench in front, two craftsmen in the shadow behind (decor made by AI); its
 *            blurred, darkened copy behind every film that plays (the window of The Atelier), a frame of its bench for the pages
 *            of the pieces beside the way to The Atelier.
 *
 *   node scripts/scene-media.mjs [--only=musee,atelier]   (or --only=room: the room of the home page alone, its measures kept;
 *                                                         --only=seats: the seats of its plinths alone, no file made)
 *
 * Masters (never in Git): .local/yoni-0212/ia/musee-socles-fins-ia.jpg and atelier-sombre-ia.jpg (MUSEE_DECOR, ATELIER_DECOR),
 * the photo of the Sirius trunk (the disk, else HERO_SOURCE), the busts of Malik (.local/hero-bustes-0712/, BUSTS_DIR: each its
 * cut-out and the same image in 4K on white). Without the master of the room, the room on the site is kept as it is (its files,
 * its plinths) and only the busts are made. Files: public/media/pages/{musee,atelier}/…<v>.webp, listed in
 * src/data/scenes.generated.json.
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
// (2/12/2026) The room with the thin plinths Yoni asked for (« les socles doivent être beaucoup plus fins »).
const MUSEE_DECOR = process.env.MUSEE_DECOR ?? join(ROOT, ".local", "yoni-0212", "ia", "musee-socles-fins-ia.jpg");
const ATELIER_DECOR = process.env.ATELIER_DECOR ?? join(ROOT, ".local", "yoni-0212", "ia", "atelier-sombre-ia.jpg");
const HERO_DISK = join(DISK, "Berete - Dossiers icloud", "00 Contexte Yoni", "Accueil (photo ecrin)", "accueil-ecrin-sirius-desktop.jpg");
const TRUNK = process.env.HERO_SOURCE ? resolve(process.env.HERO_SOURCE) : existsSync(HERO_DISK) ? HERO_DISK : join(ROOT, ".local", "hero-2811", "source-3200.webp");
const OUT = join(ROOT, "public", "media", "pages");
const DATA = join(ROOT, "src", "data", "scenes.generated.json");
const TOOL = join(ROOT, ".local", "bin", "cutout-mask");

/**
 * The busts that can stand on the plinths (the admin chooses among them): the page of the piece → its bust, remade by AI from the
 * real photos of Yoni and validated by Malik (07/12/2026): <BUSTS_DIR>/bustes-detoures/<slug>.png and
 * <BUSTS_DIR>/bustes-fond-blanc-4k/<slug>.jpg. The jersey of Noah Okafor back among them with its new bust (07/12/2026 evening).
 */
export const MUSEE_BUSTS = [
  "kevin-schade-dragon-ball-pendant",
  "skp-the-butterfly-effect",
  "the-safi-link",
  "malik-tillman-cross-pendant",
  "baguette-cuban-chain",
  "angelo-stiller-as-pendant",
  "noah-okafor-octagon-pendant",
  "lois-openda-script-pendant",
  "noah-okafor-jersey-pendant",
];
const BUSTS_DIR = process.env.BUSTS_DIR ?? join(ROOT, ".local", "hero-bustes-0712");
/**
 * The room of the home page (09/12/2026, Malik: « elle est pixelisée »): on a computer of 1 440 px it is drawn about 2 780 px wide,
 * 5 560 real pixels on a Retina screen, and its largest file was 3 200 px, very compressed (its blacks in blocks). Now every
 * width up to the whole room (its full width, the decor never enlarged), the browser taking the one its screen needs (a phone at
 * most MUSEE_PHONE_MAX: MuseumHero.tsx), each a fine AVIF that keeps the grain of its blacks (4:4:4, no blocks), and a WebP for the
 * browsers without AVIF.
 */
const DECOR_WIDTHS = [1280, 1920, 2560, 3200, 4000, 5000, 6400];
const DECOR_ENCODING = { webpOptions: { quality: 95, smartSubsample: true }, avifOptions: { quality: 88, effort: 4, chromaSubsampling: "4:4:4" } };
// (07/12/2026) Sharp on a Retina screen and a large screen: up to 1280 px wide (the bust of the middle, on a 5K screen).
const BUST_WIDTHS = [320, 640, 960, 1280];
/**
 * The size of the busts in the room. (08/12/2026, Malik) Each bust took its size from the top of its own plinth as seen in the room
 * (1.17 times its width). (10/12/2026, Yoni, two video calls: « la base du buste a la largeur du haut de la colonne, le buste
 * continue la colonne », everything bigger so the pieces read) Now the FOOT of each bust is exactly as wide as the top of its plinth:
 * each plinth keeps its seat (`seat`, `seatB` in the room of B: the width of its top as seen in the room, measured in the decor of
 * each version by plinthTops; the two plinths at the same depth on the mean of their two measures), and the page draws the bust that
 * stands on it as wide as seat / the share of its foot (src/components/MuseumHero.tsx: every bust has its own foot). The Safi Link
 * in the middle is drawn the largest of all there (its plinth seen narrower than the front ones).
 * `--only=seats` writes the seats again from the measures kept, without making any file.
 */
/** The frame of the bench and the craftsmen behind it (shares of the image), shown small on the pages of the pieces. */
const BENCH = [0.3, 0.3, 0.92, 0.94];
const ATELIER_WIDTHS = [960, 1600, 2560, 3200];
/**
 * The atelier on a screen wider than 1 920 px (09/12/2026, Malik: in 4K it showed lighter bands): there it is drawn 4 600 to 6 800
 * px wide, from a file of 3 200 px made very light (its blacks squeezed in blocks): the blocks, made twice as large, showed. Files
 * as large as it is drawn, their dark values kept (a finer compression, every colour at full resolution), only for these screens
 * (a <source> for the screens wider than 1 920 px). `--only=big` makes them alone. (The room of the home page has every width since
 * the same evening: DECOR_WIDTHS.)
 */
const BIG = { atelier: [4800] };
const BIG_ENCODING = { quality: 88, avifOptions: { quality: 70, effort: 4, chromaSubsampling: "4:4:4" } };

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? new Set(onlyArg.slice(7).split(",")) : null;
const want = (k) => !ONLY || ONLY.has(k);
const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : {};
const fingerprint = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);

function clear(dir) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) rmSync(join(dir, f));
}

async function encode(input, dir, stem, widths, v, { avif = true, quality = 82, avifOptions = { quality: 56, effort: 4 }, webpOptions = { quality } } = {}) {
  const out = { webp: [], avif: [] };
  for (const w of widths) {
    const base = sharp(input).resize({ width: w, kernel: "lanczos3" });
    const webp = stem + "-" + w + "." + v + ".webp";
    await base.clone().webp({ alphaQuality: 90, ...webpOptions }).toFile(join(dir, webp));
    out.webp.push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + webp });
    if (avif) {
      const a = stem + "-" + w + "." + v + ".avif";
      await base.clone().avif(avifOptions).toFile(join(dir, a));
      out.avif.push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + a });
    }
  }
  return out;
}

/** Only the files of a kind in a folder (the room and the busts are made apart). */
function clearOf(dir, prefix) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (f.startsWith(prefix)) rmSync(join(dir, f));
}

/** The room composed (the decor, the trunk of version B), in a folder of its own: its two images, its measures and its version. */
async function composeMusee() {
  if (!existsSync(TRUNK)) throw new Error("Missing: " + TRUNK);
  if (!existsSync(TOOL)) execFileSync("swiftc", ["-O", join(ROOT, "scripts", "cutout-mask.swift"), "-o", TOOL], { stdio: "inherit" });
  const tmp = join(tmpdir(), "berete-musee");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  // The photo of the trunk flat (PNG), then the outline macOS finds in it.
  const trunk = join(tmp, "trunk.png");
  await sharp(TRUNK).rotate().png({ compressionLevel: 1 }).toFile(trunk);
  execFileSync(TOOL, [trunk, join(tmp, "trunk-mask.png")], { stdio: "ignore" });
  execFileSync("python3", ["-I", join(ROOT, "scripts", "musee-compose.py"), MUSEE_DECOR, trunk, join(tmp, "trunk-mask.png"), tmp], { stdio: ["ignore", "inherit", "inherit"] });
  const meta = JSON.parse(readFileSync(join(tmp, "musee.json"), "utf8"));
  const v = fingerprint(Buffer.concat([readFileSync(MUSEE_DECOR), readFileSync(TRUNK), readFileSync(join(ROOT, "scripts", "musee-compose.py"))]));
  return { tmp, meta, v };
}

/** The files of the two rooms (every width of DECOR_WIDTHS and the whole room), from their composed images. */
async function museeFiles(tmp, v, width) {
  const dir = join(OUT, "musee");
  clearOf(dir, "decor-");
  clearOf(dir, "big-");
  const vd = fingerprint(Buffer.from(v + JSON.stringify(DECOR_WIDTHS) + JSON.stringify(DECOR_ENCODING)));
  const widths = [...DECOR_WIDTHS.filter((w) => w < width), width];
  const decor = {};
  for (const k of ["a", "b"]) decor[k] = await encode(join(tmp, "decor-" + k + ".png"), dir, "decor-" + k, widths, vd, DECOR_ENCODING);
  return decor;
}

/**
 * (13/12/2026, the new direction of Yoni) The black room with its thin plinths is retired: the opening of the home page is now his
 * room with the faceted wall and the seven square plinths, in three sizes (scripts/salle-media.mjs, src/data/salle.generated.json).
 * Here only the busts are made (--only=busts); the room of before, its trunk and its seats are no longer made.
 */
const ROOM_RETIRED = true;
if (ROOM_RETIRED && (ONLY?.has("musee") || ONLY?.has("room") || ONLY?.has("seats"))) console.log("  = the black room is retired (13/12/2026): scripts/salle-media.mjs makes the room of the home page; --only=busts makes the busts");
if (!ROOM_RETIRED && want("musee") && existsSync(MUSEE_DECOR)) {
  const { tmp, meta, v } = await composeMusee();
  const decor = await museeFiles(tmp, v, meta.width);
  rmSync(tmp, { recursive: true, force: true });
  const { big: _big, ...kept } = data.musee ?? {};
  data.musee = { ...kept, version: v, width: meta.width, height: meta.height, decor, plinths: meta.plinths, centre: meta.centre, trunk: meta.trunk };
  console.log("  + public/media/pages/musee (the room)");
} else if (!ROOM_RETIRED && want("musee")) console.log("  = the room kept as it is (no master: " + MUSEE_DECOR + ")");

/**
 * The width of the top of each plinth as it is seen in a room (shares of the width of the room; 08/12/2026). On the lit top line of
 * the plinth (the brightest row at its top), walking in from the wall on each side: the first sharp rise is its edge (the edge of a
 * face rises within a few pixels, the light of a lamp on the wall slowly); a side face seen beside the front face is part of it.
 * The boundary half-way between the wall and the face. Measured on the largest file of the room (3200 px wide), at a pixel or two.
 */
async function plinthTops(file, plinths, roomWidth) {
  const { data: px, info } = await sharp(file).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const k = W / roomWidth;
  const v = (x, y) => px[y * W + x];
  const mean = (a, i, j) => {
    let t = 0;
    for (let q = i; q < j; q++) t += a[q];
    return t / (j - i);
  };
  return plinths.map((p) => {
    const cx = Math.round(p.x * W);
    const y = Math.round(p.y * H);
    // The lit top line: the brightest row near the top of the plinth.
    const near = Math.max(2, Math.round(6 * k));
    let ty = y;
    let best = -1;
    for (let r = y - near; r <= y + near; r++) {
      let t = 0;
      for (let x = cx - 6; x <= cx + 6; x++) t += v(x, r);
      if (t > best) [best, ty] = [t, r];
    }
    // Searched within 0.3 times the height of its column each side (p.w: 0.6, or 0.55 for the central one, times that height).
    const R = Math.round((0.3 * p.w * W) / (p.depth === -1 ? 0.55 : 0.6));
    const x0 = cx - R;
    const dr = Math.max(1, Math.round(2 * k));
    const raw = [];
    for (let x = x0; x <= cx + R; x++) {
      let m = 0;
      for (let r = ty - dr; r <= ty + dr; r++) m = Math.max(m, v(x, r));
      raw.push(m);
    }
    const T = raw.map((m, i) => (i === 0 || i === raw.length - 1 ? m : 0.25 * raw[i - 1] + 0.5 * m + 0.25 * raw[i + 1]));
    const edge = (seq) => {
      const n = Math.floor(0.15 * R);
      const d = [];
      for (let i = 1; i < n; i++) d.push(seq[i] - seq[i - 1]);
      const md = d.reduce((a, b) => a + b, 0) / d.length;
      const sd = Math.max(0.6, Math.sqrt(d.reduce((a, b) => a + (b - md) ** 2, 0) / d.length) / Math.SQRT2);
      const thr = Math.max(4, 5 * sd);
      const g = Math.max(1, Math.round(1.5 * k));
      let i = n;
      while (i < R - 2 * g) {
        const base = mean(seq, i - 2 * g - 1, i - g);
        if (mean(seq, i + 1, i + 1 + g) - base > thr && mean(seq, i + g + 1, i + 3 * g + 1) - base > thr) break;
        i++;
      }
      if (i >= R - 2 * g) throw new Error("No edge found for the plinth at " + p.x + " in " + file);
      const wall = mean(seq, i - 2 * g - 1, i - g);
      const m = Math.max(2, Math.floor(3 * k));
      const s = [...seq.slice(i + 1, i + 1 + m)].sort((a, b) => a - b);
      const inner = m % 2 ? s[(m - 1) / 2] : (s[m / 2 - 1] + s[m / 2]) / 2;
      const half = (wall + inner) / 2;
      let j = i + 1;
      while (j > n && seq[j - 1] > half) j--;
      return j - 1 + (half - seq[j - 1]) / Math.max(1e-3, seq[j] - seq[j - 1]) + 0.5;
    };
    const left = x0 + edge(T);
    const right = x0 + T.length - edge([...T].reverse());
    return (right - left) / W;
  });
}

const r5 = (x) => Math.round(x * 1e5) / 1e5;
/**
 * The seats of the plinths (see « The size of the busts » above): the room is symmetric, the two plinths at the same depth, mirror images of each
 * other, seat busts of the same size, on the mean of their two measures (in B, the side of one may be lost in the black and not the
 * other's: never one bust smaller than its twin across the room). The central plinth: its own top.
 */
function seated(musee, topsA, topsB) {
  const pair = (tops, i) => {
    const twin = musee.plinths.findIndex((q, j) => j !== i && q.depth === musee.plinths[i].depth);
    return (tops[i] + tops[twin]) / 2;
  };
  // (Their old sizes, 1.17 times the top, are gone: the page sizes each bust on its seat and its own foot.)
  const plain = ({ bust: _b, bustB: _bb, ...p }) => p;
  const plinths = musee.plinths.map((p, i) => ({ ...plain(p), top: r5(topsA[i]), topB: r5(topsB[i]), seat: r5(pair(topsA, i)), seatB: r5(pair(topsB, i)) }));
  const ct = topsA.at(-1);
  const { topB: _t, seatB: _s, ...centreOf } = plain(musee.centre);
  const centre = { ...centreOf, top: r5(ct), seat: r5(ct) };
  for (const p of [...plinths, centre]) console.log("    plinth " + p.depth + " at " + p.x + ": top " + p.top + (p.topB ? " (B " + p.topB + ")" : "") + ", seat " + p.seat + (p.seatB ? " (B " + p.seatB + ")" : ""));
  return { plinths, centre };
}

if (want("busts") || (!ROOM_RETIRED && want("musee"))) {
  const musee = data.musee ?? {};
  const files = MUSEE_BUSTS.map((slug) => ({ slug, cut: join(BUSTS_DIR, "bustes-detoures", slug + ".png"), white: join(BUSTS_DIR, "bustes-fond-blanc-4k", slug + ".jpg") }));
  for (const f of files) for (const p of [f.cut, f.white]) if (!existsSync(p)) throw new Error("Missing: " + p);
  const tmp = join(tmpdir(), "berete-busts");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const script = join(ROOT, "scripts", "musee-busts.py");
  execFileSync("python3", ["-I", script, tmp, ...files.map((f) => f.slug + "=" + f.cut + ":" + f.white)], { stdio: ["ignore", "inherit", "inherit"] });
  const meta = JSON.parse(readFileSync(join(tmp, "busts.json"), "utf8"));
  const hash = createHash("sha256").update(readFileSync(script));
  for (const f of files) hash.update(readFileSync(f.cut)).update(readFileSync(f.white));
  const v = hash.digest("hex").slice(0, 10);
  const dir = join(OUT, "musee");
  clearOf(dir, "bust-");
  const busts = {};
  for (const { slug } of files) {
    const out = await encode(join(tmp, "bust-" + slug + ".png"), dir, "bust-" + slug, BUST_WIDTHS, v, { avif: false, quality: 86 });
    busts[slug] = { ratio: meta[slug].ratio, footW: meta[slug].footW, webp: out.webp, src: out.webp.at(-1).src };
  }
  rmSync(tmp, { recursive: true, force: true });
  if (ROOM_RETIRED) {
    // The busts alone: their proportions, their foot, their files (the room of Yoni places them: src/components/MuseumHero.tsx).
    data.musee = { bustVersion: v, busts };
    console.log("  + public/media/pages/musee (" + Object.keys(busts).length + " busts)");
  }
}
if (!ROOM_RETIRED && (want("musee") || want("busts"))) {
  const musee = data.musee;
  const v = musee.bustVersion;
  const busts = musee.busts;
  // The top of each plinth measured in the room of each version (B: the same plinths, the room darkened around them: a side of a
  // plinth that goes into its black is not seen there, so its bust is sized on what is seen).
  // (Measured on its file of 3 200 px, as always: the measures stay those of the busts on the site.)
  const roomOf = (k) => join(OUT, "musee", (musee.decor[k].webp.find((f) => f.w === 3200) ?? musee.decor[k].webp.at(-1)).src.split("/").pop());
  // (09/12/2026) The room darker since: its dark sides no longer measure as they did (a bust of B would shrink by 10 %). The
  // measures of the room before are kept (the busts on the site stand on them); `--measure` measures again.
  const kept = !process.argv.includes("--measure") && [...musee.plinths, musee.centre].every((p) => p.top) && musee.plinths.every((p) => p.topB);
  const topsA = kept ? [...musee.plinths, musee.centre].map((p) => p.top) : await plinthTops(roomOf("a"), [...musee.plinths, musee.centre], musee.width);
  const topsB = kept ? musee.plinths.map((p) => p.topB) : await plinthTops(roomOf("b"), musee.plinths, musee.width);
  data.musee = { ...musee, ...seated(musee, topsA, topsB), bustVersion: v, busts };
  console.log("  + public/media/pages/musee (" + Object.keys(busts).length + " busts)");
} else if (!ROOM_RETIRED && ONLY?.has("seats")) {
  // The seats alone, from the measures kept (10/12/2026): no file made.
  const musee = data.musee;
  if (!musee?.plinths?.every((p) => p.top && p.topB) || !musee.centre?.top) throw new Error("No measures kept: run --only=busts --measure");
  data.musee = { ...musee, ...seated(musee, [...musee.plinths, musee.centre].map((p) => p.top), musee.plinths.map((p) => p.topB)) };
  console.log("  + the seats of the plinths");
}

/** The large files of the atelier (see BIG). */
async function atelierBig(lifted, v) {
  const dir = join(OUT, "atelier");
  clearOf(dir, "atelier-big-");
  const vb = fingerprint(Buffer.from(v + JSON.stringify(BIG.atelier) + JSON.stringify(BIG_ENCODING)));
  return encode(lifted, dir, "atelier-big", BIG.atelier, vb, BIG_ENCODING);
}

if (want("atelier")) {
  if (!existsSync(ATELIER_DECOR)) throw new Error("Missing: " + ATELIER_DECOR);
  const original = readFileSync(ATELIER_DECOR);
  const v = fingerprint(Buffer.concat([original, Buffer.from(JSON.stringify(BENCH))]));
  const dir = join(OUT, "atelier");
  clear(dir);
  const { width, height } = await sharp(original).metadata();
  // Its blacks are the black of the page (#0a0a0a), its lights untouched (a lift of the darkest values only).
  const lifted = await sharp(original).linear(245 / 255, 10).png({ compressionLevel: 1 }).toBuffer();
  const decor = await encode(lifted, dir, "atelier", ATELIER_WIDTHS, v, { quality: 80 });
  const big = await atelierBig(lifted, v);
  // Its blurred, darkened copy behind every film that plays (computers: wide; phones: upright, framed on the bench and the lamp).
  const soft = (img) => img.blur(5).modulate({ brightness: 0.55 });
  const room = await encode(await soft(sharp(lifted).resize({ width: 1280 })).toBuffer(), dir, "atelier-room", [1280], v, { quality: 70 });
  const upright = { left: Math.round(width * 0.24), top: 0, width: Math.round(height * 0.62), height };
  const roomPhone = await encode(await soft(sharp(lifted).extract(upright).resize({ width: 720 })).toBuffer(), dir, "atelier-room-m", [720], v, { quality: 70 });
  const [x0, y0, x1, y1] = BENCH;
  const region = { left: Math.round(x0 * width), top: Math.round(y0 * height), width: Math.round((x1 - x0) * width), height: Math.round((y1 - y0) * height) };
  const bench = await encode(await sharp(lifted).extract(region).toBuffer(), dir, "bench", [320, 640], v, { avif: false });
  data.atelier = {
    version: v,
    width,
    height,
    decor,
    big,
    room: room.webp[0].src,
    roomPhone: roomPhone.webp[0].src,
    bench: { webp: bench.webp, src: bench.webp.at(-1).src, width: region.width, height: region.height },
  };
  console.log("  + public/media/pages/atelier");
}

/*
 * The five stations of the atelier (08/12/2026, Malik: « on entre dans l'atelier »): the image of each, cut from the original at
 * the place and the size where the entry zooms when it opens (src/data/atelier-stations.json): the band at the top of its chapter,
 * and its small image in the list of a phone. 16:9, as sharp as the original allows.
 */
if ((want("atelier") || want("stations")) && existsSync(ATELIER_DECOR) && data.atelier) {
  const stationsFile = join(ROOT, "src", "data", "atelier-stations.json");
  const { stations } = JSON.parse(readFileSync(stationsFile, "utf8"));
  const original = readFileSync(ATELIER_DECOR);
  const vs = fingerprint(Buffer.concat([original, Buffer.from(JSON.stringify(stations.map((s) => s.zoom)))]));
  const dir = join(OUT, "atelier");
  clearOf(dir, "station-");
  const { width, height } = await sharp(original).metadata();
  const lifted = await sharp(original).linear(245 / 255, 10).png({ compressionLevel: 1 }).toBuffer();
  const out = {};
  for (const s of stations) {
    const [cx, cy, k] = s.zoom;
    const w = Math.round(width / k);
    const h = Math.round((w * 9) / 16);
    const left = Math.max(0, Math.min(width - w, Math.round(cx * width - w / 2)));
    const top = Math.max(0, Math.min(height - h, Math.round(cy * height - h / 2)));
    const cut = await sharp(lifted).extract({ left, top, width: w, height: h }).toBuffer();
    const files = await encode(cut, dir, "station-" + s.key, [...new Set([480, 1280, Math.min(w, 2400)])].filter((x) => x <= w), vs, { quality: 80 });
    out[s.key] = { ...files, width: w, height: h };
    console.log("    station " + s.key + ": " + w + " × " + h);
  }
  data.atelier.stations = out;
}

/*
 * `--only=room`: the room of the home page alone (its files: 09/12/2026, darker and sharp), composed again from its masters; its
 * measures must be those already kept (the busts stand on them, measured on the room): otherwise nothing is written.
 * `--only=big`: the large files of the atelier alone (see BIG).
 */
if (!ROOM_RETIRED && ONLY?.has("room") && !want("musee")) {
  const { tmp, meta, v } = await composeMusee();
  const kept = data.musee ?? {};
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const plain = (ps) => (ps ?? []).map(({ top: _t, topB: _tb, bust: _b, bustB: _bb, seat: _s, seatB: _sb, ...p }) => p);
  if (meta.width !== kept.width || meta.height !== kept.height || !same(meta.trunk, kept.trunk) || !same(plain(meta.plinths), plain(kept.plinths)) || !same(plain([meta.centre]), plain([kept.centre]))) {
    rmSync(tmp, { recursive: true, force: true });
    throw new Error("The room composed again is not the one on the site: run --only=musee (then check the busts).");
  }
  const { big: _big, ...rest } = kept;
  data.musee = { ...rest, version: v, decor: await museeFiles(tmp, v, meta.width) };
  rmSync(tmp, { recursive: true, force: true });
  console.log("  + public/media/pages/musee (the room)");
}
if (ONLY?.has("big") && !want("atelier") && existsSync(ATELIER_DECOR) && data.atelier) {
  const original = readFileSync(ATELIER_DECOR);
  const lifted = await sharp(original).linear(245 / 255, 10).png({ compressionLevel: 1 }).toBuffer();
  data.atelier = { ...data.atelier, big: await atelierBig(lifted, data.atelier.version) };
  console.log("  + public/media/pages/atelier (the large files)");
}

// Written over the file as it is now, only the scenes this run made (10/12/2026: the room of the home page and the atelier are made
// by different passes; the one never rewrites the other).
const fresh = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : {};
const made = ["musee", "atelier"].filter((k) => (k === "musee" ? want("musee") || want("busts") || ONLY?.has("seats") || ONLY?.has("room") : want("atelier") || want("stations") || ONLY?.has("big")));
for (const k of made) if (data[k]) fresh[k] = data[k];
await writeFile(DATA, JSON.stringify(fresh, null, 1) + "\n");
console.log("  = src/data/scenes.generated.json");
