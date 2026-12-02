import { useId, type CSSProperties } from "react";

/*
 * The world of the signature chain of the house (brief « The Safe Link » of Yoni, 2/12/2026: « a refined, dark, architectural
 * atmosphere; subtle rose-gold reflections and controlled lighting; sculptural forms inspired by the chain's repeating geometry; a
 * strong sense of depth; the chain the unmistakable focal point »), drawn in code — no image, nothing of the chain copied:
 *   - an enfilade of arches in polished black stone going into the depth, each the shape of a marquise (the pointed oval of the
 *     stones of its flowers), one after the other as the links of a chain follow each other: their rims catch a rose-gold light
 *     from both sides, the nearest and the farthest fading into the black;
 *   - at the heart of the enfilade, behind the chain, a rosette of eight marquise petals in hairlines of rose gold, each framed by
 *     a second line (the halo around each stone of the chain), so faint that it is felt more than seen, breathing slowly;
 *   - a controlled light from above, falling on the chain; a black mirror floor reflecting the arches.
 * The geometry is a true one-point perspective, computed once (the same on the server and in the browser). The units: 100 = the
 * height of the box of the jewel, (0, 0) = the heart of the jewel, where the enfilade vanishes. The page places it there at every
 * size (src/components/universe/CodeScene.tsx); three planes, far to near, answer the mouse and drift slowly
 * (src/components/universe/scenes.css). A world that can stay the world of the chain through its next chapters.
 */

type P = [number, number];
const n = (v: number) => String(Math.round(v * 10) / 10);
const poly = (pts: P[]) => (pts.length > 2 ? "M" + pts.map((p) => n(p[0]) + " " + n(p[1])).join("L") + "Z" : "");
const open = (pts: P[]) => (pts.length > 1 ? "M" + pts.map((p) => n(p[0]) + " " + n(p[1])).join("L") : "");

/** The screen units of one world unit at depth 1 (the half width of the opening of an arch is 1). */
const K = 260;
/** The floor, below the axis of the enfilade (the arches stand on it, cut below their middle). */
const FLOOR = 0.62;
/** The half height of a marquise (its half width is 1), the frame of an arch, its thickness, the step between two, how many. */
const HALF_H = 1.85;
const OUTER = 1.16;
const DEPTH = 0.2;
const STEP = 0.62;
const RINGS = 12;
/** A marquise of half width 1 and half height HALF_H (two arcs of a circle meeting at its points), y grows downwards. */
const R = (1 + HALF_H * HALF_H) / 2;
const SIDE = 18;
const MARQUISE: P[] = (() => {
  const pts: P[] = [];
  for (let k = 0; k <= SIDE; k++) {
    const y = -HALF_H + (2 * HALF_H * k) / SIDE;
    pts.push([Math.sqrt(Math.max(0, R * R - y * y)) - (R - 1), y]);
  }
  for (let k = SIDE - 1; k > 0; k--) {
    const y = -HALF_H + (2 * HALF_H * k) / SIDE;
    pts.push([-(Math.sqrt(Math.max(0, R * R - y * y)) - (R - 1)), y]);
  }
  return pts;
})();

/** The part of a polygon above the floor (Sutherland–Hodgman on y <= FLOOR). */
function aboveFloor(pts: P[]): P[] {
  const out: P[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    const ain = a[1] <= FLOOR;
    const bin = b[1] <= FLOOR;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (FLOOR - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * t, FLOOR]);
    }
  }
  return out;
}

function edgeAbove(a: P, b: P): [P, P] | null {
  if (a[1] > FLOOR && b[1] > FLOOR) return null;
  const cut = (p: P, q: P): P => [p[0] + ((q[0] - p[0]) * (FLOOR - p[1])) / (q[1] - p[1]), FLOOR];
  if (a[1] > FLOOR) return [cut(b, a), b];
  if (b[1] > FLOOR) return [a, cut(a, b)];
  return [a, b];
}

const at = (p: P, z: number, mirror: boolean): P => [(p[0] * K) / z, ((mirror ? 2 * FLOOR - p[1] : p[1]) * K) / z];

type Arch = { face: string; sides: string; rim: string; edge: string; light: number; width: number };

