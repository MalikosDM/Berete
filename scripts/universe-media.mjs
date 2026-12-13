#!/usr/bin/env node
/**
 * The files of the universes of the pieces (src/data/themes.ts), for the site:
 *   - the AI backgrounds: the proposals of the client (external disk, never modified), enlarged to 2560 px by a
 *     super-resolution model (scripts/universe-upscale.py, masters kept in .local/universes, never in Git), then written
 *     for the web in AVIF and WebP, landscape at 3 widths and a portrait crop for phones centred on the heart of the image;
 *   - the title fonts (free licence, OFL), copied from the @fontsource packages to public/fonts/universe with their licences.
 * Writes src/data/universes.generated.json.
 *
 *   npm run universes
 *   npm run universes -- --only=genkidama     one background only (the others and the fonts stay as they are)
 *
 * The AI backgrounds are read on the external disk (BERETE_DISK, default "/Volumes/Disque externe"); BERETE_UNIVERSE_DIR
 * gives another folder.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync } from "node:fs";
import { copyFile, mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DISK = process.env.BERETE_DISK ?? "/Volumes/Disque externe";
const SOURCE = process.env.BERETE_UNIVERSE_DIR ?? join(DISK, "Berete - Dossiers icloud", "00 Contexte Yoni", "Univers IA (propositions)");
const MASTERS = join(ROOT, ".local", "universes");
const OUT = join(ROOT, "public", "media", "universes");
const FONTS = join(ROOT, "public", "fonts", "universe");
const DATA = join(ROOT, "src", "data", "universes.generated.json");

const WIDTHS = [960, 1600, 2560];
const MOBILE_WIDTHS = [720, 1080];
/** On phones the piece sits in the top third of the screen: the heart of the image goes there. */
const MOBILE_AT_Y = 0.32;

/**
 * Each AI background: its file, its name in the admin, the heart of the image (placed behind the piece on computers) and
 * the point the portrait crop of the phones is centred on.
 */
