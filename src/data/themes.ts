/*
 * The universe of each piece: the page of a piece keeps the same structure for every piece, but entering it means
 * entering the world of the piece. A universe is made of:
 *   - a full-screen backdrop: an AI background when there is one (src/data/universes.generated.json, made by
 *     `npm run universes`), else a procedural composition (deep colours, light, texture, smoke, particles);
 *   - the typography of its title (free licensed fonts, served by the site: public/fonts/universe);
 *   - a cinematic entrance of 1 to 2 seconds, the first time the page opens in a visit (never on a return);
 *   - its own effects, ambient and during the scroll (src/components/universe), light on phones;
 *   - sometimes a watermark (a glyph, a number) in the depth of the backdrop.
 *
 * A piece names a preset (a universe of the house) and may change any of its parts; the admin edits the same object
 * ("Univers de la page"). A piece without one gets the universe of the house. The colours live in the backdrop, the
 * title and the effects only: the accent of the interface (buttons, links, lines) stays rose gold, and the texts stay
 * light on a dark ground (contrast AA). Blue never comes into the interface; only the night blue of Inter Milan, deep and
 * dark, lives in the backdrop of its own page.
 */
import universes from "./universes.generated.json" with { type: "json" };

export const THEME_TEXTURES = ["none", "grain", "silk", "rays", "stripes", "scales", "petals", "facets", "pitch", "clockwork", "rain", "stars", "origins"] as const;
export const THEME_LIGHTS = ["halo", "spotlight", "beam", "aura", "ember"] as const;
/** The former slow motion of the backdrop: kept for the universes written before the effects (it maps to an effect). */
export const THEME_MOTIONS = ["none", "drift", "pulse", "sparkle", "flutter", "rise", "rotate"] as const;
export const THEME_ENTRANCES = ["ignite", "flash", "smoke", "stars", "flutter", "tunnel", "spotlight", "glint", "bloom", "rain", "tick", "unfold"] as const;
export const THEME_EFFECTS = [
  "dust",
  "embers",
  "glints",
  "lightning",
  "speedlines",
  "impact",
  "butterflies",
  "iridescence",
  "confetti",
  "gold-confetti",
  "twenty-stars",
  "petals",
  "rain",
  "stars",
  "smoke",
  "smoke-rise",
  "genkidama",
  "moon",
  // 21/11/2026: the lights of an AI background that come alive (its spots), and the effects that carry its image on.
  "scene",
  "flashes",
  "serpent",
  "fireflies",
  "sparks",
  "light-lines",
  "prism",
  "dew",
  "beam-dust",
  "drops",
  // The endless space of The Hand: lines of light rushing to the sphere, rings rippling from it, its light breathing.
  "void",
  // The Japanese night of Sirius: red maple leaves falling.
  "maple",
  // The sky of the angel (Deniz Undav, 23/11/2026): a few white feathers drifting down.
  "feathers",
  // The gold of the champions (Inter, VfB, 25/11/2026): a golden light and reflections on the background, a golden rule under
  // the title.
  "gold-light",
  // The rooms of Yoni (evening of 13/12/2026): fireworks bursting now and then in the sky (VfB), the reflections twinkling on the
  // river and the lights of the town (Bosnia), the flag that ripples (Bosnia).
  "fireworks",
  "water",
  "city",
  "flag",
  // An effect on the piece itself, that ties it to its world (src/components/universe/JewelFx.tsx).
  "jewel-sheen",
  "jewel-sparkle",
  "jewel-halo",
  "jewel-warm",
  "jewel-beam",
  "jewel-prism",
  "jewel-void",
  "jewel-blood",
] as const;

/** The effects drawn on the piece itself: a piece takes the first one of its universe. */
export const JEWEL_EFFECTS = ["jewel-sheen", "jewel-sparkle", "jewel-halo", "jewel-warm", "jewel-beam", "jewel-prism", "jewel-void", "jewel-blood"] as const;
export type JewelEffect = (typeof JEWEL_EFFECTS)[number];
export const jewelOf = (effects: readonly string[]): JewelEffect | null => (JEWEL_EFFECTS.find((e) => effects.includes(e)) ?? null);

export type ThemeTexture = (typeof THEME_TEXTURES)[number];
export type ThemeLight = (typeof THEME_LIGHTS)[number];
export type ThemeMotion = (typeof THEME_MOTIONS)[number];
export type ThemeEntrance = (typeof THEME_ENTRANCES)[number];
export type ThemeEffect = (typeof THEME_EFFECTS)[number];

/** The typography of a title: one weight of one free font (OFL), served by the site. */
export type ThemeFontSpec = {
  /** Its name in the admin (French). */
  name: string;
  /** The CSS family, before the fonts of the site (Arabic and the missing letters fall back to them). */
  family: string | null;
  /** Its file in public/fonts/universe (null: the font of the site). */
  file: string | null;
  weight: number;
  italic?: boolean;
  /** Capitals or not, the spacing of the letters, and a size factor (some fonts are wider, others narrower). */
  caps: boolean;
  tracking: string;
  scale: number;
};

