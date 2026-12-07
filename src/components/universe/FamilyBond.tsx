import { useId, type CSSProperties } from "react";

/*
 * The world of the FAM medallion of Tanguy Nianzou (Yoni, 07/12/2026: « a completely new visual universe… family, unity and
 * legacy, without using literal roses… intimate, refined and emotionally meaningful, without unnecessary visual effects »), drawn
 * in code: no image, no flower, nothing of the piece copied. Three circles around the medallion, one inside the other:
 *   - the bond: six soft points of light (six lives: the six marquise diamonds of the piece, one for each member of the family) on
 *     a ring around the medallion, joined by fine rose-gold arcs into one unbroken circle; their light breathes slowly, one after
 *     the other, as a wave going round the family. On the first visit they come on one by one and the circle closes;
 *   - the legacy: farther out, a wide fluted band carved in the dark, the fluting of the border of the medallion (the bezel of a
 *     watch) on the scale of a room, lit softly from above and fading into the black below, and two fainter rings beyond it, like
 *     the rings of the generations;
 *   - a warm light behind the medallion, a little haze drifting in the dark air.
 * Units: 100 = the radius of the medallion, (0, 0) = its centre. The page measures both on the photo of the jewel
 * (src/components/universe/CodeScene.tsx: --s-mx, --s-my, --s-mr) and places the world there at every size. The legacy and the
 * haze are the room (in the stage: they stay while the page goes on, fading into the dark, and drift slowly); the bond belongs
 * to the piece (out of the stage, like the plinth of the trophy room: it scrolls with the medallion, never an empty circle behind
 * the texts that follow). Styles: src/components/universe/family-bond.css. Nothing moves with "reduce motion".
 */

type P = [number, number];
const n = (v: number) => String(Math.round(v * 100) / 100);
const pt = (r: number, deg: number): P => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

/**
 * The box of each drawing (family-bond.css places its point 0, 0 on the centre of the medallion), never larger than what it shows
 * (Malik, 07/12/2026: at 2560 × 1440 the medallion vanished, the world in front of it: two boxes of fourteen radii, 3 400 px a side
 * with their masks and their glow, took the memory of the graphics card and the browser stopped drawing the jewel). The legacy:
 * its last ring (486) whole at the top and the sides, nothing left of it below 460 (its light from above is gone there); the bond:
 * its circle and its glow (172 + 18).
 */
type Box = { x: number; y: number; w: number; h: number };
const LEGACY_VIEW: Box = { x: -500, y: -500, w: 1000, h: 960 };
const BOND_VIEW: Box = { x: -215, y: -215, w: 430, h: 430 };
const viewBoxOf = (b: Box) => b.x + " " + b.y + " " + b.w + " " + b.h;

/** The bond: its radius, and the six lives on it (none hidden behind the bail at the top, none under it at the bottom). */
const BOND = 172;
const LIVES = [0, 60, 120, 180, 240, 300].map((a) => ({ a, at: pt(BOND, a) }));
/** The light from above on the bond: the circle whole, its lower part a little in the shade (the texts come below it). */
const lit = (y: number) => {
  const t = (y + BOND + 40) / (2 * BOND + 80);
  return t <= 0.5 ? 1 - 0.3 * t : 0.85 - (t - 0.5) * 0.86;
};
/** The arc of the bond from one life to the next (the shorter way, clockwise on screen). */
const ARCS = LIVES.map((l, k) => {
  const to = LIVES[(k + 1) % LIVES.length]!;
  return {
    from: l.at,
    to: to.at,
    d: "M" + n(l.at[0]) + " " + n(l.at[1]) + "A" + BOND + " " + BOND + " 0 0 1 " + n(to.at[0]) + " " + n(to.at[1]),
  };
});

