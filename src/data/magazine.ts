/*
 * The page of a piece as a magazine (Yoni, 25/11/2026). After the film of the finished piece and its story, the photos go
 * from the whole to the detail, like a funnel:
 *   1. four photos of the whole piece: its main photo, then its front, its profile, its back when it has them;
 *   2. then the photos of its details, each small, with its paragraph beside it, at most five;
 *   3. every other photo behind "See more".
 * A paragraph beside a detail is always a sentence the house already wrote for the piece (its story, its details), never a
 * new one: each one goes with the photo that shows it best (looked at photo by photo). A sentence moved beside its photo
 * leaves the story at the top, so that it is read once. The words follow the language of the page: a sentence is found by
 * its place in its paragraph; when a translation cuts the paragraph into a different number of sentences, the whole
 * paragraph goes beside the photo.
 *
 * The order of the photos is proposed here (the order of the files and the fingerprints of the views); Yoni changes it in the
 * admin (« Photos de « Sous tous les angles », dans l'ordre ») and his order comes first (adminOrdered).
 */
import { fileBase } from "./pageMedia.js";
import { storyBlocks, type StoryBlock } from "./story.js";
import type { MediaItem, Piece } from "./types.js";
import { YONI } from "./yoni2711.js";

/** A sentence of the house: a paragraph of the story (counted among the paragraphs, from 0), or some of its sentences; or a detail. */
export type TextRef = { story: number; sentences?: number[] } | { detail: number };

/**
 * The removable link of The Safi Link in three real photos (Malik, 07/12/2026): the link alone (hd/the-safi-link/p02, on the
 * deep black of the site: its copy in extra/the-safi-link/clasp), the chain clipped on the jersey pendant of Noah Okafor
 * (hd/noah-okafor-jersey-pendant/p06), the necklace closed and worn (hd/the-safi-link/p01). Shown on both pages.
 */
export const SAFI_SEQUENCE = ["the-safi-link/clasp", "noah-okafor-jersey-pendant/p06", "the-safi-link/p01"];

/** A photo of a detail (its file in the folder of the piece: "p09") and the words beside it. */
export type Explain = {
  /** Its file in the folder of the piece ("p09"), or in the folder of another piece ("baguette-cuban-chain/p06": its chain). */
  photo: string;
  texts: TextRef[];
  /** The strongest moment of the section (the mechanism of the Inter ring): its photo larger. */
  big?: boolean;
  /**
   * A second photo, small, in the corner of the first (Yoni, 07/12/2026: the reverse and the clasp of FAM 1 « together if the
   * layout allows »; the original SKP logo beside the reverse it inspired). Found like `photo`; it opens large on its own.
   */
  inset?: string;
  /**
   * Several real photos side by side instead of one, in their order (a gesture told in steps: the Safi Link alone, the chain
   * clipped on the jersey pendant, the necklace closed and worn; Yoni, 07/12/2026). Each found like `photo` (the first is
   * `photo`); each opens large on its own. A real film of the gesture, when it comes, goes first.
   */
  sequence?: string[];
};

/** At most five photos with their paragraph: no endless page (25/11/2026). */
export const MAX_BLOCKS = 5;

