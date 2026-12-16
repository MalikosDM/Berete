/*
 * The two lightings of the new engine (16/12/2026), drawn by our own code from shapes:
 *   - "studio-ref" (metal): a studio graded from top to bottom, four flat panels with sharp edges around the jewel (two
 *     large ones facing each other, two narrower between them), each with its own soft gradient and a dark frame, a
 *     soft glow overhead and a small hot spot;
 *   - "gem-salon" (stones): a pale room (smooth walls), straight tube lights along the ceiling and the floor, round
 *     lamps (a chandelier, spots), dark night windows, a few coloured panels (a blue sign).
 * The same setup as the lightings of iJewel3D's default scene (lightmap-2 for the metal, env-gem-002 for the stones),
 * measured on their files in local only (.local/scripts/ij-fit-metal.py, .local/scripts/ij-fit-gem.py): only numbers
 * of positions, sizes and levels are kept (./ij-metal.json, ./ij-gem.json), never a pixel of their files, and their
 * files never go in Git nor on the site. The formulas are those of the measuring scripts (same results).
 * Convention of ./library.ts (row 0 at the top, λ = 0 at −Z, direction (sin λ cos φ, sin φ, −cos λ cos φ)).
 * Pure TypeScript (no DOM): it runs in Node (scripts/hdri-library.ts) and in the browser.
 */
import gemFit from "./ij-gem.json";
import metalFit from "./ij-metal.json";

const DEG = Math.PI / 180;

function smooth(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * (3 - 2 * t);
}

type Grid = { w: number; h: number; x: Float64Array; y: Float64Array; z: Float64Array; lat: Float64Array; lon: Float64Array };

function grid(w: number, h: number): Grid {
  const n = w * h;
  const g: Grid = { w, h, x: new Float64Array(n), y: new Float64Array(n), z: new Float64Array(n), lat: new Float64Array(n), lon: new Float64Array(n) };
  for (let r = 0; r < h; r++) {
    const lat = 90 - ((r + 0.5) * 180) / h;
    for (let c = 0; c < w; c++) {
      const lon = ((c + 0.5) * 360) / w - 90;
      const i = r * w + c;
      g.lat[i] = lat;
      g.lon[i] = lon;
      g.x[i] = Math.sin(lon * DEG) * Math.cos(lat * DEG);
      g.y[i] = Math.sin(lat * DEG);
      g.z[i] = -Math.cos(lon * DEG) * Math.cos(lat * DEG);
    }
  }
  return g;
}

/* ---------- The metal: the studio ---------- */

type MetalPanel = { lon: number; lat: number; w: number; h: number; tilt: number; rim: number; rimDepth: number; light: number[] };
type MetalFit = { background: { lat: number[]; level: number[] }; panels: MetalPanel[]; terms: [number, number][]; blobs: { lon: number; lat: number; sigma: number; power: number }[] };

/**
 * A flat panel whose plane leans back by `tilt` degrees at its top, grown by `grow` degrees on each side: per pixel its
 * cover `k` (0 to 1, a pixel's width of soft edge) and its own coordinates `a`, `v` (−1 to 1 across it, kept to ±1.2).
 */
function panelCover(g: Grid, p: MetalPanel, grow: number, k: Float64Array, ka?: Float64Array, kv?: Float64Array): void {
  const cx = Math.sin(p.lon * DEG) * Math.cos(p.lat * DEG);
  const cy = Math.sin(p.lat * DEG);
  const cz = -Math.cos(p.lon * DEG) * Math.cos(p.lat * DEG);
  const ux = Math.cos(p.lon * DEG);
  const uy = 0;
  const uz = Math.sin(p.lon * DEG);
  const vx = cy * uz - cz * uy;
  const vy = cz * ux - cx * uz;
  const vz = cx * uy - cy * ux;
  const ct = Math.cos(p.tilt * DEG);
  const st = Math.sin(p.tilt * DEG);
  const nx = cx * ct - vx * st;
  const ny = cy * ct - vy * st;
  const nz = cz * ct - vz * st;
  const px = vx * ct + cx * st;
  const py = vy * ct + cy * st;
  const pz = vz * ct + cz * st;
  const cn = cx * nx + cy * ny + cz * nz;
  const hw = p.w / 2 + grow;
  const hh = p.h / 2 + grow;
  const edge = 180 / g.h;
  for (let i = 0; i < k.length; i++) {
    const dn = g.x[i]! * nx + g.y[i]! * ny + g.z[i]! * nz;
    const t = dn > 1e-3 ? cn / dn : 0;
    const qx = t * g.x[i]! - cx;
    const qy = t * g.y[i]! - cy;
    const qz = t * g.z[i]! - cz;
    const a = Math.atan(qx * ux + qy * uy + qz * uz) / DEG;
    const v = Math.atan(qx * px + qy * py + qz * pz) / DEG;
    k[i] = dn > 1e-3 ? smooth((hw - Math.abs(a)) / edge + 0.5) * smooth((hh - Math.abs(v)) / edge + 0.5) : 0;
    if (ka) ka[i] = Math.max(-1.2, Math.min(1.2, a / (p.w / 2)));
    if (kv) kv[i] = Math.max(-1.2, Math.min(1.2, v / (p.h / 2)));
  }
}

