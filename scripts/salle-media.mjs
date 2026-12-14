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
 * The images of Yoni: SALLE_DIR (default .local/yoni-1312-soir/final since the evening of 13/12/2026: his rose-gold cylinder lamps with
 * their crystal rings, hung higher, a lamp over every plinth, the colours of his room; never in Git): fond-musee-16x9.png, fond-musee-4x3.png,
 * fond-musee-9x16.png, fond-safi-16x9.png, fond-safi-4x3.png, fond-safi-9x16.png. (14/12/2026, late on the 13th, Yoni: « c'est pas chocolat ») His room
 * in dark chocolate, small disc lamps hung high, a spot in the ceiling over the middle: MUSEE_DIR (default .local/yoni-1412/final).
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SRC = process.env.SALLE_DIR ?? join(ROOT, ".local", "yoni-1312-soir", "final");
/** (14/12/2026) His room in dark chocolate, its small disc lamps and the spot of its ceiling: MUSEE_DIR (the salon of The Safi Link stays). */
const MUSEUM_SRC = process.env.MUSEE_DIR ?? join(ROOT, ".local", "yoni-1412", "final");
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
    plinths: [[0.093, 0.173, 0.608], [0.225, 0.281, 0.608], [0.326, 0.371, 0.611], [0.448, 0.556, 0.62], [0.633, 0.677, 0.611], [0.723, 0.779, 0.608], [0.831, 0.909, 0.608]],
    lamps: [[0.133, 0.275], [0.251, 0.347], [0.346, 0.408], [0.5, 0.125], [0.655, 0.408], [0.749, 0.347], [0.866, 0.275]],
    centre: 3,
    ceiling: null,
  },
  tablet: {
    file: "fond-musee-4x3.png",
    widths: [1024, 1536, 2048, 2732, 3600],
    plinths: [[0.052, 0.14, 0.607], [0.198, 0.259, 0.607], [0.309, 0.356, 0.611], [0.443, 0.561, 0.619], [0.646, 0.694, 0.611], [0.744, 0.806, 0.607], [0.864, 0.949, 0.607]],
    lamps: [[0.097, 0.279], [0.226, 0.35], [0.331, 0.408], [0.5, 0.118], [0.669, 0.408], [0.774, 0.35], [0.901, 0.279]],
    centre: 3,
    ceiling: null,
  },
  phone: {
    file: "fond-musee-9x16.png",
    // (14/12/2026) His floor prolonged downwards to these proportions (scripts/salle-floor.py, his image kept to the pixel): on a tall
    // phone the room is shown at the width of the screen, its two side plinths and their busts whole, his floor down to the bottom.
    floor: 0.44,
    widths: [750, 1170, 1536, 2048],
    plinths: [[0.056, 0.173, 0.59], [0.352, 0.649, 0.604], [0.835, 0.949, 0.59]],
    lamps: [[0.11, 0.425], [0.5, 0.179], [0.892, 0.425]],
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
  let file = join(MUSEUM_SRC, spec.file);
  if (!existsSync(file)) throw new Error("Missing: " + file);
  // His floor prolonged (the phone): the rough places, given in shares of his image, in shares of the taller one.
  let base = null;
  let k = 1;
  if (spec.floor) {
    const work = join(ROOT, ".local", "salle-work");
    mkdirSync(work, { recursive: true });
    const taller = join(work, "musee-" + key + "-floor.png");
    console.log("  " + execFileSync(PY, ["-I", join(ROOT, "scripts", "salle-floor.py"), file, taller, String(spec.floor)], { encoding: "utf8" }).trim());
    base = (await sharp(file).metadata()).height;
    k = base / (await sharp(taller).metadata()).height;
    file = taller;
  }
  const m = measure(file, { plinths: spec.plinths.map(([a, b, y]) => [a, b, y * k]), lamps: spec.lamps.map(([x, y]) => [x, y * k]) });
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
      lampX: lamp ? share(lamp.x / W) : null,
      lampW: lamp ? share(lamp.w / W) : null,
      depth: i === spec.centre ? -1 : side,
    };
  });
  const files = await encode(file, museumDir, "musee-" + key, spec.widths);
  // base: the height of his image when its floor is prolonged under it (the room keeps its top and its floor in view by it).
  data.museum[key] = { width: W, height: H, ...(base ? { base } : {}), ceiling: spec.ceiling, centre: spec.centre, plinths, ...files };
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

/**
 * (Evening of 13/12/2026, Yoni, his video 19.19.05: « coupé juste sous le collier, posé directement sur le podium », as his render
 * da-16.51.21) The bust of The Safi Link for its room: a copy of the bust of the museum (the same file, never touched), its head, its
 * neck and the top of its chest kept down to 1.45 times the height of the necklace from its top, cut straight across there; that
 * edge stands on the podium. Its proportions and the width of its edge in the data.
 */
const CUT_K = 1.45;
async function cutBust() {
  const scenes = JSON.parse(readFileSync(join(ROOT, "src", "data", "scenes.generated.json"), "utf8"));
  const bust = scenes.musee?.busts?.["the-safi-link"];
  if (!bust) throw new Error("No bust of The Safi Link in scenes.generated.json");
  const file = join(ROOT, "public", bust.src);
  const { data: px, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  let top = -1;
  let chainTop = -1;
  let chainBottom = -1;
  for (let y = 0; y < H; y++) {
    let solid = 0;
    let bright = 0;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (px[i + 3] > 128) solid++;
      if (px[i + 3] > 200 && 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2] > 120) bright++;
    }
    if (solid > 0 && top < 0) top = y;
    if (bright > 25) {
      if (chainTop < 0) chainTop = y;
      chainBottom = y;
    }
  }
  const cut = Math.min(H, Math.round(top + CUT_K * (chainBottom - chainTop)));
  let left = W;
  let right = 0;
  for (let x = 0; x < W; x++) {
    if (px[((cut - 1) * W + x) * 4 + 3] > 128) {
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  const v = fingerprint(readFileSync(file), String(CUT_K), "cut");
  const out = [];
  for (const w of [480, 960, 1280].filter((w) => w <= W)) {
    const name = "bust-cut-" + w + "." + v + ".webp";
    await sharp(file).extract({ left: 0, top: 0, width: W, height: cut }).resize({ width: w, kernel: "lanczos3" }).webp({ quality: 90, alphaQuality: 100 }).toFile(join(safiDir, name));
    out.push({ w, src: "/media/pages/safi/" + name });
  }
  data.safiBust = { ratio: share(cut / W), footW: share((right - left + 1) / W), webp: out, src: out.at(-1).src };
  console.log("  + safi bust cut at row " + cut + " of " + H + " (necklace " + chainTop + "-" + chainBottom + "), edge " + (right - left + 1) + " px");
}
clearOf(safiDir, "bust-cut-");
await cutBust();

writeFileSync(DATA, JSON.stringify(data, null, 2) + "\n");
console.log("Written: src/data/salle.generated.json (then: npm run media:sizes)");