/** The photos of the details and their sentences, piece by piece (each photo looked at, each sentence taken as written). */
export const EXPLAIN: Record<string, Explain[]> = {
  // The details of Yoni's texts (26-27/11/2026, src/data/yoni2711.ts), each beside the close-up that shows it (looked at photo by
  // photo). The Dragon Ball pendant: its validated sentences of 23/11 back (27/11/2026), the sphere and its cuts, Goku lifting it,
  // the seven Dragon Balls, the cuts turned every way.
  "kevin-schade-dragon-ball-pendant": [
    { photo: "p09", texts: [{ detail: 0 }] },
    { photo: "p14", texts: [{ detail: 1 }] },
    { photo: "p16", texts: [{ detail: 2 }] },
    { photo: "p11", texts: [{ detail: 3 }] },
  ],
  // The stars and diamonds around the crest, the stripes, the tricolour and its inscriptions, TIKUS and the 9 of Marcus Thuram's
  // ring, the Serie A emblem and its 20, the crown worn as a pendant beside the opened ring and its trophy (the strongest).
  "campione-d-italia-2023-2024": [
    { photo: "p52", texts: [{ detail: 0 }] },
    { photo: "p53", texts: [{ detail: 1 }] },
    { photo: "p12", texts: [{ detail: 2 }] },
    // 04 A Personal Legacy (1/12/2026, Yoni: « TIKUS » and the 9 read clearly, both): the close-up of the 4K film at 19 s.
    { photo: "inter-tikus/tikus-nine", texts: [{ detail: 3 }] },
    { photo: "p15", texts: [{ detail: 4 }] },
    { photo: "p45", texts: [{ detail: 5 }], big: true },
  ],
  // The celebration, the Swiss emblem and the Nigerian flag, the stripes, OKA 4, the crown, the settings of the arms and sleeves,
  // the Safi Link, the pendant on its bust as a trophy.
  "noah-okafor-jersey-pendant": [
    { photo: "p16", texts: [{ detail: 0 }] },
    { photo: "p17", texts: [{ detail: 1 }] },
    { photo: "p15", texts: [{ detail: 2 }] },
    { photo: "p09", texts: [{ detail: 3 }] },
    { photo: "p04", texts: [{ detail: 4 }] },
    { photo: "p11", texts: [{ detail: 5 }] },
    // The Safi Link (07/12/2026, Y copie 19): its link alone, the chain clipped on this pendant, the necklace closed and worn.
    { photo: "the-safi-link/clasp", sequence: SAFI_SEQUENCE, texts: [{ detail: 6 }] },
    { photo: "p02", texts: [{ detail: 7 }] },
  ],
  // The camouflage on the O, the two maps, the football, the settings of the O and the K, the links of its two-tone Cuban.
  "noah-okafor-oka-pendant": [
    { photo: "p06", texts: [{ detail: 0 }] },
    { photo: "p04", texts: [{ detail: 1 }] },
    { photo: "p03", texts: [{ detail: 2 }] },
    { photo: "p09", texts: [{ detail: 3 }] },
    { photo: "baguette-cuban-chain/p06", texts: [{ detail: 4 }] },
  ],
  // The AngeL Pendant (27/11/2026): the volume of the L, the mosaic of its diamonds, the angel resting against it, the back and its
  // emblem, the two golds together.
  "deniz-undav-l-pendant": [
    { photo: "p03", texts: [{ detail: 0 }] },
    { photo: "p06", texts: [{ detail: 1 }] },
    { photo: "p07", texts: [{ detail: 2 }] },
    { photo: "p01", texts: [{ detail: 3 }] },
    { photo: "p09", texts: [{ detail: 4 }] },
  ],
  // The AS Pendant (27/11/2026): the invisible-set baguettes, the AS monogram, the pointed silhouette.
  "angelo-stiller-as-pendant": [
    { photo: "p08", texts: [{ detail: 0 }] },
    { photo: "p07", texts: [{ detail: 1 }] },
    { photo: "p01", texts: [{ detail: 2 }] },
  ],
  // The O of white gold, the N of rose gold, the two golds together, the double row of its tennis chain.
  "noah-okafor-octagon-pendant": [
    { photo: "p03", texts: [{ detail: 0 }] },
    { photo: "p04", texts: [{ detail: 1 }] },
    { photo: "p06", texts: [{ detail: 2 }] },
    { photo: "two-row-tennis-chain/p03", texts: [{ detail: 3 }] },
  ],
  // The panther, jaws open, claws polished black, on its belt; the story of the night stays at the top.
  // Losene Keita — Black Panther (Yoni, Y copie 29, 07/12/2026): the panther up close, its marquise eyes, its fangs and claws, the
  // belt, the plates of his son's birth (LASANA, 06-09-2024, 07h31: the photo where all three read), the contrast of the materials.
  // The stills come from its film in 4K (scripts/messages-yoni-media.mjs).
  "losene-keita-black-panther": [
    { photo: "panther", texts: [{ detail: 0 }] },
    { photo: "p07", texts: [{ detail: 1 }] },
    { photo: "fangs-claws", texts: [{ detail: 2 }] },
    { photo: "belt", texts: [{ detail: 3 }] },
    { photo: "tribute", texts: [{ detail: 4 }] },
    { photo: "contrast", texts: [{ detail: 5 }] },
  ],
  // The back of the cross and its BRT mark.
  // MT — NEXUS CROSS (Yoni, 28/11/2026): each detail beside its close-up (the bezel mosaic, the MT signature, the emerald-cut
  // frame, the halo, the infinity chain, the bail).
  // Samuel Ballet's Jesus Piece (28/11/2026): its four details beside the close-ups of its film in 4K.
  "samuel-ballet-jesus-piece": [
    { photo: "crown-macro", texts: [{ detail: 0 }] },
    { photo: "claws", texts: [{ detail: 1 }] },
    { photo: "face-mosaic", texts: [{ detail: 2 }] },
    { photo: "crown-face", texts: [{ detail: 3 }] },
  ],
  "malik-tillman-cross-pendant": [
    { photo: "p08", texts: [{ detail: 0 }] },
    { photo: "p13", texts: [{ detail: 1 }] },
    { photo: "p11", texts: [{ detail: 2 }] },
    { photo: "p10", texts: [{ detail: 3 }] },
    { photo: "p19", texts: [{ detail: 4 }] },
    { photo: "p14", texts: [{ detail: 5 }] },
  ],
  // The jersey of a player's ring (his name and number), the crest in its shield of red stones, the cup under the crown.
  "vfb-stuttgart-dfb-pokal-2025": [
    { photo: "p11", texts: [{ detail: 0 }] },
    { photo: "p20", texts: [{ detail: 1 }] },
    { photo: "p14", texts: [{ detail: 2 }] },
  ],
  // The mosaic of the T, the Float Setting at its edges, the Serpent Bezel Setting of the 9, the ruby eye, the T and the 9.
  "marcus-thuram-t-serpent-pendant": [
    { photo: "p14", texts: [{ detail: 0 }] },
    { photo: "p16", texts: [{ detail: 1 }] },
    { photo: "p06", texts: [{ detail: 2 }] },
    { photo: "p02", texts: [{ detail: 3 }] },
    { photo: "p12", texts: [{ detail: 4 }] },
  ],
  // The back engraved around the BRT mark.

  // The polished letters among the roses and their marquise diamonds.
  // Its professional photos (28/11/2026): the ribbed edge like a coin, the roses and their marquise diamonds.
  // FAM 1 (Yoni, Y copie 28, 07/12/2026): the six marquise diamonds among the leaves (IMG_4123 framed on them: the whole photo
  // is in Every Angle), the letters FAM above the diamonds, the fluted border, the reverse with its clasp beside it.
  "tanguy-nianzou-fam-medallion": [
    { photo: "marquises", texts: [{ detail: 0 }] },
    { photo: "letters", texts: [{ detail: 1 }] },
    { photo: "edge", texts: [{ detail: 2 }] },
    { photo: "back", texts: [{ detail: 3 }], inset: "clasp" },
  ],
  // The back: the BRT mark and the word Faith.
  "lois-openda-script-pendant": [{ photo: "p12", texts: [{ story: 0, sentences: [1] }] }],
  // The figure in coloured stones among the tulips, the wheel in baguettes raised over the diamonds, the engraved back.
  "tulips-on-tour-medallion": [
    { photo: "p16", texts: [{ story: 1, sentences: [1] }] },
    { photo: "p12", texts: [{ story: 2 }] },
    { photo: "p06", texts: [{ story: 3, sentences: [0] }] },
  ],
  // The engraved back and its BRT mark.
  // SKP — The Butterfly Effect (Yoni, Y copie 32, 07/12/2026): the globe and the face, the Phantom wings, the face and its
  // sunglasses, the purple stones, the pear diamond, the bail, the reverse (a dedicated feature: larger, with the original SKP
  // logo beside it), the Butterfly Chain.
  "skp-the-butterfly-effect": [
    { photo: "p62", texts: [{ detail: 0 }] },
    { photo: "p72", texts: [{ detail: 1 }] },
    { photo: "p63", texts: [{ detail: 2 }] },
    { photo: "p75", texts: [{ detail: 3 }] },
    { photo: "p74", texts: [{ detail: 4 }] },
    { photo: "p71", texts: [{ detail: 5 }] },
    { photo: "p69", texts: [{ detail: 6 }], big: true, inset: "skp-logo" },
    { photo: "michy-batshuayi-butterfly-chain/p55", texts: [{ detail: 7 }] },
  ],
  // The clasp, a flower of marquise diamonds around the BRT mark; the story of the chain stays at the top.
  // The four details of the brief « The Safe Link » (Yoni, 2/12/2026), each beside a real photo: the back of its links (how they
  // join), a flower up close (its halos), its clasp (the removable connection), its side (rose gold and diamonds).
  "the-safi-link": [
    { photo: "links", texts: [{ detail: 0 }] },
    { photo: "halo", texts: [{ detail: 1 }] },
    // 03 — The Interchangeable Connection (07/12/2026): the same three real photos, in the same order.
    { photo: "the-safi-link/clasp", sequence: SAFI_SEQUENCE, texts: [{ detail: 2 }] },
    { photo: "contrast", texts: [{ detail: 3 }] },
  ],
  // Chain and plate in their trunk, on its red lining.
  sirius: [{ photo: "p04", texts: [{ story: 0, sentences: [3] }] }],
  // The back carved with stars and the BRT mark.
  "thorns-and-roses-crucifix": [{ photo: "p06", texts: [{ story: 0, sentences: [1] }] }],
  // The back: arms carved with stars, the BRT mark at their crossing.
  "baguette-cross-pendant": [{ photo: "p03", texts: [{ story: 0, sentences: [1] }] }],
  // The carved back and its BRT mark in white gold.
  "crown-of-thorns-jesus-piece": [{ photo: "p17", texts: [{ story: 0, sentences: [2] }] }],
  // The bail crowned with a marquise flower, over the border of marquise diamonds.
  // N°14 — Astralis (Yoni, Y copie 30, 07/12/2026): the constellation, the N and the 14, Aquarius over the flames, the border of
  // marquises, the mosaic-set side (a still of its film in 4K), the bail, the engraved reverse (its names never explained).
  "celestial-initial-medallion": [
    { photo: "p03", texts: [{ detail: 0 }] },
    { photo: "p08", texts: [{ detail: 1 }] },
    { photo: "p04", texts: [{ detail: 2 }] },
    { photo: "p02", texts: [{ detail: 3 }] },
    { photo: "side", texts: [{ detail: 4 }] },
    { photo: "p06", texts: [{ detail: 5 }] },
    { photo: "p17", texts: [{ detail: 6 }] },
  ],
  // The back carved with stars, the BRT mark at its centre.
  "jesus-piece-red-flowers": [{ photo: "p05", texts: [{ story: 0, sentences: [1] }] }],
  // A flower of round diamonds and its marquise leaves on the twisted links, the clasp around the BRT mark.
  "brt-flower-chain": [
    { photo: "p15", texts: [{ story: 0, sentences: [1] }] },
    { photo: "p11", texts: [{ story: 0, sentences: [2] }] },
  ],
  // The domed clasp, BRT and the diamond of the house in rose gold.
  "baguette-cuban-chain": [{ photo: "p10", texts: [{ story: 0, sentences: [1] }] }],
  // The flat clasp set around the BRT mark.
  "rose-iced-cuban-chain": [{ photo: "p03", texts: [{ story: 0, sentences: [1] }] }],
  // The domed clasp, BRT raised in polished gold.
  "wide-rose-iced-cuban-chain": [{ photo: "p03", texts: [{ story: 0, sentences: [1] }] }],
  // The domed clasp, BRT and the diamond of the house in rose gold.
  "white-iced-cuban-chain": [{ photo: "p01", texts: [{ story: 0, sentences: [1] }] }],
  // The BRT mark inside the band.
  "oval-eternity-band": [{ photo: "p04", texts: [{ story: 0, sentences: [1] }] }],
  // A fleur-de-lis under First World Cup Game, the green enamel along the shank; the top of the ring stays at the top.
  "bosnia-and-herzegovina-world-cup-2026-ring": [
    { photo: "b04462", texts: [{ story: 1, sentences: [0] }] },
    { photo: "b04470", texts: [{ story: 1, sentences: [1] }] },
  ],
};

