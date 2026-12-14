/*
 * The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik). Since 13/12/2026 (the new direction of Yoni) his
 * room: a faceted wall in rose gold, seven square plinths each under its lamp, a ring of light at the foot of each, in three sizes
 * (16:9 computers, 4:3 tablets, 9:16 phones: three plinths; scripts/salle-media.mjs, src/data/salle.generated.json). On the
 * plinths, our black busts wearing his pieces (07/12/2026: remade by AI from the real photos of Yoni, validated by Malik;
 * scripts/scene-media.mjs --only=busts, scripts/musee-busts.py). Each bust is a link to its piece. The admin (« Textes de
 * l'accueil ») chooses which piece stands on which of the six plinths around The Safi Link.
 * The two versions of before (A: the Safi Link in the middle; B: the Sirius trunk on the floor) show the same room since 13/12: the
 * choice is kept (/?musee=a, /?musee=b) but changes nothing.
 */
import scenes from "./scenes.generated.json" with { type: "json" };
import salle from "./salle.generated.json" with { type: "json" };
import { ROOM_PHONE, ROOM_TABLET } from "../lib/rooms.js";

/**
 * A bust (07/12/2026: remade by AI from the real photos of Yoni, validated by Malik; scripts/musee-busts.py): its proportions
 * (height / width), the width of its foot (share of its width), its files.
 */
export type MuseeBust = { ratio: number; footW: number; webp: { w: number; src: string }[]; src: string };
export type MuseeScene = {
  /** The version of the files of the busts. */
  bustVersion?: string;
  busts: Record<string, MuseeBust>;
};

export const MUSEE = (scenes as { musee?: MuseeScene }).musee ?? null;

type Files = { avif: { w: number; src: string }[]; webp: { w: number; src: string }[] };
/**
 * A plinth of the room of Yoni, measured on his image (scripts/salle-measure.py; shares of the image): x the middle of its top and w
 * its width there, y the row where the foot of a bust stands on it (a little in front of the middle of its top), top and front its
 * back and front edges, lamp the bottom of the lamp hanging over it (null: the plinth of the middle under the light of the ceiling),
 * depth -1 the middle, 0 the front, 1, 2 the back.
 */
export type SallePlinth = { x: number; y: number; w: number; top: number; front: number; lamp: number | null; lampX?: number | null; lampW?: number | null; depth: number };
/**
 * A size of the room: its image, its plinths left to right, the light of its ceiling (where it starts) and its plinth of the middle.
 * base: the height of the image of Yoni when his floor is prolonged under it (the phone, scripts/salle-floor.py).
 */
export type SalleRoom = Files & { width: number; height: number; base?: number; ceiling: number | null; centre: number; plinths: SallePlinth[] };
/** The podium of the room of The Safi Link: x its middle, y where the foot of the bust stands, w its width (shares of the image). */
export type SafiRoom = Files & { width: number; height: number; podium: { x: number; y: number; w: number; top: number; front: number } };
export type SalleFormat = "wide" | "tablet" | "phone";
/**
 * (Evening of 13/12/2026, Yoni, his video 19.19.05) The bust of The Safi Link cut straight under its necklace, for its room: its
 * proportions (height / width), the width of its cut edge (share of its width), its files (scripts/salle-media.mjs).
 */
export type SafiBust = { ratio: number; footW: number; webp: { w: number; src: string }[]; src: string };
export const SALLE = salle as { museum: Record<SalleFormat, SalleRoom>; safi: Record<SalleFormat, SafiRoom>; safiBust: SafiBust };
/**
 * Which size of the room a screen takes (by its proportions, as the browser chooses the image): a phone held upright (or any screen
 * at most 7 wide for 10 high) the 9:16 room of three plinths; a tablet (and any screen less than 1.45 times as wide as high) the 4:3
 * room; a computer the 16:9 room.
 */
export const SALLE_PHONE = ROOM_PHONE;
export const SALLE_TABLET = ROOM_TABLET;
/**
 * (14/12/2026, Yoni: his room full screen) The museum of the opening covers its frame: an upright screen (an iPad held upright too, at
 * most 4 wide for 5 high) takes its 9:16 room of three plinths, never a 4:3 room cut at its sides with half plinths left empty.
 */
export const MUSEE_PHONE = "(max-aspect-ratio: 4/5), (max-width: 639px) and (orientation: portrait)";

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
 * The pieces on the six plinths, left to right, The Safi Link in the middle between the third and the fourth (13/12/2026, Malik:
 * « Genki Dama, la croix de Malik Tillman, Baguette Cuban, The Safi Link au centre, le pendentif de Loïs Openda, l'AS d'Angelo
 * Stiller, The Butterfly Effect »). On a phone, the first and the last beside The Safi Link. Never the piece of the middle.
 */
export const MUSEE_DEFAULT = [
  "kevin-schade-dragon-ball-pendant",
  "malik-tillman-cross-pendant",
  "baguette-cuban-chain",
  "lois-openda-script-pendant",
  "angelo-stiller-as-pendant",
  "skp-the-butterfly-effect",
];

/**
 * The key of the choice of the admin in the table ServerSetting. (13/12/2026) A new key for the room of Yoni: a choice made for the
 * black room of before is not carried over (the order of Malik first; the admin changes it as before).
 */
export const MUSEE_KEY = "home.musee.1312";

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
