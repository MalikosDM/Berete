#!/usr/bin/env node
/**
 * The new direction of Yoni for the home page (13/12/2026, Malik: « nouvelle direction artistique de Yoni »): his two rooms, made
 * for the site.
 *   - The museum of the opening: a dark room, a faceted wall in rose gold, seven square plinths each lit by its lamp (the one of the
 *     middle by the light of the ceiling), a ring of light on the floor at the foot of each. Three images: 16:9 (computers), 4:3
 *     (tablets), 9:16 (phones: three plinths). On their plinths, our busts (src/components/MuseumHero.tsx).
 *   - The room of The Safi Link: the same wall, a round lit podium in the middle, for the section of The Safi Link on the home page
 *     (src/pages/Home.tsx) in the same three sizes. (Its page: the same room as its universe, scripts/universe-media.mjs.)
 * Every image at every width up to its whole size (never enlarged: never pixelated, a Retina screen and a 4K screen take a larger
 * one), in AVIF (fine, every colour at full resolution, its gradients without bands) and WebP, their names carrying their version.
 * Then measured (scripts/salle-measure.py): the top of each plinth, the lamp over it, the top of the podium. Writes
 * src/data/salle.generated.json; afterwards `npm run media:sizes` (the small copies of every image of the site).
 *
 *   node scripts/salle-media.mjs
 *
 * The images of Yoni: SALLE_DIR (default .local/yoni-1312, never in Git): fond-musee-16x9.png, fond-musee-4x3.png,
 * fond-musee-9x16.png, fond-safi-16x9.png, fond-safi-4x3.png, fond-safi-9x16.png.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SRC = process.env.SALLE_DIR ?? join(ROOT, ".local", "yoni-1312");
const OUT = join(ROOT, "public", "media", "pages");
const DATA = join(ROOT, "src", "data", "salle.generated.json");
const PY = existsSync(join(ROOT, ".local", "venv-cutout", "bin", "python")) ? join(ROOT, ".local", "venv-cutout", "bin", "python") : "python3";
const ENCODING = { avif: { quality: 80, effort: 4, chromaSubsampling: "4:4:4" }, webp: { quality: 90 } };

/**
 * Where the bust stands on the top of its plinth: the top is a thin band seen from the front (its back edge, its front edge); the
 * foot of a bust centred on it hides its back, its front edge seen at this share of the band (from its back), a sliver of the lit
 * top in front of it. The podium of The Safi Link: the same, on the ellipse of its top.
 */
const FOOT_ON_TOP = 0.6;
const FOOT_ON_PODIUM = 0.55;

/**
 * The rough places of each plinth (left, right, top, as shares of the image) and of each lamp (its centre), read on a small copy;
 * the script measures them exactly. `ceiling`: no lamp over the plinth of the middle (16:9, 4:3): the light of the ceiling, where it
 * starts (share of the height), the bust of the middle stays under it. `centre`: the plinth of the middle (The Safi Link).
 */
const MUSEUM = {
  wide: {
    file: "fond-musee-16x9.png",
    widths: [1280, 1920, 2560, 3200, 3840, 4800],
    plinths: [[0.094, 0.173, 0.607], [0.226, 0.281, 0.607], [0.326, 0.371, 0.609], [0.448, 0.555, 0.617], [0.633, 0.677, 0.609], [0.723, 0.778, 0.607], [0.831, 0.908, 0.607]],
    lamps: [[0.1331, 0.272], [0.2525, 0.348], [0.3463, 0.408], [0.6556, 0.408], [0.75, 0.348], [0.8663, 0.274]],
    centre: 3,
    ceiling: 0.132,
  },
  tablet: {
    file: "fond-musee-4x3.png",
    widths: [1024, 1536, 2048, 2732, 3600],
    plinths: [[0.041, 0.13, 0.582], [0.19, 0.253, 0.582], [0.304, 0.354, 0.584], [0.442, 0.5625, 0.591], [0.651, 0.7, 0.584], [0.752, 0.815, 0.582], [0.874, 0.961, 0.582]],
    lamps: [[0.0856, 0.2996], [0.218, 0.3615], [0.327, 0.41], [0.674, 0.41], [0.781, 0.3615], [0.908, 0.2996]],
    centre: 3,
    ceiling: 0.18,
  },
  phone: {
    file: "fond-musee-9x16.png",
    widths: [750, 1170, 1536, 2048],
    plinths: [[0.047, 0.168, 0.59], [0.35, 0.655, 0.609], [0.845, 0.965, 0.59]],
    lamps: [[0.102, 0.425], [0.4994, 0.328], [0.905, 0.425]],
    centre: 1,
    ceiling: null,
  },
};
const SAFI = {
  wide: { file: "fond-safi-16x9.png", widths: [1280, 1920, 2560, 3200, 3840, 4800], podium: [0.505, 0.77, 0.875] },
  tablet: { file: "fond-safi-4x3.png", widths: [1024, 1536, 2048, 2732, 3600], podium: [0.5, 0.765, 0.875] },
  phone: { file: "fond-safi-9x16.png", widths: [750, 1170, 1536, 2048], podium: [0.507, 0.655, 0.72] },
};

