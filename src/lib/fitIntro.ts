import { useLayoutEffect, useRef } from "react";

/**
 * The words of the opening of a piece on a computer (11/12/2026, Yoni: about 40 % larger, the same on every piece, never over the
 * piece nor out of the screen): src/styles/piece-1112.css draws them large from 1 200 px wide. Only where they would not hold, this
 * makes them a little smaller, measured on the page:
 * - `--title-fit`: a word of the name wider than its column (a long German word, a name kept on one line) → the name alone smaller;
 * - `--fit`: the whole block taller than the room between the menu and the foot of the screen (a long name and three lines under it
 *   on a laptop) → the whole block smaller, in the same proportions.
 * Measured again when the fonts arrive and when the window changes. `key`: the piece and the language of the page.
 */
export function useFitIntro<T extends HTMLElement>(key: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const wide = window.matchMedia("(min-width: 1200px)");
    const fit = () => {
      el.style.removeProperty("--fit");
      el.style.removeProperty("--title-fit");
      if (!wide.matches) return;
      const title = el.querySelector<HTMLElement>("[data-u-title]");
      const inner = el.firstElementChild as HTMLElement | null;
      if (!title || !inner) return;
      let titleFit = 1;
      for (let i = 0; i < 4; i++) {
        const over = title.scrollWidth / Math.max(1, title.clientWidth);
        if (over <= 1.004) break;
        titleFit = (titleFit / over) * 0.985;
        el.style.setProperty("--title-fit", titleFit.toFixed(4));
      }
      // The opening is one screen high: the room is the screen less the margins of the block (never the height of the block
      // itself, which grows with its words).
      const cs = getComputedStyle(el);
      const room = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      let blockFit = 1;
      for (let i = 0; i < 5; i++) {
        const over = inner.getBoundingClientRect().height / Math.max(1, room);
        if (over <= 1) break;
        blockFit = Math.max(0.6, (blockFit / over) * 0.985);
        el.style.setProperty("--fit", blockFit.toFixed(4));
      }
    };
    fit();
    // Again when the window changes (its width or its height), never because of the fitting itself.
    let seen = window.innerWidth + "x" + window.innerHeight;
    const ro = new ResizeObserver(() => {
      const now = window.innerWidth + "x" + window.innerHeight;
      if (now === seen) return;
      seen = now;
      fit();
    });
    ro.observe(el);
    wide.addEventListener("change", fit);
    const fonts = document.fonts;
    fonts?.addEventListener?.("loadingdone", fit);
    void fonts?.ready.then(fit);
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", fit);
      fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [key]);
  return ref;
}
