/**
 * Which image of a room of Yoni a screen takes (13/12/2026: the museum and the room of The Safi Link on the home page; the evening
 * of 13/12 the rooms of the pieces, src/components/Universe.tsx), by its proportions, as the browser chooses the image: a phone held
 * upright (or any screen at most 7 wide for 10 high) the 9:16 image; a tablet (and any screen less than 1.45 times as wide as high)
 * the 4:3 image when the room has one; a computer the 16:9 image.
 */
export const ROOM_PHONE = "(max-aspect-ratio: 7/10), (max-width: 639px) and (orientation: portrait)";
export const ROOM_TABLET = "(max-aspect-ratio: 29/20)";