export const THEME_FONTS = {
  maison: { name: "La Maison (Cormorant, la police du site)", family: null, file: null, weight: 400, caps: true, tracking: "0.06em", scale: 1 },
  pinceau: { name: "Pinceau japonais (Shojumaru)", family: "Shojumaru", file: "shojumaru-latin-400-normal", weight: 400, caps: true, tracking: "0.03em", scale: 0.8 },
  aerien: { name: "Fine et aérienne (Italiana)", family: "Italiana", file: "italiana-latin-400-normal", weight: 400, caps: true, tracking: "0.1em", scale: 1 },
  trophee: { name: "Gravée, trophée (Cinzel)", family: "Cinzel", file: "cinzel-latin-600-normal", weight: 600, caps: true, tracking: "0.07em", scale: 0.86 },
  "gothique-allemande": { name: "Gothique allemande (Grenze Gotisch)", family: "Grenze Gotisch", file: "grenze-gotisch-latin-600-normal", weight: 600, caps: false, tracking: "0.01em", scale: 1.04 },
  stade: { name: "Sportive, stade (Big Shoulders)", family: "Big Shoulders Display", file: "big-shoulders-display-latin-700-normal", weight: 700, caps: true, tracking: "0.02em", scale: 1.22 },
  gothique: { name: "Lettres gothiques (Pirata One)", family: "Pirata One", file: "pirata-one-latin-400-normal", weight: 400, caps: false, tracking: "0.02em", scale: 1.12 },
  sacre: { name: "Capitales sacrées (Marcellus SC)", family: "Marcellus SC", file: "marcellus-sc-latin-400-normal", weight: 400, caps: false, tracking: "0.05em", scale: 1 },
  bodoni: { name: "Italique de joaillier (Bodoni Moda)", family: "Bodoni Moda", file: "bodoni-moda-latin-500-italic", weight: 500, italic: true, caps: false, tracking: "0", scale: 1.04 },
  cadran: { name: "Cadran de montre (Michroma)", family: "Michroma", file: "michroma-latin-400-normal", weight: 400, caps: true, tracking: "0.04em", scale: 0.7 },
  deco: { name: "Art déco parisien (Poiret One)", family: "Poiret One", file: "poiret-one-latin-400-normal", weight: 400, caps: true, tracking: "0.1em", scale: 1 },
  douce: { name: "Douce et vivante (Fraunces)", family: "Fraunces", file: "fraunces-latin-600-italic", weight: 600, italic: true, caps: false, tracking: "0", scale: 1.02 },
  geometrie: { name: "Géométrique, facettes (Syncopate)", family: "Syncopate", file: "syncopate-latin-700-normal", weight: 700, caps: true, tracking: "0.06em", scale: 0.72 },
  etoile: { name: "Fine et espacée (Tenor Sans)", family: "Tenor Sans", file: "tenor-sans-latin-400-normal", weight: 400, caps: true, tracking: "0.14em", scale: 0.94 },
} satisfies Record<string, ThemeFontSpec>;

export type ThemeFont = keyof typeof THEME_FONTS;
export const THEME_FONT_KEYS = Object.keys(THEME_FONTS) as ThemeFont[];

/** The brush font of the watermark when it is a Japanese glyph (only the part of the font that holds 力 is served). */
export const MARK_BRUSH_FILE = "yuji-boku-115-400-normal";

/** The AI backgrounds made by `npm run universes` (their files are in public/media/universes). */
export type Backdrop = {
  name: string;
  /** Width / height of the image. */
  ratio: number;
  /** Where the heart of the image is (0 to 1): it is placed behind the piece. */
  focusX: number;
  focusY: number;
  /**
   * Where the piece stands in the image (25/11/2026): its centre as shares of the computer image (anchor) and of the phone image
   * (mobileAnchor); the page places the image so that this point is under the piece at every size (src/components/Universe.tsx).
   */
  anchor?: [number, number];
  mobileAnchor?: [number, number];
  /**
   * The phone takes the portrait image of another background (28/11/2026: the VfB victory keeps its wide image on a computer;
   * on a phone, the stadium at night of 21/11 — its roof, its lights, its stands — instead of a sky of red smoke).
   */
  mobileFrom?: string;
  /**
   * With `mobileFrom`: where the piece stands in that portrait image (28/11/2026: the VfB ring over the roof and the lights of
   * the stadium, the stands and the pitch under it, the red smoke kept low behind the words).
   */
  mobileFromAnchor?: [number, number];
  /** An image on black placed freely (its sphere above the piece, never held by the edges of the screen; its edges fade). */
  free?: boolean;
  /** With `free`: how far the image comes down from the top, as a share of the height of the screen (computer, phone). */
  drop?: [number, number];
  /**
   * With `free` (28/11/2026, the Genki Dama): its sphere (`core`, `mobileCore`) whole right under the menu, the piece right under the
   * sphere, its chain melting into the bottom of its light (the opening keeps the room for it, [data-crown] of src/index.css).
   */
  crown?: boolean;
  /**
   * With `free` (10/12/2026, Yoni: the Genkidama of 20/11 back, « genkidama-origine »): `drop` counts from the bottom of the menu,
   * so that the top of the image (its sphere, cut by the top of the picture) starts right under the menu at every size of screen.
   */
  underMenu?: boolean;
  /** The share of the height of the opening kept free above the piece, for what the image holds there (the sphere): computer, phone. */
  below?: [number, number];
  /**
   * With `free` and `core` (11/12/2026), on a computer: the sphere sized on the screen under the menu, its top where the second
   * number says (since the morning of 11/12, above the menu: only its lower part shows), the pendant right under the sphere and
   * whole above the bottom of the screen ([data-sphere-top] of src/index.css, src/components/Universe.tsx): [the size of the sphere, the dark
   * sky above it, both as shares of the screen under the menu; how far the top of the chain comes up into the sphere, a share of
   * its size; the air under the pendant, a share of the screen].
   */
  sphereTop?: [number, number, number, number];
  /**
   * The same on a phone and an upright tablet (11/12/2026, Yoni: the sphere risen, the pendant larger, as far as the room allows):
   * [the diameter of the sphere, a share of the height of the room of the pendant; how far the top of the chain comes up into it,
   * a share of its size]. The room of the pendant starts just under the menu ([data-sphere-top] of src/index.css): only the lower
   * part of the sphere shows.
   */
  mobileSphereTop?: [number, number];
  /** Its depth maps (scripts/universe-depth.py): their versions, computer (d) and phone (m), "<id>-depth.<v>.webp". */
  depth?: { d: string; m?: string };
  /** The widths of the files, landscape ("<id>-<w>") and portrait for phones ("<id>-m-<w>"), each in AVIF and WebP. */
  widths: number[];
  mobileWidths: number[];
  /** (13/12/2026) Its own image for an iPad held flat ("<id>-t-<w>", The Safi Link: 4:3): its widths, its proportions, its anchor. */
  tabletWidths?: number[];
  tabletRatio?: number;
  tabletAnchor?: [number, number];
  /** The fingerprint of its files, in their names (a background made since 23/11/2026): "<id>-1600.<version>.webp". */
  version?: string;
  /**
   * (Evening of 13/12/2026, the rooms of Yoni) The piece laid over the image where it stands in it (src/components/Universe.tsx,
   * src/components/universe/StagePiece.tsx): [x of its middle, y of its foot, its height], shares of the 16:9 image (d), of the 4:3
   * one (t) and of the 9:16 one (m); its cut-out (view: an id of src/data/cutouts.generated.json, « bust »: the bust of The Safi
   * Link cut under its necklace), the part of its file that holds it (box: left, top, right, bottom) and its proportions (ratio:
   * height / width); reflect: its reflection on the floor. A room takes its 9:16 image on a phone only (SALLE_PHONE), never on an
   * iPad. low (14/12/2026): how low on the screen its foot may come when the piece is taller than the screen leaves under the menu
   * (the room then grows a little beyond its cover).
   */
  stage?: { view: string; d: [number, number, number]; t?: [number, number, number]; m: [number, number, number]; box: [number, number, number, number]; ratio: number; reflect?: boolean; low?: number };
  /** With `core`: only the edge of the sphere breathes (a sphere larger than the screen, the Genki Dama of 13/12/2026). */
  rim?: boolean;
  /** A sphere of light in the image (Genkidama): its centre and its radius, as shares of the width, landscape and portrait. */
  core?: [number, number, number];
  mobileCore?: [number, number, number];
  /** Its own portrait for phones, made for a whole screen: it also surrounds the stories of its piece. */
  portrait?: boolean;
  /** The moon of the image (effect "moon"): its centre and its radius, the same way. */
  moon?: [number, number, number];
  mobileMoon?: [number, number, number];
  /** The lights of the image that come alive (effect "scene"), on the computer image (d) and the phone image (m). */
  spots?: BackdropSpot[];
  /** Where some effects of the canvas happen: [left, top, right, bottom], shares of the image. */
  regions?: Record<string, { d?: [number, number, number, number]; m?: [number, number, number, number] }>;
  /** A sequence: its images (backdrops of their own, with their lights), one after the other in a slow fade, `hold` seconds each. */
  sequence?: string[];
  hold?: number;
};