/** The metal's studio, `w` × `h`, linear RGB (grey), row 0 at the top. */
export function studioRefPixels(w: number, h: number): Float32Array {
  const g = grid(w, h);
  const n = w * h;
  const fit = metalFit as unknown as MetalFit;
  const knots = fit.background.lat;
  const levels = fit.background.level;
  const k = new Float64Array(n);
  const kb = new Float64Array(n);
  const ka = new Float64Array(n);
  const kv = new Float64Array(n);
  // The panels' dark frames, and the part of the room outside every panel.
  const dark = new Float64Array(n).fill(1);
  const outside = new Float64Array(n).fill(1);
  const lit = new Float64Array(n);
  for (const p of fit.panels) {
    panelCover(g, p, 0, k, ka, kv);
    panelCover(g, p, p.rim, kb);
    const depth = Math.min(1, Math.max(0, p.rimDepth));
    for (let i = 0; i < n; i++) {
      dark[i] = dark[i]! * (1 - depth * Math.min(1, Math.max(0, kb[i]! - k[i]!)));
      outside[i] = outside[i]! * (1 - k[i]!);
      if (k[i]! <= 0) continue;
      // The panel's light across it: a polynomial in a and v.
      let s = 0;
      for (let t = 0; t < fit.terms.length; t++) {
        const [pa, pv] = fit.terms[t]!;
        s += p.light[t]! * ka[i]! ** pa * kv[i]! ** pv;
      }
      lit[i] = lit[i]! + k[i]! * s;
    }
  }
  const img = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    // The room: a level per latitude, straight lines between its knots (every 15°, from the top).
    const lat = g.lat[i]!;
    let j = 0;
    while (j < knots.length - 2 && lat < knots[j + 1]!) j++;
    const t = Math.min(1, Math.max(0, (knots[j]! - lat) / (knots[j]! - knots[j + 1]!)));
    img[i] = (levels[j]! + (levels[j + 1]! - levels[j]!) * t) * dark[i]! * outside[i]! + lit[i]!;
  }
  // The glow and the hot spot.
  for (const blob of fit.blobs) {
    const cx = Math.sin(blob.lon * DEG) * Math.cos(blob.lat * DEG);
    const cy = Math.sin(blob.lat * DEG);
    const cz = -Math.cos(blob.lon * DEG) * Math.cos(blob.lat * DEG);
    const s2 = 2 * blob.sigma * blob.sigma;
    for (let i = 0; i < n; i++) {
      const d = Math.acos(Math.max(-1, Math.min(1, g.x[i]! * cx + g.y[i]! * cy + g.z[i]! * cz))) / DEG;
      img[i] = img[i]! + blob.power * Math.exp((-d * d) / s2);
    }
  }
  const px = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = Math.max(0, img[i]!);
    px[i * 3] = v;
    px[i * 3 + 1] = v;
    px[i * 3 + 2] = v;
  }
  return px;
}

/* ---------- The stones: the room ---------- */

/**
 * Real spherical harmonics up to `order` at the colatitude θ and the longitude φ (radians), in the order l = 0..order,
 * m = −l..l: m > 0 → √2·N·P_l^m(cos θ)·cos mφ, m < 0 → √2·N·P_l^|m|(cos θ)·sin |m|φ, m = 0 → N·P_l^0(cos θ), with the
 * Condon–Shortley phase in P (as scipy's sph_harm, which the measuring script uses).
 */
