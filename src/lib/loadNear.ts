import { useEffect, type RefObject } from "react";

/**
 * The pictures of a section asked for before it arrives (Yoni, 11/12/2026, the home page: « ici, l'univers, il s'affiche pas ;
 * quand je refresh, là il s'affiche »). A lazy picture waits for the browser, which in Safari asks for it late (and, for a decor as
 * tall as its section, placed above it, sometimes never: its box was out of the section that clips it). When the section comes
 * within one and a half screens, its lazy pictures load at once, so each one is there, drawn, when its section shows.
 * (12/12/2026, measured online in Safari: a visitor who scrolls fast reaches a world a second before its decor has arrived, a black
 * moment) Also once the page is loaded and the browser idle (the opening shown first): every such picture asked for in the
 * background, so the decors are there long before the visitor reaches them.
 */
export function useLoadNear(ref: RefObject<HTMLElement | null>, margin = "150% 0px 150% 0px"): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const now = () => el.querySelectorAll<HTMLImageElement>("img[loading='lazy']").forEach((img) => (img.loading = "eager"));
    if (typeof IntersectionObserver === "undefined") {
      now();
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        now();
        io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    let idle = 0;
    let timer = 0;
    const later = () => {
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(now, { timeout: 2500 });
        else now();
      }, 1200);
    };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener("load", later);
      window.clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, [ref, margin]);
}
