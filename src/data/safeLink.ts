/*
 * The page of the signature chain of the house (brief « “The Safe Link„ — Website updates & final content » of Yoni, 2/12/2026,
 * .local/yoni-0212/the-safe-link-brief-yoni.txt): its texts word for word in English (the other languages translate them in
 * src/i18n/content/<lang>.ts, keyed by the English text), in the order of the brief.
 *
 * Its name: « The Safi Link » (Malik, 2/12/2026: final; SAFE_LINK_NAME below for its punctuation). Its address is
 * /pieces/the-safi-link (/creations/the-safe-link and /pieces/the-safe-link, old links, lead there).
 *
 * Settings of the admin (« Textes de l'accueil » → « The Safi Link »), kept in ServerSetting under SAFE_LINK_KEY:
 *   flower, butterfly  the pieces of the cards « The Flower Link » and « The Butterfly Link » of The Language of Links (Malik's
 *                      reading, to be confirmed by Yoni: the BRT Flowers chain and the chain of the Butterfly);
 *   homePhoto          the photo of its block on the home page (one of its real photos).
 */
import crops from "./safelink.generated.json" with { type: "json" };
import type { MediaItem } from "./types.js";

export const SAFE_LINK_SLUG = "the-safi-link";

/** Under its title, discreet (« Display Chapter I discreetly beneath the main title »), then its subtitle. */
export const SAFE_LINK_HERO = { chapter: "Chapter I", subtitle: "A Personal Tribute. The Birth of a Signature." } as const;

/** « The Vision Behind the Creation »: its subtitle (the lead), the paragraphs, its last words (the closing). */
export const SAFE_LINK_STORY: string[] = [
  "A Personal Tribute. The Birth of a Signature.",
  "Originality doesn’t always begin with something entirely new. Sometimes, it begins with seeing what already exists differently, exploring familiar ideas until they take on an identity of their own.",
  "Inspired by the Flower Link, I set out to create a chain with a stronger sculptural presence and a distinctive rhythm of its own.",
  "Marquise and pear-shaped diamonds, embraced by delicate halos, became the foundation of a new composition, where every link, every proportion and every contrast contributes to the character of the whole.",
  "But behind this creation lies something far more personal.",
  "Named in honour of my late grandmother, Safi, the piece carries a name I wanted to preserve through my art.",
  "The vision extended beyond its appearance. A removable connection allows different pendants to become part of the chain, offering new possibilities without compromising its identity.",
  "Alongside the Flower Link and the Butterfly Link created for SKP, “The Safi Link„ belongs to an evolving family of sculptural chains within BERETE. Each carries its own character, yet all share a common philosophy: the link itself becomes the signature.",
  "Conceived as the first chapter of a new BERETE signature, “The Safi Link„ will continue to evolve through future interpretations.",
  "A name that lives on. A design that moves forward.",
];

/** « Composition & Craftsmanship », exactly (no purity, no origin, no grade: « Do not publish gold purity… »). */
export const SAFE_LINK_SPECS: [string, string][] = [
  ["GOLD", "Rose Gold & White Gold"],
  ["GOLD WEIGHT", "355.19 g"],
  ["TOTAL DIAMOND WEIGHT", "116.779 ct"],
  ["ROUND DIAMONDS", "64.843 ct"],
  ["MARQUISE DIAMONDS", "28.986 ct"],
  ["PEAR-SHAPED DIAMONDS", "22.950 ct"],
];

/** « The Art of Detail », each beside the real photo that shows it (EXPLAIN of src/data/magazine.ts). */
export const SAFE_LINK_DETAILS: [string, string][] = [
  ["01 · THE SCULPTURAL LINK", "A distinctive arrangement of interconnected forms creates a continuous rhythm of diamonds, volume and movement."],
  ["02 · THE HALO COMPOSITION", "Marquise and pear-shaped diamonds framed by delicate halos create depth, brilliance and definition throughout the necklace."],
  ["03 · THE INTERCHANGEABLE CONNECTION", "The chain features a removable locking element, allowing compatible pendants to attach directly to the necklace."],
  ["04 · THE ART OF CONTRAST", "The combination of rose gold, white gold and diamonds establishes the visual rhythm of the creation."],
];

/** « The Language of Links »: its words, then three cards (the Flower Link, the Butterfly Link, the chain itself). */
export const SAFE_LINK_LANGUAGE = {
  title: "THE LANGUAGE OF LINKS",
  paragraphs: [
    "At BERETE, the chain is more than a setting for a pendant. It is an expression of design in its own right.",
    "From the Flower Link to the Butterfly Link and “The Safi Link„, each creation explores a different interpretation of form, movement and proportion.",
    "Distinct in character, connected by a shared vision.",
  ],
  closing: "A family of links. A language of its own.",
  flower: "The Flower Link",
  butterfly: "The Butterfly Link",
} as const;

/** « A Signature in Motion »: never a word that later chapters exist (« Avoid suggesting that later chapters are already available »). */
export const SAFE_LINK_MOTION = {
  title: "A SIGNATURE IN MOTION",
  paragraphs: [
    "Chapter I introduces the first interpretation of “The Safi Link„.",
    "Its distinctive link construction establishes the foundation for future expressions of the design, each exploring new proportions, compositions and possibilities while preserving a recognizable identity.",
  ],
  closing: "The first chapter of a continuing story.",
} as const;

/** Its call to action: the normal enquiry of the house, the creation already named; never a price, a basket or a payment. */
export const SAFE_LINK_CTA = { label: "ENQUIRE ABOUT THE SAFI LINK", text: "Explore the possibilities of a personal interpretation." } as const;

