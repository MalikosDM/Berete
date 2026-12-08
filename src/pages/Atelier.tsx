import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import AtelierChapters from "@/components/AtelierChapters";
import AtelierHero, { ATELIER_SCENE, StationImage, useStationName } from "@/components/AtelierHero";
import AtelierRoom, { type UpNextFilm } from "@/components/AtelierRoom";
import { posterWidth } from "@/components/AtelierPassage";
import BrandIcon from "@/components/BrandIcon";
import { onTrunksPage } from "@/components/BoxSection";
import { Img, MediaView } from "@/components/Media";
import MakingSteps from "@/components/MakingSteps";
import Mechanisms from "@/components/Mechanisms";
import PageIntro from "@/components/PageIntro";
import Reveal from "@/components/Reveal";
import TrunkReveal, { type TrunkPiece } from "@/components/TrunkReveal";
import { filmTime, resolveAtelier, upNextOrder, type ResolvedAtelier } from "@/data/atelier";
import { OLD_ANCHORS, STATION_KEYS, isArriving, isStation, markLeaving, stationHref, stationOf, type StationKey } from "@/data/atelierTour";
import { SettingsGallery } from "@/pages/ArtOfSetting";
import { completeMakingOf, makingSteps } from "@/data/making";
import { BOXES, FEATURED_BOX } from "@/data/pieces";
import { wholeView } from "@/data/showcase";
import { trunkOf } from "@/data/trunks";
import type { Box, Piece } from "@/data/types";
import { Link, Navigate, useI18n, useMadeFor } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { getLenis } from "@/lib/gsap";
import { coverSizes, srcSetOf } from "@/lib/responsive";
import { waLink } from "@/lib/site";

/** The place of each box of the catalogue on the page of the trunks. */
const BOX_ORDER = new Map(BOXES.map((b, i) => [b.slug, i]));

/*
 * The Atelier (08/12/2026, Malik, validated with him: « on entre dans l'atelier, au lieu d'une longue page »): at /atelier its entry,
 * the dark atelier full screen and its five stations (src/components/AtelierHero.tsx); each station a chapter at its own address,
 * /atelier/<station> (src/data/atelierTour.ts), with its words and its images as they were on the long page: Beyond the Expected,
 * The Art of Craftsmanship, Engineering the Extraordinary, The Art of Setting (its twelve techniques keep their pages,
 * /atelier/art-of-setting/<technique>), Every Piece, Its Making-of. The old addresses still arrive: /atelier?piece=<slug> (« Watch
 * the Making Of » of a piece) at the making-of of that piece, /atelier#art-of-setting… at their chapter.
 */
export default function Atelier() {
  const { chapter } = useParams();
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const { path } = useI18n();
  // The old links of the long page: their chapter, in place of the entry (the server sends /atelier?piece=… there already).
  useEffect(() => {
    if (chapter) return;
    const piece = new URLSearchParams(search).get("piece");
    let anchor: string;
    try {
      anchor = decodeURIComponent(hash.slice(1));
    } catch {
      anchor = "";
    }
    if (piece) void navigate(path(stationHref("making-of")) + "?piece=" + encodeURIComponent(piece), { replace: true });
    else if (OLD_ANCHORS[anchor]) void navigate(path(stationHref(OLD_ANCHORS[anchor])), { replace: true });
  }, [chapter, search, hash, navigate, path]);
  if (chapter) return isStation(chapter) ? <AtelierChapter key={chapter} station={chapter} /> : <Navigate to="/atelier" replace />;
  return <AtelierEntry />;
}