const BACKDROPS = [
  { id: "dragon", file: "Dragon Ball - aura energie.png", name: "Aura d'énergie (Dragon Ball)", focus: [0.5, 0.48], mobile: [0.5, 0.48] },
  // 21/11/2026: the violet forest under the moon (its own portrait for phones). moon: the centre and the radius of the moon
  // (shares of the width), where it shines, barely (src/components/Universe.tsx, effect "moon").
  {
    id: "butterfly",
    file: "butterfly-foret-desktop.jpg",
    mobileFile: "butterfly-foret-mobile.jpg",
    name: "Forêt violette au clair de lune (Butterfly)",
    focus: [0.62, 0.5],
    mobile: [0.5, 0.5],
    moon: [0.7105, 0.1125, 0.0475],
    mobileMoon: [0.4985, 0.1255, 0.167],
  },
  { id: "inter", file: "Inter Milan - stade de nuit.png", name: "Stade de nuit (Inter Milan)", focus: [0.5, 0.5], mobile: [0.5, 0.42] },
  // 21/11/2026: the stadium at night, red flares and golden confetti (its own portrait for phones).
  { id: "vfb", file: "vfb-stade-desktop.jpg", mobileFile: "vfb-stade-mobile.jpg", name: "Stade de nuit, fumigènes rouges et confettis dorés (VfB Stuttgart)", focus: [0.6, 0.48], mobile: [0.5, 0.5] },
  // 1/12/2026 (Yoni: on a phone « the stadium must be seen », the red only in touches): the same stadium, its reds calmed
  // (scripts/universe-calm.py), made from the files of "vfb" on the site; the phone image of the VfB ring (vfb-victoire-v2).
  { id: "vfb-calme", calmOf: "vfb", keep: 0.4, name: "Stade de nuit, le rouge en touches (VfB Stuttgart, téléphone)", focus: [0.6, 0.48], mobile: [0.5, 0.5] },
  { id: "tunnel", file: "Noah Okafor - tunnel vestiaire.png", name: "Tunnel du vestiaire (Noah Okafor)", focus: [0.5, 0.55], mobile: [0.5, 0.5] },
  // 07/12/2026 (Yoni, « THE HERO / LANDING PAGE — NEW CREATIVE DIRECTION », Y copie 19; the image made by Malik): the night stadium
  // seen from the pitch, the green and white of Nigeria on the left, the red and white of Switzerland on the right, a circle of
  // light on the grass for the piece. 21:9: made taller with its night sky (scripts/universe-tall.py) so that both glows stay on a
  // 16:10 screen; the piece stands on the circle (anchor: its centre, measured at 1440 × 900). Phones: a 9:16 crop around the
  // circle (mobileRect: left, top, width, height as shares of the taller image), the circle under the piece.
  {
    id: "okafor-stade",
    src: join(ROOT, ".local", "corrections-0712-soir", "noah-okafor-jersey-univers-stade-21x9.jpg"),
    tall: 1.6,
    name: "Stade de nuit vu depuis la pelouse, Nigeria à gauche, Suisse à droite (Noah Okafor, pendentif maillot)",
    focus: [0.667, 0.552],
    mobile: [0.67, 0.6],
    mobileRect: [0.599, 0.595, 0.142, 0.404],
    mobileAnchor: [0.5, 0.546],
  },
  // 25/11/2026 (Yoni): the Genkidama v2, the burning canyon and the blue lightning of his reference, the sphere of energy kept at
  // the top (cut by the top of the image). core: the centre and the radius of the sphere (share of the width), for its glow and
  // the particles that rise to it (src/components/Universe.tsx, "genkidama"); anchor: where the piece hangs, right under the
  // sphere (the same vertical axis), as if the hero held it up; the same on the phone image (sphere in the middle).
  {
    id: "genkidama",
    file: "dragon-ball-genkidama-v2-desktop.jpg",
    mobileFile: "dragon-ball-genkidama-v2-mobile.jpg",
    name: "Genkidama v2 : canyon en feu, éclairs bleus, la sphère en haut (Dragon Ball)",
    focus: [0.597, 0.62],
    mobile: [0.5, 0.51],
    // The share of the height of the opening kept free above the piece, for the sphere (computer, phone).
    below: [0.3, 0.3],
    core: [0.597, 0.045, 0.141],
    mobileCore: [0.5, 0.042, 0.45],
    // Where its lightning strikes (the clouds left and right of the sphere) and where its embers rise (the fires of the canyon):
    // [left, top, right, bottom], shares of the image (src/components/universe/fx.ts).
    regions: {
      bolts: { d: [0.1, 0.08, 0.36, 0.5], m: [0, 0.36, 0.22, 0.62] },
      bolts2: { d: [0.74, 0.04, 0.92, 0.42], m: [0.8, 0.4, 1, 0.56] },
      fires: { d: [0.16, 0.5, 0.96, 0.66], m: [0.32, 0.64, 1, 0.76] },
    },
  },
  // The first Genkidama (20/11/2026: black, the sphere of light at the top), kept to go back to it (Yoni: 9/10): choose it in
  // the admin (« Univers de la page », fond « genkidama-v1 »).
  {
    id: "genkidama-v1",
    file: "dragon-ball-genkidama-desktop.jpg",
    mobileFile: "dragon-ball-genkidama-mobile.jpg",
    name: "Genkidama v1, sphère de lumière sur fond noir (Dragon Ball)",
    focus: [0.5, 0.42],
    mobile: [0.5, 0.5],
    // 28/11/2026 (call with Yoni: the sphere seen whole, breathing above the whole piece, « on garde celui-là »): its computer image
    // is its phone portrait in the middle of a wide black (scripts/universe-widen.py), the sphere of the computer image being cut by
    // its top; its centre and radius (shares of the height and of the width), measured on the portrait (radius 0.26 of its width).
    wideFromMobile: true,
    core: [0.5, 0.221, 0.0817],
    mobileCore: [0.5, 0.221, 0.26],
    // Back on the pendant on 26/11/2026 (the choice of Yoni's wife): placed freely, its edges fading into the black; since the
    // call of 28/11 its sphere whole under the menu, the piece right under it (crown: the page places both, src/components/Universe.tsx).
    free: true,
    crown: true,
  },
  // 10/12/2026 (Yoni, call: « l'ancien univers, celui fait juste après la version jaune »): the Genkidama of 20/11/2026 as it was,
  // the one that followed the yellow lightning of the universe « Énergie » (backdrop "dragon"): the original computer image (the
  // big blue sphere at the top, cut by the top of the image, its lightning-like filaments falling from it, the stars) and its own
  // phone portrait (the sphere whole at the top). Its own id, so that the canyon (genkidama) and the crowned sphere (genkidama-v1)
  // stay in the admin. core: measured on the files (a median filter removes the stars): computer, the centre 0.063 of the height
  // (the top of the sphere out of the image), its radius 0.153 of the width; phone, the centre 0.222 of the height, the radius
  // 0.255 of the width. free + underMenu: placed above the piece, the top of the image right under the menu at every size (the
  // sphere seems to rise behind it); drop: on a phone the image a tenth of the screen higher (the whole sphere at the top, its
  // edge just under the menu). below: the piece starts that far down the opening (a share of the screen, computer then phone,
  // [data-below] of src/index.css), its chain melting into the lower half of the sphere as on 20/11, the pendant much larger than
  // under the crowned sphere. regions: where its lightning leaves the sphere, on both sides of the piece
  // (src/components/universe/fx.ts, "lightning").
  {
    id: "genkidama-origine",
    file: "dragon-ball-genkidama-desktop.jpg",
    mobileFile: "dragon-ball-genkidama-mobile.jpg",
    name: "Genkidama d'origine (20/11) : la grande sphère bleue en haut, ses éclairs, sur fond noir (Dragon Ball)",
    focus: [0.5, 0.42],
    mobile: [0.5, 0.5],
    // 11/12/2026 (Yoni: the big blue sphere cut by the menu, it must be seen whole above the pendant): the computer image made
    // taller at the top (scripts/universe-mirror-top.py: 1000 px more at its width of 5504, the rows above the centre of the sphere,
    // 193.5 px from its top, those below it in a mirror, melted over 260 px), so the whole sphere and its rays are in the image:
    // 5504 x 4072, the centre of the sphere at (193.5 + 1000) / 4072 of the height, its radius 842 / 5504 of the width. Its
    // lightning regions moved with it (y' = (y x 3072 + 1000) / 4072).
    mirrorTop: { centre: 193.5, extra: 1000, band: 260 },
    core: [0.5, 0.2931, 0.153],
    mobileCore: [0.5, 0.222, 0.255],
    free: true,
    underMenu: true,
    drop: [0, -0.1],
    below: [0.26, 0.3],
    // On a computer (a screen wider than 4:5), the sphere and the pendant right under it, at every size (src/components/Universe.tsx,
    // [data-sphere-top] of src/index.css): the size of the sphere (a share of the screen under the menu), where its top stands from
    // the menu (the same share; below 0: above the menu, out of sight), how far the top of the chain comes up into it (a share of its
    // size), the air under the pendant (a share of the screen). 11/12/2026, morning (Yoni: « fais en sorte que la boule remonte un peu
    // plus, qu'on voit ça de la boule, juste ça ; la pièce doit être plus grande »; Malik: the whole sphere of the day before was his
    // mistake): the sphere risen, only its lower 40 % under the menu, its top out of the screen; the pendant from the bottom of the
    // sphere (the top of its chain 8 % of the sphere into it: the lower part of the sphere seen whole above the chain) to the
    // bottom of the screen, whole, a little air under it (its room 0.9 of the screen under the menu, before 0.77).
    sphereTop: [0.32, -0.192, 0.08, 0.02],
    // On a phone and an upright tablet the same, as far as the room allows: the diameter of the sphere a share of the room of the
    // pendant, how far the top of the chain comes up into it (a share of its size); the room of the pendant starts just under the
    // menu ([data-sphere-top] of src/index.css, tall screens), so only the lower part of the sphere shows.
    mobileSphereTop: [0.4, 0.1],
    regions: {
      bolts: { d: [0.3, 0.366, 0.42, 0.713], m: [0.14, 0.3, 0.34, 0.6] },
      bolts2: { d: [0.58, 0.366, 0.7, 0.713], m: [0.66, 0.3, 0.86, 0.6] },
    },
  },
];

/**
 * The 15 universes of 21/11/2026 (Yoni): each image in two versions, "<id>-desktop.jpg" and "<id>-mobile.jpg" (its own
 * portrait for phones). focus: the heart of the computer image, placed behind the piece.
 * spots: the lights of the image that come alive (src/components/Universe.tsx, effect "scene"), on the computer image (d)
 * and on the phone image (m): x and sizes as shares of the width, y and heights as shares of the height (see SPOT_PARAMS
 * there for the meaning of each number, by kind); tone: their colour. A spot without "m" is not drawn on a phone.
 * regions: where some effects of the canvas happen (src/components/universe/fx.ts), [left, top, right, bottom].
 */