/**
 * The photos of the whole piece chosen by eye, where the views written for the photos would mislead (a close-up written as a
 * profile): only these, in this order.
 */
export const OVERVIEW: Record<string, string[]> = {
  // « Every Angle » of Yoni's pages (26-27/11/2026): four photos chosen first, the whole piece from the front always first (even
  // when the opening shows it too), then See More.
  "kevin-schade-dragon-ball-pendant": ["p18", "p20", "p08", "p06"],
  "vfb-stuttgart-dfb-pokal-2025": ["p17", "p16", "p19", "p22"],
  "campione-d-italia-2023-2024": ["p55", "p01", "p06", "p41"],
  "kenan-yildiz-celebration-pendant": ["p07", "p06", "p02", "p03"],
  "noah-okafor-oka-pendant": ["p05", "p08", "p07", "p14"],
  // (27/11/2026, Yoni: Every Angle on every page, right after the vision: the jersey whole, its back, its collar, its base.)
  // (07/12/2026: its back with the chain, p06, is now the second photo of the Safi Link beside its detail: its Swiss emblem instead.)
  "noah-okafor-jersey-pendant": ["p20", "p18", "p10", "p12"],
  // (2/12/2026, brief « The Safe Link »: the complete chain, its front composition, three quarters, the macro of a flower; its
  // three quarters up close, the whole necklace at three quarters being its card in The Language of Links.)
  "the-safi-link": ["front", "composition", "depth", "flower"],
  // The AngeL Pendant: whole from the front with its angel, three-quarters for the relief of the L, the mosaic, the angel.
  "deniz-undav-l-pendant": ["p10", "p08", "p05", "p04"],
  // The AS Pendant: whole from the front, three-quarters for its construction, the invisible-set baguettes, the round diamonds.
  "angelo-stiller-as-pendant": ["p11", "p10", "p05", "p09"],
  // MT — NEXUS CROSS (28/11/2026): the cross from the front, the whole creation with its infinity chain, its centre and the MT,
  // the chain.
  "malik-tillman-cross-pendant": ["p17", "p06", "p15", "p18"],
  // The Thorned T (28/11/2026): from the front, turned, up close, on its chain (its thorns up close behind See More).
  "marcus-thuram-thorned-t-pendant": ["cover", "angle", "close", "on-chain"],
  // Samuel Ballet's Jesus Piece: whole from the front, three-quarters (its relief), its crown, its face.
  "samuel-ballet-jesus-piece": ["front", "threequarter", "crown", "face"],
  // FAM 1 (Yoni, Y copie 28): IMG_4067 the whole front, IMG_4147 three-quarters, IMG_4900 with its chain, IMG_4123 the macro.
  "tanguy-nianzou-fam-medallion": ["front", "three-quarter", "angle-chain", "roses"],
  // SKP — The Butterfly Effect (Y copie 32): the pendant on its chain, the pendant alone, three-quarters, its depth.
  "skp-the-butterfly-effect": ["p54", "p68", "p70", "p52"],
  // N°14 — Astralis (Y copie 30): four balanced photos, the whole front first.
  "celestial-initial-medallion": ["p07", "p16", "p05", "p15"],
  // Losene Keita — Black Panther (Y copie 29): the panther and its whole belt from the front first.
  "losene-keita-black-panther": ["p10", "p08", "p05", "p04"],
  // The oval eternity band: upright from the front, lying on its side, three-quarters (its BRT mark inside, beside its detail).
  "oval-eternity-band": ["p02", "p01", "p03"],
  // The Bosnia ring (28/11/2026: four really different views): its top face on, its side with a name and a number, its back
  // with a fleur-de-lis, its top from above with First World Cup Game.
  "bosnia-and-herzegovina-world-cup-2026-ring": ["b04512", "b04506", "b04487", "b04504"],
  // (27/11/2026: its bust p01, all black in a small frame, gives its place to the N and its pears.)
  "noah-okafor-octagon-pendant": ["p09", "p10", "p05", "p07"],
  // Y copie 22 (Malik, 07/12/2026), in this exact order: 1 the front, whole; 2 three-quarters; 3 the back; 4 the macro of its
  // diamonds and its eye (p09: the pear eye of the serpent among its diamonds; Malik, 07/12/2026: p04 was the macro of the bail).
  // The four the same size (Grid of MagazineGallery).
  "marcus-thuram-t-serpent-pendant": ["p08", "p17", "p10", "p09"],
};

