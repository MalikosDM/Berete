import { useLayoutEffect, useRef, type ReactNode } from "react";
import { BACKDROPS, resolveTheme } from "@/data/themes";
import { cutoutSrc, cutoutSrcSet, wholeView } from "@/data/showcase";
import type { Piece } from "@/data/types";
import PieceThumb from "@/components/PieceThumb";
import { Link } from "@/i18n";
import { useLoadNear } from "@/lib/loadNear";

/*
 * The world of a piece in a full section of the home page (09/12/2026, Malik: « une section pleine, une section sur le fond au logo
 * BRT »): the decor of its universe, the very image of its page (src/components/Universe.tsx: its files, its anchor), the piece
 * in front as in its opening, its words at the foot over a veil. Light: no effects, no depth canvas; since 11/12/2026 the decor stays
 * still (it moved a little with the scroll: Safari then sometimes left it undrawn).
 */

const file = (id: string, kind: string, w: number, ext: string) => "/media/universes/" + id + kind + w + (BACKDROPS[id]?.version ? "." + BACKDROPS[id]!.version : "") + "." + ext;
const set = (id: string, widths: number[], kind: string, ext: string) => widths.map((w) => file(id, kind, w, ext) + " " + w + "w").join(", ");
const clamp = (x: number) => Math.min(0.98, Math.max(0.02, x));

/**
 * The image placed as on the page of the piece (25/11/2026): its anchor (where the piece stands in the picture) under the centre of
 * the piece, as small as it can be while covering the whole panel (never more than three times). The phone image on a screen held
 * upright, as on the page.
 */
