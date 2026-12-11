/*
 * The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik; his notes of 29/11/2026): a black room with thin
 * black plinths, and the real black busts of Yoni's photos wearing his pieces (scripts/scene-media.mjs, scripts/musee-compose.py,
 * src/data/scenes.generated.json). Each bust is a link to its piece. Two versions, Yoni chooses (the admin, « Textes de
 * l'accueil »; to compare: /?musee=a, /?musee=b):
 *   A  no trunk: the Safi Link on its bust on the central plinth, in front, the six other plinths around it;
 *   B  the room all black, the real Sirius trunk on the floor in the middle, the six plinths around it.
 * Which piece stands on which of the six plinths is chosen in the admin (the mannequins), among the busts made.
 */
import scenes from "./scenes.generated.json" with { type: "json" };

type Files = { webp: { w: number; src: string }[]; avif: { w: number; src: string }[] };
/**
 * A bust (07/12/2026: remade by AI from the real photos of Yoni, validated by Malik; scripts/musee-busts.py): its proportions
 * (height / width), the width of its foot (share of its width), its files.
 */
export type MuseeBust = { ratio: number; footW: number; webp: { w: number; src: string }[]; src: string };
/**
 * A plinth: x (centre) and y (its top) as shares of the decor, w: a measure of its depth (scripts/musee-compose.py), depth: -1 the
 * central plinth, 0 front, 1 middle, 2 back. (08/12/2026, Malik) top: the width of its top as seen in the room of version A (topB in
 * the room of version B, darker: a side of a plinth that goes into its black is not seen), measured in the decor. (10/12/2026, Yoni:
 * « la base du buste a la largeur du haut de la colonne ») seat (seatB): the width the foot of a bust takes on it, its top (the two
 * plinths at the same depth: the mean of their two tops), shares of the width of the decor (scripts/scene-media.mjs); the page draws
 * the bust on it as wide as seat / the share of its own foot (src/components/MuseumHero.tsx).
 */
export type MuseePlinth = { x: number; y: number; w: number; depth: number; top: number; seat: number; topB?: number; seatB?: number };
export type MuseeScene = {
  version: string;
  /** The version of the files of the busts (made apart from the room). */
  bustVersion?: string;
  width: number;
  height: number;
  decor: { a: Files; b: Files };
  /** The six plinths around, left to right. */
  plinths: MuseePlinth[];
  /** The central plinth of version A. */
  centre: MuseePlinth;
  /** The trunk on the floor of version B (x its middle, y the floor under it). */
  trunk: { x: number; y: number; w: number; h: number };
  busts: Record<string, MuseeBust>;
};

export const MUSEE = (scenes as { musee?: MuseeScene }).musee ?? null;

export type MuseeVersion = "a" | "b";
export const MUSEE_VERSIONS: MuseeVersion[] = ["a", "b"];
/** The version shown until Yoni chooses (Malik, 2/12/2026: version A by default). */
export const MUSEE_VERSION_DEFAULT: MuseeVersion = "a";
/** The key of the version chosen in the admin (ServerSetting). */
export const MUSEE_VERSION_KEY = "home.musee.version";
export const isMuseeVersion = (v: unknown): v is MuseeVersion => v === "a" || v === "b";

/** The piece on the central plinth of version A (29/11/2026, Yoni: « mettre le Safi Link au milieu, comme ça on le met bien en
 * valeur »). */
export const MUSEE_CENTRE = "the-safi-link";

/**
 * The pieces on the six plinths, left to right (front left, middle left, back left, back right, middle right, front right):
 * pendants and chains in turn, the strongest in front (the Genki Dama, the Butterfly), to be validated by Yoni. Never the piece of
 * the central plinth.
 */
export const MUSEE_DEFAULT = [
  "kevin-schade-dragon-ball-pendant",
  "malik-tillman-cross-pendant",
  "baguette-cuban-chain",
  "lois-openda-script-pendant",
  "noah-okafor-octagon-pendant",
  "skp-the-butterfly-effect",
];

/** The key of the choice of the admin in the table ServerSetting. */
export const MUSEE_KEY = "home.musee";

/**
 * A choice as kept: six pieces among the busts made (never the piece of the central plinth), each once; a plinth left empty or
 * unknown takes the piece of the default choice that is not on another plinth yet.
 */
export function cleanMusee(value: unknown, busts: Record<string, unknown> = MUSEE?.busts ?? {}): string[] {
  const given = Array.isArray(value) ? value : [];
  const out: string[] = [];
  const ok = (v: unknown): v is string => typeof v === "string" && v in busts && v !== MUSEE_CENTRE;
  for (let i = 0; i < 6; i++) {
    const v = given[i];
    out.push(ok(v) && !out.includes(v) ? v : "");
  }
  for (let i = 0; i < 6; i++) {
    if (out[i]) continue;
    out[i] = [...MUSEE_DEFAULT, ...Object.keys(busts)].find((s) => ok(s) && !out.includes(s)) ?? "";
  }
  return out;
}