/** /atelier: the entry, then the invitation of the house. */
function AtelierEntry() {
  const { t } = useI18n();
  return (
    <div>
      <AtelierHero />
      <section className="relative z-20 border-t border-white/10 bg-ink">
        <Reveal className="wrap flex flex-col items-center py-20 text-center lg:py-24">
          <h2 className="title-caps tracking-[0.12em] max-w-4xl t-title text-white [text-wrap:balance]">{t.atelier.ctaTitle}</h2>
          <p className="mt-5 max-w-xl text-base text-bone">{t.atelier.ctaText}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-x-8">
            <Link to="/contact" data-cta className="btn-primary">
              {t.common.startPiece}
            </Link>
            <Link to="/process" data-cta className="btn-secondary">
              {t.atelier.seeProcess} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

/** A side of a box that scrolls sideways (a row of photos): the swipe of the chapters leaves it to it. */
function scrollsSideways(from: Element | null, root: Element): boolean {
  for (let el = from; el && el !== root; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 2) {
      const o = getComputedStyle(el).overflowX;
      if (o === "auto" || o === "scroll") return true;
    }
  }
  return false;
}

/**
 * One chapter of the atelier, the whole page: the image of its station at the top (where the zoom of the entry ended), a bar always
 * in view under the menu (back to the atelier, the chapter before and after), its words and images, then the way to the next one.
 * Phones and tablets: a swipe to the left or to the right goes to the chapter beside it.
 */
function AtelierChapter({ station }: { station: StationKey }) {
  const { t, path, dir } = useI18n();
  const name = useStationName();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const index = STATION_KEYS.indexOf(station);
  const prev = index > 0 ? STATION_KEYS[index - 1]! : null;
  const next = index < STATION_KEYS.length - 1 ? STATION_KEYS[index + 1]! : null;
  const s = stationOf(station);
  // Arriving from the zoom of the entry: the chapter comes out of the black.
  const [arriving] = useState(() => isArriving(station));
  // Leaving (back to the entry by its button or the browser's): the entry goes back out of this station.
  useLayoutEffect(() => () => markLeaving(station), [station]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    let ok = false;
    const start = (e: TouchEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      ok = e.touches.length === 1 && !!target && !target.closest("input, textarea, select, [data-no-swipe]") && !scrollsSideways(target, el);
      x0 = e.touches[0]?.clientX ?? 0;
      y0 = e.touches[0]?.clientY ?? 0;
      t0 = Date.now();
    };
    const end = (e: TouchEvent) => {
      if (!ok) return;
      ok = false;
      const p = e.changedTouches[0];
      if (!p) return;
      const dx = p.clientX - x0;
      const dy = p.clientY - y0;
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - t0 > 900) return;
      const forward = dir === "rtl" ? dx > 0 : dx < 0;
      const to = forward ? next : prev;
      if (to) void navigate(path(stationHref(to)));
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchend", end, { passive: true });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchend", end);
    };
  }, [dir, navigate, next, path, prev]);

  const content: Record<StationKey, ReactNode> = {
    "beyond-the-expected": <Philosophy />,
    craftsmanship: <AtelierChapters heading="h1" />,
    engineering: <Mechanisms heading="h1" />,
    "art-of-setting": <SettingsGallery heading="h1" />,
    "making-of": <MakingOf />,
  };
  const number = (k: StationKey) => String(STATION_KEYS.indexOf(k) + 1).padStart(2, "0");
  // On a phone or a tablet: 16 px in plain letters (the rule of the site for a link), on one line in every language.
  const step = "inline-flex min-h-12 items-center gap-2 whitespace-nowrap text-[0.75rem] font-medium uppercase tracking-[0.16em] text-bone transition-colors hover:text-rose-light max-lg:text-base max-lg:normal-case max-lg:tracking-[0.02em]";

  return (
    <div ref={rootRef} data-atelier-chapter-view={station} data-arriving={arriving ? "" : undefined} className="atelier-chapter pt-[calc(4rem+1px)] desk:pt-[calc(6.25rem+1px)]">
      <div data-atelier-band={station} className="atelier-band">
        <StationImage station={s} sizes="100vw" priority className="absolute inset-0 h-full w-full object-cover" />
        {/* On a phone the bar keeps only its three buttons: the place of the chapter is said here. */}
        <span aria-hidden="true" className="eyebrow absolute bottom-4 start-5 z-10 tabular-nums sm:hidden">
          {number(station)} / {String(STATION_KEYS.length).padStart(2, "0")}
        </span>
      </div>
      <nav aria-label={t.atelier.tour.stations} data-chapter-nav className="sticky top-[calc(4rem+1px)] z-30 border-y border-white/10 bg-ink/90 backdrop-blur-md desk:top-[calc(6.25rem+1px)]">
        <div className="wrap-wide flex min-h-14 items-center justify-between gap-3">
          <Link to="/atelier" data-atelier-back onClick={() => markLeaving(station)} className={step + " text-white"}>
            <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            {t.atelier.tour.back}
          </Link>
          <div className="flex items-center gap-1 sm:gap-3">
            {prev ? (
              <Link to={stationHref(prev)} data-chapter-prev={prev} aria-label={t.atelier.tour.previous + " · " + name(prev)} title={t.atelier.tour.previous} className={step + " min-w-12 justify-center px-2"}>
                <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                <span className="hidden xl:inline">{name(prev)}</span>
              </Link>
            ) : (
              <span aria-hidden="true" className="inline-flex size-12 items-center justify-center text-white/20">
                <ChevronLeft className="size-5 rtl:-scale-x-100" />
              </span>
            )}
            <span data-chapter-count className="hidden text-[0.75rem] tracking-[0.2em] text-mist tabular-nums sm:inline">
              {number(station)} / {String(STATION_KEYS.length).padStart(2, "0")}
            </span>
            {next ? (
              <Link to={stationHref(next)} data-chapter-next={next} aria-label={t.atelier.tour.next + " · " + name(next)} title={t.atelier.tour.next} className={step + " min-w-12 justify-center px-2"}>
                <span className="hidden xl:inline">{name(next)}</span>
                <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            ) : (
              <span aria-hidden="true" className="inline-flex size-12 items-center justify-center text-white/20">
                <ChevronRight className="size-5 rtl:-scale-x-100" />
              </span>
            )}
          </div>
        </div>
      </nav>
      {content[station]}
      {/* The way on: the next chapter, its image and its name; after the last, back to the atelier. */}
      <div className="relative z-20 border-t border-white/10 bg-ink">
        <div className="wrap-wide py-12 lg:py-16">
          <Link to={next ? stationHref(next) : "/atelier"} data-chapter-onward={next ?? "atelier"} onClick={next ? undefined : () => markLeaving(station)} className="group grid items-center gap-5 sm:grid-cols-[minmax(0,18rem)_1fr] sm:gap-8">
            <span className="relative block aspect-[16/9] overflow-hidden border border-white/10 bg-black">
              {next ? (
                <StationImage station={stationOf(next)} sizes="(max-width: 639px) 92vw, 18rem" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
              ) : ATELIER_SCENE ? (
                <img src={ATELIER_SCENE.decor.webp[0]!.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
              ) : null}
            </span>
            <span>
              <span className="eyebrow block">{next ? number(next) + " · " + t.atelier.tour.next : t.atelier.title}</span>
              <span className="title-caps mt-2 flex items-center gap-3 t-lead tracking-[0.08em] text-white transition-colors group-hover:text-rose-light">
                {next ? name(next) : t.atelier.tour.back}
                <ArrowRight className="size-5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
              </span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Beyond the Expected: the philosophy of the house (Yoni, 23/11/2026; his words of Y copie 2, 07/12/2026). */
function Philosophy() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="philosophy-title" data-philosophy className="relative z-20 bg-ink">
      <div className="wrap-wide grid gap-8 py-16 lg:grid-cols-12 lg:gap-14 lg:py-20">
        <Reveal className="lg:col-span-6">
          {/* One style for every title of section (25/11/2026); the sentence of the house is a quote, in italics, not a title. */}
          <h1 id="philosophy-title" className="title-caps tracking-[0.12em] t-title">{t.atelier.philosophy.eyebrow}</h1>
          <p data-quote className="mt-5 font-display t-lead italic font-light leading-[1.25] text-white [text-wrap:balance]">{t.atelier.philosophy.title}</p>
        </Reveal>
        <Reveal className="lg:col-span-5 lg:col-start-8 lg:self-end" delay={0.1}>
          {t.atelier.philosophy.text.map((p) => (
            <p key={p} className="mt-5 text-base leading-relaxed text-bone first:mt-0">{p}</p>
          ))}
          {/* The sentence of the house (Yoni, Y copie 2: « Phrase signature »). */}
          <p data-philosophy-signature className="piece-lead mt-8 border-t border-white/12 pt-6">{t.atelier.philosophy.signature}</p>
        </Reveal>
      </div>
    </section>
  );
}

