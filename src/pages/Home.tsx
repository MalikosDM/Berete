import { useLayoutEffect, useRef, type CSSProperties } from "react";
import HomeWorld from "@/components/HomeWorld";
import { Feature, photoOf, Thumbs, useBlockText, type Thumb } from "@/components/HomeFeature";
import "@/styles/home-1112.css";
import MuseumHero from "@/components/MuseumHero";
import { ArrowRight } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import PieceCard from "@/components/PieceCard";
import Reveal from "@/components/Reveal";
import ScrollVideo, { type ScrollStep } from "@/components/ScrollVideo";
import { media } from "@/data/catalogue";
import { HOUSE_PIECE, KEITA_PIECE, MECHANISM_PIECE, TULIPS_PIECE, type HomeLang } from "@/data/homeTexts";
import { housePhoto, housePhotoKey } from "@/data/house";
import { HOUSE_SUMMARY } from "@/data/houseSummary";
import { SPECIAL_PROJECT } from "@/data/pieces";
import { publishedPress } from "@/data/press";
import type { MediaItem, Piece } from "@/data/types";
import { YONI_MEDIA } from "@/data/yoniMedia";
import { Link, useContentText, useI18n, useLocale, useMadeFor } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { useLoadNear } from "@/lib/loadNear";
import { loupeOf, useLoupes } from "@/lib/loupe";
import { bigSizes, srcSetOf } from "@/lib/responsive";
import { getLenis } from "@/lib/gsap";
import { homeText, useHomeTexts } from "@/lib/homeTexts";
import { waLink } from "@/lib/site";
import { useAtelierPublic } from "@/lib/atelierPublic";
import { BEYOND_CREATION, HERO_LINES, PRIVATE_ATELIER, YONI } from "@/data/yoni2711";
import { SAFE_LINK_HOME, SAFE_LINK_HOME_FILE, SAFE_LINK_SLUG } from "@/data/safeLink";
import { useWhatsAppMessage } from "@/lib/whatsapp";
import { TitleLines } from "@/lib/pieceName";

/*
 * The home page (Yoni, 23/11/2026, then the call of 23-24/11/2026: "luxury does not shout"): one large photo first, full
 * screen, as Rolex does — the Sirius trunk open, the BRT logo on the box, the chain and its pendant in their display: in one
 * photo, what Berete does. Then, smaller: who Berete is, beside one piece; the Dragon Ball pendant and its sphere that turns
 * (an invitation into its world, not an explanation); the great commissions (Inter Milan, VfB Stuttgart); a balanced
 * selection, the Safi Link first; the press.
 * (Yoni, 26/11/2026: no more empty space on the sides) Each section with one piece sets it on one side, in turn left and
 * right, and beside it its words: its title, a short text about the piece (src/data/homeTexts.ts: the line of the piece, or
 * the text written in the admin), its way in. On a phone, the piece and then its words, one under the other.
 */

/** The piece of the house: the Butterfly pendant (src/data/homeTexts.ts). */
const HERO_PIECE = HOUSE_PIECE;
/**
 * A balanced selection (not only football): two pendants, two chains, two rings, in turn. (10/12/2026, Yoni: « a lot of the same »)
 * The Safi Link has its own section and the Butterfly its world on the same page: two other chains take their places.
 */
const SELECTION = ["baguette-cuban-chain", "the-hand", "oval-eternity-band", "tulips-on-tour-medallion", "pear-link-chain", "bosnia-and-herzegovina-world-cup-2026-ring"];
/**
 * The worlds of the home page (10/12/2026, Yoni: « a lot of black, a lot of the same »): a piece in the decor of its universe, across
 * the whole width, its words beside it; the piece on the left, then on the right (Champions keeps its two rings side by side). The
 * block: its text written in the admin (« Textes de l'accueil »), else the line of the piece.
 */
