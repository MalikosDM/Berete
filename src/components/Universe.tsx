import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useBrandWatermark } from "@/lib/brandmark";
import { createPortal } from "react-dom";
import { BACKDROPS, THEME_FONTS, isCodeScene, type BackdropSpot, type ResolvedTheme, type ThemeFontSpec } from "@/data/themes";
import Monogram from "@/components/Monogram";
import { SceneNear, SceneStage } from "@/components/universe/CodeScene";
import { afterLoad } from "@/lib/idle";
import { ROOM_PHONE, ROOM_TABLET } from "@/lib/rooms";

/** (Evening of 13/12/2026) The 4:3 room of Yoni on a tablet whose words come under the piece (upright); held flat, the words beside
 *  it, the wide room, which can slide to keep the piece clear of them. */
const STAGE_TABLET = ROOM_TABLET + " and (max-width: 63.99rem)";
// The returns of Yoni of 10/12/2026: the blue neon of the Genki Dama, the Genkidama of 20/11 under the menu.
import "@/styles/universe-1112.css";
// (Evening of 13/12/2026) The rooms of Yoni: the image as he made it, the piece posed on its podium.
import "@/styles/stage-1312.css";

/*
 * The universe of a piece: the world the visitor enters (src/data/themes.ts), behind the content and never over it.
 *   - The stage (sticky, one screen high): the deep base, the full-screen backdrop (an AI background, else a procedural
 *     composition), a light laid on the image (the sphere of the Genkidama, the moon), the light, the texture, a
 *     watermark, the smoke (drifting or rising) or the twenty stars, the canvas of the effects
 *     (src/components/universe/fx.ts, loaded after the content) and the veil that keeps the texts readable.
 *   - The entrance: 1 to 2 seconds of cinema the first time the page opens in a visit, drawn by the style sheet
 *     (src/index.css, "[data-entering]") so that it starts with the page itself; never again on a return, never over
 *     the texts (they are readable at once), nothing at all when the visitor asks for reduced motion.
 *   - During the scroll the backdrop goes back into the depth, and the effects answer the speed of the scroll.
 * Nothing here has a size of its own: no layout shift.
 */

const SEEN_KEY = "berete:universes";

/** The particles of the CSS bursts of the entrances, always at the same places (the server and the browser draw the same page). */
const BURST: { a: number; d: number; s: number; t: number }[] = Array.from({ length: 14 }, (_, i) => ({
  a: (i * 360) / 14 + ((i * 37) % 19),
  d: 22 + ((i * 53) % 30),
  s: 0.7 + ((i * 29) % 7) / 10,
  t: (i % 5) * 0.05,
}));

/** The twenty stars of Inter Milan, on an arc above the ring. */
const TWENTY = Array.from({ length: 20 }, (_, i) => {
  const a = Math.PI * (1.08 - (i / 19) * 1.16);
  return { x: 50 + Math.cos(a) * 48, y: 62 - Math.sin(a) * 54 };
});

/**
 * The numbers of a spot of an AI background (scripts/universe-media.mjs), by kind, as CSS variables (src/index.css,
 * ".u-spot"): x, y its place (shares of the width and of the height of the image), r a radius (share of the width), w and
 * h a width (share of the width) and a height (share of the height), a an angle (degrees).
 *   glow: a light that breathes (a projector, a lamp, the sun, a fire); star: a star that twinkles (seq: they light up one
 *   after the other, the constellation of N14); flame: a candle flame; wisp: the smoke of a candle; spin and swing: a
 *   reflection that turns on a wheel, or swings on the balance of a watch; cone: the light of a projector (a: its tilt);
 *   beam: a stadium light bar that sways; rays: shafts of light through a window (w: their length, a: their tilt);
 *   ripples: the reflections of wet pavements; heat: the air over a fire; folds: a curtain that barely moves; sails: the
 *   sails of a windmill turning slowly (r: their length; the painted ones are removed from the image); eye: an eye of a
 *   mask that glows now and then (the two eyes of one mask share their number i); flash: lightning lighting up a cloud.
 */
const SPOT_PARAMS: Record<string, string[]> = {
  glow: ["x", "y", "r"],
  star: ["x", "y", "r"],
  flame: ["x", "y", "r"],
  wisp: ["x", "y", "r"],
  spin: ["x", "y", "r"],
  swing: ["x", "y", "r"],
  sails: ["x", "y", "r"],
  eye: ["x", "y", "r"],
  flash: ["x", "y", "r"],
  cone: ["x", "y", "w", "h", "a"],
  beam: ["x", "y", "w", "h"],
  rays: ["x", "y", "w", "a"],
  link: ["x", "y", "w", "a"],
  ripples: ["x", "y", "w", "h"],
  heat: ["x", "y", "w", "h"],
  folds: ["x", "y", "w", "h"],
};
/** The four sails of a windmill: a spar and its lattice each, around the hub (drawn in a square of 200, centre 0). */
function Sails() {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={"rotate(" + a + ")"}>
          <rect x={-2.6} y={-100} width={5.2} height={92} />
          <rect x={2.6} y={-96} width={17} height={70} fillOpacity={0.32} />
          {[-90, -78, -66, -54, -42, -30].map((y) => (
            <rect key={y} x={2.6} y={y} width={17} height={1.6} />
          ))}
          <rect x={18.4} y={-96} width={1.6} height={70} />
        </g>
      ))}
      <circle r={6.5} />
    </svg>
  );
}

/** The inner pieces of a spot (its flame, its puffs of smoke, its shafts, its folds). */
const SPOT_PARTS: Record<string, number> = { flame: 1, wisp: 2, rays: 3, heat: 2, folds: 3 };

/**
 * A crowned universe (the Genki Dama, 28/11/2026): how far the bottom of its sphere comes into the room of the piece (a share of its
 * size: the chain melts into its light), and how large its portrait is drawn on a phone (a share of the screen: the sphere smaller,
 * the piece larger). The same numbers as [data-crown] of src/index.css.
 */
