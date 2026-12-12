import type { CSSProperties } from "react";
import type { MediaItem } from "@/data/types";
import { frameSizes } from "@/lib/responsive";
import "@/styles/piece-1112.css";

/*
 * Photos in their own proportions (Yoni, 10/12/2026: « no black bands, nothing zoomed »): every frame takes the shape of its photo
 * (its width over its height), so the photo fills it whole, never cut, never inside bands of black. In a row, the photos share one
 * height: each takes of the row the share of its ratio (`.ratio-rows` of src/styles/piece-1112.css). A last row with fewer photos
 * keeps the size of a full row (the mean ratio of the photos fills the missing places), centred.
 */

type Sized = Pick<MediaItem, "width" | "height"> | null | undefined;

/** The shape of a photo, width over height (its file says it); else the frame of the house, 4:5. */
export function ratioOf(m: Sized, fallback = 4 / 5): number {
  return m?.width && m?.height ? m.width / m.height : fallback;
}

/** The style of a frame in the shape of its photo. */
export function ratioStyle(m: Sized, fallback?: number): CSSProperties {
  return { "--r": String(ratioOf(m, fallback)) } as CSSProperties;
}

/** The share of each photo in its row of `n`, by its ratio (the rows cut in order). */
function shares(ratios: number[], n: number): number[] {
  const mean = ratios.reduce((a, b) => a + b, 0) / Math.max(1, ratios.length);
  return ratios.map((r, i) => {
    const start = i - (i % n);
    const row = ratios.slice(start, start + n);
    const sum = row.reduce((a, b) => a + b, 0) + (n - row.length) * mean;
    return r / sum;
  });
}

export type RatioCell = {
  /** Its ratio, width over height. */
  r: number;
  /** For its <li>: the variables of `.ratio-rows > *` and its frame (`.ratio-frame`). */
  style: CSSProperties;
  /** Its `sizes`: its share of the row, on a phone (of the screen) and on a computer (of a row `desk` rem wide). */
  sizes: string;
};

/**
 * The cells of a row layout: `phone` photos in a row on a phone, `desktop` on a computer. `desk`: the width of the row on a
 * computer, in rem of 16 px as `sizes` counts them; none: the whole page frame (`frameSizes`, 12/12/2026).
 */
export function ratioRows(items: Sized[], phone = 2, desktop = 4, desk?: number): RatioCell[] {
  const ratios = items.map((m) => ratioOf(m));
  const p = shares(ratios, phone);
  const d = shares(ratios, desktop);
  return ratios.map((r, i) => ({
    r,
    style: { "--r": String(r), "--f": String(p[i]), "--f-lg": String(d[i]) } as CSSProperties,
    sizes: "(max-width: 1023px) " + Math.max(20, Math.round(p[i]! * 96)) + "vw, " + (desk ? Math.max(6, Math.round(d[i]! * desk * 10) / 10) + "rem" : frameSizes(d[i]!)),
  }));
}

/** The variables of the list itself: photos per row and the gaps. */
export function rowsStyle(phone = 2, desktop = 4): CSSProperties {
  return { "--n": String(phone), "--n-lg": String(desktop) } as CSSProperties;
}
