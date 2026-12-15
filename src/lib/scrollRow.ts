import { useEffect, useRef } from "react";

/**
 * A row that scrolls sideways (16/12/2026: the four rooms of the client space on a phone, the filters of From the Atelier, the tabs
 * of the admin): it marks itself data-more="right" | "left" | "both" while there is more to see on that side (src/styles/space-1612.css
 * fades that side), and brings its active item into view (`active`: a selector, e.g. '[aria-current="page"]'), whenever `key`
 * changes. Right to left too.
 */
export function useScrollRow<T extends HTMLElement>(active?: string, key?: unknown) {
  const ref = useRef<T>(null);
  const remark = useRef<() => void>(() => {});

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.setAttribute("data-scroll-row", "");
    const mark = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 1) {
        el.removeAttribute("data-more");
        return;
      }
      const x = Math.abs(el.scrollLeft);
      const rtl = getComputedStyle(el).direction === "rtl";
      const atStart = x <= 1;
      const atEnd = x >= max - 1;
      const left = rtl ? !atEnd : !atStart;
      const right = rtl ? !atStart : !atEnd;
      if (left && right) el.setAttribute("data-more", "both");
      else if (right) el.setAttribute("data-more", "right");
      else if (left) el.setAttribute("data-more", "left");
      else el.removeAttribute("data-more");
    };
    mark();
    remark.current = mark;
    el.addEventListener("scroll", mark, { passive: true });
    // Its own size, and the size of what it holds (a label longer in another language, an item added).
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(mark);
    ro?.observe(el);
    for (const child of Array.from(el.children)) ro?.observe(child);
    return () => {
      el.removeEventListener("scroll", mark);
      ro?.disconnect();
      remark.current = () => {};
    };
  }, []);

  // The active item in view (without moving the page itself).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const a = active ? el.querySelector<HTMLElement>(active) : null;
    if (a) {
      const r = a.getBoundingClientRect();
      const c = el.getBoundingClientRect();
      if (r.left < c.left + 8 || r.right > c.right - 8) el.scrollLeft += r.left + r.width / 2 - (c.left + c.width / 2);
    }
    remark.current();
  }, [active, key]);

  return ref;
}
