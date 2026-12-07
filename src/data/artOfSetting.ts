import { fileBase } from "./pageMedia.js";
import type { MediaItem, Piece } from "./types.js";

/*
 * The Art of Setting (Yoni, « BERETE ATELIER — THE ART OF SETTING », Y copie 31, 07/12/2026): the twelve setting techniques of the
 * house, a gallery in The Atelier (src/pages/Atelier.tsx) and a page for each (/atelier/art-of-setting/<technique>,
 * src/pages/ArtOfSetting.tsx). Their names, their conventional names and their sentences are Yoni's, word for word; the names stay
 * as they are in every language (« the official names we want to use throughout the BERETE website »), the rest is translated in
 * src/i18n/content/<lang>.ts. Stellar Network, Serpent Bezel and Float are the artistic names of the house for their arrangements;
 * the seven others keep their established names: never say the house invented a technique.
 *
 * A system, not twelve pages made by hand: each piece has its techniques (settingsOf: the techniques written in its composition,
 * « SETTING TECHNIQUES », in the admin too, and those Yoni names elsewhere, PIECE_SETTINGS); a technique shows every published
 * piece that has it, and every name of a technique on the page of a piece leads to its page (src/components/SettingText.tsx).
 */

export type Setting = {
  /** Its address: /atelier/art-of-setting/<slug>. */
  slug: string;
  /** Its official name, never translated. */
  name: string;
  /** Its conventional name (the five names of the house: what the technique is called elsewhere). */
  conventional?: string;
  /** Its sentence, word for word. */
  text: string;
  /** Its extreme macro: a real close-up of a piece of the house (the folder of its photos and the file). */
  macro: { folder: string; file: string };
};

export const ART_OF_SETTING_TITLE = "THE ART OF SETTING";
export const CREATIONS_FEATURING = "CREATIONS FEATURING THIS SETTING";
export const EXPLORE_CREATION = "EXPLORE THE CREATION";
/** The way back to the twelve (on the page of a technique). */
export const ALL_SETTINGS = "ALL SETTINGS";
/** The way from the gallery to a technique (Yoni: « SELECT A SETTING »), discreet above the twelve. */
export const SELECT_SETTING = "SELECT A SETTING";

/** The twelve, in Yoni's order, each with the macro chosen photo by photo (the stones and the metal up close). */
export const SETTINGS: Setting[] = [
  {
    slug: "phantom-setting",
    name: "Phantom Setting",
    conventional: "Invisible Diamond Setting",
    text: "Diamonds arranged in seamless rows, concealing the metalwork beneath to create an uninterrupted surface of brilliance.",
    // The baguettes of the wings of SKP — The Butterfly Effect.
    macro: { folder: "michy-batshuayi-butterfly-chain", file: "p72" },
  },
  {
    slug: "phantom-weave-setting",
    name: "Phantom Weave Setting",
    conventional: "Herringbone Invisible Setting",
    text: "Invisible-set diamonds arranged in an interlaced herringbone pattern, creating the appearance of a continuous woven surface.",
    // The woven baguettes of the AS Pendant.
    macro: { folder: "angelo-stiller-as-pendant", file: "p08" },
  },
  {
    slug: "stellar-network-setting",
    name: "Stellar Network Setting",
    conventional: "Connected Bezel Setting",
    text: "Individually bezel-set diamonds connected by delicate gold lines, forming an intricate network inspired by celestial constellations.",
    // The constellation of N°14 — Astralis.
    macro: { folder: "celestial-initial-medallion", file: "p03" },
  },
  {
    slug: "serpent-bezel-setting",
    name: "Serpent Bezel Setting",
    conventional: "Layered Bezel Setting",
    text: "Overlapping bezel-set pear-shaped diamonds create a sculptural composition inspired by the scales of a serpent.",
    // The scales of the 9 of the T9.
    macro: { folder: "marcus-thuram-t-serpent-pendant", file: "p06" },
  },
  {
    slug: "float-setting",
    name: "Float Setting",
    conventional: "Extended Baguette Setting",
    text: "Baguette diamonds partially embedded into the metal, with their ends extending beyond its edges to create a distinctive floating effect.",
    // The baguettes beyond the edges of the T of the T9.
    macro: { folder: "marcus-thuram-t-serpent-pendant", file: "p16" },
  },
  {
    slug: "pave-setting",
    name: "Pavé Setting",
    text: "Small diamonds set closely together, creating a continuous surface of brilliance with minimal visible metal.",
    // The head of the Black Panther.
    macro: { folder: "panther-champion-pendant", file: "p07" },
  },
  {
    slug: "mosaic-setting",
    name: "Mosaic Setting",
    text: "Diamonds of varying sizes and shapes arranged together to create an intricate composition of texture, depth and brilliance.",
    // The bezel mosaic of MT — Nexus Cross.
    macro: { folder: "malik-tillman-cross-pendant", file: "p08" },
  },
  {
    slug: "channel-setting",
    name: "Channel Setting",
    text: "Diamonds secured between two parallel metal walls, creating a continuous and precisely aligned row of stones.",
    // The channel-set baguettes of the Two-Tone Baguette Cuban.
    macro: { folder: "baguette-cuban-chain", file: "p06" },
  },
  {
    slug: "bezel-setting",
    name: "Bezel Setting",
    text: "A diamond surrounded by a carefully sculpted metal rim, combining protection with a clean architectural finish.",
    // The stones framed in their rims, on SKP — The Butterfly Effect.
    macro: { folder: "michy-batshuayi-butterfly-chain", file: "p75" },
  },
  {
    slug: "reverse-setting",
    name: "Reverse Setting",
    text: "Diamonds positioned in a reversed orientation, exposing different facets to create an unconventional texture and reflection of light.",
    // The diamonds turned every way around the Genki Dama.
    macro: { folder: "kevin-schade-dragon-ball-pendant", file: "p11" },
  },
  {
    slug: "claw-setting",
    name: "Claw Setting",
    text: "Diamonds individually secured by delicate metal claws, allowing their shape and brilliance to remain prominently visible.",
    // The pear diamond of SKP — The Butterfly Effect, in its claws.
    macro: { folder: "michy-batshuayi-butterfly-chain", file: "p74" },
  },
  {
    slug: "halo-setting",
    name: "Halo Setting",
    text: "A central diamond or gemstone surrounded by smaller stones, enhancing its outline and visual presence.",
    // The halo of MT — Nexus Cross.
    macro: { folder: "malik-tillman-cross-pendant", file: "p10" },
  },
];