// (1/12/2026, Malik and Yoni: the top of the chain must be seen, never lost in the sphere) The sphere ends a little above the room of
// the piece: a small gap of dark sky between its light and the top of the chain.
export const CROWN_OVERLAP = -0.08;
const CROWN_PHONE = 0.72;

function spotStyle(spot: BackdropSpot, index: number): CSSProperties {
  const style: Record<string, string | number> = { "--i": spot.i ?? index };
  for (const [side, values] of [["d", spot.d], ["m", spot.m]] as const) {
    (SPOT_PARAMS[spot.k] ?? []).forEach((name, n) => {
      if (values && values[n] !== undefined) style["--" + side + name] = values[n]!;
    });
  }
  return style as CSSProperties;
}

function regionStyle(r: { d?: number[]; m?: number[] }): CSSProperties {
  const style: Record<string, number> = {};
  for (const [side, values] of [["d", r.d], ["m", r.m]] as const) {
    if (values) ["x0", "y0", "x1", "y1"].forEach((name, n) => (style["--" + side + name] = values[n]!));
  }
  return style as CSSProperties;
}

/**
 * The width a room of Yoni is drawn at (it covers the screen): as wide as the screen, or as high as it times its proportions when the
 * screen is narrower than the image (an iPad held upright shows the middle of the 16:9 image).
 */
function roomSizes(ratio: number): string {
  return "(max-aspect-ratio: " + Math.round(ratio * 1000) + "/1000) " + Math.ceil(ratio * 100) + "vh, 100vw";
}

/**
 * The edge of the words of the opening towards the piece (the right in a language read from the left, else the left), in px of the
 * window: their lines as drawn (a line of text, never its whole column) and their buttons.
 */
function wordsEdge(intro: HTMLElement | null | undefined): number | null {
  if (!intro) return null;
  const rtl = document.documentElement.dir === "rtl";
  let edge: number | null = null;
  const take = (r: DOMRect) => {
    if (r.width <= 0 || r.height <= 0) return;
    const x = rtl ? r.left : r.right;
    edge = edge === null ? x : rtl ? Math.min(edge, x) : Math.max(edge, x);
  };
  const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) take(r);
  }
  for (const b of intro.querySelectorAll<HTMLElement>("a[data-cta], a.btn-primary, a.btn-secondary, a[href^='https://wa.me/']")) take(b.getBoundingClientRect());
  return edge;
}

/** The signs of the universes on the page: off since 24/11/2026. */
const SHOW_MARKS = false;

/** A Japanese or Chinese glyph: the watermark takes the brush font. */
const isBrush = (mark: string) => [...mark].some((c) => (c.codePointAt(0) ?? 0) >= 0x3040 && (c.codePointAt(0) ?? 0) <= 0x9fff);

/** The CSS variables and attributes of a universe, for the page that holds it (its title takes the typography). */
export function universeProps(theme: ResolvedTheme): { style: CSSProperties; "data-font": string; "data-u-neon"?: string } {
  // The title of the piece in the typography of its universe (Yoni, 26/11/2026: « ça ajoute à l'univers »: Dragon Ball, the
  // gothic of Stuttgart, the gold of the champions…); every other title stays in the font of the house.
  const f = (THEME_FONTS[theme.font] ?? THEME_FONTS.maison) as ThemeFontSpec;
  const style = {
    "--u-base": theme.base,
    "--u-tint": theme.tint,
    "--u-glow": theme.glow,
    "--u-font-family": f.family ? '"' + f.family + '", var(--font-display)' : "var(--font-display)",
    "--u-font-weight": String(f.weight),
    "--u-font-style": f.italic ? "italic" : "normal",
    // Every name of a piece in capitals, whatever the letters of its universe (28/11/2026: « Rose Cuban Chain 14 mm » beside
    // « ROSE CUBAN CHAIN 20 MM »); the capitals Yoni wants kept (« AngeL ») stay (src/lib/pieceName.tsx).
    "--u-font-case": "uppercase",
    "--u-font-tracking": f.tracking,
    "--u-font-scale": String(f.scale),
  } as CSSProperties;
  // (10/12/2026, Yoni) The title of a world of the Genkidama in blue neon (src/styles/universe-1112.css).
  const neon = theme.effects.includes("genkidama") ? { "data-u-neon": "" } : {};
  return { style, "data-font": theme.font, ...neon };
}

/**
 * The entrance plays once per piece and per visit: the page is written with `data-entering` (the server cannot know),
 * and on a return the attribute goes before the first paint.
 */
function useEntrance(ref: React.RefObject<HTMLElement | null>, slug: string | undefined) {
  useLayoutEffect(() => {
    const page = ref.current?.closest<HTMLElement>("[data-entering]");
    if (!page || !slug) return undefined;
    let seen: string[] = [];
    try {
      seen = JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]") as string[];
    } catch {
      /* private browsing: the entrance plays */
    }
    if (seen.includes(slug)) {
      page.removeAttribute("data-entering");
      return undefined;
    }
    try {
      sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen, slug].slice(-60)));
    } catch {
      /* nothing to remember */
    }
    // Its time starts once the intro of the house has left (the first page of a visit), else at once.
    let timer = 0;
    const play = () => {
      // (Its cinema shortened to 55 % on 28/11/2026: the page is read sooner.)
      timer = window.setTimeout(() => page.removeAttribute("data-entering"), 1450);
    };
    if (document.documentElement.hasAttribute("data-intro")) window.addEventListener("berete:intro-done", play, { once: true });
    else play();
    return () => {
      window.removeEventListener("berete:intro-done", play);
      window.clearTimeout(timer);
    };
  }, [ref, slug]);
}

type Fx = { stop: () => void; impact: (x: number, y: number) => void };

/**
 * preview: the admin (a small frame, nothing moves). fixed: the world behind another layer that covers the screen (a story
 * of the piece, src/components/stories/StoryViewer.tsx): the whole screen, no entrance, the effects without the scroll.
 */