const scene = (id, name, focus, extra = {}) => ({ id, file: id + "-desktop.jpg", mobileFile: id + "-mobile.jpg", name, focus, mobile: [0.5, 0.5], ...extra });
const SCENES = [
  scene("arene", "Arène de combat, projecteur doré (Losene Keita)", [0.64, 0.55], {
    spots: [
      { k: "cone", tone: "gold", d: [0.643, 0.01, 0.3, 0.62, 0], m: [0.5, 0.01, 0.78, 0.5, 0] },
      { k: "glow", tone: "gold", d: [0.643, 0.03, 0.07], m: [0.5, 0.025, 0.17] },
    ],
  }),
  scene("bianconero", "Stade en noir et blanc, rayures de lumière (Kenan Yildiz)", [0.66, 0.5], {
    spots: [0.42, 0.515, 0.64, 0.765, 0.885].map((x) => ({ k: "beam", tone: "white", d: [x, 0, 0.05, 0.8] })).concat(
      [0.18, 0.395, 0.605, 0.805].map((x) => ({ k: "beam", tone: "white", m: [x, 0, 0.075, 0.7] })),
    ),
    regions: { crowd: { d: [0.4, 0.44, 1, 0.76], m: [0, 0.64, 1, 0.81] } },
  }),
  // 23/11/2026 (Yoni): the two new worlds of Noah Okafor. The jersey pendant: spotlights in the colours of Nigeria and
  // Switzerland meeting on a stage. The OKA pendant: a camouflage in rose gold over the lines of a map (Switzerland and
  // Nigeria hidden in it). The octagon keeps the tunnel.
  scene("okafor-jersey", "Projecteurs vert, blanc et rouge sur une scène (Noah Okafor, pendentif maillot)", [0.56, 0.66]),
  scene("okafor-oka", "Camouflage or rose et lignes de carte (Noah Okafor, pendentif OKA)", [0.6, 0.5]),
  scene("serpent", "Temple sombre, serpents or rose, lueur rouge (Marcus Thuram)", [0.66, 0.5], {
    spots: [{ k: "glow", tone: "red", d: [0.79, 0.5, 0.12], m: [0.5, 0.93, 0.4] }],
    regions: { path: { d: [0.42, 0.12, 0.98, 0.86], m: [0.08, 0.1, 0.92, 0.72] } },
  }),
  scene("sirius", "Ciel étoilé, l'étoile Sirius (Sirius)", [0.62, 0.5], {
    spots: [{ k: "star", tone: "blue", d: [0.732, 0.299, 0.035], m: [0.498, 0.173, 0.085] }],
  }),
  // The sails of its two windmills turn (computer image: they are drawn by the site, the painted ones removed from a copy
  // of the image by scripts/universe-inpaint.py; on a phone the windmill is under the texts, it stays as painted).
  scene("tulipes", "Champ de tulipes au crépuscule, moulins (Tulips on Tour)", [0.66, 0.55], {
    sails: ["0.8215,0.1823,0.062,-85,177,9", "0.6129,0.2467,0.028,-82,178,11"],
    spots: [
      { k: "glow", tone: "warm", d: [0.86, 0.29, 0.16], m: [0.5, 0.61, 0.42] },
      { k: "sails", d: [0.8215, 0.1823, 0.062], i: 0 },
      { k: "sails", d: [0.6129, 0.2467, 0.028], i: 1 },
    ],
  }),
  scene("flaneur", "Rue de Paris la nuit sous la pluie (Flâneur)", [0.6, 0.5], {
    spots: [
      { k: "glow", tone: "warm", d: [0.411, 0.136, 0.05], m: [0.249, 0.198, 0.12] },
      { k: "glow", tone: "warm", d: [0.418, 0.425, 0.016], m: [0.27, 0.442, 0.035] },
      { k: "ripples", tone: "warm", d: [0.3, 0.68, 0.7, 0.32], m: [0, 0.64, 1, 0.36] },
    ],
    regions: { lamp: { d: [0.34, 0.06, 0.48, 0.34], m: [0.1, 0.12, 0.42, 0.4] } },
  }),
  scene("trefle", "Jardin émeraude, trèfles et rosée (Eljero Elia)", [0.66, 0.55], {
    spots: [{ k: "glow", tone: "green", d: [0.66, 0.12, 0.17], m: [0.55, 0.04, 0.4] }],
    regions: { dew: { d: [0.42, 0.5, 0.95, 0.86], m: [0, 0.62, 1, 1] } },
  }),
  scene("the-hand", "Rideau de velours rouge, faisceau de lumière (The Hand)", [0.68, 0.5], {
    spots: [
      { k: "glow", tone: "warm", d: [0.75, 0.18, 0.06], m: [0.46, 0, 0.16] },
      { k: "folds", d: [0.46, 0, 0.18, 1], m: [0, 0, 0.36, 1] },
      { k: "folds", d: [0.78, 0, 0.2, 1], m: [0.64, 0, 0.36, 1] },
    ],
    regions: { beam: { d: [0.6, 0.16, 0.8, 0.66], m: [0.36, 0, 0.6, 0.46] } },
  }),
  scene("forge", "Forge, or en fusion, étincelles (Kevin Schade)", [0.64, 0.55], {
    spots: [
      { k: "glow", tone: "fire", d: [0.66, 0.53, 0.1], m: [0.49, 0.9, 0.3] },
      { k: "heat", d: [0.58, 0.22, 0.16, 0.3], m: [0.28, 0.58, 0.44, 0.3] },
    ],
    regions: { fire: { d: [0.62, 0.5, 0.71, 0.57], m: [0.38, 0.86, 0.6, 0.94] } },
  }),
  scene("sacre", "Cathédrale, rayons à travers les vitraux (Lumière sacrée)", [0.62, 0.5], {
    spots: [{ k: "rays", tone: "warm", d: [0.76, 0.38, 0.42, 50], m: [0.52, 0.2, 0.86, 19] }],
  }),
  scene("roses", "Roseraie de nuit (Roseraie)", [0.66, 0.5], {
    spots: [{ k: "glow", tone: "white", d: [0.53, 0.01, 0.12], m: [0.4, 0.08, 0.3] }],
    regions: { dew: { d: [0.45, 0.15, 1, 0.98], m: [0, 0.28, 1, 0.98] } },
  }),
  scene("velours", "Salon de velours, bougies (Velours rubis)", [0.7, 0.5], {
    spots: [
      ...[[0.589, 0.262], [0.625, 0.35], [0.644, 0.31], [0.94, 0.352], [0.897, 0.405]].map(([x, y], i) => ({ k: "flame", tone: "warm", d: [x, y, 0.012], i })),
      ...[[0.437, 0.575], [0.503, 0.625], [0.539, 0.588], [0.989, 0.66]].map(([x, y], i) => ({ k: "flame", tone: "warm", m: [x, y, 0.03], i })),
      { k: "wisp", d: [0.822, 0.585, 0.028], m: [0.853, 0.765, 0.07] },
    ],
  }),
  scene("facettes", "Salle de miroirs facettés (Facettes)", [0.6, 0.5]),
  scene("mecanique", "Mouvement de montre géant (Mécanique)", [0.7, 0.5], {
    spots: [
      { k: "spin", d: [0.845, 0.165, 0.11], m: [0.17, 0.12, 0.2] },
      { k: "spin", d: [0.928, 0.565, 0.1] },
      { k: "swing", d: [0.545, 0.632, 0.12], m: [0.6, 0.835, 0.19] },
      { k: "swing", m: [0.79, 0.185, 0.17] },
    ],
  }),
  scene("n14", "Ciel doux, une constellation qui dessine un N (N14)", [0.66, 0.5], {
    // The stars of the N, in the order they light up (the tail, the first leg, the diagonal, the last leg).
    spots: [
      ...[[0.548, 0.728], [0.613, 0.711], [0.622, 0.669], [0.68, 0.317], [0.629, 0.254], [0.659, 0.263], [0.726, 0.369], [0.712, 0.447], [0.76, 0.632], [0.811, 0.337], [0.822, 0.269], [0.843, 0.233]].map(([x, y], i) => ({ k: "star", tone: "rose", seq: true, d: [x, y, 0.016], i })),
      ...[[0.384, 0.316], [0.383, 0.14], [0.496, 0.229], [0.605, 0.315], [0.606, 0.142]].map(([x, y], i) => ({ k: "star", tone: "rose", seq: true, m: [x, y, 0.045], i })),
      // Two more constellations on the left of the medallion, in the same style (Yoni, 28/11/2026: "encore un peu plus de ce
      // côté-là"), and a small one on a phone: their stars, then the fine lines between them (k "link": x, y, length in shares of
      // the width of the image, angle in degrees).
      ...[{"k": "star", "tone": "rose", "seq": true, "d": [0.455, 0.215, 0.012], "i": 2}, {"k": "star", "tone": "rose", "seq": true, "d": [0.497, 0.262, 0.012], "i": 2.5}, {"k": "star", "tone": "rose", "seq": true, "d": [0.478, 0.335, 0.012], "i": 3}, {"k": "star", "tone": "rose", "seq": true, "d": [0.512, 0.388, 0.012], "i": 3.5}, {"k": "star", "tone": "rose", "seq": true, "d": [0.43, 0.3, 0.012], "i": 4}, {"k": "link", "tone": "rose", "seq": true, "d": [0.43, 0.3, 0.0536, -62.21], "i": 4.5}, {"k": "link", "tone": "rose", "seq": true, "d": [0.455, 0.215, 0.0495, 31.98], "i": 5}, {"k": "link", "tone": "rose", "seq": true, "d": [0.497, 0.262, 0.0449, 115.0], "i": 5.5}, {"k": "link", "tone": "rose", "seq": true, "d": [0.478, 0.335, 0.0451, 41.02], "i": 6}, {"k": "star", "tone": "rose", "seq": true, "d": [0.42, 0.56, 0.012], "i": 3}, {"k": "star", "tone": "rose", "seq": true, "d": [0.47, 0.6, 0.012], "i": 3.5}, {"k": "star", "tone": "rose", "seq": true, "d": [0.505, 0.66, 0.012], "i": 4}, {"k": "star", "tone": "rose", "seq": true, "d": [0.455, 0.71, 0.012], "i": 4.5}, {"k": "star", "tone": "rose", "seq": true, "d": [0.4, 0.665, 0.012], "i": 5}, {"k": "link", "tone": "rose", "seq": true, "d": [0.42, 0.56, 0.0548, 24.06], "i": 5.5}, {"k": "link", "tone": "rose", "seq": true, "d": [0.47, 0.6, 0.0484, 43.73], "i": 6}, {"k": "link", "tone": "rose", "seq": true, "d": [0.505, 0.66, 0.0573, 150.84], "i": 6.5}, {"k": "link", "tone": "rose", "seq": true, "d": [0.455, 0.71, 0.0605, -155.46], "i": 7}, {"k": "star", "tone": "rose", "seq": true, "m": [0.17, 0.41, 0.035], "i": 2}, {"k": "star", "tone": "rose", "seq": true, "m": [0.225, 0.46, 0.035], "i": 2.5}, {"k": "star", "tone": "rose", "seq": true, "m": [0.19, 0.52, 0.035], "i": 3}, {"k": "star", "tone": "rose", "seq": true, "m": [0.23, 0.58, 0.035], "i": 3.5}, {"k": "link", "tone": "rose", "seq": true, "m": [0.17, 0.41, 0.1045, 58.25], "i": 4}, {"k": "link", "tone": "rose", "seq": true, "m": [0.225, 0.46, 0.1122, 108.17], "i": 4.5}, {"k": "link", "tone": "rose", "seq": true, "m": [0.19, 0.52, 0.1139, 69.44], "i": 5}],
    ],
  }),
  // 23/11/2026 (Yoni, the calls of 22-23/11): the sky for the angel of the L of Deniz Undav (no more cathedral); the
  // victory of Inter Milan and of VfB Stuttgart, the squad lifting its trophy behind the ring, blurred (made again on the
  // evening of 23/11; the first versions in _originaux/_anciens, never used); the variant of Inter with its scarves held
  // up; a very dark gothic for the T necklace of Marcus Thuram (black arches, wrought iron, a few red candles).
  scene("ciel", "Ciel au-dessus des nuages, rayons de lumière dorée (Deniz Undav, le L à l'ange)", [0.6, 0.36]),
  scene("inter-victoire", "Victoire : l'équipe de l'Inter soulève le trophée, projecteurs bleus, confettis, feux d'artifice (Inter Milan)", [0.5, 0.42]),
  scene("inter-victoire-echarpes", "Victoire : l'équipe de l'Inter, écharpes levées (Inter Milan, variante)", [0.5, 0.42]),
  scene("vfb-victoire", "Victoire : l'équipe du VfB soulève la coupe, fumigènes rouges, confettis or et rouges, feux d'artifice (VfB Stuttgart)", [0.55, 0.42]),
  // 24/11/2026 (Yoni: the first two were too alike and too close, the squad not seen): the night, the blue, the whole squad
  // scarves held up, confetti and fireworks (Inter); a red sunset, the whole squad lifting the cup, flares, gold and red
  // confetti (VfB). Seen wide, the squad on each side of the ring.
  scene("inter-victoire-v2", "Victoire, la nuit : toute l'équipe de l'Inter écharpes levées, confettis, feux d'artifice (Inter Milan, v2)", [0.66, 0.5]),
  // On a phone, the vertical image of the first victory (fireworks over the stadium, the team with the cup): Yoni, 28/11/2026, the
  // red smoke of the v2 not right on a phone.
  scene("vfb-victoire-v2", "Victoire au coucher du soleil : toute l'équipe du VfB soulève la coupe, fumigènes, confettis or et rouges (VfB Stuttgart, v2)", [0.66, 0.5], { mobileFrom: "vfb-calme", mobileFromAnchor: [0.5, 0.3] }),
  scene("gothique", "Gothique très sombre : arches noires, fer forgé, bougies rouges (Marcus Thuram, collier T)", [0.6, 0.5]),
];
BACKDROPS.push(...SCENES);

