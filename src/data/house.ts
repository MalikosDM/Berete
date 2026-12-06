/*
 * The page The House (/about): the story of Yoni Berete in chapters (texts: src/i18n/house/<language>.ts) and the places
 * of his personal photos. Every chapter, the three quotes and the portrait have a place for a photo; a place without its
 * photo shows nothing (never an empty frame, never an image put in its place: 24/11/2026). A photo is added either from the admin (tab "La Maison") or by dropping a file
 * named after its place ("portrait.jpg", "citation-1.jpg", "chapitre-03.jpg"...) in the folder "Berete - La Maison" of
 * the external disk, then npm run import-media.
 */
import { extra, media } from "./sources.js";
import type { Catalogue, MediaItem } from "./types.js";

/** The 12 chapters of the story, in order (the texts give them in the same order). */
export const HOUSE_CHAPTERS = 12;

/** After which chapter (0 = the first) each quote stands: 01 The Identity, 02 The Philosophy, 03 The Journey. */
export const HOUSE_QUOTES_AFTER = [1, 6, 10] as const;

/** The places of the photos: the portrait at the top, each quote, each chapter. */
export const housePhotoKey = {
  portrait: "portrait",
  quote: (i: number) => "citation-" + (i + 1),
  chapter: (i: number) => "chapitre-" + String(i + 1).padStart(2, "0"),
};

/** Every place, in the order of the page, with its name in the admin (French). */
export const HOUSE_PHOTO_PLACES: { key: string; name: string }[] = (() => {
  const places = [{ key: housePhotoKey.portrait, name: "Portrait (en haut de la page)" }];
  for (let i = 0; i < HOUSE_CHAPTERS; i++) {
    places.push({ key: housePhotoKey.chapter(i), name: "Chapitre " + (i + 1) });
    const q = HOUSE_QUOTES_AFTER.indexOf(i as (typeof HOUSE_QUOTES_AFTER)[number]);
    if (q >= 0) places.push({ key: housePhotoKey.quote(q), name: "Citation " + (q + 1) + (q === 0 ? " · L'Identité" : q === 1 ? " · La Philosophie" : " · Le Parcours") });
  }
  return places;
})();

/** The photo of a place: the one sent from the admin, else the file of the folder, else none. */
export function housePhoto(cat: Catalogue, key: string): MediaItem | null {
  const own = cat.house?.[key];
  if (own?.src) return own;
  return media.house?.[key] ?? null;
}

/** An image of the house, decorative (its text is the chapter beside it). */
const plain = (m: MediaItem | null | undefined): MediaItem | null => (m?.src ? { ...m, alt: "", caption: undefined } : null);

/**
 * His own photos where they fit a chapter (Yoni, 23/11/2026, sent on WhatsApp, scripts/extra-media.mjs). Since 24/11/2026 no
 * image of a jewel anywhere on the page (no sketch, no pendant, no chain, no piece), and no image put in place of a missing
 * photo: a chapter without a personal photo of Yoni shows none. Chapters 6 and 7 lost theirs (almost the same as chapter 5);
 * chapter 6 will get the photo of his first jewel, chapter 1 his grandfather at his desk (chapitre-06.jpg, chapitre-01.jpg in
 * the folder). Chapter 4 (Antwerp, at the loupe, in black and white) and 11 (his former office in Belgium) come from the folder.
 * Since 6/12/2026 (Malik: chapters 5 and 8 at the same desk with the same tray, 10 and 12 before the same Inter wall), chapters 8
 * and 12 have none: one photo of a sitting on the page, never two.
 */
const own = (name: string): MediaItem | null => plain(extra("house", name, { onBlack: false }));
const CHAPTER_IMAGES: (string | null)[] = [null, null, null, null, "desk-tray", null, null, null, "inter-rings", "inter-case-open", null, null];

/** The sitting each of his photos comes from (the same desk, the same wall): never two photos of one sitting on the page. */
export const HOUSE_SITTINGS: Record<string, string> = {
  "desk-tray": "desk",
  "desk-smile": "desk",
  "desk-smile-wide": "desk",
  "desk-pointing": "desk",
  "desk-scale": "desk",
  "inter-case-open": "inter-wall",
  "inter-case-closed": "inter-wall",
  "inter-ring": "inter-wall",
  "inter-rings": "rings",
};

/** The file of a photo, whatever its size or its version ("desk-tray.eacef1e19e.w640.webp" → "desk-tray"). */
export const photoFile = (src: string): string => (src.split("/").pop() ?? src).split(".")[0]!;

/** The photo of a chapter alone: his own (the admin, the folder), else the image of the house chosen for it. */
function chapterPhoto(cat: Catalogue, i: number): MediaItem | null {
  const name = CHAPTER_IMAGES[i];
  return housePhoto(cat, housePhotoKey.chapter(i)) ?? (name ? own(name) : null);
}

/**
 * The photos of the page as it shows them, in its order (the portrait, then each chapter and the quote after it) (6/12/2026,
 * Yoni's rule: never the same photo twice on a page): a photo already shown higher (the same file, or another photo of the same
 * sitting) leaves its place without one; a place without a photo of its own shows none.
 */
export function housePagePhotos(cat: Catalogue): { portrait: MediaItem | null; chapters: (MediaItem | null)[]; quotes: (MediaItem | null)[] } {
  const seen = new Set<string>();
  const fresh = (m: MediaItem | null): MediaItem | null => {
    if (!m?.src) return null;
    const file = photoFile(m.src);
    const keys = [m.src, "file:" + file, ...(HOUSE_SITTINGS[file] ? ["sitting:" + HOUSE_SITTINGS[file]] : [])];
    if (keys.some((k) => seen.has(k))) return null;
    keys.forEach((k) => seen.add(k));
    return m;
  };
  const portrait = fresh(housePhoto(cat, housePhotoKey.portrait));
  const chapters: (MediaItem | null)[] = [];
  const quotes: (MediaItem | null)[] = HOUSE_QUOTES_AFTER.map(() => null);
  for (let i = 0; i < HOUSE_CHAPTERS; i++) {
    chapters.push(fresh(chapterPhoto(cat, i)));
    const q = HOUSE_QUOTES_AFTER.indexOf(i as (typeof HOUSE_QUOTES_AFTER)[number]);
    if (q >= 0) quotes[q] = fresh(housePhoto(cat, housePhotoKey.quote(q)));
  }
  return { portrait, chapters, quotes };
}

/** The photo of a chapter, as the page shows it (never one already shown higher). */
export function houseChapterPhoto(cat: Catalogue, i: number): MediaItem | null {
  return housePagePhotos(cat).chapters[i] ?? null;
}