/** The sentences of a paragraph (as the browser cuts them in the language of the page). */
export function sentencesOf(text: string, lang = "en"): string[] {
  const Segmenter = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: "sentence" }) => { segment(t: string): Iterable<{ segment: string }> } }).Segmenter;
  const parts = Segmenter ? [...new Segmenter(lang, { granularity: "sentence" }).segment(text)].map((s) => s.segment) : text.split(/(?<=[.!?؟])\s+/);
  return parts.map((s) => s.trim()).filter(Boolean);
}

/** The paragraphs of a story (its titles and closing quote left aside). */
const paragraphsOf = (story: string) => storyBlocks(story).filter((b) => b.kind === "paragraph").map((b) => b.text);

/** The views of a photo that show the piece whole (src/data/views.ts). */
const WHOLE = new Set(["front", "whole", "angle", "side", "back", "bust"]);

export type MagazineBlock = { item: MediaItem; texts: { title?: string; text: string }[]; big?: boolean; inset?: MediaItem; sequence?: MediaItem[] };

export type Magazine = {
  /** The four photos of the whole piece. */
  overview: MediaItem[];
  /** The photos of its details, each with its words. */
  blocks: MagazineBlock[];
  /** Every other photo and film, behind "See more". */
  rest: MediaItem[];
  /** The story at the top, without the sentences moved beside their photo. */
  story: StoryBlock[];
  /** The details already told beside their photo (src/data/types.ts Detail, by their place). */
  usedDetails: Set<number>;
};