/*
 * The night of Losene Keita (21/11/2026, the celebration of the "Black Panther" after a knockout in the first round, out
 * of the cage to the front row): three images that follow one another slowly behind his panther, the knockout (the
 * panther of smoke leaping), the open cage (the path of light to a seat of the front row), the celebration (his silhouette
 * from behind, applauding himself before the crowd). The phone image of the celebration shows him sitting in the cage:
 * its phone portrait is a crop of the computer image instead, around his silhouette (mobileCrop: its centre, share of
 * the width). Each image has its spotlight; the crowd of the celebration has its camera flashes (region "crowd").
 */
const KEITA = [
  scene("keita-ko", "Le KO : la panthère de fumée qui bondit (Losene Keita)", [0.64, 0.4], {
    spots: [
      { k: "cone", tone: "gold", d: [0.643, 0, 0.3, 0.62, 0], m: [0.58, 0, 0.7, 0.45, 0] },
      { k: "glow", tone: "gold", d: [0.643, 0.02, 0.07], m: [0.58, 0.01, 0.17] },
    ],
  }),
  {
    ...scene("keita-cage", "La cage ouverte, le chemin de lumière (Losene Keita)", [0.63, 0.55], {
      spots: [
        { k: "cone", tone: "gold", d: [0.635, 0.08, 0.26, 0.7, 0], m: [0.58, 0, 0.62, 0.55, 0] },
        { k: "glow", tone: "gold", d: [0.635, 0.1, 0.06], m: [0.58, 0.01, 0.16] },
      ],
    }),
    file: "keita-cage-ouverte-desktop.jpg",
    mobileFile: "keita-cage-ouverte-mobile.jpg",
  },
  {
    ...scene("keita-tribune", "La célébration : il s'applaudit face à la foule (Losene Keita)", [0.67, 0.5], {
      spots: [
        { k: "cone", tone: "gold", d: [0.64, 0, 0.32, 0.6, 0], m: [0.55, 0, 0.8, 0.5, 0] },
        { k: "glow", tone: "gold", d: [0.64, 0.02, 0.08], m: [0.55, 0.01, 0.2] },
      ],
      regions: { crowd: { d: [0.22, 0.4, 1, 0.72], m: [0, 0.42, 1, 0.75] } },
    }),
    mobileFile: null,
    mobileCrop: 0.665,
  },
];
BACKDROPS.push(...KEITA);