const fingerprint = (...parts) => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p);
  return h.digest("hex").slice(0, 10);
};
const share = (v) => Math.round(v * 100000) / 100000;

function measure(file, spec) {
  return JSON.parse(execFileSync(PY, ["-I", join(ROOT, "scripts", "salle-measure.py"), file, JSON.stringify(spec)], { encoding: "utf8" }));
}

/** Every width of an image (never larger than it is, its whole width last), AVIF and WebP, in a folder of its own. */
async function encode(file, dir, stem, widths) {
  const { width } = await sharp(file).metadata();
  const v = fingerprint(readFileSync(file), JSON.stringify(ENCODING), JSON.stringify(widths));
  const all = [...widths.filter((w) => w < width), width];
  const out = { avif: [], webp: [] };
  for (const w of all) {
    const base = sharp(file).resize({ width: w, kernel: "lanczos3" });
    for (const ext of ["avif", "webp"]) {
      const name = stem + "-" + w + "." + v + "." + ext;
      await base.clone()[ext](ENCODING[ext]).toFile(join(dir, name));
      out[ext].push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + name });
    }
  }
  return out;
}

function clearOf(dir, prefix) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (f.startsWith(prefix)) rmSync(join(dir, f));
}

const data = { museum: {}, safi: {} };

const museumDir = join(OUT, "salle");
clearOf(museumDir, "musee-");
for (const [key, spec] of Object.entries(MUSEUM)) {
  const file = join(SRC, spec.file);
  if (!existsSync(file)) throw new Error("Missing: " + file);
  const m = measure(file, { plinths: spec.plinths, lamps: spec.lamps });
  const { width: W, height: H } = m;
  const n = m.plinths.length;
  const plinths = m.plinths.map((p, i) => {
    // The top at the row of the foot: its two ends between the back corners and the front corners.
    const t = FOOT_ON_TOP;
    const left = p.bl + t * (p.fl - p.bl);
    const right = p.br + t * (p.fr - p.br);
    const y = p.back + t * (p.front - p.back);
    const x = (left + right) / 2;
    // Its lamp: the one hanging right over it (never the lamp of another plinth).
    const lamp = m.lamps.find((l) => Math.abs(l.x - x) < (right - left) * 0.5);
    const side = Math.min(i, n - 1 - i);
    return {
      x: share(x / W),
      y: share(y / H),
      w: share((right - left) / W),
      top: share(p.back / H),
      front: share(p.front / H),
      lamp: lamp ? share(lamp.bottom / H) : null,
      depth: i === spec.centre ? -1 : side,
    };
  });
  const files = await encode(file, museumDir, "musee-" + key, spec.widths);
  data.museum[key] = { width: W, height: H, ceiling: spec.ceiling, centre: spec.centre, plinths, ...files };
  console.log("  + musee " + key + " (" + W + " x " + H + "): " + plinths.map((p) => p.x.toFixed(3) + "/" + p.y.toFixed(3) + " w " + p.w.toFixed(3) + (p.lamp ? " lamp " + p.lamp.toFixed(3) : "")).join(" · "));
}

const safiDir = join(OUT, "safi");
clearOf(safiDir, "salon-");
for (const [key, spec] of Object.entries(SAFI)) {
  const file = join(SRC, spec.file);
  if (!existsSync(file)) throw new Error("Missing: " + file);
  const m = measure(file, { podium: spec.podium });
  const { width: W, height: H, podium: p } = m;
  const podium = {
    x: share((p.left + p.right) / 2 / W),
    y: share((p.back + FOOT_ON_PODIUM * (p.front - p.back)) / H),
    w: share((p.right - p.left) / W),
    top: share(p.back / H),
    front: share(p.front / H),
  };
  const files = await encode(file, safiDir, "salon-" + key, spec.widths);
  data.safi[key] = { width: W, height: H, podium, ...files };
  console.log("  + safi " + key + " (" + W + " x " + H + "): podium " + JSON.stringify(podium));
}

writeFileSync(DATA, JSON.stringify(data, null, 2) + "\n");
console.log("Written: src/data/salle.generated.json (then: npm run media:sizes)");