/** One light of an AI background (scripts/universe-media.mjs; the meaning of its numbers by kind: src/components/Universe.tsx). */
export type BackdropSpot = { k: string; tone?: string; seq?: boolean; i?: number; d?: number[]; m?: number[] };
export const BACKDROPS = universes.backdrops as unknown as Record<string, Backdrop>;

/**
 * The decors drawn in code (27/11/2026): no image at all, layers of light, haze and stone drawn by the page itself
 * (src/components/universe/CodeScene.tsx), locked on the piece at every size. A backdrop of a theme may name one of them.
 */
export const CODE_SCENES = {
  "trophy-room": { name: "La salle des trophées : socle en marbre noir, lumière chaude du haut, lignes d'un terrain de nuit" },
  "octagon-gallery": { name: "La galerie octogonale : arches de pierre noire, lumière froide à gauche, rose à droite, sol miroir" },
  "as-signature": { name: "La signature : étude architecturale en diamants (chevrons des baguettes et silhouette en pointe, en traits de lumière)" },
  "safe-link": { name: "Le monde de la Safi Link : enfilade d'arches en marquise, reflets or rose, rosace de pétales, sol miroir" },
  "family-bond": { name: "Le lien de la famille : six lumières sur un cercle autour du médaillon, anneau cannelé de l'héritage, pénombre chaude" },
} as const;
export type CodeSceneKind = keyof typeof CODE_SCENES;
export const isCodeScene = (value: unknown): value is CodeSceneKind => typeof value === "string" && Object.prototype.hasOwnProperty.call(CODE_SCENES, value);

/**
 * The victory of Inter Milan and of VfB Stuttgart. Since 24/11/2026 (Yoni: the first two were too alike and too close, the
 * squad not seen) the v2: Inter at night, in blue, the whole squad scarves held up, confetti and fireworks; VfB at a red
 * sunset, the whole squad lifting the cup, flares, gold and red confetti — seen wide. One setting each to go back to the
 * former ones ("inter-victoire": the squad lifting the trophy; "inter-victoire-echarpes"; "vfb-victoire").
 */
export const INTER_VICTORY: "inter-victoire-v2" | "inter-victoire" | "inter-victoire-echarpes" = "inter-victoire-v2";
export const VFB_VICTORY: "vfb-victoire-v2" | "vfb-victoire" = "vfb-victoire-v2";

/** What a piece (or the admin) writes: a preset, and the parts it changes. */
export type PieceTheme = {
  preset?: string;
  /** The deep background (almost black). */
  base?: string;
  /** The colour of the universe, in the depth of the background. */
  tint?: string;
  /** The colour of its light and its particles. */
  glow?: string;
  texture?: ThemeTexture;
  light?: ThemeLight;
  motion?: ThemeMotion;
  font?: ThemeFont;
  /** An AI background (a key of BACKDROPS), an image sent from the admin ("/media/..."), or "" for none. */
  backdrop?: string;
  entrance?: ThemeEntrance;
  effects?: ThemeEffect[];
  /** A watermark in the depth of the backdrop: a glyph, a number (4 characters at most), or "" for none. */
  mark?: string;
};

export type ResolvedTheme = {
  preset: string;
  base: string;
  tint: string;
  glow: string;
  texture: ThemeTexture;
  light: ThemeLight;
  motion: ThemeMotion;
  font: ThemeFont;
  backdrop: string;
  entrance: ThemeEntrance;
  effects: ThemeEffect[];
  mark: string;
};

type Preset = { name: string; theme: Omit<ResolvedTheme, "preset" | "motion"> };

