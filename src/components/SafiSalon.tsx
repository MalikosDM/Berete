import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { SALLE, SALLE_PHONE, SALLE_TABLET, type SafiRoom, type SalleFormat } from "@/data/musee";
import JewelFx, { jewelSource } from "@/components/universe/JewelFx";
import { SAFE_LINK_HOME, SAFE_LINK_SLUG } from "@/data/safeLink";
import { Link, useContentText } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { useLoadNear } from "@/lib/loadNear";
import "@/styles/safi-1312.css";

/*
 * The Safi Link on the home page (Yoni, 13/12/2026, his render « da-16.51.21 » and the mock-up of Malik « maquette-safi »): his room
 * of rose gold (scripts/salle-media.mjs: 16:9 on a computer, 4:3 on an iPad, 9:16 on a phone) across the whole screen, the bust of
 * The Safi Link (the same cut-out as in the museum of the opening) standing on its round podium, its foot on the top of the podium,
 * a small shadow under it, about two thirds of the height of the section; its words on the left on a softly darkened part (the same
 * words as before: its name, « The Birth of a Signature. », its way in, now a filled button). On a phone and an iPad held upright
 * the bust above, its words under the podium (src/styles/safi-1312.css).
 * (Evening of 13/12/2026, Yoni, his video 19.19.05) The bust cut straight a little under the necklace (head, neck, the top of the chest:
 * about one and a half times the height of the necklace under it; scripts/salle-media.mjs makes a copy, the cut-out of the museum is
 * never touched), its cut posed on the plateau of the podium as on his render; his room recalibrated, nothing over its colour on a
 * computer; a light of rose gold crossing its chain now and then (src/components/universe/JewelFx.tsx).
 */

const FORMATS: SalleFormat[] = ["wide", "tablet", "phone"];
/**
 * The height of the cut bust, in shares of the height of the image (his render da-16.51.21 on 16:9: about 0.62). (14/12/2026, Yoni, of
 * its page: « plus grand le buste, et les écritures à côté 40 % plus petites ») About a quarter larger here too (a little less on an
 * iPad held flat, where its words beside it need their room); its words keep their size: they are already the size of the words of
 * its page made 40 % smaller (src/styles/stage-1312.css).
 */
const BUST: Record<SalleFormat, number> = { wide: 0.78, tablet: 0.66, phone: 0.45 };
const n = (v: number) => String(Math.round(v * 10000) / 10000);
const srcset = (list: { w: number; src: string }[]) => list.map((s) => s.src + " " + s.w + "w").join(", ");

function formatVars(f: SalleFormat, room: SafiRoom, ratio: number): Record<string, string> {
  const ia = room.width / room.height;
  const k = BUST[f];
  const bw = k / (ia * ratio);
  const p = room.podium;
  return {
    ["--ia-" + f]: n(ia),
    ["--px-" + f]: n(p.x),
    ["--py-" + f]: n(p.y),
    ["--bw-" + f]: n(bw),
    ["--k-" + f]: n(k),
    // Always seen when the words are under the podium: the podium whole, from a little over the bust to its front edge.
    ["--sw-" + f]: n(Math.min(1, p.w + 0.06)),
    ["--sy0-" + f]: n(Math.max(0, p.y - k - 0.04)),
    ["--sy1-" + f]: n(Math.min(1, p.front + 0.015)),
  };
}

export default function SafiSalon() {
  const tc = useContentText();
  const cat = useCatalogue();
  // Its room and its bust asked for before the section arrives (as the other worlds of the home page).
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  useLoadNear(section);
  // The height of its words, for the iPhone and the iPad upright (the words under the podium): the room never under them.
  useLayoutEffect(() => {
    const el = words.current;
    const box = frame.current;
    if (!el || !box || typeof ResizeObserver === "undefined") return;
    const set = () => box.style.setProperty("--cap", el.offsetHeight + "px");
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const piece = cat.pieces.find((p) => p.slug === SAFE_LINK_SLUG);
  const bust = SALLE.safiBust;
  if (!piece || !bust) return null;
  const href = "/pieces/" + piece.slug;
  const room = SALLE.safi;
  const vars = Object.assign({}, ...FORMATS.map((f) => formatVars(f, room[f], bust.ratio)), { "--foot": n(bust.footW), "--br": n(bust.ratio), "--u-glow": "#e8b4a0" }) as CSSProperties;
  const sizes = "(max-aspect-ratio: 7/10) 112vw, (max-aspect-ratio: 1/1) 170vw, (max-aspect-ratio: 29/20) 105vw, 124vw";
  return (
    <section ref={section} id="home-safe-link" aria-labelledby="home-safe-link-title" data-home-story="safe-link" data-home-safe-link="" data-home-full="" data-safi-salon="" className="home-full safi-salon">
      <div ref={frame} data-safi-frame className="safi-frame" style={vars}>
        <div data-safi-world className="safi-world">
          <picture>
            <source media={SALLE_PHONE} type="image/avif" srcSet={srcset(room.phone.avif)} sizes={sizes} />
            <source media={SALLE_PHONE} type="image/webp" srcSet={srcset(room.phone.webp)} sizes={sizes} />
            <source media={SALLE_TABLET} type="image/avif" srcSet={srcset(room.tablet.avif)} sizes={sizes} />
            <source media={SALLE_TABLET} type="image/webp" srcSet={srcset(room.tablet.webp)} sizes={sizes} />
            <source type="image/avif" srcSet={srcset(room.wide.avif)} sizes={sizes} />
            <img
              src={(room.wide.webp.find((f) => f.w === 2560) ?? room.wide.webp.at(-1)!).src}
              srcSet={srcset(room.wide.webp)}
              sizes={sizes}
              alt=""
              width={room.wide.width}
              height={room.wide.height}
              loading="lazy"
              decoding="async"
              data-safi-decor
              className="safi-decor"
            />
          </picture>
          <Link to={href} tabIndex={-1} aria-hidden="true" data-safi-bust={SAFE_LINK_SLUG} data-home-safe-link-photo={bust.src} className="safi-bust">
            <span aria-hidden="true" className="safi-shadow" />
            <img
              src={bust.src}
              srcSet={srcset(bust.webp)}
              sizes="(max-aspect-ratio: 7/10) 80vw, (max-aspect-ratio: 29/20) 70vw, 46vw"
              alt={piece.title}
              width={1280}
              height={Math.round(1280 * bust.ratio)}
              loading="lazy"
              decoding="async"
              draggable={false}
              ref={jewelSource}
              className="safi-bust-img"
            />
            <JewelFx kind="jewel-sheen" />
          </Link>
        </div>
        <div aria-hidden="true" className="safi-shade" />
        <div className="safi-layer wrap">
          <div ref={words} data-home-safe-link-words className="safi-words">
            <h2 id="home-safe-link-title" className="title-caps tracking-[0.12em] t-title text-white [text-wrap:balance]">
              {SAFE_LINK_HOME.title}
            </h2>
            <p data-home-lead className="piece-lead mt-3">{tc(SAFE_LINK_HOME.subtitle)}</p>
            <Link to={href} data-cta data-home-safe-link-cta className="btn-primary mt-7 lg:mt-9">
              {tc(SAFE_LINK_HOME.cta)} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