function useAnchored(panel: React.RefObject<HTMLElement | null>, target: React.RefObject<HTMLElement | null>, id: string | undefined) {
  useLayoutEffect(() => {
    const el = panel.current;
    const piece = target.current;
    const b = id ? BACKDROPS[id] : undefined;
    if (!el || !piece || !b) return undefined;
    const portrait = window.matchMedia("(max-aspect-ratio: 4/5)");
    const place = () => {
      const tall = portrait.matches;
      const ratio = tall ? 9 / 16 : b.ratio;
      const phoneOf = b.mobileFrom ? (BACKDROPS[b.mobileFrom] ?? b) : b;
      const [ax, ay] = (tall ? (b.mobileFrom ? (b.mobileFromAnchor ?? phoneOf.mobileAnchor) : phoneOf.mobileAnchor) : b.anchor) ?? (tall ? [0.5, 0.42] : [b.focusX, b.focusY]);
      const r = el.getBoundingClientRect();
      const c = piece.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const sw = r.width;
      const sh = r.height;
      const px = c.left - r.left + c.width / 2;
      const py = c.top - r.top + c.height / 2;
      const a = clamp(ax);
      const bb = clamp(ay);
      const base = Math.max(sw, sh * ratio);
      const w = Math.min(base * 3, Math.max(base, px / a, (sw - px) / (1 - a), (py / bb) * ratio, ((sh - py) / (1 - bb)) * ratio));
      const h = w / ratio;
      el.style.setProperty("--hw-w", w.toFixed(1) + "px");
      el.style.setProperty("--hw-l", Math.min(0, Math.max(sw - w, px - a * w)).toFixed(1) + "px");
      el.style.setProperty("--hw-t", Math.min(0, Math.max(sh - h, py - bb * h)).toFixed(1) + "px");
      el.setAttribute("data-anchored", tall ? "tall" : "wide");
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    ro.observe(piece);
    portrait.addEventListener("change", place);
    return () => {
      ro.disconnect();
      portrait.removeEventListener("change", place);
      el.removeAttribute("data-anchored");
    };
  }, [panel, target, id]);
}

/**
 * One world: the decor of the universe of the piece, the piece in it (its whole cut-out, else its photo on black), its words under
 * it. `words`: its title, its texts, its way in (written by the page, word for word). `layout="side"` (10/12/2026, Yoni: « a lot
 * of black, a lot of the same »): a world as wide as the page, its piece on one side and its words on the other from 1 024 px
 * (`data-home-side` of `data`: "start" or "end", mirrored in Arabic), the piece then its words on a phone.
 */
export default function HomeWorld({ piece, words, data, id: anchor, pieceSizes, layout = "column" }: { piece: Piece; words: ReactNode; data?: Record<string, string>; id?: string; pieceSizes: string; layout?: "column" | "side" }) {
  const panel = useRef<HTMLDivElement>(null);
  const jewel = useRef<HTMLDivElement>(null);
  const theme = resolveTheme(piece.theme);
  // A universe in a sequence (Losene Keita: the KO, the open cage, the celebration) has no image of its own: its first one, the one
  // its page opens on (11/12/2026).
  const named = theme.backdrop && BACKDROPS[theme.backdrop] ? theme.backdrop : undefined;
  const first = named ? BACKDROPS[named]?.sequence?.[0] : undefined;
  const id = first && BACKDROPS[first] ? first : named;
  const b = id ? BACKDROPS[id] : undefined;
  useAnchored(panel, jewel, id);
  useLoadNear(panel);
  const phone = b?.mobileFrom && BACKDROPS[b.mobileFrom] ? b.mobileFrom : id;
  // The width of the decor as drawn: at least the panel (half of a computer screen, the whole width of a phone), as high as it
  // (the screen under the header), and more: its anchor stands under the piece, high in the panel (its words under it), which
  // enlarges it about one and a half times (measured at 1440 × 900: 2 223 px for a panel of 720), and its depth.
  // (10/12/2026, Yoni) A world across the whole width (`layout="side"`): its piece in one half, so its anchor stands a quarter in
  // from an edge and the decor is drawn up to one and a half times the width of the screen (src/styles/home-1112.css).
  const sizes = "(max-aspect-ratio: 4/5) 115vw, " + (layout === "side" ? "max(150vw, calc((100vh - 6rem) * " + ((b?.ratio ?? 1.78) * 1.2).toFixed(2) + "))" : "max(55vw, calc((100vh - 6rem) * " + ((b?.ratio ?? 1.78) * 1.6).toFixed(2) + "))");
  const view = wholeView(piece.slug, piece.showcase);
  const href = "/pieces/" + piece.slug;
  return (
    <div ref={panel} id={anchor} data-home-world={piece.slug} data-home-world-layout={layout} {...data} className="home-world" style={{ backgroundColor: theme.base }}>
      {id && b && phone ? (
        // (11/12/2026, Yoni: « l'univers, il s'affiche pas ; quand je clique dessus, juste avant que ça passe, il s'affichait ») The decor
        // no longer moves with the scroll: Safari did not draw again a picture that arrived inside a layer moved by the scroll (it
        // showed only when the page was captured for the way to the piece). It has its size before it arrives (its box is where it
        // will be drawn, never a line above the section) and is asked for before its section arrives (useLoadNear).
        <div aria-hidden="true" className="home-world-depth">
          <picture className="home-world-decor">
            <source media="(max-aspect-ratio: 4/5)" type="image/avif" srcSet={set(phone, BACKDROPS[phone]?.mobileWidths ?? b.mobileWidths, "-m-", "avif")} sizes={sizes} width={900} height={1600} />
            <source media="(max-aspect-ratio: 4/5)" type="image/webp" srcSet={set(phone, BACKDROPS[phone]?.mobileWidths ?? b.mobileWidths, "-m-", "webp")} sizes={sizes} width={900} height={1600} />
            <source type="image/avif" srcSet={set(id, b.widths, "-", "avif")} sizes={sizes} width={1600} height={Math.round(1600 / b.ratio)} />
            <img src={file(id, "-", 1600, "webp")} srcSet={set(id, b.widths, "-", "webp")} sizes={sizes} alt="" width={1600} height={Math.round(1600 / b.ratio)} loading="lazy" data-home-world-decor={id} />
          </picture>
        </div>
      ) : null}
      {/* The veil: the decor calmer around the piece and dark at the foot, where the words are. */}
      <span aria-hidden="true" className="home-world-veil" />
      <div className="home-world-inner">
        <div ref={jewel} data-home-world-piece className="home-world-piece">
          <span aria-hidden="true" className="home-world-halo" />
          <Link to={href} tabIndex={-1} aria-hidden="true" data-special-ring={piece.slug} className="home-world-link">
            {view ? (
              <img src={cutoutSrc(piece.slug, view, view.widths[1] ?? view.widths[0]!)} srcSet={cutoutSrcSet(piece.slug, view)} sizes={pieceSizes} alt={piece.title} width={view.width} height={view.height} loading="lazy" draggable={false} className="home-world-jewel" />
            ) : (
              <PieceThumb piece={piece} frame={4 / 3} sizes={pieceSizes} />
            )}
          </Link>
        </div>
        <div data-home-words className="home-world-words">
          {words}
        </div>
      </div>
    </div>
  );
}