/*
 * The Hand (21/11/2026): an endless space of blue and black, a sphere of light like an eclipse, lines of light rushing to
 * it, rings of light, a mirror floor. core: the centre and the radius of the sphere (share of the width), on the computer
 * image and on the phone one: the piece stands before it, its light breathes, the lines rush to it, the rings ripple from it
 * (effect "void"). Nothing of the animation it recalls (no character, no logo, no font, no name of the work).
 */
BACKDROPS.push({
  ...scene("infini", "Espace infini bleu, sphère de lumière et anneaux (The Hand)", [0.711, 0.39]),
  file: "vide-infini-desktop.jpg",
  mobileFile: "vide-infini-mobile.jpg",
  core: [0.711, 0.388, 0.078],
  mobileCore: [0.5, 0.383, 0.233],
});

/*
 * Sirius, since 21/11/2026 (it replaces the starry sky): a Japanese night, a blood moon, a pagoda, oni masks with red eyes,
 * lightning in the clouds. Its lights: the moon breathing; the eyes of each mask that glow now and then (eye: both eyes of
 * one mask share their number i, so they light up together); a flash in the clouds around each painted bolt (flash).
 * Measured on the images of Yoni (crops with a grid, 21/11/2026).
 */
const EYES_D = [
  [0.4681, 0.5453, 0.012, 0],
  [0.5099, 0.5299, 0.012, 0],
  [0.8392, 0.6806, 0.012, 1],
  [0.8857, 0.7102, 0.012, 1],
];
const EYES_M = [
  [0.8999, 0.2791, 0.017, 0],
  [0.955, 0.2643, 0.017, 0],
  [0.0618, 0.3638, 0.016, 1],
  [0.1153, 0.3792, 0.016, 1],
  [0.1867, 0.6078, 0.01, 2],
  [0.2114, 0.605, 0.01, 2],
  [0.7694, 0.5738, 0.014, 3],
  [0.8132, 0.5778, 0.014, 3],
  [0.5553, 0.7316, 0.01, 4],
  [0.5772, 0.7367, 0.01, 4],
  [0.0784, 0.7682, 0.014, 5],
  [0.1234, 0.7587, 0.014, 5],
  [0.7973, 0.8159, 0.019, 6],
  [0.8875, 0.8296, 0.019, 6],
];
BACKDROPS.push(
  scene("sirius-japon", "Nuit japonaise, lune de sang, pagode, masques oni (Sirius)", [0.668, 0.42], {
    spots: [
      { k: "glow", tone: "red", d: [0.668, 0.2945, 0.13], m: [0.5, 0.152, 0.3] },
      ...EYES_D.map(([x, y, r, i]) => ({ k: "eye", tone: "red", d: [x, y, r], i })),
      ...EYES_M.map(([x, y, r, i]) => ({ k: "eye", tone: "red", m: [x, y, r], i })),
      { k: "flash", tone: "storm", d: [0.48, 0.31, 0.075], m: [0.21, 0.205, 0.17], i: 0 },
      { k: "flash", tone: "storm", d: [0.886, 0.29, 0.075], m: [0.78, 0.17, 0.17], i: 1 },
    ],
  }),
);

/*
 * The Safi Link, since 13/12/2026 (Yoni, his new direction: « le même fond derrière la pièce dans l'ouverture de la page The Safi
 * Link »): his rose-gold room, the faceted wall and the round lit podium, the same image as its section of the home page
 * (scripts/salle-media.mjs). Three images of Yoni, never enlarged: 16:9 on a computer, 4:3 on an iPad held flat (tablet), 9:16 on a
 * phone and an upright iPad. Its anchor: the middle of the room above the podium, where the bust stands on the home page.
 */
