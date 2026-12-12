/*
 * The smaller copies of the photos of the site (scripts/media-sizes.mjs makes
 * them: "cover.webp" has "cover.w640.webp" and "cover.w160.webp" when it is
 * wide enough). Given the width a photo takes on screen (`sizes`), the browser
 * downloads the lightest copy that stays sharp. Photos uploaded from /admin
 * have no copies and stay as they are; a missing copy falls back to the photo
 * itself (Img, src/components/Media.tsx).
 */
import { media } from "@/data/sources";

/** The same widths and margin as scripts/media-sizes.mjs. */
const SIZES = [160, 640, 1080];
const MARGIN = 1.25;

/** Common widths on screen, for `sizes`. */
export const SIZES_FOR = {
  /** A photo across the screen on phones, half of it from tablets. */
  half: "(max-width: 767px) 100vw, 50vw",
  /** The jewel of a card in a grid of 1, 2 then 3 columns (inside its margins). */
  grid3: "(max-width: 639px) 80vw, (max-width: 1023px) 40vw, 26vw",
  /** The jewel of a card of the dense grid of the creations: 2, 3, 4 then 6 columns. */
  grid6: "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, (max-width: 1279px) 23vw, 15vw",
  /** A thumbnail of about 6rem. */
  thumb: "96px",
};

/**
 * The `sizes` of a photo that fills a frame of ratio `frame` (width / height, "cover"): a photo wider than its frame is drawn
 * wider than the frame (its sides cut), so the browser must take a copy as wide as the photo drawn, not as the frame
 * (24/11/2026: a landscape photo in a frame of 4:5 was drawn from too small a copy).
 */
export function coverSizes(sizes: string, width: number | undefined, height: number | undefined, frame: number): string {
  if (!width || !height) return sizes;
  const k = width / height / frame;
  if (k <= 1.02) return sizes;
  return scaleSizes(sizes, k);
}

/** A `sizes` multiplied by k (a photo drawn k times as wide as the place it is given). */
export function scaleSizes(sizes: string, k: number): string {
  if (Math.abs(k - 1) < 0.02) return sizes;
  const f = Math.round(k * 100) / 100;
  return sizes
    .split(",")
    .map((part) => {
      const m = /^(\s*(?:\([^)]*\)\s+)?)(.+?)\s*$/.exec(part);
      return m ? m[1] + "calc(" + m[2] + " * " + f + ")" : part;
    })
    .join(",");
}

/**
 * (12/12/2026) The `sizes` on a computer of a photo that takes `share` of the page frame (`wrap`, `src/index.css`): the screen less
 * its two margins (3rem of 15 px) up to the frame, 1 600 px, then 1 760 px from 1 920 px. Since all the pages share the frame of the
 * menu, a grid is wider than the 1 184 px a `sizes` of 18rem or 74rem was written for: on a Retina screen the browser took a copy a
 * little too small (640 px for 682). `gaps`: the px of the gaps of the row, taken out before sharing.
 */
export function frameSizes(share: number, gaps = 0): string {
  const k = Math.round(share * 10000) / 10000;
  const at = (frame: number) => Math.round((frame - 90 - gaps) * k) + "px";
  return "(max-width: 1599px) calc((100vw - " + (90 + gaps) + "px) * " + k + "), (max-width: 1919px) " + at(1600) + ", " + at(1760);
}

/*
 * The `sizes` of a photo on a screen wider than 1 920 px (09/12/2026): there the whole site grows with the screen (src/index.css:
 * the size of the text 15 px up to 1 920 px, 22.5 px at 2 560, 30 px at 3 840), but a `sizes` written in rem or in px does not
 * follow (in `sizes`, a rem is always 16 px): a photo of 18rem drawn 540 px wide in 4K was taken from a copy of 288. So the size
 * the browser would take at 1 920 px is given again, grown as the site grows, for the screens of 1 921 to 2 560 px and beyond:
 * the browser then takes a copy as wide as the photo drawn. A size in vw already grows with the screen: unchanged. Below 1 920 px
 * the browser never reads the added sizes.
 */
