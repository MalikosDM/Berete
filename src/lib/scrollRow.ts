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

  // The active item in view (without moving the page itself). At its start when the active item is seen from there (the
  // name of the row first, 19/12/2026: « STONES » was cut to « NES » to centre « Diamond »), else the active item centred.
  // Placed again once the row has its width (a band that opens), as long as no one has scrolled it.
  const touched = useRef(false);
  const place = useRef<() => void>(() => {});
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    touched.current = false;
    place.current = () => {
      if (touched.current || el.clientWidth < 2) return;
      const a = active ? el.querySelector<HTMLElement>(active) : null;
      const c = el.getBoundingClientRect();
      const rtl = getComputedStyle(el).direction === "rtl";
      if (!a) return;
      const r = a.getBoundingClientRect();
      // Where the item lies from the start of the row's content (the row scrolled back to its start).
      const from = rtl ? c.right - r.right + Math.abs(el.scrollLeft) : r.left - c.left + el.scrollLeft;
      if (from + r.width <= el.clientWidth - 24) el.scrollLeft = 0;
      else if (r.left < c.left + 8 || r.right > c.right - 8) el.scrollLeft += r.left + r.width / 2 - (c.left + c.width / 2);
    };
    place.current();
    remark.current();
    const mine = () => {
      touched.current = true;
    };
    el.addEventListener("pointerdown", mine, { passive: true });
    el.addEventListener("wheel", mine, { passive: true });
    el.addEventListener("touchstart", mine, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
      place.current();
      remark.current();
    });
    ro?.observe(el);
    return () => {
      el.removeEventListener("pointerdown", mine);
      el.removeEventListener("wheel", mine);
      el.removeEventListener("touchstart", mine);
      ro?.disconnect();
    };
  }, [active, key]);

  return ref;
}