const SALLE_DIR = process.env.SALLE_DIR ?? join(ROOT, ".local", "yoni-1312");
BACKDROPS.push({
  id: "safi-salon",
  name: "Le salon or rose de Yoni : mur à facettes, podium rond éclairé (The Safi Link, 13/12/2026)",
  src: join(SALLE_DIR, "fond-safi-16x9.png"),
  mobileSrc: join(SALLE_DIR, "fond-safi-9x16.png"),
  tabletSrc: join(SALLE_DIR, "fond-safi-4x3.png"),
  focus: [0.5036, 0.5],
  anchor: [0.5036, 0.5],
  mobile: [0.5067, 0.44],
  mobileAnchor: [0.5067, 0.44],
  tabletAnchor: [0.5034, 0.5],
  widths: [960, 1600, 2560, 3840],
  mobileWidths: [720, 1080, 1440],
  tabletWidths: [1024, 1600, 2400, 3200],
  quality: { avif: 72, webp: 88 },
});

/** Backdrops made of several images that follow one another in a slow fade (src/components/Universe.tsx): hold = seconds each. */
const SEQUENCES = [{ id: "keita", name: "La nuit de Losene Keita : KO, cage ouverte, célébration (séquence)", frames: ["keita-ko", "keita-cage", "keita-tribune"], hold: 8 }];

/** The title fonts: package, file (latin letters only: the titles of the site), and the part of Yuji Boku that holds 力. */
const FONT_FILES = [
  ["shojumaru", "shojumaru-latin-400-normal"],
  ["italiana", "italiana-latin-400-normal"],
  ["cinzel", "cinzel-latin-600-normal"],
  ["grenze-gotisch", "grenze-gotisch-latin-600-normal"],
  ["big-shoulders-display", "big-shoulders-display-latin-700-normal"],
  ["pirata-one", "pirata-one-latin-400-normal"],
  ["marcellus-sc", "marcellus-sc-latin-400-normal"],
  ["bodoni-moda", "bodoni-moda-latin-500-italic"],
  ["michroma", "michroma-latin-400-normal"],
  ["poiret-one", "poiret-one-latin-400-normal"],
  ["fraunces", "fraunces-latin-600-italic"],
  ["syncopate", "syncopate-latin-700-normal"],
  ["tenor-sans", "tenor-sans-latin-400-normal"],
  ["yuji-boku", "yuji-boku-115-400-normal"],
];

