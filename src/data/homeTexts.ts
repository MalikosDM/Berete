/*
 * The texts beside the pieces of the home page (Yoni, 26/11/2026: "this jewel, on the right or on the left, and the descriptive
 * writing beside it, instead of empty space here and there"; "I will work on all the texts and send them"). Each block of the
 * home page that shows one piece (the house, The Mechanism, the two championship rings) sets the piece on one side and, on the
 * other, a short text: by default the presentation sentence of the piece on its own page (its line, translated with the
 * catalogue), or the text written in the admin (« Textes de l'accueil »), language by language (empty = the line of the piece).
 *
 * Kept on the server (table ServerSetting, key HOME_TEXTS_KEY, a JSON { <block>: { <lang>: text } }: in the backups, kept
 * through updates); read by the page from /api/home-texts (server/routes/home-texts.ts). The version without its server
 * (Vercel) shows the lines of the pieces.
 */
import { HOUSE_SUMMARY } from "./houseSummary.js";
import { SPECIAL_PROJECT } from "./pieces.js";

export const HOME_LANGS = ["en", "fr", "es", "de", "nl", "ar"] as const;
export type HomeLang = (typeof HOME_LANGS)[number];
/** The texts written in the admin: block → language → text (a missing language: the line of the piece). */
export type HomeTexts = Record<string, Partial<Record<HomeLang, string>>>;

/** The piece of the house (the Butterfly pendant on its chain, on the black bust) and the piece of The Mechanism. */
export const HOUSE_PIECE = "skp-the-butterfly-effect";
export const MECHANISM_PIECE = "kevin-schade-dragon-ball-pendant";
/** (11/12/2026) The worlds added after the two rings: Losene Keita (shown) and Tulips on Tour (ready, off: src/pages/Home.tsx). */
export const KEITA_PIECE = "losene-keita-black-panther";
export const TULIPS_PIECE = "tulips-on-tour-medallion";

export type HomeBlock = {
  /** Its name in the base and on the page (data-home-text). */
  id: string;
  /** The piece it shows (its line is the text by default). */
  piece?: string;
  /** A block without a piece: its text by default, language by language (« The House », after Press). */
  defaults?: Partial<Record<HomeLang, string>>;
  /** Its longest text (HOME_TEXT_MAX by default). */
  max?: number;
  /** Its name in the admin (French, as the admin). */
  label: string;
  /** The height of its field in the admin (lines). */
  rows?: number;
  /** The words of the button that empties it, in the admin. */
  reset?: string;
};

/*
 * The words of the opening (Yoni, « Y copie 2 », 1. Hero principal: « Conserver le titre : THE ART OF INDIVIDUALITY. Ajouter
 * éventuellement une phrase courte : Where Diamond Heritage Meets Contemporary Culture. Bouton principal : EXPLORE THE CREATIONS. »):
 * small, on the floor of the museum. His English as he wrote it; the other languages translate it (the title and the button: the
 * words the site already had for them).
 */
export const OPENING_TITLE: Partial<Record<HomeLang, string>> = {
  en: "The Art of Individuality",
  fr: "L’Art de la singularité",
  es: "El arte de la singularidad",
  de: "Die Kunst der Individualität",
  nl: "De kunst van individualiteit",
  ar: "فنّ التفرّد",
};
export const OPENING_LINE: Partial<Record<HomeLang, string>> = {
  en: "Where Diamond Heritage Meets Contemporary Culture",
  fr: "Là où l’héritage du diamant rencontre la culture contemporaine",
  es: "Donde el legado del diamante se encuentra con la cultura contemporánea",
  de: "Wo das Erbe des Diamanten auf die zeitgenössische Kultur trifft",
  nl: "Waar het erfgoed van de diamant de hedendaagse cultuur ontmoet",
  ar: "حيث يلتقي إرث الألماس بالثقافة المعاصرة",
};
export const OPENING_BUTTON: Partial<Record<HomeLang, string>> = {
  en: "Explore the Creations",
  fr: "Explorer les créations",
  es: "Explorar las creaciones",
  de: "Die Kreationen entdecken",
  nl: "Verken de creaties",
  ar: "استكشفوا الإبداعات",
};

/** The blocks of the home page with one piece, in their order on the page. */
export const HOME_BLOCKS: HomeBlock[] = [
  // (07/12/2026) The words on the floor of the museum (Yoni, « Y copie 2 »).
  { id: "opening-title", defaults: OPENING_TITLE, max: 60, rows: 1, reset: "Revenir au titre de Yoni", label: "Ouverture : le titre (THE ART OF INDIVIDUALITY)" },
  { id: "opening-line", defaults: OPENING_LINE, max: 140, rows: 1, reset: "Revenir à la phrase de Yoni", label: "Ouverture : la phrase sous le titre" },
  { id: "opening-button", defaults: OPENING_BUTTON, max: 40, rows: 1, reset: "Revenir au bouton de Yoni", label: "Ouverture : le bouton (vers The Creations)" },
  { id: "house", piece: HOUSE_PIECE, label: "La Maison (en haut de la page)" },
  { id: "mechanism", piece: MECHANISM_PIECE, label: "Le mécanisme" },
  { id: "world-" + KEITA_PIECE, piece: KEITA_PIECE, label: "Univers : Losene Keita · Black Panther" },
  ...SPECIAL_PROJECT.map((r, i) => ({ id: "ring-" + r.slug, piece: r.slug, label: "Grande commande " + (i + 1) })),
  // (28/11/2026) After Press: a short summary of the story of Yoni (src/data/houseSummary.ts), beside his portrait.
  { id: "house-summary", defaults: HOUSE_SUMMARY, max: 1200, label: "The House (résumé, après Press)" },
];

export const HOME_TEXTS_KEY = "home.texts";
/** A text beside a piece stays short (one or two sentences). */
export const HOME_TEXT_MAX = 400;

/** What the base or the admin gives, kept only where it is valid: known blocks and languages, trimmed, not empty. */
export function cleanHomeTexts(value: unknown): HomeTexts {
  const out: HomeTexts = {};
  if (value === null || typeof value !== "object" || Array.isArray(value)) return out;
  for (const block of HOME_BLOCKS) {
    const given = (value as Record<string, unknown>)[block.id];
    if (given === null || typeof given !== "object" || Array.isArray(given)) continue;
    const texts: Partial<Record<HomeLang, string>> = {};
    for (const lang of HOME_LANGS) {
      const text = (given as Record<string, unknown>)[lang];
      if (typeof text !== "string") continue;
      const clean = text.replace(/\s+/g, " ").trim().slice(0, block.max ?? HOME_TEXT_MAX);
      if (clean) texts[lang] = clean;
    }
    if (Object.keys(texts).length > 0) out[block.id] = texts;
  }
  return out;
}
