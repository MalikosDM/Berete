import type { MediaItem } from "./types.js";

/*
 * The Art of Setting (call of 28/11/2026): the techniques of setting of the house, a section of The Atelier between Engineering the
 * Extraordinary and the making-of of every piece. Yoni sends the list of the techniques (their names, a sentence each, a photo):
 * until then the section is not shown (src/pages/Atelier.tsx). His words go here word for word, their translations in
 * src/i18n/content/<lang>.ts.
 */
export const ART_OF_SETTING: { title: string; techniques: { name: string; text: string; image?: MediaItem }[] } = {
  title: "The Art of Setting",
  techniques: [],
};
