import stationsFile from "./atelier-stations.json" with { type: "json" };
import scenes from "./scenes.generated.json" with { type: "json" };

/*
 * The visit of The Atelier (08/12/2026, Malik, validated with him: « on entre dans l'atelier, au lieu d'une longue page »): the dark
 * atelier full screen, five points of light on its objects, each a station of the house and a chapter at its own address
 * (/atelier/<station>): the lit display case → Beyond the Expected, the two craftsmen → The Art of Craftsmanship, the loupe and the
 * small pieces → Engineering the Extraordinary, the tray of diamonds → The Art of Setting, the stand of the camera → Every Piece, Its
 * Making-of. A click: the image goes towards the station (under a second), then its chapter opens; « Back to the Atelier » goes back
 * the other way. Every chapter keeps its words and its images; only the way to them changed. The places: atelier-stations.json.
 */

export const STATION_KEYS = ["beyond-the-expected", "craftsmanship", "engineering", "art-of-setting", "making-of"] as const;
export type StationKey = (typeof STATION_KEYS)[number];

type Files = { webp: { w: number; src: string }[]; avif: { w: number; src: string }[]; width: number; height: number };
export type Station = {
  key: StationKey;
  /** Its point of light on the image (shares of its width and height). */
  point: [number, number];
  /** Where the image goes when it opens: its centre (shares) and how much it grows. */
  zoom: [number, number, number];
  /** Its image, cut from the original where the zoom ends (the band of its chapter, its small image on a phone). */
  image: Files | null;
};

const IMAGES = ((scenes as { atelier?: { stations?: Record<string, Files> } }).atelier?.stations ?? {}) as Record<string, Files>;

export const STATIONS: Station[] = STATION_KEYS.map((key) => {
  const s = stationsFile.stations.find((x) => x.key === key)!;
  return { key, point: s.point as [number, number], zoom: s.zoom as [number, number, number], image: IMAGES[key] ?? null };
});

export const isStation = (v: string | undefined): v is StationKey => (STATION_KEYS as readonly string[]).includes(v ?? "");
export const stationHref = (key: StationKey) => "/atelier/" + key;
export const stationOf = (key: StationKey): Station => STATIONS.find((s) => s.key === key)!;

/**
 * The old places of the long page (/atelier#art-of-setting, the ids of its titles) → their chapter, so that an old link still
 * arrives where it pointed.
 */
export const OLD_ANCHORS: Record<string, StationKey> = {
  philosophy: "beyond-the-expected",
  "philosophy-title": "beyond-the-expected",
  "beyond-the-expected": "beyond-the-expected",
  "atelier-steps": "craftsmanship",
  craftsmanship: "craftsmanship",
  "engineering-title": "engineering",
  engineering: "engineering",
  mechanisms: "engineering",
  "art-of-setting": "art-of-setting",
  "art-of-setting-title": "art-of-setting",
  "atelier-making-of": "making-of",
  "atelier-films-title": "making-of",
  "making-of": "making-of",
};

/*
 * The way between the entry and a chapter, kept for the next page only (never in the address, never after a reload): the station
 * the entry zoomed towards (its chapter fades in from it), the chapter just left (the entry zooms back out of it, with « Back to
 * the Atelier » or the back button of the browser). Read, never cleared by the reading (a page drawn twice in development reads
 * the same); older than a second and a half: forgotten.
 */
let arriving: { key: StationKey; at: number } | null = null;
let leaving: { key: StationKey; at: number } | null = null;
const FRESH = 1500;

export function markArriving(key: StationKey): void {
  arriving = { key, at: Date.now() };
}
export function isArriving(key: StationKey): boolean {
  return arriving !== null && arriving.key === key && Date.now() - arriving.at < FRESH;
}
export function markLeaving(key: StationKey): void {
  leaving = { key, at: Date.now() };
}
export function leftStation(): StationKey | null {
  return leaving && Date.now() - leaving.at < FRESH ? leaving.key : null;
}
