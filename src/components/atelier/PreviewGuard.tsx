import { useEffect, useState } from "react";
import { PREVIEW } from "@/lib/preview";

/*
 * In the admin's preview of a client's space (src/lib/preview.ts): every gesture that would write (approve, accept, pay, send a
 * message, save to the board, sign out, a link that leaves the space) does nothing and says so, in French (the admin's language):
 * nothing is sent to the client, nothing is recorded. The server refuses those writes too (server/atelier/auth.ts).
 */
const WRITES = [
  "[data-approve-design]",
  "[data-accept-quote]",
  "[data-pay-option]",
  "[data-confirm-yes]",
  "[data-change-send]",
  "[data-send]",
  "[data-love]",
  "[data-love-open]",
  "[data-love-board-only]",
  "[data-love-project]",
  "[data-board-save]",
  "[data-board-send-go]",
  "[data-board-note-save]",
  "[data-board-remove]",
  "[data-signout]",
  "[data-session-revoke]",
  "[data-2fa-choice]",
  "[data-totp-confirm]",
  'a[href^="https://wa.me/"]',
  'a[href^="mailto:"]',
  'a[href^="tel:"]',
].join(",");

export const PREVIEW_SAYS = "Aperçu en lecture seule : rien n'est envoyé au client ni enregistré.";

export default function PreviewGuard() {
  const [said, setSaid] = useState(0);
  useEffect(() => {
    if (!PREVIEW) return undefined;
    const stop = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      setSaid(Date.now());
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el) return;
      const a = el.closest("a[href]");
      // A link out of the site (the frame keeps its name): never followed from the preview.
      const away = a instanceof HTMLAnchorElement && a.origin !== location.origin;
      if (el.closest(WRITES) || away) stop(e);
    };
    const onSubmit = (e: Event) => stop(e);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);
  useEffect(() => {
    if (!said) return undefined;
    const t = window.setTimeout(() => setSaid(0), 3200);
    return () => window.clearTimeout(t);
  }, [said]);
  if (!PREVIEW || !said) return null;
  return (
    <p role="status" lang="fr" className="fixed inset-x-4 bottom-24 z-[200] mx-auto max-w-md border border-rose-light/50 bg-ink/95 px-5 py-3 text-center text-base text-white shadow-lg backdrop-blur-sm" data-preview-said>
      {PREVIEW_SAYS}
    </p>
  );
}