/** The universes of the house, with their name in the admin (French). */
export const THEME_PRESETS: Record<string, Preset> = {
  maison: {
    name: "La Maison (par défaut)",
    theme: { base: "#0a0a0a", tint: "#2b1a16", glow: "#e8b4a0", texture: "grain", light: "halo", font: "maison", backdrop: "", entrance: "ignite", effects: ["dust", "glints", "smoke"], mark: "" },
  },
  energie: {
    name: "Énergie (puissance, manga cinéma) : Kevin Schade, Dragon Ball",
    theme: { base: "#080504", tint: "#3a1707", glow: "#ffb45a", texture: "grain", light: "aura", font: "pinceau", backdrop: "dragon", entrance: "flash", effects: ["embers", "lightning", "speedlines", "impact"], mark: "力" },
  },
  metamorphose: {
    name: "Forêt violette au clair de lune : Butterfly",
    theme: { base: "#07050b", tint: "#2a1838", glow: "#d9b8f0", texture: "grain", light: "halo", font: "aerien", backdrop: "butterfly", entrance: "flutter", effects: ["butterflies", "glints", "dust", "moon"], mark: "" },
  },
  // 23/11/2026 (Yoni: « plus du feeling de victoire »): the squad of Inter lifting its trophy behind the ring, blurred, under
  // the blue lights of the stadium; a light rain of confetti, blue, black and gold, behind the ring (src/components/universe/fx.ts).
  "victoire-nuit": {
    name: "Victoire : l'équipe soulève le trophée, projecteurs bleus, confettis (Inter Milan)",
    // 25/11/2026 (Yoni): the gold of a champions' special edition signs the capsule: golden confetti, a golden light and
    // reflections on the background, a fine golden rule under the title ("gold-light"); Inter keeps its blue.
    theme: { base: "#03050b", tint: "#0b1733", glow: "#f0d49a", texture: "grain", light: "spotlight", font: "trophee", backdrop: INTER_VICTORY, entrance: "stars", effects: ["twenty-stars", "confetti", "gold-confetti", "glints", "gold-light"], mark: "" },
  },
  // 23/11/2026 (Yoni: more triumph, the red he loves): the squad of VfB lifting its cup behind the ring, red flares; a light
  // rain of confetti, gold and red.
  "victoire-rouge": {
    name: "Victoire : l'équipe soulève la coupe, fumigènes rouges, confettis or et rouges (VfB Stuttgart)",
    // 25/11/2026: the gold of the champions too (Stuttgart keeps its red).
    theme: { base: "#070303", tint: "#330c10", glow: "#ff5a4a", texture: "grain", light: "spotlight", font: "gothique-allemande", backdrop: VFB_VICTORY, entrance: "smoke", effects: ["confetti", "gold-confetti", "glints", "gold-light"], mark: "" },
  },
  // 23/11/2026 (Yoni: the sky, for the meaning of the angel; no more cathedral): above the clouds, rays of golden light, a
  // few feathers. The L and its angel large in front.
  ciel: {
    name: "Ciel au-dessus des nuages : rayons dorés, quelques plumes (le L à l'ange)",
    theme: { base: "#0a0908", tint: "#2a2318", glow: "#f6dcae", texture: "grain", light: "beam", font: "sacre", backdrop: "ciel", entrance: "spotlight", effects: ["dust", "feathers", "jewel-beam"], mark: "" },
  },
  // 23/11/2026: a very dark gothic, almost black (black arches, wrought iron, a few red candles), the necklace the hero.
  gothique: {
    name: "Gothique très sombre : arches noires, fer forgé, bougies rouges",
    theme: { base: "#050405", tint: "#160b0d", glow: "#e8b4a0", texture: "none", light: "halo", font: "maison", backdrop: "gothique", entrance: "ignite", effects: ["dust"], mark: "" },
  },
  tunnel: {
    name: "Tunnel du vestiaire, avant-match (Noah Okafor)",
    theme: { base: "#040805", tint: "#0e2a18", glow: "#e9f5ea", texture: "origins", light: "spotlight", font: "stade", backdrop: "tunnel", entrance: "tunnel", effects: ["speedlines", "dust", "glints"], mark: "" },
  },
  // 23/11/2026 (Yoni): the two new worlds of Noah Okafor (the octagon keeps the tunnel). Calm: the piece first.
  "okafor-jersey": {
    name: "Projecteurs aux couleurs du Nigeria et de la Suisse (Noah Okafor, pendentif maillot)",
    theme: { base: "#040404", tint: "#10140f", glow: "#f4f2ef", texture: "grain", light: "spotlight", font: "stade", backdrop: "okafor-jersey", entrance: "spotlight", effects: ["dust", "glints", "jewel-sparkle"], mark: "" },
  },
  // 07/12/2026 (Yoni, Y copie 19): the night stadium seen from the pitch, Nigeria on the left, Switzerland on the right, the piece on
  // its circle of light. Calm: the dust in the floodlights, the piece sparkling; the decor never above the piece.
  "okafor-stade": {
    name: "Stade de nuit vu depuis la pelouse, Nigeria à gauche, Suisse à droite (Noah Okafor, pendentif maillot)",
    theme: { base: "#050607", tint: "#0d1210", glow: "#f4f2ef", texture: "grain", light: "halo", font: "stade", backdrop: "okafor-stade", entrance: "spotlight", effects: ["dust", "jewel-sparkle"], mark: "" },
  },
  "okafor-oka": {
    name: "Camouflage or rose, cartes de la Suisse et du Nigeria (Noah Okafor, pendentif OKA)",
    theme: { base: "#050605", tint: "#16201b", glow: "#e8b4a0", texture: "grain", light: "halo", font: "stade", backdrop: "okafor-oka", entrance: "glint", effects: ["dust", "jewel-sheen"], mark: "" },
  },
  // 23/11/2026 (Yoni): no universe at all, all black, the piece as the hero (Marcus Thuram's T necklace, the Bosnia ring).
  noir: {
    name: "Tout noir, sans univers (la pièce seule)",
    theme: { base: "#050505", tint: "#050505", glow: "#e8b4a0", texture: "none", light: "halo", font: "maison", backdrop: "", entrance: "ignite", effects: [], mark: "" },
  },
  terrain: {
    name: "Terrain (football, joueur)",
    theme: { base: "#050906", tint: "#0f2618", glow: "#e8d2b8", texture: "pitch", light: "spotlight", font: "stade", backdrop: "", entrance: "spotlight", effects: ["dust", "glints"], mark: "" },
  },
  bianconero: {
    name: "Stade en noir et blanc, flashs et confettis (Kenan Yildiz)",
    theme: { base: "#060606", tint: "#232325", glow: "#f4f2ef", texture: "grain", light: "spotlight", font: "geometrie", backdrop: "bianconero", entrance: "glint", effects: ["flashes", "confetti", "scene", "jewel-sparkle"], mark: "" },
  },
  stuttgart: {
    name: "Rouge et blanc du VfB (joueurs du club)",
    theme: { base: "#080404", tint: "#3a0d10", glow: "#ffd9cf", texture: "facets", light: "spotlight", font: "geometrie", backdrop: "", entrance: "glint", effects: ["embers", "glints", "smoke"], mark: "" },
  },
  serpent: {
    name: "Temple du serpent, écailles or rose, lueur rouge (Marcus Thuram)",
    // 22/11/2026: the serpents of the image in rose gold (new images of Yoni); its glow, embers, halo and light in rose gold too.
    theme: { base: "#090404", tint: "#3a0d13", glow: "#e8b4a0", texture: "grain", light: "ember", font: "gothique", backdrop: "serpent", entrance: "glint", effects: ["serpent", "embers", "smoke", "scene", "jewel-halo"], mark: "" },
  },
  velours: {
    name: "Velours rubis : salon de velours, bougies",
    theme: { base: "#090505", tint: "#2e1015", glow: "#ffb98a", texture: "grain", light: "ember", font: "bodoni", backdrop: "velours", entrance: "spotlight", effects: ["glints", "scene", "jewel-warm"], mark: "" },
  },
  sacre: {
    name: "Lumière sacrée : cathédrale, rayons des vitraux",
    theme: { base: "#090706", tint: "#2a1f14", glow: "#f6dcae", texture: "grain", light: "beam", font: "sacre", backdrop: "sacre", entrance: "spotlight", effects: ["dust", "smoke-rise", "scene", "jewel-beam"], mark: "" },
  },
  roses: {
    name: "Roseraie de nuit : pétales, brume, rosée",
    theme: { base: "#0a0607", tint: "#33141c", glow: "#f2b0a8", texture: "grain", light: "halo", font: "bodoni", backdrop: "roses", entrance: "bloom", effects: ["petals", "smoke", "dew", "scene", "jewel-sparkle"], mark: "" },
  },
  emeraude: {
    name: "Jardin émeraude, trèfles et rosée (Eljero Elia)",
    // (Its glowing green halo around the medallion removed on 28/11/2026: the cut-out net, without glow.)
    theme: { base: "#040905", tint: "#10291a", glow: "#5fe0a0", texture: "grain", light: "halo", font: "douce", backdrop: "trefle", entrance: "glint", effects: ["fireflies", "smoke", "dew", "scene"], mark: "" },
  },
  facettes: {
    name: "Facettes : salle de miroirs, lignes de lumière",
    theme: { base: "#08080a", tint: "#1f1e22", glow: "#f4f2ef", texture: "grain", light: "spotlight", font: "geometrie", backdrop: "facettes", entrance: "glint", effects: ["light-lines", "prism", "jewel-prism"], mark: "" },
  },
  etoiles: {
    name: "Nuit étoilée",
    theme: { base: "#060608", tint: "#1b1820", glow: "#f4f2ef", texture: "stars", light: "halo", font: "etoile", backdrop: "", entrance: "stars", effects: ["stars", "glints"], mark: "" },
  },
  mecanique: {
    name: "Mécanique : mouvement de montre géant (les montres)",
    theme: { base: "#07080a", tint: "#1c1d20", glow: "#e6e8eb", texture: "grain", light: "spotlight", font: "cadran", backdrop: "mecanique", entrance: "tick", effects: ["scene", "glints", "jewel-sheen"], mark: "" },
  },
  pluie: {
    name: "Promenade sous la pluie",
    theme: { base: "#08080a", tint: "#1e1d20", glow: "#f0c9a8", texture: "none", light: "halo", font: "deco", backdrop: "", entrance: "rain", effects: ["rain", "dust", "smoke"], mark: "" },
  },
  tulipes: {
    name: "Champ de tulipes au crépuscule, moulins (Tulips on Tour)",
    theme: { base: "#07060a", tint: "#2b1530", glow: "#ffc27a", texture: "grain", light: "halo", font: "douce", backdrop: "tulipes", entrance: "bloom", effects: ["petals", "smoke", "scene", "jewel-warm"], mark: "" },
  },
};

