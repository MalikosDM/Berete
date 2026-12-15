/**
 * The admin's preview of a client's space (16/12/2026, « Aperçu client »): the admin opens the real space of the client in a frame
 * (src/pages/admin/atelier/Preview.tsx), named « bj-preview:<token> ». In that frame the space sends the token with each of its
 * calls (header X-Atelier-Preview, server/atelier/auth.ts) and never writes: no message, no approval, no payment, nothing read
 * on his behalf. Only inside a frame: a page of its own never reads a name it would have kept.
 */
const PREFIX = "bj-preview:";

function read(): string | null {
  if (typeof window === "undefined") return null;
  try {
    if (window.parent === window) return null;
    const name = window.name || "";
    return name.startsWith(PREFIX) && /^[A-Za-z0-9._-]{20,200}$/.test(name.slice(PREFIX.length)) ? name.slice(PREFIX.length) : null;
  } catch {
    return null;
  }
}

export const PREVIEW_TOKEN: string | null = read();
export const PREVIEW: boolean = PREVIEW_TOKEN !== null;
export const PREVIEW_NAME_PREFIX = PREFIX;