/**
 * Its name as the brief writes it (« Keep the name exactly as written, including its punctuation »), with the name decided by Malik
 * on 2/12/2026: « The Safi Link » (« The Safe Link » of the brief was a typo). With its quotation marks where the brief puts them: the
 * title of its opening, its block on the home page, and inside the words of the brief (its Vision, The Language of Links, A Signature
 * in Motion). Without them everywhere else: the menus, the grid of the creations, the lists, its button « ENQUIRE ABOUT THE SAFI LINK ».
 */
export const SAFE_LINK_NAME = "“The Safi Link„";

/** Its block on the home page, right after The House (« Introduce it on the homepage through a dedicated editorial feature »). */
export const SAFE_LINK_HOME = { title: SAFE_LINK_NAME, subtitle: "The Birth of a Signature.", cta: "DISCOVER THE CREATION" } as const;

/**
 * Its real photo shown beside « The Vision Behind the Creation » (« Main creation visual… on the left »): the whole chain on its
 * bust, from the side (never again in Every Angle).
 */
export const SAFE_LINK_VISION_PHOTO = "side";

/**
 * The film of its clasp being opened and a pendant attached (« If authentic footage is available, show the connection being
 * removed and a pendant being attached »): none yet. When Yoni sends it, it plays silent in the corner of detail 03 (the loops of
 * src/components/MagazineGallery.tsx), its photo staying the photo of the clasp.
 */
export const SAFE_LINK_CLASP_FILM: MediaItem | null = null;

/** The crops of its real photos (scripts/safe-link-media.mjs): a part of a photo, framed 4:5, nothing retouched. */
type Crop = { src: string; width: number; height: number; from: string };
const CROPS = (crops as { crops: Record<string, Crop> }).crops;
const ALT: Record<string, string> = {
  composition: "The Safi Link on its bust, from the front: three flowers of diamonds and the links between them",
  halo: "A flower of The Safi Link up close: its pear-shaped and marquise diamonds, each framed by a halo",
  contrast: "The Safi Link from the side: rose gold and diamonds, flower after link",
  depth: "The Safi Link at three quarters: its links one after the other",
  card: "The Safi Link on a black bust, at three quarters",
};
export function safeLinkCrop(name: keyof typeof ALT | string): MediaItem | null {
  const c = CROPS[name];
  return c ? { type: "image", src: c.src, width: c.width, height: c.height, onBlack: true, alt: ALT[name] ?? "The Safi Link" } : null;
}

/* ---------- The settings of the admin ---------- */

export const SAFE_LINK_KEY = "piece.the-safi-link.settings";
export type SafeLinkSettings = { flower: string; butterfly: string; homePhoto: string };
export const SAFE_LINK_DEFAULTS: SafeLinkSettings = { flower: "brt-flower-chain", butterfly: "butterfly-chain", homePhoto: "flower" };
/**
 * The photos its home block may show: a strong close-up, whole (2/12/2026, Malik: « one powerful photograph », the whole width of
 * the block on a computer). Each is one of its real photos (src/data/extra.generated.json, upright on a phone) with its wide frame
 * for computers (« wide-<name> », scripts/safe-link-media.mjs). Never the photo of the museum on the same page (its bust, from the
 * front).
 */
export const SAFE_LINK_HOME_PHOTOS = ["flower", "clasp"] as const;
/**
 * (10/12/2026, Yoni) The home page shows the whole chain worn on the black bust instead of a close-up: its real photo from the
 * front (p07 of its photos; p06 is turned to three quarters), whole, in its own proportions. The choice of « homePhoto » above is
 * kept in the admin but no longer read by the home page.
 */
export const SAFE_LINK_HOME_FILE = "p07";

const SLUG = /^[a-z0-9][a-z0-9-]{0,118}$/;
/** The settings as kept: a piece of the catalogue by its address, a photo among the ones allowed; else the default. */
export function cleanSafeLink(value: unknown): SafeLinkSettings {
  const v = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const slug = (x: unknown, d: string) => (typeof x === "string" && SLUG.test(x) && x !== SAFE_LINK_SLUG ? x : d);
  return {
    flower: slug(v.flower, SAFE_LINK_DEFAULTS.flower),
    butterfly: slug(v.butterfly, SAFE_LINK_DEFAULTS.butterfly),
    homePhoto: typeof v.homePhoto === "string" && (SAFE_LINK_HOME_PHOTOS as readonly string[]).includes(v.homePhoto) ? v.homePhoto : SAFE_LINK_DEFAULTS.homePhoto,
  };
}

/** The texts of the page, to translate in every language (scripts/i18n-check.ts). */
export const SAFE_LINK_TEXTS: string[] = [
  SAFE_LINK_HERO.chapter,
  ...SAFE_LINK_STORY,
  ...SAFE_LINK_SPECS.flat(),
  ...SAFE_LINK_DETAILS.flat(),
  SAFE_LINK_LANGUAGE.title,
  ...SAFE_LINK_LANGUAGE.paragraphs,
  SAFE_LINK_LANGUAGE.closing,
  SAFE_LINK_LANGUAGE.flower,
  SAFE_LINK_LANGUAGE.butterfly,
  SAFE_LINK_MOTION.title,
  ...SAFE_LINK_MOTION.paragraphs,
  SAFE_LINK_MOTION.closing,
  SAFE_LINK_CTA.label,
  SAFE_LINK_CTA.text,
  SAFE_LINK_HOME.subtitle,
  SAFE_LINK_HOME.cta,
  ...Object.values(ALT),
];