const WORLDS = {
  butterfly: { slug: HERO_PIECE, block: "house", id: "home-butterfly", side: "end" },
  genki: { slug: MECHANISM_PIECE, block: "mechanism", id: "home-genki", side: "start" },
  // (11/12/2026, Malik) Two more worlds asked for, Losene Keita and Tulips on Tour, « garde-en une seule » if the page grows too long
  // or repetitive: Keita is shown (its opening of face, in the KO of its universe); Tulips on Tour is already in The Creations just
  // above and a fourth world would break the turn of full sections and sections on the logo. It stays ready (SHOW_TULIPS).
  keita: { slug: KEITA_PIECE, block: "world-" + KEITA_PIECE, id: "home-keita", side: "end" },
  tulips: { slug: TULIPS_PIECE, block: "world-" + TULIPS_PIECE, id: "home-tulips", side: "start" },
} as const;
/** Tulips on Tour in its world on the home page (between the two rings and Press): off, see WORLDS. */
const SHOW_TULIPS = false;

/** Scrolls smoothly to an element (through Lenis when it runs). */
function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { offset: 0 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}


/**
 * The house: who Berete is, in one sentence. Beside it (28/11/2026, Yoni: « We begin with what could be », shown by the making):
 * the piece of the house in three moments, the hand of Yoni drawing it, its metal before the setting, its wings set by hand; the
 * way into The Bespoke Journey. (10/12/2026, Yoni: « a lot of black, a lot of the same ») The three moments are the picture of the
 * section, each whole in its own proportions, across its half of the wide frame of the site; the finished piece follows in its
 * world (Universe).
 */
function House() {
  const { t } = useI18n();
  const cat = useCatalogue();
  const piece = cat.pieces.find((p) => p.slug === HERO_PIECE);
  const steps = t.piece.steps;
  const making = piece?.making ?? {};
  const thread = ([
    making.sketch ? { item: making.sketch, caption: steps.sketch.title } : null,
    making.raw ? { item: making.raw, caption: steps.raw.title } : null,
    making.setting ? { item: making.setting, caption: steps.setting.title } : null,
  ] as (Thumb | null)[]).filter((x): x is Thumb => x !== null);
  return (
    <Feature
      id="home-next"
      data="house"
      side="start"
      bare
      heading="h1"
      title={t.home.hook}
      lead={t.home.who}
      block="house-making"
      text=""
      wide
      frame="wrap-wide"
      more={[t.process.quick.lead]}
      // One way in per section (24/11/2026): The Bespoke Journey.
      links={[{ to: "/process", label: t.process.title, attrs: { "data-home-journey": "" } }]}
      visual={<Thumbs items={thread} label={t.process.title} className="home-making" sizes="(max-width: 1023px) 92vw, 46vw" />}
    />
  );
}

/**
 * A piece in its world (10/12/2026, Yoni: « a lot of black, a lot of the same »), a full section: the decor of its universe, the very
 * image of its page (src/components/HomeWorld.tsx), the piece whole on one side and on the other its words, unchanged: its name, its
 * line (src/data/yoni2711.ts, HERO_LINES), its dedication, its short text (the admin, else the line of the piece), « Enter the
 * World ». On a phone the piece, then its words.
 */
