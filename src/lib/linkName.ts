/*
 * The name of the signature chain of the house (brief « The Safe Link » of Yoni, 2/12/2026): « “The Safe Link„ » (its official name
 * in the brief, with its punctuation) or « The Safi Link » (its name until now; Malik checks with Yoni). Chosen in the admin
 * (« Textes de l'accueil » → « Nom de la création »), kept in ServerSetting (LINK_NAME_KEY); its address stays /pieces/the-safi-link.
 * The server writes the choice in every page it sends (data-link-name on <html>, the name in the text: server/pages.ts), and the
 * pages take it from there before they are drawn: the name never changes under the eyes. The pre-render (and the version without
 * its server) says « The Safi Link ».
 */
export const LINK_SLUG = "the-safi-link";
export const LINK_NAMES = { safi: "The Safi Link", safe: "“The Safe Link„" } as const;
/** The name in capitals, without its quotation marks (« ENQUIRE ABOUT THE SAFE LINK »). */
export const LINK_CAPS = { safi: "THE SAFI LINK", safe: "THE SAFE LINK" } as const;
export type LinkName = keyof typeof LINK_NAMES;
export const LINK_NAME_DEFAULT: LinkName = "safi";
export const LINK_NAME_KEY = "piece.the-safi-link.name";
export const isLinkName = (v: unknown): v is LinkName => v === "safi" || v === "safe";

/** The name chosen, as the server wrote it in the page (the pre-render: the default). */
export function linkNameNow(): LinkName {
  if (typeof document === "undefined") return LINK_NAME_DEFAULT;
  const v = document.documentElement.dataset.linkName;
  return isLinkName(v) ? v : LINK_NAME_DEFAULT;
}

/** Its name inside a sentence of another text (« BERETE's detachable Safi Link », « la Safi Link »): without « The » nor quotes. */
const LINK_BARE = { safi: "Safi Link", safe: "Safe Link" } as const;

/**
 * A text with the name chosen (written with the default name: « The Safi Link », « THE SAFI LINK », and « Safi Link » inside the
 * sentences of other pieces: the jersey of Noah Okafor). « Safi » alone (the name of Yoni's grandmother) never changes.
 */
export function withLinkName(text: string, name: LinkName = linkNameNow()): string {
  if (name === "safi") return text;
  return text.replaceAll(LINK_NAMES.safi, LINK_NAMES[name]).replaceAll(LINK_CAPS.safi, LINK_CAPS[name]).replaceAll(LINK_BARE.safi, LINK_BARE[name]);
}

/** Every text of a value (a catalogue, a piece) with the name chosen: the same words as the page the server sent. */
export function withLinkNameDeep<T>(value: T, name: LinkName = linkNameNow()): T {
  if (name === "safi") return value;
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return v.includes(LINK_BARE.safi) || v.includes(LINK_CAPS.safi) ? withLinkName(v, name) : v;
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}
