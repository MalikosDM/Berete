import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import { forceMuted, MediaView, posterBehind } from "@/components/Media";
import Reveal from "@/components/Reveal";
import { ratioOf } from "@/components/RatioRows";
import type { MediaItem, Piece } from "@/data/types";
import { Link, useLocale } from "@/i18n";
import { homeText, useHomeTexts } from "@/lib/homeTexts";

/*
 * The shared pieces of the sections of the home page (moved here on 11/12/2026, when « The Mechanism » left the home page for
 * The Atelier: both pages draw it with the same parts).
 */
export type Side = "start" | "end";

/** A photo or a film of a section, with its small title when it has one (a step of the making: « The Sketch »). */
export type Thumb = { item: MediaItem; caption?: string };

/** A film shown by its first image (its poster), as a photo (a poster has no smaller copies: its own file only). */
export const asPhoto = (m: MediaItem): MediaItem => (m.type === "video" && m.poster ? { ...m, type: "image", src: m.poster, width: undefined, height: undefined } : m);

/** A photo of a piece by the name of its file ("p14"), among its photos (in the language of the page). */
export function photoOf(piece: Piece | undefined, file: string): MediaItem | null {
  if (!piece) return null;
  return [piece.cover, ...piece.gallery].find((m) => new RegExp("/" + file + "\\.").test(m.src)) ?? null;
}

/**
 * The real photos beside the words of a section (28/11/2026, Yoni: understand each piece better, with more photos): a small
 * row in the fine frame of the site, each opening full screen among the others (its films there silent, in a loop).
 * (10/12/2026, Yoni: « no black bands, nothing zoomed ») Each frame in the shape of its photo (a film: of its first image), the row
 * sharing one height: each takes of the row the share of its ratio, so no photo is ever cut. `sizes`: the width of the whole row.
 */
/* (12/12/2026, Yoni: « tout aligné ») `rowHeight`: from 1 024 px the row takes this height whatever its photos, each its width from
 * its ratio (src/styles/align-1212.css), so two rows side by side (the two rings of the home page) are the same height. */