// 21/11/2026: the universes of their own piece, on an AI background of Yoni.
THEME_PRESETS.arene = {
  name: "Arène de combat, projecteur doré (Losene Keita)",
  theme: { base: "#050403", tint: "#2a2214", glow: "#f0d49a", texture: "grain", light: "spotlight", font: "trophee", backdrop: "arene", entrance: "spotlight", effects: ["embers", "smoke", "scene", "jewel-sheen"], mark: "" },
};
// The night of his celebration (feedback of Yoni, 21/11/2026): the knockout, the open cage, the celebration, one after the
// other (backdrop "keita", a sequence), with the embers, the golden confetti, the smoke and the spotlight of the arena,
// and the camera flashes of the crowd on the image of the celebration.
THEME_PRESETS.keita = {
  name: "La nuit de la célébration : KO, cage ouverte, célébration (Losene Keita)",
  theme: { base: "#050403", tint: "#2a2214", glow: "#f0d49a", texture: "grain", light: "spotlight", font: "trophee", backdrop: "keita", entrance: "spotlight", effects: ["embers", "gold-confetti", "smoke", "scene", "flashes", "jewel-sheen"], mark: "" },
};
// Sirius, since 21/11/2026 (feedback of Yoni): the Japanese night, the blood moon, the pagoda and the oni masks (backdrop
// "sirius-japon"): red embers rising, red maple leaves falling, a red mist, the eyes of the masks glowing now and then and
// discreet flashes in the clouds (its lights, "scene"); on the piece a red reflection and a red halo behind it.
THEME_PRESETS.japon = {
  name: "Nuit japonaise, lune de sang, masques oni (Sirius)",
  theme: { base: "#070304", tint: "#3a0a0f", glow: "#ff4a3a", texture: "grain", light: "ember", font: "pinceau", backdrop: "sirius-japon", entrance: "smoke", effects: ["embers", "maple", "smoke", "scene", "jewel-blood"], mark: "" },
};
THEME_PRESETS.sirius = {
  name: "Ciel étoilé, l'étoile Sirius (Sirius)",
  theme: { base: "#03050b", tint: "#0d1a33", glow: "#cfe3ff", texture: "grain", light: "halo", font: "etoile", backdrop: "sirius", entrance: "stars", effects: ["stars", "dust", "scene", "jewel-sparkle"], mark: "" },
};
THEME_PRESETS.flaneur = {
  name: "Rue de Paris la nuit sous la pluie (Flâneur)",
  theme: { base: "#070605", tint: "#2a1c10", glow: "#ffd59a", texture: "grain", light: "halo", font: "deco", backdrop: "flaneur", entrance: "rain", effects: ["rain", "drops", "scene", "jewel-sparkle"], mark: "" },
};
// The Hand, since 21/11/2026: the endless space (backdrop "infini"), the screen goes black and the space unfolds from the
// centre, lines of light rush to the sphere, rings ripple from it, fine stars; on the piece a blue-white halo and cold glints.
THEME_PRESETS.infini = {
  name: "Espace infini, sphère de lumière (The Hand)",
  theme: { base: "#02030a", tint: "#0b1640", glow: "#cfe0ff", texture: "grain", light: "halo", font: "etoile", backdrop: "infini", entrance: "unfold", effects: ["void", "stars", "jewel-void"], mark: "" },
};
THEME_PRESETS.rideau = {
  name: "Rideau de velours rouge, faisceau de lumière (The Hand)",
  theme: { base: "#0a0505", tint: "#3a0d10", glow: "#ffd7a8", texture: "grain", light: "beam", font: "bodoni", backdrop: "the-hand", entrance: "spotlight", effects: ["beam-dust", "scene", "jewel-beam"], mark: "" },
};
THEME_PRESETS.forge = {
  name: "Forge, or en fusion, étincelles (Kevin Schade)",
  theme: { base: "#070403", tint: "#3a1a08", glow: "#ffa04a", texture: "grain", light: "ember", font: "gothique", backdrop: "forge", entrance: "flash", effects: ["sparks", "embers", "smoke", "scene", "jewel-sheen"], mark: "" },
};
THEME_PRESETS.n14 = {
  name: "Constellation N14 (N14)",
  theme: { base: "#05040a", tint: "#2a1820", glow: "#f2c2b0", texture: "grain", light: "halo", font: "etoile", backdrop: "n14", entrance: "stars", effects: ["dust", "scene", "jewel-sparkle"], mark: "" },
};
// 27/11/2026 (Yoni, of the jersey pendant: « Faut trouver un autre thème »): two worlds of Noah Okafor drawn in code, no image
// (CODE_SCENES, src/components/universe/CodeScene.tsx). The jersey, arms crossed, shown as a personal trophy: a very dark
// trophy room, the piece on a black marble plinth under one warm light from above, thin stadium rays in the haze, the white
// lines of a night pitch on the floor fading into the black; the red of Switzerland and the green of Nigeria only as a faint
// edge light. The octagon (an O in white gold, an N in rose gold): an enfilade of octagonal arches in polished black stone,
// cold white light on the left, rose on the right, meeting on the piece, a black mirror floor. The former worlds stay
// (okafor-jersey, tunnel).
THEME_PRESETS["trophy-room"] = {
  name: "La salle des trophées : socle en marbre noir, lumière chaude du haut, terrain de nuit (Noah Okafor, pendentif maillot)",
  theme: { base: "#050404", tint: "#15100c", glow: "#ffd3a2", texture: "grain", light: "spotlight", font: "stade", backdrop: "trophy-room", entrance: "spotlight", effects: ["beam-dust", "glints", "jewel-warm"], mark: "" },
};
THEME_PRESETS["octagon-gallery"] = {
  name: "La galerie octogonale : arches de pierre noire, lumière froide et rose, sol miroir (Noah Okafor, pendentif octogone)",
  theme: { base: "#050506", tint: "#121016", glow: "#f2dcd2", texture: "grain", light: "halo", font: "stade", backdrop: "octagon-gallery", entrance: "tunnel", effects: ["dust", "glints", "jewel-sheen"], mark: "" },
};
// 27/11/2026 (Yoni, of Angelo Stiller's AS pendant: « THE SIGNATURE — An Architectural Study in Diamonds »): his personal
// creation, no stadium, no celebration. Drawn in code (src/components/universe/AsSignature.tsx): a dark room of architecture
// made from the pendant itself — the crossed pattern of its invisible-set baguettes as a wall of hairlines and facets lit
// softly from above, a baguette catching the light now and then; its pointed silhouette as nested fine bevels around the
// piece; the lines of a study (its axis, the X of its point). White and silver light, a touch of rose gold at one point.
// The former world stays (stuttgart).
THEME_PRESETS["as-signature"] = {
  name: "La signature : étude architecturale en diamants (Angelo Stiller, pendentif AS)",
  theme: { base: "#050506", tint: "#111113", glow: "#ecebe8", texture: "grain", light: "halo", font: "etoile", backdrop: "as-signature", entrance: "glint", effects: ["dust", "jewel-sheen"], mark: "" },
};

