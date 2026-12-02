import { useEffect, useState } from "react";
import { cleanHomeTexts, type HomeLang, type HomeTexts } from "@/data/homeTexts";
import { cleanMusee, isMuseeVersion, MUSEE_DEFAULT, type MuseeVersion } from "@/data/musee";
import { afterLoad } from "@/lib/idle";
import { HAS_SERVER } from "@/lib/site";

/*
 * The texts beside the pieces of the home page written in the admin (src/data/homeTexts.ts): the page renders at once with
 * the lines of the pieces (also the pre-render and the version without its server), then shows the texts of the admin, asked
 * once the page has loaded (/api/home-texts), once per visit.
 */

let known: HomeTexts | null = null;
let asking: Promise<HomeTexts> | null = null;

function ask(): Promise<HomeTexts> {
  asking ??= fetch("/api/home-texts", { headers: { Accept: "application/json" } })
    .then((res) => (res.ok ? res.json() : null))
    .then((json: unknown) => cleanHomeTexts(json && typeof json === "object" ? (json as { texts?: unknown }).texts : null))
    .catch(() => ({}))
    .then((texts) => (known = texts));
  return asking;
}

export function useHomeTexts(): HomeTexts {
  const [texts, setTexts] = useState<HomeTexts>(() => known ?? {});
  useEffect(() => {
    if (!HAS_SERVER) return undefined;
    // Already asked once in this visit: its first state holds them.
    if (known) return undefined;
    let alive = true;
    const cancel = afterLoad(() => {
      void ask().then((t) => {
        if (alive) setTexts(t);
      });
    });
    return () => {
      alive = false;
      cancel();
    };
  }, []);
  return texts;
}

/** The text of a block in a language: the one written in the admin, else the line of its piece. */
export function homeText(texts: HomeTexts, block: string, lang: string, line: string | undefined): string {
  return texts[block]?.[lang as HomeLang] ?? line ?? "";
}

/*
 * The museum of the opening (src/data/musee.ts): the pieces on its plinths and its version (A or B), the default at once (the
 * pre-render too), the choice of the admin once the page has loaded (/api/home-musee), once per visit. The version the server wrote
 * in the page (data-musee-version, server/pages.ts: the choice of the admin, or /?musee=a|b) is known before: the page never
 * changes room under the eyes.
 */
export type MuseeSetting = { musee: string[]; version: MuseeVersion | null };
let knownMusee: MuseeSetting | null = null;
let askingMusee: Promise<MuseeSetting> | null = null;

export function useMusee(): MuseeSetting {
  const [musee, setMusee] = useState<MuseeSetting>(() => knownMusee ?? { musee: cleanMusee(MUSEE_DEFAULT), version: null });
  useEffect(() => {
    if (!HAS_SERVER || knownMusee) return undefined;
    let alive = true;
    const cancel = afterLoad(() => {
      askingMusee ??= fetch("/api/home-musee", { headers: { Accept: "application/json" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: unknown) => {
          const o = json && typeof json === "object" ? (json as { musee?: unknown; version?: unknown }) : {};
          return { musee: cleanMusee(o.musee ?? null), version: isMuseeVersion(o.version) ? o.version : null };
        })
        .catch(() => ({ musee: cleanMusee(null), version: null }))
        .then((m) => (knownMusee = m));
      void askingMusee.then((m) => {
        if (alive) setMusee(m);
      });
    });
    return () => {
      alive = false;
      cancel();
    };
  }, []);
  return musee;
}