function shBasis(order: number, theta: number, phi: number, out: Float64Array): void {
  const x = Math.cos(theta);
  const s = Math.sin(theta);
  // P[l][m] by the usual recurrences.
  const P: number[][] = [];
  for (let l = 0; l <= order; l++) P.push(new Array(l + 1).fill(0));
  P[0]![0] = 1;
  for (let m = 1; m <= order; m++) P[m]![m] = -(2 * m - 1) * s * P[m - 1]![m - 1]!;
  for (let m = 0; m < order; m++) P[m + 1]![m] = (2 * m + 1) * x * P[m]![m]!;
  for (let m = 0; m <= order; m++) {
    for (let l = m + 2; l <= order; l++) P[l]![m] = ((2 * l - 1) * x * P[l - 1]![m]! - (l + m - 1) * P[l - 2]![m]!) / (l - m);
  }
  let at = 0;
  for (let l = 0; l <= order; l++) {
    for (let m = -l; m <= l; m++) {
      const am = Math.abs(m);
      let ratio = 1; // (l − |m|)! / (l + |m|)!
      for (let q = l - am + 1; q <= l + am; q++) ratio /= q;
      const N = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * ratio);
      const p = N * P[l]![am]!;
      out[at++] = m === 0 ? p : m > 0 ? Math.SQRT2 * p * Math.cos(am * phi) : Math.SQRT2 * p * Math.sin(am * phi);
    }
  }
}

type GemFit = {
  order: number;
  walls: number[];
  tint: number[];
  gain?: number;
  darks: number[][];
  panels: number[][];
  tubes: number[][];
  glows: number[][];
  lamps: number[][];
};