// 2/12/2026 (Yoni, brief « The Safe Link »: « a refined, dark, architectural atmosphere… sculptural forms inspired by the chain's
// repeating geometry… avoid obvious floral backgrounds »): the world of the signature chain, drawn in code
// (src/components/universe/SafeLinkWorld.tsx): an enfilade of marquise arches in black stone, rose-gold light from both sides, a
// rosette of marquise petals in their halos behind the chain, a light from above, a black mirror floor. Replaces the roses.
THEME_PRESETS["safe-link"] = {
  name: "Le monde de la Safi Link : arches en marquise, or rose, rosace (la chaîne signature)",
  theme: { base: "#050405", tint: "#140d0c", glow: "#f4c4b0", texture: "grain", light: "halo", font: "maison", backdrop: "safe-link", entrance: "glint", effects: ["dust", "jewel-sheen"], mark: "" },
};

// 13/12/2026 (Yoni, his new direction for The Safi Link: « le même fond derrière la pièce dans l'ouverture de la page »): his room
// of rose gold, the faceted wall and the round lit podium (scripts/universe-media.mjs « safi-salon », the same image as its section
// of the home page). Its colours only in the room; buttons and links stay rose gold. The world drawn in code (« safe-link ») stays
// for BRT Flowers and in the admin.
// (Evening of 13/12/2026, Yoni: his room recalibrated to his colours, the bust cut under its necklace standing on the podium, a light
// shimmer of rose gold passing over its chain now and then.) Nothing over the room: neither dust nor veil.
THEME_PRESETS["safi-salon"] = {
  name: "Le salon or rose de Yoni : mur à facettes, podium rond éclairé (The Safi Link)",
  theme: { base: "#0b0909", tint: "#231612", glow: "#e8b4a0", texture: "none", light: "halo", font: "maison", backdrop: "safi-salon", entrance: "glint", effects: ["jewel-sheen"], mark: "" },
};