function arch(i: number, mirror: boolean): Arch {
  const z = 1 + STEP * i;
  const zb = z + DEPTH;
  const outer = aboveFloor(MARQUISE.map(([x, y]): P => [x * OUTER, y * OUTER]));
  const inner = aboveFloor(MARQUISE);
  const sides: string[] = [];
  const rims: string[] = [];
  const edges: string[] = [];
  for (let k = 0; k < MARQUISE.length; k++) {
    const a = MARQUISE[k]!;
    const b = MARQUISE[(k + 1) % MARQUISE.length]!;
    const e = edgeAbove(a, b);
    if (e) {
      sides.push(poly([at(e[0], z, mirror), at(e[1], z, mirror), at(e[1], zb, mirror), at(e[0], zb, mirror)]));
      rims.push(open([at(e[0], z, mirror), at(e[1], z, mirror)]));
    }
    const o = edgeAbove([a[0] * OUTER, a[1] * OUTER], [b[0] * OUTER, b[1] * OUTER]);
    if (o) edges.push(open([at(o[0], z, mirror), at(o[1], z, mirror)]));
  }
  // How much it is lit: the arches around the chain most, the nearest and the farthest fading into the black.
  const size = K / z;
  const light = Math.exp(-((Math.log(size / 78) / 0.6) ** 2));
  return {
    face: poly(outer.map((p) => at(p, z, mirror))) + poly(inner.map((p) => at(p, z, mirror))),
    sides: sides.join(""),
    rim: rims.join(""),
    edge: edges.join(""),
    light,
    width: Math.min(1.1, Math.max(0.18, 0.45 * (size / 78) ** 0.7)),
  };
}

const UPRIGHT = Array.from({ length: RINGS }, (_, i) => arch(i, false));
const MIRRORED = Array.from({ length: RINGS }, (_, i) => arch(i, true));
const PLANES: { name: string; par: string; drift: string; rings: number[] }[] = [
  { name: "far", par: "-3,-2", drift: "3", rings: [11, 10, 9, 8, 7, 6] },
  { name: "mid", par: "-6,-4", drift: "6", rings: [5, 4, 3] },
  { name: "near", par: "-11,-7", drift: "11", rings: [2, 1, 0] },
];
/** The box of a drawing (scenes.css places its point 0, 0 on the jewel: the same box for every world). */
const VIEW = { x: -330, y: -210, w: 660, h: 450 };

/** A marquise petal of the rosette, from its inner point to its outer point (units of the drawing). */
function petal(angle: number, from: number, to: number, half: number): string {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const pts: P[] = [];
  const len = (to - from) / 2;
  const r = (half * half + len * len) / (2 * half);
  for (let k = 0; k <= 16; k++) {
    const u = -len + (2 * len * k) / 16;
    pts.push([u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - half)]);
  }
  for (let k = 15; k > 0; k--) {
    const u = -len + (2 * len * k) / 16;
    pts.push([u, -(Math.sqrt(Math.max(0, r * r - u * u)) - (r - half))]);
  }
  const mid = from + len;
  return poly(pts.map(([u, v]): P => [(mid + u) * c - v * s, (mid + u) * s + v * c]));
}
const PETALS = Array.from({ length: 8 }, (_, k) => {
  const a = -Math.PI / 2 + (k * Math.PI) / 4;
  return { stone: petal(a, 66, 150, 15), halo: petal(a, 60, 158, 21) };
});

function Arches({ id, rings }: { id: string; rings: number[] }) {
  return (
    <>
      <g mask={"url(#" + id + "-fade)"} opacity={0.5}>
        {rings.map((i) => {
          const r = MIRRORED[i]!;
          return (
            <g key={i}>
              <path d={r.face} fillRule="evenodd" fill="#070607" />
              <path d={r.face} fillRule="evenodd" fill={"url(#" + id + "-sheen)"} opacity={r.light} />
              <path d={r.sides} fill={"url(#" + id + "-side)"} opacity={0.25 + r.light * 0.75} />
              <path d={r.rim} fill="none" stroke={"url(#" + id + "-rim)"} strokeWidth={r.width} opacity={0.15 + r.light * 0.85} />
            </g>
          );
        })}
      </g>
      {rings.map((i) => {
        const r = UPRIGHT[i]!;
        return (
          <g key={i} data-arch={i}>
            <path d={r.face} fillRule="evenodd" fill="#060506" />
            <path d={r.face} fillRule="evenodd" fill={"url(#" + id + "-sheen)"} opacity={0.12 + r.light * 0.88} />
            <path d={r.sides} fill={"url(#" + id + "-side)"} opacity={0.1 + r.light * 0.9} />
            <path d={r.edge} fill="none" stroke={"url(#" + id + "-rim)"} strokeWidth={r.width * 0.55} opacity={0.06 + r.light * 0.3} />
            <path d={r.rim} fill="none" stroke={"url(#" + id + "-rim)"} strokeWidth={r.width} opacity={0.12 + r.light * 0.88} />
          </g>
        );
      })}
    </>
  );
}