/**
 * Whether Yoni ordered the photos of the piece himself in the admin: its list in the base is not the one of the catalogue.
 * His order then comes first, as he gave it.
 */
export function adminOrdered(own: Pick<Piece, "gallery"> | undefined, catalogue: Pick<Piece, "gallery"> | undefined): boolean {
  if (!own || !catalogue) return false;
  const a = own.gallery.map((m) => m.src).join("|");
  const b = catalogue.gallery.map((m) => m.src).join("|");
  return a !== b;
}

/**
 * The page of the piece as a magazine: its story at the top, then its photos from the whole to the detail. `items` are its
 * photos and films in the order of the page (each once: src/data/pageMedia.ts); `english` its texts in English (to know how
 * the house cut them into sentences); `ordered`: the order of the admin, kept as it is.
 */
export function magazineOf(
  piece: Pick<Piece, "slug" | "story" | "details">,
  english: Pick<Piece, "story" | "details"> | undefined,
  items: MediaItem[],
  { lang = "en", ordered = false, sameViews = [] as string[][], extra = [] as MediaItem[] } = {},
): Magazine {
  const paragraphs = paragraphsOf(piece.story);
  const source = english ? paragraphsOf(english.story) : paragraphs;
  // Its photos by file; `extra`: photos it may still show beside a detail or first in Every Angle (the photos of its opening, a
  // photo of its chain in the folder of the chain), by file and by "folder/file".
  const folderFile = (m: MediaItem) => (m.src.split("/").slice(-2, -1)[0] ?? "") + "/" + fileBase(m.src);
  const byFile = new Map<string, MediaItem>([...extra.flatMap((m) => [[fileBase(m.src), m], [folderFile(m), m]] as [string, MediaItem][]), ...items.map((m) => [fileBase(m.src), m] as [string, MediaItem])]);
  // The sentences taken, paragraph by paragraph ("all": the whole paragraph).
  const taken = new Map<number, Set<number> | "all">();
  const usedDetails = new Set<number>();
  const blocks: MagazineBlock[] = [];
  // At most five sentences of its story beside photos; every detail of Yoni beside its photo.
  const wanted = (EXPLAIN[piece.slug] ?? []).filter((e) => byFile.has(e.photo)).slice(0, Math.max(MAX_BLOCKS, piece.details.length));
  // The story at the top always keeps a paragraph of its own: never all of it beside the photos.
  const storyRefs = wanted.flatMap((e) => e.texts).filter((r): r is { story: number; sentences?: number[] } => "story" in r);
  const whole = new Set(storyRefs.filter((r) => !r.sentences).map((r) => r.story));
  const keepFirst = paragraphs.length > 0 && paragraphs.every((_, i) => whole.has(i));
  for (const e of wanted) {
    const texts: { title?: string; text: string }[] = [];
    for (const r of e.texts) {
      if ("detail" in r) {
        const d = piece.details[r.detail];
        if (!d || usedDetails.has(r.detail)) continue;
        usedDetails.add(r.detail);
        texts.push({ title: d.title, text: d.text });
        continue;
      }
      const p = paragraphs[r.story];
      if (p === undefined || (keepFirst && r.story === 0)) continue;
      if (taken.get(r.story) === "all") continue;
      const here = sentencesOf(p, lang);
      const there = sentencesOf(source[r.story] ?? p, "en");
      if (r.sentences && here.length === there.length && r.sentences.every((s) => s < here.length)) {
        const set = (taken.get(r.story) as Set<number> | undefined) ?? new Set<number>();
        const fresh = r.sentences.filter((s) => !set.has(s));
        if (fresh.length === 0) continue;
        fresh.forEach((s) => set.add(s));
        taken.set(r.story, set.size === here.length ? "all" : set);
        texts.push({ text: fresh.map((s) => here[s]).join(" ") });
      } else {
        // A translation cut otherwise: the whole paragraph, once (its sentences already given elsewhere are not repeated) —
        // unless the story at the top would be left without any paragraph: then the sentence stays in the story.
        const left = paragraphs.filter((_, i) => i !== r.story && taken.get(i) !== "all").length;
        if (left === 0) continue;
        taken.set(r.story, "all");
        texts.push({ text: p });
      }
    }
    const inset = e.inset ? byFile.get(e.inset) : undefined;
    const sequence = (e.sequence ?? []).map((name) => byFile.get(name)).filter((m): m is MediaItem => Boolean(m));
    const item = sequence[0] ?? byFile.get(e.photo)!;
    if (texts.length > 0) blocks.push({ item, texts, ...(e.big ? { big: true } : {}), ...(inset ? { inset } : {}), ...(sequence.length > 1 ? { sequence } : {}) });
  }
  // A paragraph given whole beside one photo, and some of its sentences beside another: the whole wins, the other goes.
  for (const b of blocks) b.texts = b.texts.filter((t, i, all) => all.findIndex((x) => x.text === t.text) === i);

  // The story at the top: what was not moved beside a photo; a title left without its paragraphs goes with them.
  let n = -1;
  const top: StoryBlock[] = [];
  for (const b of storyBlocks(piece.story)) {
    if (b.kind !== "paragraph") {
      top.push(b);
      continue;
    }
    n += 1;
    const t = taken.get(n);
    if (t === "all") continue;
    if (t) {
      const left = sentencesOf(b.text, lang).filter((_, i) => !t.has(i));
      if (left.length > 0) top.push({ kind: "paragraph", text: left.join(" ") });
      continue;
    }
    top.push(b);
  }
  const story = top.filter((b, i) => b.kind !== "title" || (top[i + 1] !== undefined && top[i + 1]!.kind === "paragraph"));

  // The photos of the whole: in the order of the admin when Yoni gave one; else its main photo, then its front, its profile,
  // its back, then the next photos of the whole piece (never two photos of the same view).
  const inBlocks = new Set(blocks.flatMap((b) => [b.item.src, ...(b.inset ? [b.inset.src] : []), ...(b.sequence ?? []).map((m) => m.src)]));
  const pool = items.filter((m) => !inBlocks.has(m.src));
  const photos = pool.filter((m) => m.type !== "video");
  const viewOf = new Map<string, number>();
  sameViews.forEach((names, i) => names.forEach((name) => viewOf.set(name, i)));
  const overview: MediaItem[] = [];
  const seenViews = new Set<number>();
  const add = (m: MediaItem | undefined) => {
    if (!m || overview.includes(m) || overview.length >= 4) return;
    const v = viewOf.get(fileBase(m.src));
    if (v !== undefined && seenViews.has(v)) return;
    if (v !== undefined) seenViews.add(v);
    overview.push(m);
  };
  if (OVERVIEW[piece.slug] && YONI[piece.slug]) {
    // Yoni's choice (26-27/11/2026) wins over every order: his four photos, from its photos or from its opening.
    for (const name of OVERVIEW[piece.slug]!) {
      const m = pool.find((x) => fileBase(x.src) === name) ?? (inBlocks.has(byFile.get(name)?.src ?? "") ? undefined : byFile.get(name));
      if (m && !overview.includes(m)) overview.push(m);
    }
  } else if (ordered) {
    overview.push(...pool.slice(0, 4));
  } else if (OVERVIEW[piece.slug]) {
    for (const name of OVERVIEW[piece.slug]!) add(pool.find((m) => fileBase(m.src) === name));
  } else {
    const onBlack = (m: MediaItem) => m.onBlack !== false;
    add(photos.find((m) => onBlack(m) && (!m.view || WHOLE.has(m.view))) ?? photos[0]);
    for (const kinds of [["front"], ["side", "angle"], ["back"]]) add(photos.find((m) => onBlack(m) && !overview.includes(m) && m.view !== undefined && kinds.includes(m.view)));
    for (const m of photos) if (!m.view || WHOLE.has(m.view)) add(m);
    for (const m of pool) add(m);
    // Photos all of one view (their fingerprints alike): the others still fill the row, rather than one photo alone.
    for (const m of [...photos, ...pool]) if (overview.length < 4 && !overview.includes(m)) overview.push(m);
  }
  const rest = pool.filter((m) => !overview.includes(m));
  return { overview, blocks, rest, story, usedDetails };
}