// (Evening of 13/12/2026, Yoni: « 3 univers à l'identique ») His three rooms, the piece standing in each (src/components/Universe.tsx,
// `stage`). Bosnia: the flag, the bridge of Mostar at night over its river, the ring on a podium of black marble; the flag ripples,
// the river and the lights of the town twinkle, a reflection crosses the ring. VfB: the cup, the flag, the crowd, the ring in front of
// the cup; fireworks now and then, red and white confetti falling slowly, a reflection on the ring. Genki Dama: the sphere of blue
// energy cut at the top, the pendant under it and its reflection on the floor; the edge of the sphere pulses, lightning crackles,
// blue grains rise to the sphere; its title in blue neon (as since 10/12).
// (14/12/2026, Yoni: « assombris l'univers, l'attention doit rester sur la bague »; the flag kept, a correction of Malik the same day:
// it is part of his direction) Bosnia: his darker Mostar with its flag, which ripples barely, behind the ring; the river and the
// lights of the town quieter (src/components/universe/fx.ts), the glint on the ring kept. The Genki Dama: his darker image, its lightning and its grains of light fainter and rarer, the edge of the sphere
// calmer: the pendant, a third larger, stays the brightest thing on the screen.
THEME_PRESETS.bosnie = {
  name: "Bosnie-Herzégovine : drapeau, pont de Mostar de nuit, podium de marbre noir (bague de la Coupe du monde 2026)",
  theme: { base: "#05040a", tint: "#110d20", glow: "#f2cf86", texture: "none", light: "halo", font: "maison", backdrop: "bosnie", entrance: "glint", effects: ["flag", "water", "city", "jewel-sheen"], mark: "" },
};
THEME_PRESETS["vfb-pokal"] = {
  name: "VfB Stuttgart : la DFB-Pokal, feux d'artifice, confettis rouges et blancs (bague DFB-Pokal 2025)",
  theme: { base: "#070303", tint: "#24100b", glow: "#ffd9a0", texture: "none", light: "halo", font: "maison", backdrop: "vfb-pokal", entrance: "glint", effects: ["fireworks", "confetti", "jewel-sheen"], mark: "" },
};
THEME_PRESETS["genki-yoni"] = {
  name: "Genki Dama : la sphère d'énergie bleue, éclairs, sol qui reflète (Kevin Schade)",
  theme: { base: "#010309", tint: "#04122a", glow: "#9fd4ff", texture: "none", light: "halo", font: "pinceau", backdrop: "genki-yoni", entrance: "glint", effects: ["genkidama", "lightning"], mark: "" },
};

// 7/12/2026 (Yoni, of the FAM medallion of Tanguy Nianzou: « a completely new visual universe… family, unity and legacy, without
// using literal roses… intimate, refined and emotionally meaningful, without unnecessary visual effects »): drawn in code
// (src/components/universe/FamilyBond.tsx), around the medallion itself: six soft lights on a circle (six lives: its six marquise
// diamonds), joined by fine rose-gold arcs into one unbroken circle (one bond), breathing one after the other; farther out a
// fluted band in the dark (the fluted border of the medallion, its legacy) and the faint rings of the generations; a warm light
// behind the medallion, a little haze. No flower, no petal, nothing that turns. Replaces the roses.
THEME_PRESETS["fam-family"] = {
  name: "Le lien de la famille : six lumières, un cercle, l'héritage (Tanguy Nianzou, médaillon FAM)",
  theme: { base: "#060404", tint: "#1a100d", glow: "#f0c2a6", texture: "grain", light: "halo", font: "maison", backdrop: "family-bond", entrance: "ignite", effects: ["jewel-warm"], mark: "" },
};

export const DEFAULT_PRESET = "maison";

/** The names of the parts in the admin (French). */
export const TEXTURE_NAMES: Record<ThemeTexture, string> = {
  none: "Aucune",
  grain: "Grain fin",
  silk: "Soie",
  rays: "Rayons d'énergie",
  stripes: "Rayures (maillot)",
  scales: "Écailles",
  petals: "Pétales",
  facets: "Facettes",
  pitch: "Terrain",
  clockwork: "Cadrans",
  rain: "Pluie",
  stars: "Étoiles",
  origins: "Origines (croix suisses, motifs nigérians)",
};
export const LIGHT_NAMES: Record<ThemeLight, string> = { halo: "Halo", spotlight: "Projecteur", beam: "Rayons du haut", aura: "Aura qui respire", ember: "Braise" };
export const MOTION_NAMES: Record<ThemeMotion, string> = { none: "Aucune", drift: "Particules qui flottent", pulse: "Ondes d'énergie", sparkle: "Scintillements", flutter: "Envol (ailes)", rise: "Poussière de lumière", rotate: "Rotation lente" };
export const ENTRANCE_NAMES: Record<ThemeEntrance, string> = {
  ignite: "La lumière s'allume (par défaut)",
  flash: "Flash d'énergie et onde de choc",
  smoke: "La fumée se dissipe sous le projecteur",
  stars: "Les étoiles s'allument une à une",
  flutter: "Envol de papillons",
  tunnel: "Les lumières du tunnel s'allument",
  spotlight: "Le projecteur s'allume",
  glint: "Un éclat de lumière traverse la pièce",
  bloom: "Les pétales s'ouvrent",
  rain: "La pluie commence",
  tick: "Les rouages se mettent en marche",
  unfold: "Le noir, puis l'espace se déploie depuis le centre (cercle de lumière)",
};
export const EFFECT_NAMES: Record<ThemeEffect, string> = {
  dust: "Poussière de lumière",
  embers: "Braises qui montent",
  glints: "Éclats de diamant",
  lightning: "Éclairs",
  speedlines: "Lignes de vitesse au scroll",
  impact: "Impact à l'ouverture d'une photo",
  butterflies: "Papillons de lumière au scroll",
  iridescence: "Reflets irisés",
  confetti: "Confettis",
  "gold-confetti": "Confettis dorés qui tombent",
  "twenty-stars": "Vingt étoiles (Inter)",
  petals: "Pétales qui tombent",
  rain: "Pluie",
  stars: "Étoiles et étoile filante",
  smoke: "Fumée",
  "smoke-rise": "Fumée qui monte (fumigènes)",
  genkidama: "Genkidama : la lumière monte vers la sphère",
  "gold-light": "Or de champion : lueur et reflets dorés sur le décor, filet or sous le titre",
  moon: "La lune brille à peine (fond avec une lune)",
  scene: "Le décor s'anime (projecteur, étoile, bougies, faisceaux… propres au fond)",
  flashes: "Flashs d'appareils photo dans la foule",
  serpent: "Un serpent de lumière or rose glisse",
  fireflies: "Lucioles dorées",
  sparks: "Gerbes d'étincelles (forge)",
  "light-lines": "Lignes de lumière qui courent",
  prism: "Éclats prismatiques",
  dew: "Rosée qui scintille",
  "beam-dust": "Poussière dorée dans le faisceau",
  drops: "Gouttes qui brillent sous le réverbère",
  void: "Espace infini : traits de lumière vers la sphère, anneaux, respiration de la sphère",
  maple: "Feuilles d'érable rouges qui tombent",
  feathers: "Quelques plumes blanches qui descendent lentement",
  fireworks: "Feux d'artifice de temps en temps dans le ciel",
  water: "Reflets qui scintillent sur l'eau",
  city: "Les lumières de la ville scintillent",
  flag: "Le drapeau ondule",
  "jewel-sheen": "Sur la pièce : un reflet passe (couleur de la lumière)",
  "jewel-sparkle": "Sur la pièce : des éclats scintillent",
  "jewel-halo": "Sur la pièce : un halo pulse autour",
  "jewel-void": "Sur la pièce : un halo bleu-blanc derrière elle et des reflets froids",
  "jewel-warm": "Sur la pièce : une lumière chaude",
  "jewel-beam": "Sur la pièce : un rayon de lumière la touche",
  "jewel-prism": "Sur la pièce : reflets blancs et arcs-en-ciel",
  "jewel-blood": "Sur la pièce : un reflet rouge passe, un halo rouge derrière elle",
};