/** The stones' room, `w` × `h`, linear RGB, row 0 at the top. */
export function gemSalonPixels(w: number, h: number): Float32Array {
  const g = grid(w, h);
  const n = w * h;
  const fit = gemFit as GemFit;
  const pix = 180 / h;
  const [tr, tg, tb] = fit.tint as [number, number, number];
  const out = new Float32Array(n * 3);
  // The walls: a smooth field (its harmonics are a function of the latitude and the longitude: computed once per pixel).
  const basis = new Float64Array((fit.order + 1) ** 2);
  for (let i = 0; i < n; i++) {
    shBasis(fit.order, (90 - g.lat[i]!) * DEG, g.lon[i]! * DEG, basis);
    let s = 0;
    for (let j = 0; j < basis.length; j++) s += basis[j]! * fit.walls[j]!;
    const v = Math.expm1(Math.max(-5, Math.min(8, s)));
    out[i * 3] = v * tr;
    out[i * 3 + 1] = v * tg;
    out[i * 3 + 2] = v * tb;
  }
  const blend = (i: number, k: number, r: number, gg: number, b: number) => {
    if (k <= 0) return;
    out[i * 3] = out[i * 3]! * (1 - k) + k * r;
    out[i * 3 + 1] = out[i * 3 + 1]! * (1 - k) + k * gg;
    out[i * 3 + 2] = out[i * 3 + 2]! * (1 - k) + k * b;
  };
  // The dark windows: rectangles in longitude × latitude.
  for (const [lo0, lo1, la0, la1, lv] of fit.darks as [number, number, number, number, number][]) {
    const l0 = (lo0 + 360) % 360;
    const span = lo1 - lo0;
    const r0 = Math.max(0, Math.floor(((90 - la1) / 180) * h) - 2);
    const r1 = Math.min(h - 1, Math.ceil(((90 - la0) / 180) * h) + 2);
    for (let r = r0; r <= r1; r++) {
      for (let c = 0; c < w; c++) {
        const i = r * w + c;
        const dl = (((g.lon[i]! + 360) % 360) - l0 + 360) % 360;
        if (dl > span + pix) continue;
        const k = smooth(Math.min(dl, span - dl) / pix + 0.5) * smooth(Math.min(g.lat[i]! - la0, la1 - g.lat[i]!) / pix + 0.5);
        blend(i, k, lv * tr, lv * tg, lv * tb);
      }
    }
  }
  // The coloured panels (a blue sign, a warm shade): rectangles in longitude × latitude, covering a share of their box.
  for (const [lo0, lo1, la0, la1, cover, r, gg, b] of fit.panels as [number, number, number, number, number, number, number, number][]) {
    const l0 = (lo0 + 360) % 360;
    const span = lo1 - lo0;
    const r0 = Math.max(0, Math.floor(((90 - la1) / 180) * h) - 2);
    const r1 = Math.min(h - 1, Math.ceil(((90 - la0) / 180) * h) + 2);
    for (let row = r0; row <= r1; row++) {
      for (let c = 0; c < w; c++) {
        const i = row * w + c;
        const dl = (((g.lon[i]! + 360) % 360) - l0 + 360) % 360;
        if (dl > span + pix) continue;
        const k = cover * smooth(Math.min(dl, span - dl) / pix + 0.5) * smooth(Math.min(g.lat[i]! - la0, la1 - g.lat[i]!) / pix + 0.5);
        blend(i, k, r, gg, b);
      }
    }
  }
  // The tube lights: a straight tube (a great-circle arc), its soft glow, then its bright core.
  for (const t of fit.tubes) {
    const [nx, ny, nz, e1x, e1y, e1z, lo, hi, off, wc, wg, grad, cr, cg, cb, gr, gG, gb] = t as number[] as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
    const e2x = ny * e1z - nz * e1y;
    const e2y = nz * e1x - nx * e1z;
    const e2z = nx * e1y - ny * e1x;
    const tc = (lo + hi) / 2;
    const half = (hi - lo) / 2;
    for (let i = 0; i < n; i++) {
      const a = Math.asin(Math.max(-1, Math.min(1, g.x[i]! * nx + g.y[i]! * ny + g.z[i]! * nz))) / DEG - off;
      if (Math.abs(a) > wg / 2 + pix && Math.abs(a) > wc / 2 + pix) continue;
      const tt = Math.atan2(g.x[i]! * e2x + g.y[i]! * e2y + g.z[i]! * e2z, g.x[i]! * e1x + g.y[i]! * e1y + g.z[i]! * e1z) / DEG;
      const glow = Math.max(0, 1 - Math.abs(a) / (wg / 2)) * Math.max(0, 1 - Math.max(Math.abs(tt - tc) - half, 0) / (wg / 2));
      out[i * 3] = out[i * 3]! + glow * gr;
      out[i * 3 + 1] = out[i * 3 + 1]! + glow * gG;
      out[i * 3 + 2] = out[i * 3 + 2]! + glow * gb;
      const k = smooth((half - Math.abs(tt - tc)) / pix + 0.5) * smooth((wc / 2 - Math.abs(a)) / pix + 0.5);
      const lvl = 1 + grad * Math.max(-1, Math.min(1, (tt - tc) / Math.max(half, 1e-6)));
      blend(i, k, cr * lvl, cg * lvl, cb * lvl);
    }
  }
  // The glows around the groups of lamps.
  for (const [lon, lat, sigma, r, gg, b] of fit.glows as [number, number, number, number, number, number][]) {
    const cx = Math.sin(lon * DEG) * Math.cos(lat * DEG);
    const cy = Math.sin(lat * DEG);
    const cz = -Math.cos(lon * DEG) * Math.cos(lat * DEG);
    const s2 = 2 * sigma * sigma;
    const reach = Math.cos(Math.min(180, sigma * 5) * DEG);
    for (let i = 0; i < n; i++) {
      const dot = g.x[i]! * cx + g.y[i]! * cy + g.z[i]! * cz;
      if (dot < reach) continue;
      const d = Math.acos(Math.min(1, dot)) / DEG;
      const k = Math.exp((-d * d) / s2);
      out[i * 3] = out[i * 3]! + k * r;
      out[i * 3 + 1] = out[i * 3 + 1]! + k * gg;
      out[i * 3 + 2] = out[i * 3 + 2]! + k * b;
    }
  }
  // The round lamps.
  for (const [lon, lat, radius, r, gg, b] of fit.lamps as [number, number, number, number, number, number][]) {
    const cx = Math.sin(lon * DEG) * Math.cos(lat * DEG);
    const cy = Math.sin(lat * DEG);
    const cz = -Math.cos(lon * DEG) * Math.cos(lat * DEG);
    const reach = Math.cos((radius + 2 * pix) * DEG);
    for (let i = 0; i < n; i++) {
      const dot = g.x[i]! * cx + g.y[i]! * cy + g.z[i]! * cz;
      if (dot < reach) continue;
      const d = Math.acos(Math.min(1, dot)) / DEG;
      blend(i, smooth((radius - d) / pix + 0.5), r, gg, b);
    }
  }
  const gain = fit.gain ?? 1;
  if (gain !== 1) for (let i = 0; i < out.length; i++) out[i] = out[i]! * gain;
  return out;
}