function Paints({ id }: { id: string }) {
  return (
    <defs>
      {/* Rose gold from both sides, the top of an arch in the dark. */}
      <linearGradient id={id + "-sheen"} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="rgb(240 176 152)" stopOpacity="0.2" />
        <stop offset="0.26" stopColor="rgb(240 176 152)" stopOpacity="0.05" />
        <stop offset="0.5" stopColor="rgb(230 212 204)" stopOpacity="0" />
        <stop offset="0.74" stopColor="rgb(240 176 152)" stopOpacity="0.05" />
        <stop offset="1" stopColor="rgb(240 176 152)" stopOpacity="0.2" />
      </linearGradient>
      <linearGradient id={id + "-side"} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="rgb(244 184 160)" stopOpacity="0.5" />
        <stop offset="0.24" stopColor="rgb(244 184 160)" stopOpacity="0.14" />
        <stop offset="0.5" stopColor="rgb(214 196 190)" stopOpacity="0.015" />
        <stop offset="0.76" stopColor="rgb(244 184 160)" stopOpacity="0.14" />
        <stop offset="1" stopColor="rgb(244 184 160)" stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id={id + "-rim"} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="rgb(248 196 172)" stopOpacity="1" />
        <stop offset="0.3" stopColor="rgb(240 178 154)" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="rgb(226 208 200)" stopOpacity="0.14" />
        <stop offset="0.7" stopColor="rgb(240 178 154)" stopOpacity="0.55" />
        <stop offset="1" stopColor="rgb(248 196 172)" stopOpacity="1" />
      </linearGradient>
      <linearGradient id={id + "-fade-g"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="20" y2="150">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.4" stopColor="#8a8a8a" />
        <stop offset="1" stopColor="#1a1a1a" />
      </linearGradient>
      <mask id={id + "-fade"} maskUnits="userSpaceOnUse" x={VIEW.x} y="0" width={VIEW.w} height={VIEW.h}>
        <rect x={VIEW.x} y="0" width={VIEW.w} height={VIEW.h} fill={"url(#" + id + "-fade-g)"} />
      </mask>
    </defs>
  );
}

/** The floor and the depth: drawn once, under the farthest arches; the rosette at the heart. */
function Ground({ id }: { id: string }) {
  const floorY = (FLOOR * K) / (1 + STEP * (RINGS - 1));
  return (
    <>
      <defs>
        <radialGradient id={id + "-depth"} cx="0" cy="0" r="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(240 206 192)" stopOpacity="0.09" />
          <stop offset="0.5" stopColor="rgb(240 206 192)" stopOpacity="0.025" />
          <stop offset="1" stopColor="rgb(240 206 192)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-floor"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={floorY} y2="200">
          <stop offset="0" stopColor="#0a0809" />
          <stop offset="0.14" stopColor="#120e0e" />
          <stop offset="0.4" stopColor="#080607" />
          <stop offset="1" stopColor="#040404" />
        </linearGradient>
        <radialGradient id={id + "-pool"} cx="0" cy="62" r="120" gradientTransform="translate(0 62) scale(1 0.24) translate(0 -62)" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="rgb(246 196 174)" stopOpacity="0.2" />
          <stop offset="1" stopColor="rgb(246 196 174)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="#050405" />
      <rect x={VIEW.x} y={floorY} width={VIEW.w} height={VIEW.h} fill={"url(#" + id + "-floor)"} />
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={"url(#" + id + "-depth)"} />
      <rect x={VIEW.x} y="0" width={VIEW.w} height="200" fill={"url(#" + id + "-pool)"} />
      {/* The rosette: eight marquise petals, each in its halo, behind the chain. */}
      <g className="s-safe-rosette" fill="none" stroke="rgb(244 190 168)">
        {PETALS.map((p, k) => (
          <g key={k}>
            <path d={p.halo} strokeWidth="0.35" opacity="0.35" />
            <path d={p.stone} strokeWidth="0.5" opacity="0.55" />
          </g>
        ))}
      </g>
    </>
  );
}

/** The light from above: a soft cone falling on the chain, a little haze in it. */
function Light({ id }: { id: string }) {
  return (
    <g className="s-safe-light">
      <defs>
        <linearGradient id={id + "-cone"} gradientUnits="userSpaceOnUse" x1="0" y1="-230" x2="0" y2="70">
          <stop offset="0" stopColor="rgb(250 222 206)" stopOpacity="0" />
          <stop offset="0.45" stopColor="rgb(250 222 206)" stopOpacity="0.07" />
          <stop offset="0.85" stopColor="rgb(250 222 206)" stopOpacity="0.1" />
          <stop offset="1" stopColor="rgb(250 222 206)" stopOpacity="0" />
        </linearGradient>
        <filter id={id + "-soft"} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <path d="M-26 -230L26 -230L96 70L-96 70Z" fill={"url(#" + id + "-cone)"} filter={"url(#" + id + "-soft)"} />
    </g>
  );
}

/** The world, in the stage of the universe (behind the whole page). */
export function SafeLinkStage() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <>
      {PLANES.map((plane) => {
        const id = "safe" + uid + plane.name;
        return (
          <div key={plane.name} className="s-plane" data-plane={plane.name} data-par={plane.par} style={{ "--drift": plane.drift } as CSSProperties}>
            <svg className="s-art" viewBox={VIEW.x + " " + VIEW.y + " " + VIEW.w + " " + VIEW.h} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
              <Paints id={id} />
              {plane.name === "far" ? <Ground id={id} /> : null}
              <Arches id={id} rings={plane.rings} />
              {plane.name === "near" ? <Light id={id} /> : null}
            </svg>
          </div>
        );
      })}
      <i className="s-focus" data-scene-focus="" />
    </>
  );
}