export const settingBySlug = (slug: string | undefined): Setting | undefined => SETTINGS.find((s) => s.slug === slug);

/** Its address on the site (in the language of the page: <Link> adds it). */
export const settingHref = (s: Setting) => "/atelier/art-of-setting/" + s.slug;

/**
 * The techniques Yoni names for a piece outside its composition (its story, its details, the brief of its page), checked text by
 * text: the channel-set baguettes of the chain of the OKA, the halos of The Safi Link, the four settings of the Dragon Ball
 * pendant. The techniques of its composition come by themselves (settingsOf).
 */
const PIECE_SETTINGS: Record<string, string[]> = {
  "noah-okafor-oka-pendant": ["channel-setting"],
  "the-safi-link": ["halo-setting"],
  "kevin-schade-dragon-ball-pendant": ["pave-setting", "channel-setting", "bezel-setting", "reverse-setting"],
};

/** The words that name each technique, the longest first (« Phantom Weave » before « Phantom », « Serpent Bezel » before « Bezel »). */
const WORDS: [RegExp, string][] = [
  [/phantom\s+weave/i, "phantom-weave-setting"],
  [/stellar\s+network/i, "stellar-network-setting"],
  [/serpent\s+bezel/i, "serpent-bezel-setting"],
  [/phantom/i, "phantom-setting"],
  [/float/i, "float-setting"],
  [/pav[ée]/i, "pave-setting"],
  [/mosaic/i, "mosaic-setting"],
  [/channel/i, "channel-setting"],
  [/bezel/i, "bezel-setting"],
  [/reverse/i, "reverse-setting"],
  [/claw/i, "claw-setting"],
  [/halo/i, "halo-setting"],
];

/** The names of the techniques in a text, as one pattern (the longest first). */
const NAMES = "phantom\\s+weave|stellar\\s+network|serpent\\s+bezel|phantom|float|pav[ée]|mosaic|channel|bezel|reverse|claw|halo";

/**
 * Where a technique is named in a text: « Phantom Setting(s) », « Phantom-set »; with `bare` (a line that speaks of settings: the
 * row « SETTING TECHNIQUES », « Pavé · Phantom Settings »), its name alone too (« Pavé, channel, bezel and reverse settings »).
 */
export function settingMatches(text: string, bare = false): { start: number; end: number; slug: string }[] {
  const re = new RegExp("(?<![\\p{L}\\p{N}])(" + NAMES + ")(?:(\\s+settings?)|(-set))?(?![\\p{L}\\p{N}])", "giu");
  const out: { start: number; end: number; slug: string }[] = [];
  for (const m of text.matchAll(re)) {
    if (!bare && !m[2] && !m[3]) continue;
    const slug = WORDS.find(([w]) => w.test(m[1]!))?.[1];
    if (slug) out.push({ start: m.index!, end: m.index! + m[0].length, slug });
  }
  return out;
}

/** Whether a line of text speaks of settings (its names alone then name techniques). */
export const speaksOfSettings = (label: string, line: string) => /setting/i.test(label) || /\bsettings?\b/i.test(line);

/** The techniques of a piece: those of its composition (in the admin too: a new piece links itself), then those Yoni names elsewhere. */
export function settingsOf(piece: Pick<Piece, "slug" | "specs">): Setting[] {
  const found = new Set<string>();
  for (const s of piece.specs) {
    const label = s.label ?? "";
    for (const line of (s.value ?? "").split("\n")) {
      if (!speaksOfSettings(label, line)) continue;
      for (const m of settingMatches(line, true)) found.add(m.slug);
    }
  }
  for (const slug of PIECE_SETTINGS[piece.slug] ?? []) found.add(slug);
  return SETTINGS.filter((s) => found.has(s.slug));
}

/** The published pieces that feature a technique, in the order of the creations, each once. */
export function creationsFeaturing(setting: Setting, pieces: Piece[]): Piece[] {
  return pieces.filter((p) => p.published !== false && settingsOf(p).some((s) => s.slug === setting.slug));
}

/** The macro of a technique, among the photos of the pieces (its folder and its file). */
export function macroOf(setting: Setting, pieces: Piece[]): MediaItem | undefined {
  for (const p of pieces) {
    const m = [p.cover, ...p.gallery].find((x) => x.src.includes("/" + setting.macro.folder + "/") && fileBase(x.src) === setting.macro.file);
    if (m) return m;
  }
  return undefined;
}

/** Every text of The Art of Setting to translate (scripts of i18n). */
export const SETTING_TEXTS: string[] = [
  ART_OF_SETTING_TITLE,
  CREATIONS_FEATURING,
  EXPLORE_CREATION,
  ALL_SETTINGS,
  SELECT_SETTING,
  ...SETTINGS.flatMap((s) => [s.text, ...(s.conventional ? [s.conventional] : [])]),
];