/** The legacy: the fluted band, its inner and outer radius, its flutes; the rings of the generations beyond it. */
const BAND_IN = 246;
const BAND_OUT = 272;
const FLUTES = 132;
const flute = (k: number, shift: number) => {
  const a = (360 * (k + shift)) / FLUTES;
  const [x0, y0] = pt(BAND_IN + 1.5, a);
  const [x1, y1] = pt(BAND_OUT - 1.5, a);
  return "M" + n(x0) + " " + n(y0) + "L" + n(x1) + " " + n(y1);
};
const RIDGES = Array.from({ length: FLUTES }, (_, k) => flute(k, 0)).join("");
const GROOVES = Array.from({ length: FLUTES }, (_, k) => flute(k, 0.3)).join("");
const GENERATIONS = [366, 486];

const circle = (r: number) => "M" + -r + " 0A" + r + " " + r + " 0 1 0 " + r + " 0A" + r + " " + r + " 0 1 0 " + -r + " 0Z";

/** The legacy, the farthest plane: the fluted band and the rings of the generations, lit from above, fading below. */
function Legacy({ id }: { id: string }) {
  return (
    <>
      <defs>
        {/* The light from above: the top of every ring in the light, the bottom in the black (never behind the texts below). */}
        <linearGradient id={id + "-lit"} gradientUnits="userSpaceOnUse" x1="-120" y1="-420" x2="80" y2="330">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.62" />
          <stop offset="0.78" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={id + "-light"} maskUnits="userSpaceOnUse" x={LEGACY_VIEW.x} y={LEGACY_VIEW.y} width={LEGACY_VIEW.w} height={LEGACY_VIEW.h}>
          <rect x={LEGACY_VIEW.x} y={LEGACY_VIEW.y} width={LEGACY_VIEW.w} height={LEGACY_VIEW.h} fill={"url(#" + id + "-lit)"} />
        </mask>
        <radialGradient id={id + "-stone"} cx="0" cy="0" r={BAND_OUT} gradientUnits="userSpaceOnUse">
          <stop offset={BAND_IN / BAND_OUT - 0.02} stopColor="rgb(36 24 20)" stopOpacity="0" />
          <stop offset={BAND_IN / BAND_OUT} stopColor="rgb(36 24 20)" stopOpacity="0.55" />
          <stop offset="0.97" stopColor="rgb(24 16 14)" stopOpacity="0.55" />
          <stop offset="1" stopColor="rgb(24 16 14)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g mask={"url(#" + id + "-light)"} fill="none">
        {/* The band: a ring of darker stone, its flutes (a lit ridge, its groove in the shadow beside it), its two edges. */}
        <path d={circle(BAND_OUT) + circle(BAND_IN)} fillRule="evenodd" fill={"url(#" + id + "-stone)"} />
        <path d={GROOVES} stroke="#000" strokeOpacity="0.55" strokeWidth="2.2" />
        <path d={RIDGES} stroke="rgb(236 184 160)" strokeOpacity="0.2" strokeWidth="1.05" strokeLinecap="round" />
        <path d={circle(BAND_IN)} stroke="rgb(240 192 168)" strokeOpacity="0.32" strokeWidth="0.75" />
        <path d={circle(BAND_OUT)} stroke="rgb(240 192 168)" strokeOpacity="0.2" strokeWidth="0.6" />
        <path d={circle(BAND_OUT + 9)} stroke="rgb(240 192 168)" strokeOpacity="0.08" strokeWidth="0.5" />
        {/* The generations: two fainter rings, farther and farther. */}
        {GENERATIONS.map((r, k) => (
          <path key={r} d={circle(r)} stroke="rgb(240 192 168)" strokeOpacity={k === 0 ? 0.1 : 0.055} strokeWidth="0.55" />
        ))}
      </g>
    </>
  );
}

/** The bond: the circle of the family (its six lives are lights of their own, FamilyBondNear). */
function Bond({ id }: { id: string }) {
  return (
    <>
      <defs>
        {ARCS.map((arc, k) => (
          <linearGradient key={k} id={id + "-arc" + k} gradientUnits="userSpaceOnUse" x1={n(arc.from[0])} y1={n(arc.from[1])} x2={n(arc.to[0])} y2={n(arc.to[1])}>
            <stop offset="0" stopColor="rgb(246 204 182)" stopOpacity="0.62" />
            <stop offset="0.5" stopColor="rgb(236 178 152)" stopOpacity="0.2" />
            <stop offset="1" stopColor="rgb(246 204 182)" stopOpacity="0.62" />
          </linearGradient>
        ))}
        <filter id={id + "-soft"} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        {/* The light from above: the circle whole, its lower part a little in the shade (the texts come below it). */}
        <linearGradient id={id + "-lit"} gradientUnits="userSpaceOnUse" x1="0" y1={-BOND - 40} x2="0" y2={BOND + 40}>
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.42" />
        </linearGradient>
        <mask id={id + "-light"} maskUnits="userSpaceOnUse" x={BOND_VIEW.x} y={BOND_VIEW.y} width={BOND_VIEW.w} height={BOND_VIEW.h}>
          <rect x={BOND_VIEW.x} y={BOND_VIEW.y} width={BOND_VIEW.w} height={BOND_VIEW.h} fill={"url(#" + id + "-lit)"} />
        </mask>
      </defs>
      <g mask={"url(#" + id + "-light)"}>
        {/* The glow of the circle, then its fine line: arc after arc, brighter near each life. */}
        <path d={circle(BOND)} fill="none" stroke="rgb(240 186 160)" strokeOpacity="0.07" strokeWidth="7" filter={"url(#" + id + "-soft)"} />
        <g className="fb-arcs" fill="none" strokeWidth="0.8" strokeLinecap="round">
          {ARCS.map((arc, k) => (
            <path key={k} className="fb-arc" d={arc.d} pathLength={1} stroke={"url(#" + id + "-arc" + k + ")"} style={{ "--k": k } as CSSProperties} />
          ))}
        </g>
      </g>
    </>
  );
}

/**
 * The room (in the stage, behind the whole page): one plane, the legacy and the haze together, drifting slowly and answering the
 * mouse. (7/12/2026: one layer for the graphics card instead of a second plane and three drifting veils of their own, each as large
 * as a good part of the screen: on a screen of 2560 or 3840 px the card ran out of room and left out the medallion.)
 */
const PLANES = [{ name: "far", par: "-3,-2", drift: "3" }] as const;

/** The haze: soft veils of warm light in the dark air (place and size in radii of the medallion). */
const HAZE = [
  { x: -2.3, y: -1.6, w: 4.6, h: 2.6, a: 0.05 },
  { x: 1.9, y: 0.9, w: 4.2, h: 2.4, a: 0.04 },
  { x: -0.4, y: 2.6, w: 5.4, h: 2.2, a: 0.03 },
];


/** The room of the family, in the stage of the universe: it stays while the page goes on, and fades into the dark. */
export function FamilyBondStage() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <>
      {PLANES.map((plane) => (
        <div key={plane.name} className="s-plane" data-plane={plane.name} data-par={plane.par} style={{ "--drift": plane.drift } as CSSProperties}>
          <svg className="s-art" viewBox={viewBoxOf(LEGACY_VIEW)} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
            <Legacy id={"fam" + uid} />
          </svg>
          {HAZE.map((h, i) => (
              <i
                key={i}
                className="fb-haze"
                style={
                  {
                    "--hx": h.x,
                    "--hy": h.y,
                    "--hw": h.w,
                    "--hh": h.h,
                    "--a": h.a,
                  } as CSSProperties
                }
              />
          ))}
        </div>
      ))}
      <i className="s-focus" data-scene-focus="" />
    </>
  );
}

/** The bond belongs to the piece: out of the stage, it scrolls with the medallion, and moves a little with it under the mouse. */
export function FamilyBondNear() {
  const id = "fb" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="s-near" data-par="7,5" data-family-bond="">
      <svg className="fb-art" viewBox={viewBoxOf(BOND_VIEW)} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        <Bond id={id} />
      </svg>
      {/* The six lives: soft lights of their own (their breath an opacity, never a new drawing of the whole circle). */}
      {LIVES.map((life, k) => (
        <i key={life.a} className="fb-life" data-life={k} style={{ "--lx": life.at[0] / 100, "--ly": life.at[1] / 100, "--lit": lit(life.at[1]).toFixed(3), "--k": k } as CSSProperties}>
          <i className="fb-on">
            <i className="fb-breath" />
          </i>
        </i>
      ))}
    </div>
  );
}