export default function Universe({ theme, slug, preview = false, fixed = false }: { theme: ResolvedTheme; slug?: string; preview?: boolean; fixed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<Fx | null>(null);
  // The name BERETE in its background (src/lib/site.ts, BRAND_WATERMARK).
  const watermark = useBrandWatermark();
  const [impact, setImpact] = useState<{ x: number; y: number; key: number } | null>(null);
  const effects = theme.effects;
  const backdrop = theme.backdrop ? BACKDROPS[theme.backdrop] : undefined;
  // A world drawn in code (27/11/2026): no image, its planes under the piece (src/components/universe/CodeScene.tsx).
  const scene = isCodeScene(theme.backdrop) ? theme.backdrop : null;
  const uploaded = theme.backdrop && !backdrop && !scene ? theme.backdrop : "";
  // A sequence (the night of Losene Keita): its images one after the other, each with its own lights; else the image.
  const sequence = backdrop?.sequence?.filter((id) => BACKDROPS[id]) ?? null;
  const frames = sequence ? sequence.map((id) => ({ id, b: BACKDROPS[id]! })) : backdrop ? [{ id: theme.backdrop, b: backdrop }] : [];
  const [active, setActive] = useState(0);
  // The other images of a sequence load once the page is there (the first one alone before).
  const [allFrames, setAllFrames] = useState(false);
  const canvasEffects = effects.filter((e) =>
    ["dust", "embers", "glints", "lightning", "speedlines", "butterflies", "confetti", "gold-confetti", "petals", "maple", "feathers", "stars", "genkidama", "flashes", "serpent", "fireflies", "sparks", "light-lines", "prism", "dew", "beam-dust", "drops", "void", "fireworks", "water", "city"].includes(e),
  );
  // The lights of the image that come alive, and the places where some effects of the canvas happen.
  const frameSpots = frames.map((f) => (effects.includes("scene") ? (f.b.spots ?? []) : []));
  const frameRegions = frames.map((f) => f.b.regions ?? {});
  const hasSpots = frameSpots.some((l) => l.length > 0) || frameRegions.some((r) => Object.keys(r).length > 0);
  // A light laid on the image: the sphere of the Genkidama (its glow, and where the particles of light go), else the moon
  // of the backdrop, shining barely.
  const genkidama = Boolean(backdrop?.core && effects.includes("genkidama"));
  // The endless space of The Hand: the same sphere, its light breathing slowly, rings rippling from it, lines rushing to it.
  const infinite = !genkidama && Boolean(backdrop?.core && effects.includes("void"));
  const moon = !genkidama && !infinite && Boolean(backdrop?.moon && effects.includes("moon"));
  const core = genkidama || infinite ? backdrop!.core! : moon ? backdrop!.moon! : null;
  const mobileCore = (genkidama || infinite ? backdrop?.mobileCore : backdrop?.mobileMoon) ?? core;
  const fxKey = canvasEffects.join(" ") + "|" + theme.glow + "|" + theme.preset;
  // (Evening of 13/12/2026, Yoni) A room of his: the image fills the screen as he made it, the piece posed on its podium by the page
  // (src/components/universe/StagePiece.tsx), never merged into the image.
  const staged = backdrop?.stage ? backdrop : null;
  // The flag of Bosnia and Herzegovina that ripples (src/components/universe/flag.ts): a small canvas over its place in the image.
  const flagRegion = effects.includes("flag") ? frameRegions[0]?.flag : undefined;
  const flagRef = useRef<HTMLCanvasElement>(null);

  useEntrance(ref, preview || fixed ? undefined : slug);

  // A sequence: each image holds its time, then the next one comes in a slow fade; it waits deep in the page and while the
  // page is hidden. Asked for less motion: the last image (the celebration), still. The admin shows the first one.
  const seqLength = sequence?.length ?? 0;
  const hold = (backdrop?.hold ?? 8) * 1000;
  useEffect(() => {
    if (seqLength < 2 || preview) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Known only in the browser (the page written by the server shows the first image).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAllFrames(true);
      setActive(seqLength - 1);
      return undefined;
    }
    let timer = 0;
    const cancel = afterLoad(
      () => {
        setAllFrames(true);
        timer = window.setInterval(() => {
          if (document.hidden || ref.current?.hasAttribute("data-deep")) return;
          setActive((a) => (a + 1) % seqLength);
        }, hold);
      },
      { delay: 400 },
    );
    return () => {
      cancel();
      window.clearInterval(timer);
    };
  }, [seqLength, hold, preview]);

  // The universes fall the same on every screen (25/11/2026): the image is placed so that its anchor (where the piece stands in
  // the picture: between the two spheres of The Hand, under the sphere of the Genkidama) is under the centre of the piece,
  // whatever the size of the window — the cover of the image computed from the piece, not from the window. The light laid on
  // the image (the sphere, the moon) and its lights follow it (the same box).
  useLayoutEffect(() => {
    const el = ref.current;
    if (preview || fixed || !el || !backdrop) return undefined;
    const stage = el.querySelector<HTMLElement>(".universe-stage");
    const cover = el.closest("article")?.querySelector<HTMLElement>("[data-piece-cover]");
    if (!stage || !cover) return undefined;
    // A room of Yoni takes its image as the rooms of the home page do (src/lib/rooms.ts): 9:16 on a phone held upright only.
    const portrait = window.matchMedia(backdrop.stage ? ROOM_PHONE : "(max-aspect-ratio: 4/5)");
    // (13/12/2026) A background with its own image for an iPad held flat (The Safi Link: 4:3, "<id>-t-<w>").
    const flatTablet = window.matchMedia(backdrop.stage ? STAGE_TABLET : "(max-aspect-ratio: 29/20)");
    const large = window.matchMedia("(min-width: 64rem)");
    const placeStage = () => {
      // (Evening of 13/12/2026) The image covers the screen as Yoni made it (centred); the piece stands on its podium: its foot on
      // the point measured in the image (scripts/universe-media.mjs, stage), its visible height the share of the image measured on
      // his render. On a computer the room moves to the right only if the piece would touch the column of the words; the piece is
      // never under the menu, never wider than a phone.
      const st = backdrop.stage!;
      const tall = portrait.matches;
      const mid = !tall && Boolean(backdrop.tabletWidths?.length && backdrop.tabletRatio) && flatTablet.matches;
      const ratio = tall ? 9 / 16 : mid ? backdrop.tabletRatio! : backdrop.ratio;
      const [fx, fy, fk] = tall ? st.m : mid ? (st.t ?? st.d) : st.d;
      const lg = large.matches;
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const u = el.getBoundingClientRect();
      const c = cover.getBoundingClientRect();
      const menu = Math.max(0, (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) - (u.top + window.scrollY));
      let w = Math.max(sw, sh * ratio);
      let h = w / ratio;
      let left = (sw - w) / 2;
      let top = (sh - h) / 2;
      // The foot of the piece never at the very bottom of a very wide screen (the image cut above and below).
      if (top + fy * h > sh * 0.92) top = Math.max(sh - h, sh * 0.92 - fy * h);
      // (14/12/2026, Yoni: « agrandis bien la pièce ») A piece taller than the screen leaves it under the menu (st.low): the room
      // grows a little beyond its cover, its foot brought down to `low` of the screen, so that the piece takes more of its height;
      // the piece keeps its size of the covering room (h0) and a clear space under the menu (gap), never reaching it.
      const h0 = h;
      const gap = st.low ? Math.max(10, sh * 0.035) : 10;
      if (st.low && fk * h0 > top + fy * h - menu - gap) {
        const F = sh * st.low;
        const s = Math.max(1, F / (fy * h), (sh - F) / ((1 - fy) * h));
        w *= s;
        h *= s;
        left = (sw - w) / 2;
        top = Math.min(0, Math.max(sh - h, F - fy * h));
      }
      const [bl, bt, br, bb] = st.box;
      let vh = fk * h0;
      let footY = top + fy * h;
      vh = Math.min(vh, footY - menu - gap);
      if (!lg) vh = Math.min(vh, ((0.9 * sw) / (br - bl)) * st.ratio * (bb - bt));
      const pad = Math.max(12, sw * 0.04);
      const rtl = document.documentElement.dir === "rtl";
      // The words (their lines and their buttons as drawn, not their column), on a computer: the piece keeps some air from them.
      const edge = lg ? wordsEdge(el.closest("article")?.querySelector<HTMLElement>("[data-piece-intro]")) : null;
      // The room the piece may take, across: from the words (plus some air) to the edge of the screen.
      const lo = edge === null ? pad : rtl ? pad : edge - u.left + 28;
      const hi = edge === null ? sw - pad : rtl ? edge - u.left - 28 : sw - pad;
      const half = () => ((br - bl) * (vh / (bb - bt)) / st.ratio) / 2;
      // The room slides (never showing its edges) until the piece is whole and clear of the words; if it cannot, the piece is drawn
      // a little smaller on its foot (never under 0.6).
      const slide = () => {
        const cx = left + fx * w;
        const k = half();
        const want = hi - lo >= 2 * k ? Math.min(hi - k, Math.max(lo + k, cx)) : (lo + hi) / 2;
        left = Math.min(0, Math.max(sw - w, left + (want - cx)));
      };
      slide();
      {
        const cx = left + fx * w;
        const room = Math.min(cx - lo, hi - cx);
        const k = half();
        if (room < k) {
          vh = Math.max(vh * 0.6, vh * (Math.max(0, room) / k));
          slide();
        }
      }
      footY = top + fy * h;
      const footX = left + fx * w;
      const fh = vh / (bb - bt);
      const fw = fh / st.ratio;
      const fileL = footX - ((bl + br) / 2) * fw;
      const fileT = footY - bb * fh;
      const ox = c.left - u.left;
      const oy = c.top - u.top;
      el.style.setProperty("--u-img-w", w.toFixed(1) + "px");
      el.style.setProperty("--u-img-l", left.toFixed(1) + "px");
      el.style.setProperty("--u-img-t", top.toFixed(1) + "px");
      el.style.setProperty("--u-img-ratio", String(ratio));
      const format = tall ? "tall" : mid ? "mid" : "wide";
      el.setAttribute("data-anchored", tall ? "tall" : "wide");
      el.setAttribute("data-stage", format);
      // The effects of a phone stay above the words (the foot of the piece).
      el.style.setProperty("--fx-cut", Math.min(96, Math.max(40, (footY / sh) * 100)).toFixed(1) + "%");
      cover.setAttribute("data-stage", format);
      cover.style.setProperty("--sp-l", (fileL - ox).toFixed(1) + "px");
      cover.style.setProperty("--sp-t", (fileT - oy).toFixed(1) + "px");
      cover.style.setProperty("--sp-w", fw.toFixed(1) + "px");
      cover.style.setProperty("--sp-h", fh.toFixed(1) + "px");
      // Below the computer, the words come after the room of the piece (its reflection, a little air).
      if (!lg) cover.style.setProperty("--stage-cover-h", Math.max(200, footY - oy + (st.reflect ? 0.14 * vh : 0) + 18).toFixed(1) + "px");
      else cover.style.removeProperty("--stage-cover-h");
    };
    const place = () => {
      if (backdrop.stage) return placeStage();
      const tall = portrait.matches;
      const mid = !tall && Boolean(backdrop.tabletWidths?.length && backdrop.tabletRatio) && flatTablet.matches;
      const ratio = tall ? 9 / 16 : mid ? backdrop.tabletRatio! : backdrop.ratio;
      const phoneOf = backdrop.mobileFrom ? (BACKDROPS[backdrop.mobileFrom] ?? backdrop) : backdrop;
      const [ax, ay] = (tall ? (backdrop.mobileFrom ? (backdrop.mobileFromAnchor ?? phoneOf.mobileAnchor) : phoneOf.mobileAnchor) : mid ? (backdrop.tabletAnchor ?? backdrop.anchor) : backdrop.anchor) ?? (tall ? [0.5, 0.42] : [backdrop.focusX, backdrop.focusY]);
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const u = el.getBoundingClientRect();
      const c = cover.getBoundingClientRect();
      const cs = getComputedStyle(cover);
      const pl = parseFloat(cs.paddingLeft) || 0;
      const pr = parseFloat(cs.paddingRight) || 0;
      const pt = parseFloat(cs.paddingTop) || 0;
      const pb = parseFloat(cs.paddingBottom) || 0;
      // The centre of the piece in the stage (the stage is at the top of the page when the page is at its top).
      const px = c.left - u.left + pl + (c.width - pl - pr) / 2;
      const py = Math.min(sh, c.top - u.top + pt + (c.height - pt - pb) / 2);
      const a = Math.min(0.98, Math.max(0.02, ax));
      const b = Math.min(0.98, Math.max(0.02, ay));
      // As small as it can be while covering the whole screen with its anchor on the piece (never more than three times).
      const base = Math.max(sw, sh * ratio);
      const sphere = tall ? backdrop.mobileCore : backdrop.core;
      let w: number;
      let top: number;
      if (backdrop.free) {
        // An image on black (the blue Genkidama, 26/11/2026): its sphere right above the piece, the image moved to the right with
        // it and a little down so that the whole sphere shows under the menu; its edges fade into the black of the page.
        const drop = (tall ? backdrop.drop?.[1] : backdrop.drop?.[0]) ?? 0;
        w = base * (backdrop.crown && tall ? CROWN_PHONE : 1);
        let imgTop = drop * sh;
        // (10/12/2026, Yoni: the Genkidama of 20/11 back) From the bottom of the menu (fixed at the top of the screen): the sphere,
        // cut by the top of its image, seems to rise behind the menu, never hidden under it.
        // (Measured as if the page were at its top: the opening is the top of the page.)
        if (backdrop.underMenu) imgTop += Math.max(0, (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) - (u.top + window.scrollY));
        if (!tall && backdrop.sphereTop && sphere) {
          // (11/12/2026) The sphere sized on the screen under the menu, its top where `gap` puts it (since the morning of 11/12 above
          // the menu: only its lower part shows), the pendant right under it: the cover keeps the same room ([data-sphere-top] of
          // src/index.css). The image is as large as its sphere asks, its edges fading into the black of the page.
          const [share, gap] = backdrop.sphereTop;
          const below = Math.max(0, (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) - (u.top + window.scrollY));
          const area = sh - below;
          const d = share * area;
          w = d / (2 * sphere[2]);
          imgTop = below + gap * area + d / 2 - sphere[1] * (w / ratio);
          el.style.setProperty("--u-img-w", w.toFixed(1) + "px");
          el.style.setProperty("--u-img-l", (px - sphere[0] * w).toFixed(1) + "px");
          el.style.setProperty("--u-img-t", imgTop.toFixed(1) + "px");
          el.style.setProperty("--u-img-ratio", String(ratio));
          el.setAttribute("data-anchored", "wide");
          el.setAttribute("data-free", "");
          el.setAttribute("data-sphere-top", "");
          el.removeAttribute("data-crown");
          return;
        }
        if (tall && backdrop.mobileSphereTop && sphere) {
          // (11/12/2026, morning) On a phone and an upright tablet: the room of the pendant starts just under the menu
          // ([data-sphere-top] of src/index.css); the sphere is sized on that room and its bottom comes down into the top of the
          // chain by its share, so that only its lower part shows under the menu, its top hidden behind it and out of the screen.
          const [k, o] = backdrop.mobileSphereTop;
          const ct = c.top - u.top + pt;
          const d = k * Math.max(0, c.height - pt - pb);
          w = d / (2 * sphere[2]);
          imgTop = ct + o * d - d / 2 - sphere[1] * (w / ratio);
          el.style.setProperty("--u-img-w", w.toFixed(1) + "px");
          el.style.setProperty("--u-img-l", (px - sphere[0] * w).toFixed(1) + "px");
          el.style.setProperty("--u-img-t", imgTop.toFixed(1) + "px");
          el.style.setProperty("--u-img-ratio", String(ratio));
          el.setAttribute("data-anchored", "tall");
          el.setAttribute("data-free", "");
          el.setAttribute("data-sphere-top", "");
          el.removeAttribute("data-crown");
          return;
        }
        el.removeAttribute("data-sphere-top");
        if (backdrop.crown && sphere) {
          // (28/11/2026) The sphere whole under the menu, the piece right under it: the bottom of the sphere a quarter of its size
          // into the room of the piece (the opening keeps it free, [data-crown] of src/index.css).
          const d = 2 * sphere[2] * w;
          imgTop = c.top - u.top + pt + CROWN_OVERLAP * d - d / 2 - sphere[1] * (w / ratio);
        }
        el.style.setProperty("--u-img-w", w.toFixed(1) + "px");
        el.style.setProperty("--u-img-l", (px - a * w).toFixed(1) + "px");
        el.style.setProperty("--u-img-t", imgTop.toFixed(1) + "px");
        el.style.setProperty("--u-img-ratio", String(ratio));
        el.setAttribute("data-anchored", tall ? "tall" : "wide");
        el.setAttribute("data-free", "");
        el.toggleAttribute("data-crown", Boolean(backdrop.crown));
        return;
      }
      if (backdrop.below && sphere) {
        // The sphere of the Genkidama v2 stands right above the piece: the bottom of the sphere on the top of the piece, at every
        // size (its centre and radius: shares of the height and of the width of the image).
        const ct = c.top - u.top + pt;
        const above = sphere[1] / ratio + sphere[2];
        const k = (1 - sphere[1]) / ratio - sphere[2];
        w = Math.min(base * 3, Math.max(base, px / a, (sw - px) / (1 - a), k > 0 ? (sh - ct) / k : 0, ct / Math.max(above, 0.01)));
        top = ct - w * above;
      } else {
        w = Math.min(base * 3, Math.max(base, px / a, (sw - px) / (1 - a), (py / b) * ratio, ((sh - py) / (1 - b)) * ratio));
        top = py - b * (w / ratio);
      }
      const h = w / ratio;
      const left = Math.min(0, Math.max(sw - w, px - a * w));
      top = Math.min(0, Math.max(sh - h, top));
      el.style.setProperty("--u-img-w", w.toFixed(1) + "px");
      el.style.setProperty("--u-img-l", left.toFixed(1) + "px");
      el.style.setProperty("--u-img-t", top.toFixed(1) + "px");
      el.style.setProperty("--u-img-ratio", String(ratio));
      el.setAttribute("data-anchored", tall ? "tall" : "wide");
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(stage);
    ro.observe(cover);
    // A room of Yoni keeps its piece clear of the words: placed again when they change size.
    const words = backdrop.stage ? el.closest("article")?.querySelector<HTMLElement>("[data-piece-intro]") : null;
    if (words) ro.observe(words);
    portrait.addEventListener("change", place);
    flatTablet.addEventListener("change", place);
    large.addEventListener("change", place);
    // The words may change size after the fonts load (the room moves away from them).
    let alive = true;
    void document.fonts?.ready.then(() => alive && place());
    return () => {
      alive = false;
      ro.disconnect();
      portrait.removeEventListener("change", place);
      flatTablet.removeEventListener("change", place);
      large.removeEventListener("change", place);
      el.removeAttribute("data-stage");
      cover.removeAttribute("data-stage");
      el.removeAttribute("data-anchored");
      el.removeAttribute("data-free");
      el.removeAttribute("data-crown");
      el.removeAttribute("data-sphere-top");
    };
  }, [preview, fixed, backdrop]);

  // The depth (25/11/2026): the background in planes that move with the mouse, the jewel a little, the background less and the
  // other way (src/components/universe/depth.ts, its maps by scripts/universe-depth.py). A sequence and the admin keep their
  // flat image; without WebGL, a plain parallax in CSS; nothing with "reduce motion".
  const depthMap = !sequence && !staged && backdrop?.depth ? backdrop.depth : null;
  const depthCanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    // A room of Yoni stays still: its piece stands on its podium.
    if (preview || fixed || !el || !backdrop || sequence || backdrop.stage) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const article = el.closest("article");
    const opening = article?.querySelector("[data-piece-opening]");
    if (!article || !opening) return undefined;
    // The pointer, -1 to 1: the page moves the jewel with it (src/index.css, [data-depth]).
    const move = (p: { x: number; y: number }) => {
      article.style.setProperty("--u-mx", p.x.toFixed(4));
      article.style.setProperty("--u-my", p.y.toFixed(4));
    };
    let handle: { stop: () => void } | null = null;
    let cancelled = false;
    let fallback: (() => void) | null = null;
    const css = () => {
      // Without WebGL: the image moves as one plane, the other way, a little.
      article.setAttribute("data-depth", "css");
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      let frame = 0;
      const target = { x: 0, y: 0 };
      const now = { x: 0, y: 0 };
      const tick = () => {
        now.x += (target.x - now.x) * 0.08;
        now.y += (target.y - now.y) * 0.08;
        move(now);
        frame = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.001 ? requestAnimationFrame(tick) : 0;
      };
      const onPointer = (e: PointerEvent) => {
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
        if (!frame) frame = requestAnimationFrame(tick);
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      fallback = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onPointer);
      };
    };
    const cancel = afterLoad(
      () => {
        const canvas = depthCanvas.current;
        const tall = window.matchMedia("(max-aspect-ratio: 4/5)").matches;
        const phone = tall && backdrop.mobileFrom && BACKDROPS[backdrop.mobileFrom] ? backdrop.mobileFrom : null;
        const id = phone ?? theme.backdrop;
        const of = phone ? BACKDROPS[phone]! : backdrop;
        const v = of.version ? "." + of.version : "";
        const map = phone ? of.depth?.m : depthMap ? (tall ? depthMap.m : depthMap.d) : undefined;
        if (!canvas || !map) return css();
        const image = "/media/universes/" + id + (tall ? "-m-1080" : "-1600") + v + ".webp";
        const depthFile = "/media/universes/" + id + (tall ? "-m-depth." : "-depth.") + map + ".webp";
        void import("./universe/depth")
          .then(async (m) => {
            if (cancelled) return;
            if (!m.canDepth()) return css();
            handle = await m.startDepth(canvas, image, depthFile, { watch: opening, onMove: move, onReady: () => article.setAttribute("data-depth", "gl") });
            if (cancelled) handle?.stop();
            else if (!handle) css();
          })
          .catch(() => css());
      },
      { delay: 500 },
    );
    return () => {
      cancelled = true;
      cancel();
      handle?.stop();
      fallback?.();
      article.removeAttribute("data-depth");
    };
    // depthMap and the backdrop stand for the image.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, fixed, theme.backdrop]);

  // The backdrop goes back into the depth once the opening has passed: the texts below read on a calm ground.
  useEffect(() => {
    if (preview || fixed) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      el.style.setProperty("--u-scroll", String(Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9))).toFixed(3)));
      // Deep in the page (the texts, the photos), the world rests: its slow motions pause (src/index.css), its effects stop.
      el.toggleAttribute("data-deep", window.scrollY > window.innerHeight * 1.1);
      // The piece of the opening rests too (its effect: src/components/universe/JewelFx.tsx).
      el.parentElement?.toggleAttribute("data-deep", window.scrollY > window.innerHeight * 1.1);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [preview, fixed]);

  // The effects: a small module, loaded once the page is there (never before the content), not at all when the visitor
  // asks for reduced motion.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (preview || !canvas || canvasEffects.length === 0) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let cancelled = false;
    const cancel = afterLoad(
      () => {
        void import("./universe/fx").then((m) => {
          if (cancelled) return;
          const coreEl = canvas.parentElement?.querySelector<HTMLElement>(".u-genki-core") ?? null;
          const regionEls = Object.fromEntries([...(canvas.parentElement?.querySelectorAll<HTMLElement>(".u-region") ?? [])].map((r) => [r.dataset.region ?? "", r]));
          fxRef.current = m.startFx(canvas, { effects: canvasEffects, glow: theme.glow, tint: theme.tint, preset: theme.preset, impact: effects.includes("impact") && !fixed, core: coreEl, regions: regionEls, root: canvas.parentElement, fixed });
        })
          // Its file not loaded (the visitor left the page meanwhile, a network cut): the page simply stays without effects.
          .catch(() => undefined);
      },
      { delay: 200, onGesture: true },
    );
    return () => {
      cancelled = true;
      cancel();
      fxRef.current?.stop();
      fxRef.current = null;
    };
    // fxKey stands for the effects and their colours.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, fixed, fxKey]);

  // The flag that ripples (Bosnia and Herzegovina): its own small module, like the effects; nothing when the visitor asks for less
  // motion.
  const flagKey = flagRegion ? JSON.stringify(flagRegion) : "";
  useEffect(() => {
    const canvas = flagRef.current;
    if (preview || fixed || !canvas || !flagKey) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let cancelled = false;
    let handle: { stop: () => void } | null = null;
    const cancel = afterLoad(
      () => {
        void import("./universe/flag")
          .then((m) => {
            const img = ref.current?.querySelector<HTMLImageElement>(".u-backdrop img");
            if (cancelled || !img) return;
            handle = m.startFlag(canvas, img);
          })
          .catch(() => undefined);
      },
      { delay: 300, onGesture: true },
    );
    return () => {
      cancelled = true;
      cancel();
      handle?.stop();
    };
  }, [preview, fixed, flagKey]);

  // The impact: opening a photo strikes like a blow (src/components/HorizontalGallery.tsx sends "universe:impact").
  useEffect(() => {
    if (preview || fixed || !effects.includes("impact")) return undefined;
    const onImpact = (e: Event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      setImpact({ x, y, key: Date.now() });
      fxRef.current?.impact(x, y);
    };
    window.addEventListener("universe:impact", onImpact);
    return () => window.removeEventListener("universe:impact", onImpact);
  }, [preview, fixed, effects]);

  useEffect(() => {
    if (!impact) return undefined;
    const t = window.setTimeout(() => setImpact(null), 700);
    return () => window.clearTimeout(t);
  }, [impact]);

  const vars = {
    "--u-base": theme.base,
    "--u-tint": theme.tint,
    "--u-glow": theme.glow,
    ...(backdrop ? { "--u-ratio": String(backdrop.ratio), "--u-fx": String(backdrop.focusX) } : {}),
  } as CSSProperties;
  // Its files: "<id>-1600.<version>.webp" (a background made since 23/11/2026 carries its version), else "<id>-1600.webp".
  const file = (id: string, kind: string, w: number, ext: string) => "/media/universes/" + id + kind + w + (BACKDROPS[id]?.version ? "." + BACKDROPS[id]!.version : "") + "." + ext;
  const set = (id: string, widths: number[], kind: string, ext: string) => widths.map((w) => file(id, kind, w, ext) + " " + w + "w").join(", ");
  const on = (i: number) => (sequence ? (i === active ? "" : undefined) : undefined);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="universe"
      data-universe={theme.preset}
      data-texture={theme.texture}
      data-light={theme.light}
      data-entrance={theme.entrance}
      data-effects={effects.join(" ")}
      data-backdrop={theme.backdrop || undefined}
      data-staged={staged ? "" : undefined}
      data-preview={preview || fixed ? "" : undefined}
      data-fixed={fixed ? "" : undefined}
      style={vars}
    >
      <div className="universe-stage">
        <div className="u-base" />
        {scene ? <SceneStage kind={scene} still={preview || fixed} /> : null}
        {frames.length > 0 ? (
          frames.map(({ id, b }, i) =>
            i === 0 || allFrames ? (
              <picture key={id} className="u-backdrop" data-frame={sequence ? i : undefined} data-frame-id={sequence ? id : undefined} data-on={on(i)}>
                <source media={b.stage ? ROOM_PHONE : "(max-aspect-ratio: 4/5)"} type="image/avif" srcSet={set(b.mobileFrom ?? id, BACKDROPS[b.mobileFrom ?? id]?.mobileWidths ?? b.mobileWidths, "-m-", "avif")} sizes={b.stage ? "(max-aspect-ratio: 9/16) 57vh, 100vw" : "57vh"} />
                <source media={b.stage ? ROOM_PHONE : "(max-aspect-ratio: 4/5)"} type="image/webp" srcSet={set(b.mobileFrom ?? id, BACKDROPS[b.mobileFrom ?? id]?.mobileWidths ?? b.mobileWidths, "-m-", "webp")} sizes={b.stage ? "(max-aspect-ratio: 9/16) 57vh, 100vw" : "57vh"} />
                {b.tabletWidths?.length ? <source media={b.stage ? STAGE_TABLET : "(max-aspect-ratio: 29/20)"} type="image/avif" srcSet={set(id, b.tabletWidths, "-t-", "avif")} sizes={b.stage ? roomSizes(b.tabletRatio ?? 4 / 3) : "145vw"} /> : null}
                {b.tabletWidths?.length ? <source media={b.stage ? STAGE_TABLET : "(max-aspect-ratio: 29/20)"} type="image/webp" srcSet={set(id, b.tabletWidths, "-t-", "webp")} sizes={b.stage ? roomSizes(b.tabletRatio ?? 4 / 3) : "145vw"} /> : null}
                <source type="image/avif" srcSet={set(id, b.widths, "-", "avif")} sizes={b.stage ? roomSizes(b.ratio) : "145vw"} />
                <img src={file(id, "-", 1600, "webp")} srcSet={set(id, b.widths, "-", "webp")} sizes={b.stage ? roomSizes(b.ratio) : "145vw"} alt="" decoding="async" fetchPriority={b.stage ? "high" : "low"} />
                {/* The same image drawn in depth, over it, once ready (src/components/universe/depth.ts). */}
                {i === 0 && depthMap && !preview && !fixed ? <canvas ref={depthCanvas} className="u-depth" /> : null}
              </picture>
            ) : null,
          )
        ) : uploaded ? (
          <picture className="u-backdrop" data-uploaded="">
            <img src={uploaded} alt="" decoding="async" fetchPriority="low" />
          </picture>
        ) : null}
        {core && mobileCore ? (
          // Laid over the image exactly (src/index.css): the glow of the sphere breathes, the particles go to its heart.
          <div className="u-genki" data-spot={moon ? "moon" : infinite ? "void" : "genkidama"} style={{ "--g-x": core[0], "--g-y": core[1], "--g-r": core[2], "--g-mx": mobileCore[0], "--g-my": mobileCore[1], "--g-mr": mobileCore[2] } as CSSProperties}>
            <div className="u-genki-box">
              {infinite ? [0, 1, 2].map((n) => <span key={n} className="u-void-ring" style={{ "--i": n } as CSSProperties} />) : null}
              {/* (Evening of 13/12/2026) The rim of the sphere of Yoni's Genki Dama: its blue energy pulsing. */}
              {genkidama && backdrop?.rim ? <span className="u-genki-rim" /> : null}
              <span className="u-genki-glow" />
              {genkidama || infinite ? <span className="u-genki-core" /> : null}
            </div>
          </div>
        ) : null}
        {hasSpots ? (
          // Laid over the image exactly, like the sphere above (src/index.css, ".u-spots").
          <div className="u-spots">
            <div className="u-spots-box">
              {frames.map((f, fi) =>
                fi === 0 || allFrames ? (
                  // The lights of each image of a sequence come and go with it; its regions are off meanwhile (data-off).
                  <span key={f.id} className="u-frame" data-frame={sequence ? fi : undefined} data-on={on(fi)}>
                    {frameSpots[fi]!.map((spot, i) => (
                      <span
                        key={i}
                        className="u-spot"
                        data-kind={spot.k}
                        data-tone={spot.tone}
                        data-seq={spot.seq ? "" : undefined}
                        data-desktop={spot.d ? undefined : "none"}
                        data-mobile={spot.m ? undefined : "none"}
                        style={spotStyle(spot, i)}
                      >
                        {spot.k === "sails" ? <Sails /> : Array.from({ length: SPOT_PARTS[spot.k] ?? 0 }, (_, n) => <i key={n} />)}
                      </span>
                    ))}
                    {Object.entries(frameRegions[fi]!).map(([name, r]) => (
                      <i key={name} className="u-region" data-region={name} data-off={sequence && fi !== active ? "" : undefined} data-desktop={r.d ? undefined : "none"} data-mobile={r.m ? undefined : "none"} style={regionStyle(r)} />
                    ))}
                    {fi === 0 && flagRegion && !preview ? <canvas ref={flagRef} className="u-flag" style={regionStyle(flagRegion)} /> : null}
                  </span>
                ) : null,
              )}
            </div>
          </div>
        ) : null}
        <div className="u-light" />
        {effects.includes("gold-light") ? (
          <div className="u-gold">
            <span className="u-gold-sheen" />
          </div>
        ) : null}
        <div className="u-texture" />
        {/* The large signs of the universes (力, OKA, T…) are no longer drawn (24/11/2026): they competed with the piece and
            brought other fonts. Kept in the themes, never shown. */}
        {SHOW_MARKS && theme.mark ? (
          <span className="u-mark" data-brush={isBrush(theme.mark) ? "" : undefined}>
            {theme.mark}
          </span>
        ) : null}
        {effects.includes("smoke") ? (
          <div className="u-smoke">
            <span />
            <span />
            <span />
          </div>
        ) : null}
        {effects.includes("smoke-rise") ? (
          // The smoke of the flares: columns rising slowly from the bottom of the screen, one after the other.
          <div className="u-smoke" data-rise="">
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : null}
        {effects.includes("iridescence") ? <div className="u-iris" /> : null}
        {effects.includes("rain") ? <div className="u-rain" /> : null}
        {effects.includes("twenty-stars") ? (
          <div className="u-twenty">
            {TWENTY.map((s, i) => (
              <span key={i} style={{ left: s.x + "%", top: s.y + "%", "--i": i } as CSSProperties} />
            ))}
          </div>
        ) : null}
        {canvasEffects.length > 0 && !preview ? <canvas ref={canvasRef} className="u-fx" /> : null}
        <div className="u-veil" />
        {/* The monogram BRT of the house in every capsule (24/11/2026, in place of the name BERETE): over the decor and its
            veil (else the veil of a phone hides it), under the whole page, never over a jewel (the universe is behind the
            page). Its setting: BRAND_WATERMARK (src/lib/site.ts). */}
        {preview || fixed || !watermark ? null : <Monogram />}
        {/* The entrance only: hidden once it has played (src/index.css). */}
        <div className="u-entrance">
          <span className="u-flash" />
          <span className="u-shock" />
          <span className="u-curtain">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="u-dark" />
          <span className="u-burst">
            {BURST.map((b, i) => (
              <i key={i} style={{ "--a": b.a + "deg", "--d": b.d + "vmin", "--s": b.s, "--t": b.t + "s" } as CSSProperties} />
            ))}
          </span>
        </div>
      </div>
      {/* The plinth of a world drawn in code: out of the stage, it scrolls with the piece. */}
      {scene ? <SceneNear kind={scene} /> : null}
      {impact && typeof document !== "undefined"
        ? createPortal(<span key={impact.key} aria-hidden="true" className="u-impact" style={{ left: impact.x, top: impact.y, "--u-glow": theme.glow } as CSSProperties} />, document.body)
        : null}
    </div>
  );
}