/** Every former motion becomes one of the effects. */
const MOTION_EFFECT: Record<ThemeMotion, ThemeEffect | null> = { none: null, drift: "dust", pulse: "embers", sparkle: "glints", flutter: "butterflies", rise: "dust", rotate: null };

const HEX = /^#[0-9a-f]{6}$/i;
const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T => (typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback);
const color = (value: unknown, fallback: string) => (typeof value === "string" && HEX.test(value) ? value.toLowerCase() : fallback);
const isFont = (value: unknown): value is ThemeFont => typeof value === "string" && value in THEME_FONTS;
/** An AI background of the house, or an image of the site (an address of /media/). */
const isBackdrop = (value: unknown): value is string => typeof value === "string" && (value === "" || value in BACKDROPS || isCodeScene(value) || /^\/media\/[\w./-]+\.(webp|jpe?g|png|avif)$/i.test(value));
const effectsOf = (value: unknown): ThemeEffect[] | null =>
  Array.isArray(value) ? [...new Set(value.filter((x): x is ThemeEffect => typeof x === "string" && (THEME_EFFECTS as readonly string[]).includes(x)))] : null;
const markOf = (value: unknown): string | null => (typeof value === "string" ? [...value.trim()].slice(0, 4).join("") : null);

/** The full universe of a piece: its preset, with the parts it changes (a wrong value keeps the preset's). */
export function resolveTheme(theme: PieceTheme | null | undefined): ResolvedTheme {
  const preset = theme?.preset && THEME_PRESETS[theme.preset] ? theme.preset : DEFAULT_PRESET;
  const p = THEME_PRESETS[preset]!.theme;
  // A universe written before the effects, with a motion of its own: that motion becomes its first effect.
  const motion = pick(theme?.motion, THEME_MOTIONS, "none");
  const fromMotion = theme?.effects === undefined && theme?.motion !== undefined ? MOTION_EFFECT[motion] : null;
  const effects = effectsOf(theme?.effects) ?? (fromMotion ? [...new Set([fromMotion, ...p.effects])] : p.effects);
  return {
    preset,
    base: color(theme?.base, p.base),
    tint: color(theme?.tint, p.tint),
    glow: color(theme?.glow, p.glow),
    texture: pick(theme?.texture, THEME_TEXTURES, p.texture),
    light: pick(theme?.light, THEME_LIGHTS, p.light),
    motion,
    font: isFont(theme?.font) ? theme.font : p.font,
    backdrop: isBackdrop(theme?.backdrop) ? theme.backdrop : p.backdrop,
    entrance: pick(theme?.entrance, THEME_ENTRANCES, p.entrance),
    effects,
    mark: markOf(theme?.mark) ?? p.mark,
  };
}

/** A theme as stored: only the known parts, without the empty ones. */
export function cleanTheme(value: unknown): PieceTheme | null {
  if (value === null || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const out: PieceTheme = {};
  if (typeof v.preset === "string" && THEME_PRESETS[v.preset]) out.preset = v.preset;
  for (const key of ["base", "tint", "glow"] as const) if (typeof v[key] === "string" && HEX.test(v[key] as string)) out[key] = (v[key] as string).toLowerCase();
  if (typeof v.texture === "string" && (THEME_TEXTURES as readonly string[]).includes(v.texture)) out.texture = v.texture as ThemeTexture;
  if (typeof v.light === "string" && (THEME_LIGHTS as readonly string[]).includes(v.light)) out.light = v.light as ThemeLight;
  if (typeof v.motion === "string" && (THEME_MOTIONS as readonly string[]).includes(v.motion)) out.motion = v.motion as ThemeMotion;
  if (isFont(v.font)) out.font = v.font;
  if (isBackdrop(v.backdrop)) out.backdrop = v.backdrop;
  if (typeof v.entrance === "string" && (THEME_ENTRANCES as readonly string[]).includes(v.entrance)) out.entrance = v.entrance as ThemeEntrance;
  const effects = effectsOf(v.effects);
  if (effects) out.effects = effects;
  const mark = markOf(v.mark);
  if (mark !== null) out.mark = mark;
  return Object.keys(out).length > 0 ? out : null;
}

/** The file of the title font of a universe, to load it early (its <link rel="preload">), or null. */
export function titleFontFile(theme: ResolvedTheme): string | null {
  // The title of a piece in the typography of its universe again (Yoni, 26/11/2026): its font loaded with the page.
  const file = (THEME_FONTS[theme.font] as ThemeFontSpec | undefined)?.file ?? null;
  return file ? "/fonts/universe/" + file + ".woff2" : null;
}