export function Thumbs({ items, label, className = "mt-7 max-w-[24rem] lg:mt-6", sizes = "(max-width: 1023px) 90vw, 24rem", rowHeight }: { items: Thumb[]; label: string; className?: string; sizes?: string; rowHeight?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (items.length === 0) return null;
  const ratios = items.map((th) => ratioOf(th.item));
  const sum = ratios.reduce((a, b) => a + b, 0);
  return (
    <>
      <ul data-home-thumbs aria-label={label} data-thumbs-fixed={rowHeight ? "" : undefined} style={rowHeight ? ({ "--th-h": rowHeight } as CSSProperties) : undefined} className={"flex w-full items-start gap-3 text-start " + className}>
        {items.map((th, i) => (
          <li key={th.item.src} data-home-thumb-r={ratios[i]!.toFixed(3)} className="flex min-w-0 flex-col" style={{ flex: ratios[i]!.toFixed(4) + " 1 0%", "--th-r": ratios[i]!.toFixed(4) } as CSSProperties}>
            {/* The button and its photo named alike (its description, else its step, else the section): before the photo loads too.
                Its fine frame drawn outside it (a shadow), never over the photo. */}
            <button type="button" onClick={() => setOpen(i)} data-home-thumb={th.item.src} aria-label={th.item.alt || th.caption || label} style={{ aspectRatio: ratios[i]!.toFixed(4) }} className="group relative block w-full cursor-zoom-in overflow-hidden bg-ink shadow-[0_0_0_1px_rgb(255_255_255/0.1)]">
              <MediaView item={{ ...asPhoto(th.item), onBlack: false }} alt={th.item.alt || th.caption || label} fit="cover" frame={ratios[i]} sizes={shareOf(sizes, ratios[i]! / sum)} className="transition-[filter] duration-500 group-hover:brightness-110" />
            </button>
            {/* Its step in plain words (a capital label broke inside a word on a phone, « Sculptin-g »). */}
            {th.caption ? <p className="mt-2 text-base leading-snug text-mist [text-wrap:balance]">{th.caption}</p> : null}
          </li>
        ))}
      </ul>
      {open !== null ? createPortal(<Lightbox items={items.map((x) => x.item)} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </>
  );
}

/** The `sizes` of one photo of a row: its share of each width of the row ("(max-width: 1023px) 90vw, 24rem" × 0.3). */
function shareOf(sizes: string, share: number): string {
  return sizes
    .split(",")
    .map((part) =>
      part.replace(/(\S+)\s*$/, (len: string) => {
        const m = /^(\d+(?:\.\d+)?)(vw|rem|px)$/.exec(len);
        return m ? Math.max(1, Math.round(Number(m[1]) * share * 10) / 10) + m[2]! : "calc(" + len + " * " + share.toFixed(3) + ")";
      }),
    )
    .join(",");
}

/** A short silent loop: it plays only while it is on screen, never with « reduce motion » (its first image stays). */
export function HomeLoop({ src, poster, label, className = "", data, attrs }: { src: string; poster: string; label: string; className?: string; data?: string; attrs?: Record<string, string> }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    forceMuted(video);
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (e.isIntersecting) {
          if (!video.getAttribute("src")) video.setAttribute("src", src);
          void video.play().catch(() => undefined);
        } else video.pause();
      },
      { threshold: 0.3, rootMargin: "10% 0px" },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, [src]);
  return <video ref={ref} poster={poster} style={posterBehind(poster, "cover")} muted loop playsInline preload="none" aria-label={label} data-home-loop={data ?? ""} {...attrs} className={className} />;
}

/**
 * One section of the home page with one piece (Yoni, 26/11/2026: "the jewel on the right or on the left, and the descriptive
 * writing beside it, instead of empty space here and there"): the piece on one side, in turn left and right ("start" / "end":
 * mirrored in Arabic), its words on the other — its title, a line of the house when there is one, the name of the piece when
 * the title is not it, its short text (src/data/homeTexts.ts), a sentence or two of Yoni's texts, its real photos in a small
 * row (28/11/2026) and its way in. On a phone: the piece, then its words, centred. `after`: what follows under both (the
 * other mechanisms of the house).
 */
export function Feature({ id, data, side, visual, title, heading = "h2", lead, leadClass = "mt-5 text-base leading-relaxed text-bone", name, block, text, more = [], thumbs, links = [], attrs, after, wide = false, bare = false, frame = "wrap" }: { id: string; data: string; side: Side; visual: ReactNode; title: string; heading?: "h1" | "h2"; lead?: string; leadClass?: string; name?: string; block: string; text: string; more?: string[]; thumbs?: ReactNode; links?: { to: string; label: string; attrs?: Record<string, string> }[]; attrs?: Record<string, string>; after?: ReactNode; wide?: boolean; bare?: boolean; frame?: "wrap" | "wrap-wide" }) {
  const H = heading;
  return (
    <section id={id} aria-labelledby={id + "-title"} data-home-story={data} data-home-side={side} {...attrs} className={"scroll-mt-0" + (bare ? "" : " border-t border-white/10")}>
      {/* One screen at most on a computer (28/11/2026: 1280 × 800 included). */}
      {/* `frame` (10/12/2026, Yoni: no empty sides on a large screen): the wide frame of the site for a section that fills it. */}
      <div className={frame + " py-20 lg:py-14"}>
        <div className="grid items-center gap-y-10 lg:grid-cols-2 lg:gap-x-16 xl:gap-x-24">
          {/* The piece against the inner side of its half, toward its words (the empty space, if any, at the edges of the page). */}
          <Reveal className={"w-full " + (side === "end" ? "lg:order-2 lg:*:ms-0 lg:*:me-auto" : "lg:*:ms-auto lg:*:me-0")}>{visual}</Reveal>
          <div data-home-words className={"flex w-full max-w-xl flex-col items-center justify-self-center text-center lg:items-start lg:text-start " + (wide ? "lg:max-w-[38rem] " : "lg:max-w-[30rem] ") + (side === "end" ? "lg:justify-self-end" : "lg:justify-self-start")}>
            <H id={id + "-title"} className={"title-caps tracking-[0.12em] text-white [text-wrap:balance] " + (heading === "h1" ? "t-hero" : "t-title")}>
              {title}
            </H>
            {lead ? <p data-home-lead className={leadClass}>{lead}</p> : null}
            {name ? (
              <>
                <span aria-hidden="true" className="bg-rose-gold mt-8 block h-px w-12 lg:mt-6" />
                <p data-home-piece-name className="title-caps mt-6 text-base lg:mt-4 tracking-[0.08em] text-white [text-wrap:balance] lg:text-[1.0625rem]">
                  {name}
                </p>
              </>
            ) : null}
            {text ? (
              <p data-home-text={block} className={(name ? "mt-3" : "mt-5") + " text-base leading-relaxed text-bone [text-wrap:pretty]"}>
                {text}
              </p>
            ) : null}
            {more.length > 0 ? (
              <p data-home-more={block} className="mt-3 text-base leading-relaxed text-bone [text-wrap:pretty]">
                {more.join(" ")}
              </p>
            ) : null}
            {thumbs}
            {links.length > 0 ? (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 lg:mt-6 lg:justify-start">
                {links.map((l) => (
                  <Link key={l.to} to={l.to} data-cta {...l.attrs} className="btn-secondary">
                    {l.label} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {after}
      </div>
    </section>
  );
}

/** The text beside a piece: the one written in the admin for this block, else the line of the piece, in the page's language. */
export function useBlockText(): (block: string, piece: Piece | undefined) => string {
  const texts = useHomeTexts();
  const locale = useLocale();
  return (block, piece) => homeText(texts, block, locale, piece?.line);
}