function Universe({ world }: { world: (typeof WORLDS)[keyof typeof WORLDS] }) {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const textOf = useBlockText();
  const madeFor = useMadeFor();
  const piece = cat.pieces.find((p) => p.slug === world.slug);
  if (!piece) return null;
  const lines = HERO_LINES[piece.slug];
  // Its dedication: the one of its opening, else the line of its page « Created exclusively for … » (Keita, Tulips on Tour).
  const dedication = lines?.dedication ? tc(lines.dedication) : t.common.madeFor(madeFor(cat, piece), piece.type);
  const text = textOf(world.block, piece);
  const tagline = lines ? tc(lines.tagline) : "";
  // The line of the Butterfly is its tagline: said once.
  const bare = (x: string) => x.replace(/[.\s]+$/u, "").toLowerCase();
  const lead = tagline || text;
  const body = text && bare(text) !== bare(lead) ? text : "";
  const id = world.id;
  return (
    <section id={id} aria-labelledby={id + "-title"} data-home-story={world.id.replace("home-", "")} data-home-full="" className="home-full home-universe">
      <HomeWorld
        piece={piece}
        layout="side"
        data={{ "data-home-side": world.side }}
        pieceSizes={bigSizes("(max-width: 1023px) 80vw, 44vw") ?? "44vw"}
        words={
          <>
            <h2 id={id + "-title"} className="title-caps tracking-[0.12em] t-title text-white [text-wrap:balance]">
              <TitleLines title={piece.title} />
            </h2>
            {lead ? (
              <p data-home-lead {...(lead === text ? { "data-home-text": world.block } : {})} className="piece-lead mt-4">
                {lead}
              </p>
            ) : null}
            {dedication ? (
              <>
                <span aria-hidden="true" className="bg-rose-gold mt-6 block h-px w-12 lg:mt-5" />
                <p data-home-dedication className="mt-5 text-base leading-snug tracking-[0.04em] text-bone lg:mt-4">{dedication}</p>
              </>
            ) : null}
            {body ? (
              <p data-home-text={world.block} className="mt-4 max-w-[30rem] text-base leading-relaxed text-bone [text-wrap:pretty]">
                {body}
              </p>
            ) : null}
            <div className="mt-7 flex lg:mt-8">
              <Link to={"/pieces/" + piece.slug} data-cta data-home-enter={piece.slug} className="btn-secondary">
                {t.common.enterWorld} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </div>
          </>
        }
      />
    </section>
  );
}

/**
 * The signature chain of the house (brief « The Safe Link » of Yoni, 2/12/2026: « Introduce it on the homepage through a dedicated
 * editorial feature… Use one powerful photograph… Avoid a large amount of text »). (10/12/2026, Yoni) The whole chain worn on the
 * black bust, from the front (its real photo p07, SAFE_LINK_HOME_FILE), whole: never cut, never enlarged, no bands, its frame in
 * its own proportions. On a computer the photo as high as the section against its edge, its name, « The Birth of a Signature. » and
 * its way in on the other side; on a phone the photo, then its words (src/styles/home-1112.css, .home-signature). A section on the
 * monogram, between two worlds. The photo chosen in the admin (« homePhoto ») no longer applies here.
 */
