/*
 * The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik): the real Sirius trunk in the middle, and six
 * real black busts of Yoni's photos wearing his pieces, on museum plinths in a V going back into the depth
 * (scripts/scene-media.mjs, scripts/musee-compose.py, src/data/scenes.generated.json). Each bust is a link to its piece.
 * Which piece stands on which plinth is chosen in the admin (« Textes de l'accueil », the mannequins), among the busts made.
 */
import scenes from "./scenes.generated.json" with { type: "json" };

export type MuseeBust = { ratio: number; webp: { w: number; src: string }[]; src: string; photo: string };
export type MuseeScene = {
  version: string;
  width: number;
  height: number;
  decor: { webp: { w: number; src: string }[]; avif: { w: number; src: string }[] };
  /** The six plinths, left to right: x (centre) and y (top) as shares of the decor, w: the width of a bust, depth: 0 front. */
  plinths: { x: number; y: number; w: number; depth: number }[];
  trunk: { x: number; y: number; w: number; h: number };
  busts: Record<string, MuseeBust>;
};

export const MUSEE = (scenes as { musee?: MuseeScene }).musee ?? null;

/**
 * The pieces on the six plinths, left to right (front left, middle left, back left, back right, middle right, front right):
 * pendants and chains in turn, the strongest in front (the Genki Dama, the Butterfly), to be validated by Yoni.
 */
export const MUSEE_DEFAULT = [
  "kevin-schade-dragon-ball-pendant",
  "malik-tillman-cross-pendant",
  "baguette-cuban-chain",
  "lois-openda-script-pendant",
  "the-safi-link",
  "michy-batshuayi-butterfly-pendant",
];

/** The key of the choice of the admin in the table ServerSetting. */
export const MUSEE_KEY = "home.musee";

/**
 * A choice as kept: six pieces among the busts made, each once; a plinth left empty or unknown takes the piece of the default
 * choice that is not on another plinth yet.
 */
export function cleanMusee(value: unknown, busts: Record<string, unknown> = MUSEE?.busts ?? {}): string[] {
  const given = Array.isArray(value) ? value : [];
  const out: string[] = [];
  for (let i = 0; i < 6; i++) {
    const v = given[i];
    out.push(typeof v === "string" && v in busts && !out.includes(v) ? v : "");
  }
  for (let i = 0; i < 6; i++) {
    if (out[i]) continue;
    out[i] = [...MUSEE_DEFAULT, ...Object.keys(busts)].find((s) => s in busts && !out.includes(s)) ?? "";
  }
  return out;
}