/**
 * Every Piece, Its Making-of: the films of the making of every published piece. Coming from the page of a piece (« Watch the Making
 * Of », /atelier/making-of?piece=<slug>): the steps of its making at the top of the chapter, in view, and its film opens at once
 * over the atelier (silent at first); closed, the visitor is on its steps.
 */
function MakingOf() {
  const cat = useCatalogue();
  const madeFor = useMadeFor();
  const [params] = useSearchParams();
  const asked = params.get("piece") ?? "";
  const films = atelierFilms(cat.pieces);
  // The piece whose making is open (its films taken from the catalogue as it is now: the choices of the admin arrive with it).
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const open = openSlug ? (films.find((f) => f.piece.slug === openSlug) ?? null) : null;
  // "Up next" beside the film (27/11/2026): the other making-of films, the closest first (same person, same category, same
  // collection, then the others); one chosen plays in the same room.
  const upNext: UpNextFilm[] = open
    ? upNextOrder(
        open.piece,
        films.map((f) => f.piece),
      ).flatMap((piece) => {
        const f = films.find((x) => x.piece.slug === piece.slug);
        if (!f) return [];
        const { making, poster } = f.atelier;
        return [{ slug: piece.slug, title: piece.title, poster, srcSet: poster ? srcSetOf(poster, posterWidth(making.width, making.height)) : undefined, duration: making.duration }];
      })
    : [];
  const askedOk = asked && films.some((f) => f.piece.slug === asked) ? asked : null;
  const openedAsked = useRef(false);
  useEffect(() => {
    if (!askedOk || openedAsked.current) return;
    openedAsked.current = true;
    // (the film opens once the page is in the browser)
    setOpenSlug(askedOk);
  }, [askedOk]);
  // The steps of the asked piece in view, under the menu and the bar of the chapter (a piece without a film of its making, like
  // the jersey of Noah Okafor, Yoni, Y copie 19, has only them).
  useEffect(() => {
    if (!asked) return undefined;
    const id = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>("[data-atelier-piece]");
      if (!el) return;
      // Where the bar of the chapter stays once the page has moved (its sticky place under the menu), not where it is now.
      const nav = document.querySelector<HTMLElement>("[data-chapter-nav]");
      const bar = nav ? (parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight : 110;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: -(bar + 12), immediate: true, force: true });
      else window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - bar - 12);
    }, 120);
    return () => window.clearTimeout(id);
  }, [asked]);
  return (
    <>
      <AtelierFilms films={films} onOpen={setOpenSlug} asked={asked} heading="h1" />
      {open ? (
        <AtelierRoom
          title={open.piece.title}
          madeFor={madeFor(cat, open.piece)}
          type={open.piece.type}
          slug={open.piece.slug}
          atelier={open.atelier}
          world
          upNext={upNext}
          onPick={setOpenSlug}
          onClose={() => {
            setOpenSlug(null);
          }}
        />
      ) : null}
    </>
  );
}