const ROOT_MID = "(15px + (100vw - 1920px) * 0.01171875)";
const ROOT_HIGH = "(22.5px + (100vw - 2560px) * 0.005859375)";

function grown(size: string, root: string): string {
  const out = size.replace(/(\d*\.?\d+)(rem|px)\b/g, (_, n: string, unit: string) => "(" + (unit === "rem" ? n : String(Math.round((Number(n) / 15) * 10000) / 10000)) + " * " + root + ")");
  return /^[a-z-]+\(/.test(size.trim()) ? out : "calc(" + out + ")";
}

/** A `sizes` that also follows the site on a screen wider than 1 920 px (see above). */
export function bigSizes(sizes: string | undefined): string | undefined {
  if (!sizes || sizes.includes("1921px")) return sizes;
  const parts = sizes.split(/,(?![^(]*\))/).map((p) => p.trim());
  // The size the browser takes on a screen of 1 921 px: the first part whose condition holds there (only min-width and max-width
  // in px are read; any other condition, and the size is left as it is).
  let size: string | undefined;
  for (const part of parts) {
    const m = /^((?:\([^)]*\)\s*(?:and\s*)?)*)\s*(.*)$/.exec(part);
    if (!m) return sizes;
    const cond = m[1]!.trim();
    if (!cond) {
      size = m[2];
      break;
    }
    const tests = [...cond.matchAll(/\(([^)]*)\)/g)].map((t) => t[1]!.trim());
    let holds = true;
    for (const t of tests) {
      const q = /^(min|max)-width:\s*(\d*\.?\d+)px$/.exec(t);
      if (!q) return sizes;
      const n = Number(q[2]);
      if ((q[1] === "max" && n < 1921) || (q[1] === "min" && n > 1921)) holds = false;
    }
    if (holds) {
      size = m[2];
      break;
    }
  }
  if (!size || !/\d(rem|px)\b/.test(size)) return sizes;
  return "(min-width: 2561px) " + grown(size, ROOT_HIGH) + ", (min-width: 1921px) " + grown(size, ROOT_MID) + ", " + sizes;
}

function sized(src: string, width: number): string {
  return src.replace(/\.webp$/, ".w" + width + ".webp");
}

/**
 * The srcset of a photo of public/media, when it has smaller copies. `width`
 * is the photo's own width (unknown: no copies are offered).
 */
export function srcSetOf(src: string, width: number | undefined): string | undefined {
  if (!width || !src.startsWith("/media/") || src.includes("/frames-") || !src.endsWith(".webp")) return undefined;
  const copies = SIZES.filter((w) => width >= w * MARGIN);
  if (copies.length === 0) return undefined;
  return [...copies.map((w) => sized(src, w) + " " + w + "w"), src + " " + width + "w"].join(", ");
}

/** The width of a story cover (scripts/import-media.mjs makes them 400 px wide). */
const STORY_COVER_WIDTH = 400;

/** The widths of the portraits of the people (photos in their jersey, crops of the stories), by address. */
const PORTRAIT_WIDTHS = new Map<string, number | undefined>([
  ...Object.values(media.players ?? {})
    .flat()
    .map((m): [string, number | undefined] => [m.src, m.width]),
  ...Object.entries(media.stills ?? {})
    .filter(([key]) => key.startsWith("portraits/"))
    .map(([, m]): [string, number | undefined] => [m.src, m.width]),
]);

/** The srcset of a story cover or of the portrait of a person, else none. */
export function coverSrcSet(src: string): string | undefined {
  if (/^\/media\/stories\/[^/]+\/cover\.webp$/.test(src)) return srcSetOf(src, STORY_COVER_WIDTH);
  return srcSetOf(src, PORTRAIT_WIDTHS.get(src));
}
