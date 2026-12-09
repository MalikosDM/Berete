/**
 * The pixels of a canvas of the decor of a piece (its depth, src/components/universe/depth.ts; its effects,
 * src/components/universe/fx.ts) (09/12/2026, Malik: on a 4K screen, the medallion of Eljero Elia was not drawn at all, the
 * decor in bands). They are never more than on a Retina screen of 1920 px (1.5 canvas pixels for one point, a window a little
 * taller included: about 5.8 million), where every page is drawn whole: on a 4K screen or a 5K iMac the two canvases asked
 * nearly twice as many, beyond the memory the graphics card of some computers gives a page, and whole squares of the page, the
 * jewel included, were left undrawn. Nothing is lost: the pictures of the decor are softer than the canvas anyway.
 */
export const CANVAS_MAX_PIXELS = 5_800_000;

/** Canvas pixels for one point of the screen: `dprMax` at most, and never more than CANVAS_MAX_PIXELS in all. */
export function canvasRatio(cssWidth: number, cssHeight: number, dprMax: number): number {
  const dpr = Math.min(window.devicePixelRatio || 1, dprMax);
  const area = Math.max(1, cssWidth) * Math.max(1, cssHeight);
  return area * dpr * dpr > CANVAS_MAX_PIXELS ? Math.sqrt(CANVAS_MAX_PIXELS / area) : dpr;
}