async function master(b) {
  const src = b.src ?? join(SOURCE, b.file);
  if (!existsSync(src)) throw new Error("AI background not found: " + src);
  // Already wider than the largest file of the site: used as it is (never the enlarged master of a former image).
  const widths = b.widths ?? WIDTHS;
  if (((await sharp(src).metadata()).width ?? 0) >= widths[widths.length - 1]) return src;
  const file = join(MASTERS, b.id + ".png");
  if (existsSync(file)) return file;
  await mkdir(MASTERS, { recursive: true });
  console.log("Enlarging " + b.file + " (a few minutes)");
  const r = spawnSync("python3", ["-I", join(ROOT, "scripts", "universe-upscale.py"), src, file], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("upscale failed: " + b.file);
  return file;
}

/** The taller copy of a very wide image (b.tall: its ratio), its night sky going on above it: made once, kept with the masters. */
async function taller(b) {
  const src = b.src ?? join(SOURCE, b.file);
  if (!existsSync(src)) throw new Error("AI background not found: " + src);
  const file = join(MASTERS, b.id + "-tall.png");
  if (existsSync(file)) return file;
  await mkdir(MASTERS, { recursive: true });
  const py = existsSync(join(ROOT, ".local", "venv-cutout", "bin", "python")) ? join(ROOT, ".local", "venv-cutout", "bin", "python") : "python3";
  const r = spawnSync(py, ["-I", join(ROOT, "scripts", "universe-tall.py"), src, file, String(b.tall)], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("making it taller failed: " + src);
  return file;
}

/** The computer image made whole at its top (b.mirrorTop: the sphere cut by its top completed in a mirror): made once, kept with the masters. */
async function mirroredTop(b) {
  const src = join(SOURCE, b.file);
  if (!existsSync(src)) throw new Error("AI background not found: " + src);
  const file = join(MASTERS, b.id + "-mirror-top.png");
  if (existsSync(file)) return file;
  await mkdir(MASTERS, { recursive: true });
  const { centre, extra, band } = b.mirrorTop;
  const r = spawnSync("python3", ["-I", join(ROOT, "scripts", "universe-mirror-top.py"), src, file, String(centre), String(extra), String(band)], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("completing the top failed: " + b.file);
  return file;
}

/** The computer image without the sails of its windmills (b.sails): a copy made once, kept with the masters. */
async function withoutSails(b) {
  const src = join(SOURCE, b.file);
  const file = join(MASTERS, b.id + "-without-sails.png");
  if (existsSync(file)) return file;
  await mkdir(MASTERS, { recursive: true });
  const r = spawnSync("python3", ["-I", join(ROOT, "scripts", "universe-inpaint.py"), src, file, ...b.sails], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("removing the sails failed: " + b.file);
  return file;
}

/** The files written for the background being made (their version is computed over them). */
let written = [];

/** The quality of the files of the background being made (b.quality: a room of Yoni, never banded on a large screen). */
let QUALITY = null;
async function write(image, base) {
  await image.clone().avif({ quality: QUALITY?.avif ?? 52, effort: 6, ...(QUALITY ? { chromaSubsampling: "4:4:4" } : {}) }).toFile(base + ".avif");
  await image.clone().webp({ quality: QUALITY?.webp ?? 74, effort: 6 }).toFile(base + ".webp");
  written.push(base + ".avif", base + ".webp");
}

/**
 * A background, its files named with its version (23/11/2026: "<id>-1600.<v>.webp", a fingerprint of its files, so that no
 * cache keeps an older image: the darker bianconero of Yoni). Its older files go first.
 */
async function backdrop(b) {
  const own = new RegExp("^" + b.id.replace(/[-]/g, "\\-") + "-(m-|t-)?\\d+(\\.[0-9a-f]{10})?\\.(avif|webp)$");
  for (const f of await readdir(OUT)) if (own.test(f)) await rm(join(OUT, f));
  written = [];
  QUALITY = b.quality ?? null;
  const made = await backdropFiles(b);
  const hash = createHash("sha256");
  for (const f of [...written].sort()) hash.update(f.slice(OUT.length) + "\0").update(await readFile(f));
  const version = hash.digest("hex").slice(0, 10);
  for (const f of written) await rename(f, f.replace(/\.(avif|webp)$/, "." + version + ".$1"));
  return { ...made, version };
}

/**
 * Where the piece stands in the image (25/11/2026, the universes fall the same on every screen): its centre, as shares of the
 * computer image (anchor) and of the phone image (mobileAnchor). The page places the image so that this point is always under
 * the piece, whatever the size of the window (src/components/Universe.tsx). By default the heart of the image (focus); on a
 * phone image cropped from the computer one, the same point of the picture.
 */
function anchors(b, width, height, crop) {
  const anchor = b.anchor ?? b.focus;
  let mobileAnchor = b.mobileAnchor ?? (b.mobileFile || b.mobileSrc ? b.mobile : null);
  if (!mobileAnchor && crop) mobileAnchor = [(anchor[0] * width - crop.left) / crop.w, (anchor[1] * height - crop.top) / crop.h];
  const round = (v) => Math.round(Math.min(1, Math.max(0, v)) * 10000) / 10000;
  return { anchor: anchor.map(round), mobileAnchor: (mobileAnchor ?? [0.5, 0.42]).map(round) };
}

/** The computer image made from the phone portrait (b.wideFromMobile): a copy made once, kept with the masters. */
async function widened(b) {
  const src = process.env.GENKI_PORTRAIT ?? join(SOURCE, b.mobileFile);
  if (!existsSync(src)) throw new Error("AI background not found: " + src);
  const file = join(MASTERS, b.id + "-wide.png");
  await mkdir(MASTERS, { recursive: true });
  const r = spawnSync("python3", ["-I", join(ROOT, "scripts", "universe-widen.py"), src, file, "1.792"], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("widening failed: " + b.mobileFile);
  return file;
}

/** A calmer copy of another background (b.calmOf), made from its largest files on the site (scripts/universe-calm.py). */
async function calmFiles(b) {
  const of = (name) => join(OUT, readdirSync(OUT).find((f) => new RegExp("^" + b.calmOf + "-" + name + "(\\.[0-9a-f]{10})?\\.webp$").test(f)));
  await mkdir(MASTERS, { recursive: true });
  const wide = join(MASTERS, b.id + "-wide.png");
  const tall = join(MASTERS, b.id + "-tall.png");
  for (const [src, out] of [[of("2560"), wide], [of("m-1080"), tall]]) {
    const r = spawnSync("python3", ["-I", join(ROOT, "scripts", "universe-calm.py"), src, out, String(b.keep ?? 0.3)], { stdio: "inherit" });
    if (r.status !== 0) throw new Error("calming failed: " + src);
  }
  for (const w of WIDTHS) await write(sharp(wide).resize({ width: w }), join(OUT, b.id + "-" + w));
  for (const mw of MOBILE_WIDTHS) await write(sharp(tall).resize({ width: mw, height: Math.round((mw * 16) / 9), fit: "cover" }), join(OUT, b.id + "-m-" + mw));
  const base = JSON.parse(await readFile(DATA, "utf8")).backdrops?.[b.calmOf] ?? {};
  console.log("  + " + b.id + " (from " + b.calmOf + ")");
  return { ...base, name: b.name, widths: WIDTHS, mobileWidths: MOBILE_WIDTHS, version: undefined, depth: undefined };
}

async function backdropFiles(b) {
  if (b.calmOf) return calmFiles(b);
  const file = b.tall ? await taller(b) : b.sails ? await withoutSails(b) : b.wideFromMobile ? await widened(b) : b.mirrorTop ? await mirroredTop(b) : await master(b);
  const { width, height } = await sharp(file).metadata();
  const widths = b.widths ?? WIDTHS;
  const mobileWidths = b.mobileWidths ?? MOBILE_WIDTHS;
  for (const w of widths) await write(sharp(file).resize({ width: w, kernel: "lanczos3" }), join(OUT, b.id + "-" + w));
  // Its own image for an iPad held flat (13/12/2026, The Safi Link: 4:3), "<id>-t-<w>".
  let tablet = {};
  if (b.tabletSrc) {
    if (!existsSync(b.tabletSrc)) throw new Error("background not found: " + b.tabletSrc);
    const t = await sharp(b.tabletSrc).metadata();
    for (const tw of b.tabletWidths) await write(sharp(b.tabletSrc).resize({ width: tw, kernel: "lanczos3" }), join(OUT, b.id + "-t-" + tw));
    tablet = { tabletWidths: b.tabletWidths, tabletRatio: Math.round((t.width / t.height) * 1000) / 1000, tabletAnchor: b.tabletAnchor };
  }
  if (b.mobileRect) {
    // Its phone portrait: a given part of the image (shares of it), made 9:16.
    const [l, t, rw, rh] = b.mobileRect;
    const box = { left: Math.round(l * width), top: Math.round(t * height), width: Math.round(rw * width), height: Math.round(rh * height) };
    box.width = Math.min(box.width, width - box.left);
    box.height = Math.min(box.height, height - box.top);
    for (const mw of MOBILE_WIDTHS) await write(sharp(file).extract(box).resize({ width: mw, height: Math.round((mw * 16) / 9), fit: "cover", kernel: "lanczos3" }), join(OUT, b.id + "-m-" + mw));
    console.log("  + " + b.id + " (" + width + " x " + height + ", portrait from " + box.width + " x " + box.height + ")");
    return { name: b.name, ratio: Math.round((width / height) * 1000) / 1000, focusX: b.focus[0], focusY: b.focus[1], ...anchors(b, width, height, null), widths: WIDTHS, mobileWidths: MOBILE_WIDTHS, portrait: true, spots: b.spots, regions: b.regions };
  }
  if (b.mobileCrop) {
    // Its phone portrait cropped from the computer image (9:16 of its full height), around a point (share of the width).
    const w = Math.round((height * 9) / 16);
    const left = Math.round(Math.min(width - w, Math.max(0, b.mobileCrop * width - w / 2)));
    for (const mw of MOBILE_WIDTHS) await write(sharp(file).extract({ left, top: 0, width: w, height }).resize({ width: mw, height: Math.round((mw * 16) / 9), kernel: "lanczos3" }), join(OUT, b.id + "-m-" + mw));
    console.log("  + " + b.id + " (" + width + " x " + height + ", portrait cropped at " + b.mobileCrop + ")");
    return { name: b.name, ratio: Math.round((width / height) * 1000) / 1000, focusX: b.focus[0], focusY: b.focus[1], ...anchors(b, width, height, { left, top: 0, w, h: height }), widths: WIDTHS, mobileWidths: MOBILE_WIDTHS, portrait: true, spots: b.spots, regions: b.regions };
  }
  if (b.mobileFile || b.mobileSrc) {
    // Its own portrait for phones: 9:16, from the middle of it.
    const src = b.mobileSrc ?? (b.wideFromMobile && process.env.GENKI_PORTRAIT ? process.env.GENKI_PORTRAIT : join(SOURCE, b.mobileFile));
    if (!existsSync(src)) throw new Error("AI background not found: " + src);
    for (const mw of mobileWidths) await write(sharp(src).resize({ width: mw, height: Math.round((mw * 16) / 9), fit: "cover", kernel: "lanczos3" }), join(OUT, b.id + "-m-" + mw));
    console.log("  + " + b.id + " (" + width + " x " + height + ", its own portrait)");
    // portrait: made for a whole phone screen, it also surrounds the stories of its piece (src/components/stories/StoryViewer.tsx).
    return { name: b.name, ratio: Math.round((width / height) * 1000) / 1000, focusX: b.focus[0], focusY: b.focus[1], ...anchors(b, width, height, null), widths, mobileWidths, ...tablet, portrait: true, core: b.core, mobileCore: b.mobileCore, moon: b.moon, mobileMoon: b.mobileMoon, spots: b.spots, regions: b.regions, below: b.below, free: b.free, drop: b.drop, crown: b.crown, underMenu: b.underMenu, sphereTop: b.sphereTop, mobileSphereTop: b.mobileSphereTop, mobileFrom: b.mobileFrom, mobileFromAnchor: b.mobileFromAnchor };
  }
  // The portrait of the phones: 9:16, the heart of the image a third from the top.
  const [fx, fy] = b.mobile;
  const h = Math.floor(Math.min(height, (fy * height) / MOBILE_AT_Y, ((1 - fy) * height) / (1 - MOBILE_AT_Y)));
  const w = Math.floor((h * 9) / 16);
  const left = Math.round(Math.min(width - w, Math.max(0, fx * width - w / 2)));
  const top = Math.round(Math.min(height - h, Math.max(0, fy * height - MOBILE_AT_Y * h)));
  for (const mw of MOBILE_WIDTHS) {
    await write(sharp(file).extract({ left, top, width: w, height: h }).resize({ width: mw, height: Math.round((mw * 16) / 9), kernel: "lanczos3" }), join(OUT, b.id + "-m-" + mw));
  }
  console.log("  + " + b.id + " (" + width + " x " + height + ", portrait from " + w + " x " + h + ")");
  return { name: b.name, ratio: Math.round((width / height) * 1000) / 1000, focusX: b.focus[0], focusY: b.focus[1], ...anchors(b, width, height, { left, top, w, h }), widths: WIDTHS, mobileWidths: MOBILE_WIDTHS };
}

async function fonts() {
  await rm(FONTS, { recursive: true, force: true });
  await mkdir(FONTS, { recursive: true });
  const licences = [];
  for (const [pkg, file] of FONT_FILES) {
    const dir = join(ROOT, "node_modules", "@fontsource", pkg);
    await copyFile(join(dir, "files", file + ".woff2"), join(FONTS, file + ".woff2"));
    const licence = (await readdir(dir)).find((n) => /^LICEN[CS]E/i.test(n));
    if (licence) licences.push("=== " + pkg + " (" + file + ".woff2) ===\n\n" + (await readFile(join(dir, licence), "utf8")).trim());
  }
  await writeFile(join(FONTS, "LICENSES.txt"), "Fonts of the universes of the pieces: SIL Open Font License, Version 1.1.\n\n" + licences.join("\n\n") + "\n");
  console.log("  + " + FONT_FILES.length + " fonts in public/fonts/universe");
}

await mkdir(OUT, { recursive: true });
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",") ?? null;
let backdrops = {};
if (only && !process.argv.includes("--meta")) {
  try {
    backdrops = JSON.parse(await readFile(DATA, "utf8")).backdrops ?? {};
  } catch {
    /* first run */
  }
}
// --meta: the words and the points of every background written again (its name, its anchors, its sphere, its lights), its
// files and their versions kept as they are (no image made again).
const meta = process.argv.includes("--meta");
if (meta) {
  backdrops = JSON.parse(await readFile(DATA, "utf8")).backdrops ?? {};
  for (const b of BACKDROPS) {
    const e = backdrops[b.id];
    if (!e) continue;
    const width = e.ratio * 10000;
    const height = 10000;
    let crop = null;
    if (b.mobileCrop) {
      const w = (height * 9) / 16;
      crop = { left: Math.min(width - w, Math.max(0, b.mobileCrop * width - w / 2)), top: 0, w, h: height };
    } else if (!b.mobileFile && !b.mobileSrc) {
      const [fx, fy] = b.mobile;
      const h = Math.min(height, (fy * height) / MOBILE_AT_Y, ((1 - fy) * height) / (1 - MOBILE_AT_Y));
      const w = (h * 9) / 16;
      crop = { left: Math.min(width - w, Math.max(0, fx * width - w / 2)), top: Math.min(height - h, Math.max(0, fy * height - MOBILE_AT_Y * h)), w, h };
    }
    Object.assign(e, { name: b.name, focusX: b.focus[0], focusY: b.focus[1], ...anchors(b, width, height, crop) });
    for (const k of ["core", "mobileCore", "moon", "mobileMoon", "spots", "regions", "below", "free", "drop", "crown", "underMenu", "sphereTop", "mobileSphereTop", "tabletAnchor"]) if (b[k] !== undefined) e[k] = b[k];
  }
}
for (const b of meta ? [] : BACKDROPS) if (!only || only.includes(b.id) || SEQUENCES.some((q) => only.includes(q.id) && q.frames.includes(b.id))) backdrops[b.id] = await backdrop(b);
// A sequence: the sizes of its first image, its images in their order.
for (const q of SEQUENCES) {
  const first = backdrops[q.frames[0]];
  if (first && q.frames.every((f) => backdrops[f])) backdrops[q.id] = { ...first, name: q.name, sequence: q.frames, hold: q.hold, spots: undefined, regions: undefined, portrait: q.frames.every((f) => backdrops[f].portrait) };
}
// In the order of the list.
const order = [...BACKDROPS.map((b) => b.id), ...SEQUENCES.map((q) => q.id)];
backdrops = Object.fromEntries(order.filter((id) => backdrops[id]).map((id) => [id, backdrops[id]]));
if (!only && !meta) await fonts();
await writeFile(DATA, JSON.stringify({ backdrops }, null, 1) + "\n");
console.log("  = src/data/universes.generated.json");