type AtelierFilm = { piece: Piece; atelier: ResolvedAtelier };

/** Every published piece with its making-of film: its atelier, else its complete making-of (a film of its stories). */
function atelierFilms(pieces: Piece[]): AtelierFilm[] {
  return pieces.flatMap((piece) => {
    if (piece.published === false) return [];
    const atelier = resolveAtelier(piece.slug, piece.atelier);
    if (atelier) return [{ piece, atelier }];
    const complete = completeMakingOf(piece.slug, piece.atelier);
    return complete ? [{ piece, atelier: { making: complete, reveal: null, poster: complete.posters[complete.poster] || complete.posters[0] || "" } }] : [];
  });
}


/* ---------- The making-of of every piece ---------- */

/**
 * The making-of of every published piece that has one (src/data/atelier.ts), as thumbnails: its image, its name, for
 * whom. Each opens the same atelier as its page, full screen, with "Enter the World" towards the piece. The drafts
 * (unpublished) are not in the catalogue of the visitors, so not here.
 */
function AtelierFilms({ films, onOpen, asked, heading = "h2" }: { films: AtelierFilm[]; onOpen: (slug: string) => void; asked: string; heading?: "h1" | "h2" }) {
  const { t } = useI18n();
  const Title = heading;
  const cat = useCatalogue();
  const madeFor = useMadeFor();
  // Coming from the page of a piece (/atelier?piece=<slug>): the steps of its making wait here too, at the top of the section, once
  // its window is closed (they are also at the foot of its page since 28/11/2026).
  const askedPiece = asked ? cat.pieces.find((p) => p.slug === asked && p.published !== false) : undefined;
  const askedFilm = askedPiece ? films.find((f) => f.piece.slug === askedPiece.slug) : undefined;
  const askedBox = askedPiece?.boxSlug ? cat.boxes.find((b) => b.slug === askedPiece.boxSlug) : undefined;
  const askedSteps = askedPiece ? makingSteps(askedPiece, askedBox?.images[0]).length > 0 : false;
  if (films.length === 0 && !askedSteps) return null;
  return (
    <section id="atelier-making-of" aria-labelledby="atelier-films-title" data-atelier-films className="atelier-passage relative z-20 scroll-mt-24 border-t border-white/10 bg-ink">
      {askedPiece && askedSteps ? (
        <div data-atelier-piece={askedPiece.slug}>
          <MakingSteps piece={askedPiece} boxImage={askedBox?.images[0]} title={askedPiece.title} id="atelier-piece-title" />
          {askedFilm ? (
            <div className="wrap-wide pt-8">
              <button type="button" onClick={() => onOpen(askedFilm.piece.slug)} className="inline-flex min-h-12 items-center gap-3 border border-rose-light/70 px-6 text-base font-normal uppercase tracking-[0.14em] text-white transition-colors hover:bg-rose-light hover:text-ink lg:min-h-11 lg:text-[0.75rem]">
                <Play className="size-4 fill-current" aria-hidden="true" /> {t.films.open(askedPiece.title)}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="wrap-wide py-16 lg:py-20">
        <Reveal>
          <p className="eyebrow">{t.films.sectionEyebrow}</p>
          <Title id="atelier-films-title" className="title-caps tracking-[0.12em] mt-4 max-w-4xl t-title leading-[1.1] text-white [text-wrap:balance]">
            {t.films.sectionTitle}
          </Title>
          <p className="mt-4 max-w-xl text-base text-bone">{t.films.sectionLead}</p>
        </Reveal>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-x-6">
          {films.map(({ piece, atelier }) => (
            <li key={piece.slug} data-atelier-film={piece.slug}>
              {/* A button: never hidden by an animation (a keyboard reaches each one). */}
              <button type="button" onClick={() => onOpen(piece.slug)} aria-label={t.films.open(piece.title)} className="group block w-full text-start">
                <span className="relative block aspect-[4/5] overflow-hidden border border-white/10 bg-black">
                  {atelier.poster ? (
                    <Img
                      src={atelier.poster}
                      srcSet={srcSetOf(atelier.poster, posterWidth(atelier.making.width, atelier.making.height))}
                      sizes={coverSizes("(max-width: 767px) 46vw, (max-width: 1279px) 24vw, 18vw", atelier.making.width, atelier.making.height, 4 / 5)}
                      alt={piece.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
                    />
                  ) : null}
                  <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-transparent" />
                  <span aria-hidden="true" className="absolute start-3 bottom-3 inline-flex size-10 items-center justify-center rounded-full border border-white/45 bg-black/50 text-white backdrop-blur-sm transition-colors group-hover:border-rose-light group-hover:text-rose-light">
                    <Play className="size-4 translate-x-px fill-current" />
                  </span>
                  <span aria-hidden="true" className="absolute end-3 bottom-3 bg-black/60 px-2 py-0.5 text-base text-bone tabular-nums lg:text-[0.75rem]">
                    {filmTime(atelier.making.duration)}
                  </span>
                </span>
                <span className="title-caps mt-3 block text-base leading-snug tracking-[0.08em] text-white group-hover:text-rose-light">{piece.title}</span>
                {madeFor(cat, piece) !== t.common.privateCollector ? <span className="mt-1 block text-base text-mist">{t.common.madeFor(madeFor(cat, piece), piece.type)}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Boxes ---------- */

/**
 * The photos of a box, under it (Yoni, 23/11/2026): the box stays as it is (open, if it was opened) while its photos are
 * looked at; "x photos" shows them in a row of thumbnails under the box, each opened full screen with the magnifying glass
 * (src/components/Lightbox.tsx); after them, a discreet "Enter the World" when its piece has its page (never a redirection).
 */
function BoxPhotos({ box, piece, open: boxOpen }: { box: Box; piece: TrunkPiece | null; open: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  return (
    // Its photos first (Yoni, 24/11/2026: his wife did not see there were more photos): one plain button that opens them all,
    // large (its professional photos, then the real photos and films of its handover); the way to its piece then, small,
    // once the box is open.
    <div data-box-gallery={box.slug} className="mt-4 flex flex-col items-start gap-1">
      {box.images.length > 0 ? (
        <button type="button" onClick={() => setOpen(0)} data-box-photos={box.slug} data-cta className="btn-primary">
          {t.boxes.discoverPhotos}
        </button>
      ) : null}
      {piece && boxOpen ? (
        <Link to={"/pieces/" + piece.slug} data-box-enter={piece.slug} data-trunk-piece={piece.slug} data-cta className="btn-secondary text-mist">
          {t.boxes.discoverPiece} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          <span className="sr-only"> · {piece.title}</span>
        </Link>
      ) : null}
      {open !== null ? createPortal(<Lightbox items={box.images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </div>
  );
}

/** One trunk of the page: its square (it opens in its film), its name, its words, its photos, then the way to its piece. */
function TrunkCard({ box, piece }: { box: Box; piece: TrunkPiece | null }) {
  const [open, setOpen] = useState(false);
  const trunk = trunkOf(box.slug);
  return (
    // The selection appears as the page scrolls; every card the same: the same square, the same spaces.
    <Reveal soft className="flex w-full flex-col">
      {trunk ? (
        <TrunkReveal slug={box.slug} name={box.name} trunk={trunk} piece={piece} onOpen={setOpen} />
      ) : (
        <div className="relative aspect-square w-full overflow-hidden bg-ink-soft">{box.images[0] ? <MediaView item={box.images[0]} fit="cover" /> : null}</div>
      )}
      <h3 className="title-caps mt-4 t-sub tracking-[0.1em] text-white">{box.name}</h3>
      {box.description ? <p className="mt-2 max-w-md text-base text-bone">{box.description}</p> : null}
      <BoxPhotos box={box} piece={piece} open={open} />
    </Reveal>
  );
}

/** The way to one's own trunk (24/11/2026): "Begin Your Creation", and WhatsApp with the request already written. */
function CreateBox() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-x-8">
      <Link to="/contact" data-cta className="btn-primary">
        {t.boxes.create}
      </Link>
      <a href={waLink(t.whatsapp.createBox)} target="_blank" rel="noreferrer" data-create-box data-cta className="btn-secondary">
        <BrandIcon name="whatsapp" className="size-4" /> {t.common.whatsapp}
      </a>
    </div>
  );
}

/**
 * The Signature Trunks (Yoni, 21 and 22/11/2026): every box closed at first, aligned the same way in a grid of equal squares
 * (one column on a phone), with its name; a click opens it (src/components/TrunkReveal.tsx), its piece rises from it, and
 * the buttons to create one's own and to discover the piece appear. Its text, its photos (full screen) stay under it. Each
 * has its anchor (#box-<address>): the page of its piece leads to it.
 */
export function Boxes() {
  const { t } = useI18n();
  const cat = useCatalogue();
  const all = cat.boxes;
  /** The piece of a box, cut out of its photo, when it is known and on the site: a whole view of it when it has one (it rises
   * out of its trunk: a chain cut by its photo would show its cut in mid-air). */
  const pieceOf = (box: Box): TrunkPiece | null => {
    const piece = box.pieceSlug ? cat.pieces.find((p) => p.slug === box.pieceSlug && p.published !== false) : undefined;
    return piece ? { slug: piece.slug, title: piece.title, view: wholeView(piece.slug, piece.showcase) } : null;
  };
  const { hash } = useLocation();
  // From the page of a piece (/boxes#box-<address>): its box, in view.
  useEffect(() => {
    if (!hash.startsWith("#box-")) return undefined;
    const id = window.requestAnimationFrame(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: -130, immediate: true, force: true });
      else el.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [hash]);
  // The trunk of the house first, then in the order of the catalogue (src/data/pieces.ts, BOXES); a box added in the admin after them.
  const rank = (b: Box) => (b.slug === FEATURED_BOX ? -1 : BOX_ORDER.has(b.slug) ? BOX_ORDER.get(b.slug)! : BOX_ORDER.size + all.indexOf(b));
  // Only the trunks that open in their film, in the staging of the page (Malik, 23/11/2026: one staging on the page, the v3);
  // one still waiting for its film (Keita, Malik Tillman) or for its v3 files (Signature, Photo Case, Trophy Trunk, Campione)
  // stays on the page of its piece and on the profile of its person.
  const boxes = all.filter(onTrunksPage).sort((a, b) => rank(a) - rank(b));

  return (
    <div className="pb-24">
      {/* The page starts with the trunks themselves (Yoni, 24/11/2026): its name on one small line, then the trunks. */}
      <PageIntro title={t.boxes.title} compact oneLine />

      <section aria-labelledby="boxes-list-title" className="wrap">
        <h2 id="boxes-list-title" className="sr-only uppercase">{t.boxes.listLabel}</h2>
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {boxes.map((box) => {
            return (
              <li key={box.slug} id={"box-" + box.slug} data-box={box.slug} className="flex scroll-mt-36">
                <TrunkCard box={box} piece={pieceOf(box)} />
              </li>
            );
          })}
        </ul>
        <div className="rule-rose my-14" aria-hidden="true" />
        <h2 className="mx-auto max-w-2xl text-center title-caps tracking-[0.12em] t-title text-white">{t.common.yourStory}</h2>
        <div className="mt-8 flex justify-center">
          <CreateBox />
        </div>
      </section>

    </div>
  );
}