function SafeLinkFeature() {
  const tc = useContentText();
  const cat = useCatalogue();
  const loupes = useLoupes();
  // (11/12/2026) Its photo asked for before the section arrives: there, drawn, when it shows (Safari asked for it late).
  const section = useRef<HTMLElement>(null);
  useLoadNear(section);
  const piece = cat.pieces.find((p) => p.slug === SAFE_LINK_SLUG);
  if (!piece) return null;
  const photo = photoOf(piece, SAFE_LINK_HOME_FILE) ?? piece.cover;
  const href = "/pieces/" + piece.slug;
  const ratio = photo.width && photo.height ? photo.width / photo.height : 2 / 3;
  const big = loupeOf(loupes, photo.src);
  const srcSet = [srcSetOf(photo.src, photo.width), big ? big.src + " " + big.width + "w" : null].filter(Boolean).join(", ") || undefined;
  return (
    <section ref={section} id="home-safe-link" aria-labelledby="home-safe-link-title" data-home-story="safe-link" data-home-safe-link="" data-home-side="end" style={{ "--home-sig-r": ratio.toFixed(4) } as CSSProperties} className="home-signature">
      {/* (11/12/2026, Yoni: « mes photos ne sont jamais zoomées ni recadrées ») The photo whole and smaller than the screen, never against
          an edge of the section or of the screen: air all around it, a fine frame, on every screen. */}
      <div className="home-signature-media">
        <Link to={href} tabIndex={-1} aria-hidden="true" data-home-safe-link-photo={photo.src} className="home-signature-photo">
          <img src={photo.src} srcSet={srcSet} sizes={"(min-width: 1024px) calc((86vh - 100px) * " + ratio.toFixed(3) + "), min(calc(100vw - 40px), calc((100vh - 208px) * " + ratio.toFixed(3) + "))"} alt={photo.alt ?? piece.title} width={photo.width} height={photo.height} loading="lazy" />
        </Link>
      </div>
      <div data-home-safe-link-words className="home-signature-words">
        <h2 id="home-safe-link-title" className="title-caps tracking-[0.12em] t-title text-white [text-wrap:balance]">
          {SAFE_LINK_HOME.title}
        </h2>
        <p data-home-lead className="piece-lead mt-3">{tc(SAFE_LINK_HOME.subtitle)}</p>
        <Link to={href} data-cta data-home-safe-link-cta className="btn-secondary mt-7 lg:mt-9">
          {tc(SAFE_LINK_HOME.cta)} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/**
 * A great commission (the championship rings of Inter Milan and VfB Stuttgart): one ring, one section each. Beside the ring
 * (28/11/2026): a sentence of Yoni on the commission and three real photos — for Inter, the ring in its open case, the hand-over
 * to a player (a photo of the day, never one from the web), its top worn as a pendant; for VfB, the rings at the foot of the
 * DFB-Pokal, its display, a ring handed to a player.
 */
const COMMISSION_PHOTOS: Record<string, (piece: Piece, boxImages: MediaItem[]) => (MediaItem | null | undefined)[]> = {
  "campione-d-italia-2023-2024": (p) => [photoOf(p, "p22"), YONI_MEDIA.interPhotos?.firstFour?.[0], photoOf(p, "p44")],
  "vfb-stuttgart-dfb-pokal-2025": (p, box) => [photoOf(p, "p08"), box[0], photoOf(p, "p05")],
};
/** The sentence of Yoni on each commission (its story, word for word). */
const COMMISSION_SENTENCE: Record<string, RegExp> = {
  "campione-d-italia-2023-2024": /^Born from a special project/,
  "vfb-stuttgart-dfb-pokal-2025": /^Created to immortalise/,
};

/**
 * The two champion rings in one full section (09/12/2026, Malik: « les deux bagues de champions côte à côte, Inter Milan dans son
 * univers bleu et noir à gauche, VfB Stuttgart dans son univers rouge à droite… Sur iPhone, les deux s'empilent »): each ring in
 * the decor of its universe, the very image of its page (src/components/HomeWorld.tsx), shown whole as in its opening; under it its
 * words, unchanged — its name, its short text, the sentence of Yoni, its three real photos, « Enter the World ».
 */
function Champion({ piece, index }: { piece: Piece; index: number }) {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const textOf = useBlockText();
  const slug = piece.slug;
  const block = "ring-" + slug;
  const id = "commission-" + index;
  const box = cat.boxes.find((b) => b.slug === piece.boxSlug);
  const sentence = YONI[slug]?.story.find((x) => COMMISSION_SENTENCE[slug]?.test(x));
  const photos = (COMMISSION_PHOTOS[slug]?.(piece, box?.images ?? []) ?? [])
    .filter((m): m is MediaItem => Boolean(m?.src))
    .map((m) => ({ item: { ...m, alt: m.alt ? tc(m.alt) : piece.title } }));
  const text = textOf(block, piece);
  return (
    <HomeWorld
      piece={piece}
      id={id}
      // The first ring on the left of the screen, the second on the right (mirrored in Arabic).
      data={{ "data-home-story": block, "data-home-side": index % 2 === 1 ? "start" : "end", "aria-labelledby": id + "-title", role: "group" }}
      pieceSizes={bigSizes("(max-width: 1023px) 80vw, 34rem") ?? "34rem"}
      words={
        <>
          <h2 id={id + "-title"} className="title-caps tracking-[0.12em] t-title text-white [text-wrap:balance]">
            <TitleLines title={piece.title} />
          </h2>
          {text ? (
            <p data-home-text={block} className="mt-4 text-base leading-relaxed text-bone [text-wrap:pretty] lg:mt-3">
              {text}
            </p>
          ) : null}
          {sentence ? (
            <p data-home-more={block} className="mt-3 text-base leading-relaxed text-bone [text-wrap:pretty] lg:mt-2">
              {tc(sentence)}
            </p>
          ) : null}
          {/* (12/12/2026, Yoni: « tout aligné ») Side by side, the two words share one height (Champions): the photos and the button
              at its foot, level in both halves whatever the length of the text. */}
          <span aria-hidden="true" data-words-spacer className="block flex-1" />
          <Thumbs items={photos} label={piece.title} rowHeight="7.25rem" className="mt-6 max-w-[21rem] lg:mt-5 lg:max-w-[16rem]" />
          <div className="mt-6 flex justify-center lg:mt-5">
            <Link to={"/pieces/" + slug} data-cta className="btn-secondary">
              {t.common.enterWorld} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </div>
        </>
      }
    />
  );
}

function Champions() {
  const cat = useCatalogue();
  const rings = SPECIAL_PROJECT.map((r) => cat.pieces.find((p) => p.slug === r.slug)).filter((p): p is Piece => p !== undefined);
  const ref = useRef<HTMLElement>(null);
  // The two words as high as the taller (12/12/2026, Yoni: the titles, the photos and the buttons of the two rings on the same lines):
  // measured without the shared height, in every language and at every width (a change of one of their lines measured again).
  useLayoutEffect(() => {
    const section = ref.current;
    if (!section || typeof ResizeObserver === "undefined") return undefined;
    const words = [...section.querySelectorAll<HTMLElement>("[data-home-words]")];
    const level = () => {
      section.style.removeProperty("--champ-words");
      const tallest = Math.max(...words.map((w) => w.getBoundingClientRect().height));
      if (tallest > 0) section.style.setProperty("--champ-words", Math.ceil(tallest) + "px");
    };
    const watch = new ResizeObserver(level);
    for (const w of words) for (const child of w.children) watch.observe(child);
    level();
    return () => watch.disconnect();
  }, [rings.length]);
  if (rings.length === 0) return null;
  return (
    <section ref={ref} data-home-champions="" data-home-full="" className="home-full home-champions">
      {rings.map((piece, i) => (
        <Champion key={piece.slug} piece={piece} index={i + 1} />
      ))}
    </section>
  );
}

/** The creations: a balanced selection (pendants, chains, rings), the Safi Link first, then the way to all of them. */
function Selection() {
  const { t } = useI18n();
  const cat = useCatalogue();
  const pieces = SELECTION.map((s) => cat.pieces.find((p) => p.slug === s)).filter((p): p is Piece => p !== undefined);
  if (pieces.length === 0) return null;
  return (
    <section aria-labelledby="selection-title" data-home-selection>
      {/* (10/12/2026, Yoni: no empty sides, « a lot of the same ») On a computer of 1 280 px and more, the six in one row across the wide
          frame of the site: one screen, a strip of the house between two full sections. */}
      <div className="wrap-wide flex flex-col items-center py-20 text-center lg:py-24">
        <h2 id="selection-title" className="title-caps tracking-[0.12em] t-title ">{t.nav.creations}</h2>
        <ul data-home-selection-row data-card-row className="mt-12 grid w-full grid-cols-2 gap-x-3 gap-y-10 text-start sm:gap-x-5 lg:grid-cols-3 lg:gap-x-8 xl:grid-cols-6 xl:gap-x-6">
          {pieces.map((p, i) => (
            <li key={p.slug}>
              <Reveal delay={(i % 3) * 0.06} className="h-full">
                <PieceCard piece={p} showType />
              </Reveal>
            </li>
          ))}
        </ul>
        <Link to="/creations" data-cta className="btn-secondary mt-10">
          {t.common.allCreations} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** The press: the newspapers that told the house, each leading to its article; the name leads to the page Press. */
function PressBand() {
  const { t } = useI18n();
  const articles = publishedPress();
  if (articles.length === 0) return null;
  return (
    <section aria-labelledby="press-band-title" data-home-press className="border-t border-white/10">
      <div className="wrap flex flex-col items-center py-16 text-center lg:py-20">
        <h2 id="press-band-title" className="title-caps tracking-[0.12em] t-title ">
          <Link to="/press" className="transition-colors duration-500 hover:text-rose-light">{t.press.title}</Link>
        </h2>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {articles.map((a) => (
            <li key={a.url}>
              <a href={a.url} target="_blank" rel="noreferrer" data-press-outlet={a.outlet} className="inline-flex min-h-12 items-center font-display t-sub uppercase tracking-[0.12em] text-bone transition-colors duration-500 hover:text-rose-light">
                {a.outlet}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * « The House » (28/11/2026), after Press: who Yoni Berete is, in a few sentences of the page The House (src/data/houseSummary.ts,
 * or the text written in the admin, block « house-summary »); the way to the page. A full section since 09/12/2026 (Malik: « le
 * portrait noir et blanc de Yoni en plein écran, le texte posé dessus, un dégradé sombre côté texte »): on a computer the portrait as
 * high as the section against its right edge, the words on the dark on its left; on a phone the portrait across the width, the words
 * over its foot (src/index.css, .home-portrait).
 */
function HouseSummary() {
  const { t } = useI18n();
  const cat = useCatalogue();
  const locale = useLocale();
  const texts = useHomeTexts();
  const loupes = useLoupes();
  const portrait = housePhoto(cat, housePhotoKey.portrait);
  const text = homeText(texts, "house-summary", locale, HOUSE_SUMMARY[locale as HomeLang] ?? HOUSE_SUMMARY.en);
  const big = portrait ? loupeOf(loupes, portrait.src) : null;
  const srcSet = portrait ? [srcSetOf(portrait.src, portrait.width), big ? big.src + " " + big.width + "w" : null].filter(Boolean).join(", ") || undefined : undefined;
  const ratio = portrait?.width && portrait.height ? portrait.width / portrait.height : 0.75;
  return (
    <section id="home-house" aria-labelledby="home-house-title" data-home-story="house-summary" data-home-side="start" data-home-full="" className="home-full home-portrait">
      {portrait ? (
        <Link to="/about" tabIndex={-1} aria-hidden="true" data-home-portrait className="home-portrait-photo">
          <span className="home-depth absolute inset-0 block">
            {/* Framed from its top: the whole head. */}
            <img src={portrait.src} srcSet={srcSet} sizes={"(min-width: 1024px) calc((100vh - 100px) * " + ratio.toFixed(3) + "), 100vw"} alt={t.about.founderPortrait} width={portrait.width} height={portrait.height} loading="lazy" decoding="async" />
          </span>
        </Link>
      ) : null}
      <div data-home-words className="home-portrait-words">
        <h2 id="home-house-title" className="title-caps tracking-[0.12em] t-title text-white [text-wrap:balance]">
          {t.nav.about}
        </h2>
        {text ? (
          <p data-home-text="house-summary" className="mt-5 max-w-[34rem] text-base leading-relaxed text-bone [text-wrap:pretty]">
            {text}
          </p>
        ) : null}
        <div className="mt-7 flex lg:mt-6">
          <Link to="/about" data-cta data-home-house-link="" className="btn-secondary">
            {t.home.discoverHouse} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * « Beyond the Creation » (Yoni, 27/11/2026): a discreet introduction to The Private Atelier, the way to its section of The
 * Bespoke Journey. Shown with the server, when Berete leaves the texts of the site on.
 */
function Beyond() {
  const tc = useContentText();
  const pub = useAtelierPublic();
  if (!pub.server || !pub.siteTexts) return null;
  return (
    <section aria-labelledby="home-beyond-title" data-home-beyond>
      <div className="wrap flex flex-col items-center py-14 text-center lg:py-16">
        <h2 id="home-beyond-title" className="title-caps tracking-[0.12em] t-sub text-white">{tc(BEYOND_CREATION.title)}</h2>
        <p className="piece-lead mt-4 max-w-xl">{tc(BEYOND_CREATION.text)}</p>
        <Link to="/process#private-atelier" data-cta data-home-beyond-link className="btn-secondary mt-6">
          {tc(PRIVATE_ATELIER.title)} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** The last section: the invitation to begin, as on every page (its two buttons). */
function Begin() {
  const { t } = useI18n();
  const waMessage = useWhatsAppMessage();
  return (
    <section aria-labelledby="home-begin-title" data-home-begin className="border-t border-white/10">
      <div className="wrap flex flex-col items-center py-20 text-center lg:py-28">
        <h2 id="home-begin-title" className="title-caps tracking-[0.12em] t-title ">{t.common.yourStory}</h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-bone">{t.contact.oneConversation}</p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-x-8">
          <Link to="/contact" data-cta className="btn-primary">
            {t.common.startPiece}
          </Link>
          <a href={waLink(waMessage)} target="_blank" rel="noreferrer" data-cta className="btn-secondary">
            <BrandIcon name="whatsapp" className="size-4" /> {t.common.whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * The very first thing seen (Yoni, 23/11/2026): the pencil sketch that becomes the jewel, the film of The Bespoke Journey,
 * moved by the scroll only (never by itself), with the name of the house at its start and its signature at its end.
 */
// Off the home page since 24/11/2026 (Yoni: one photo instead); kept for later.
export function SketchToJewel() {
  const { t } = useI18n();
  const film = media.scroll.process;
  if (!film) return null;
  const steps: ScrollStep[] = [
    {
      from: 0,
      to: 0.12,
      align: "center",
      content: (
        <div data-sketch-intro className="mx-auto max-w-3xl text-center [text-shadow:0_2px_30px_rgba(0,0,0,0.75)]">
          <p className="font-display text-base uppercase tracking-[0.28em] text-rose-light">{t.home.kicker}</p>
          <p className="mt-6 text-base text-bone">{t.scroll.hint}</p>
        </div>
      ),
    },
    {
      from: 0.82,
      to: 1,
      align: "center",
      content: <p className="title-caps tracking-[0.12em] mx-auto max-w-4xl text-center t-title  text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.75)]">{t.site.tagline}</p>,
    },
  ];
  return <ScrollVideo media={film} steps={steps} label={t.home.sketchLabel} heightVh={320} showProgress={false} />;
}

export default function Home() {
  return (
    <>
      {/* (10/12/2026, Yoni) The museum, then in turn one section on the monogram and one full section (its own ground): the hook
          and the making · the Butterfly in its world · The Safi Link · the Genki Dama in its world · the creations · the two
          champion rings · the press · The House · the invitation. */}
      <MuseumHero onDiscover={() => scrollToId("home-next")} />
      <House />
      <Universe world={WORLDS.butterfly} />
      <SafeLinkFeature />
      <Universe world={WORLDS.genki} />
      <Selection />
      {/* (11/12/2026) Full, on the logo, in turn: Keita, Press, the two rings, Beyond the Creation, The House. */}
      <Universe world={WORLDS.keita} />
      <PressBand />
      <Champions />
      {SHOW_TULIPS ? <Universe world={WORLDS.tulips} /> : null}
      <Beyond />
      <HouseSummary />
      <Begin />
    </>
  );
}
