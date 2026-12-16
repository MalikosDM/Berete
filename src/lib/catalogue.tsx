import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultCatalogue } from "@/data/catalogue";
import { publicCatalogue } from "@/data/relations";
import type { Catalogue, Piece } from "@/data/types";
import { bundleOf, useBundleVersion, useLocale } from "@/i18n";
import { localizeCatalogue } from "@/i18n/content";
import { afterLoad } from "@/lib/idle";
import { PRIVATE_ONLY } from "@/lib/private";
import { HAS_SERVER } from "@/lib/site";

/*
 * The catalogue of the site. Pages render at once with the catalogue built
 * into the site (also used by the prerender), then show the live one from
 * the API (/api/catalogue), with the edits of /admin, asked once the page
 * has loaded.
 * Pages receive it in the language of the address (useCatalogue), with the published pieces only (publicCatalogue):
 * an unpublished piece is seen in the admin alone.
 */

const builtIn = publicCatalogue(defaultCatalogue);
const RawContext = createContext<Catalogue>(builtIn);
const LocalizedContext = createContext<Catalogue>(builtIn);

function isCatalogue(v: unknown): v is Catalogue {
  if (v === null || typeof v !== "object") return false;
  const c = v as Record<string, unknown>;
  return Array.isArray(c.stories) && Array.isArray(c.people) && Array.isArray(c.pieces) && Array.isArray(c.boxes);
}

export function CatalogueProvider({ children }: { children: ReactNode }) {
  const [catalogue, setCatalogue] = useState<Catalogue>(builtIn);
  const locale = useLocale();
  const version = useBundleVersion();

  // Asked once the page is on screen: the built-in catalogue already shows it.
  useEffect(() => {
    // Without its server, the built-in catalogue is the catalogue. A private page opened alone (a client without the site, a
    // private 3D link, the admin's preview) never gets the site's API (403): it keeps the built-in catalogue, no request.
    if (!HAS_SERVER || PRIVATE_ONLY) return undefined;
    let alive = true;
    const cancel = afterLoad(() => {
      fetch("/api/catalogue", { headers: { Accept: "application/json" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: unknown) => {
          if (alive && isCatalogue(json) && json.stories.length + json.pieces.length > 0) setCatalogue(publicCatalogue(json));
        })
        .catch(() => undefined);
    });
    return () => {
      alive = false;
      cancel();
    };
  }, []);

  const localized = useMemo(() => {
    const bundle = bundleOf(locale);
    return localizeCatalogue(catalogue, locale, bundle.content, bundle.ui.stories.alt, bundle.ui.piece.sketchAlt);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: a language has just been loaded
  }, [catalogue, locale, version]);

  return (
    <RawContext.Provider value={catalogue}>
      <LocalizedContext.Provider value={localized}>{children}</LocalizedContext.Provider>
    </RawContext.Provider>
  );
}

/** The catalogue in the language of the page. */
export function useCatalogue(): Catalogue {
  return useContext(LocalizedContext);
}

/** The catalogue as written (English), for the links that compare texts. */
export function useRawCatalogue(): Catalogue {
  return useContext(RawContext);
}

/**
 * One piece of the catalogue as written, unpublished ones too, in the language of the page: a part of another piece shown on
 * its page (the top of the Inter ring, the chain of a pendant), never a piece of its own.
 */
export function useLocalizedPiece(slug: string | null | undefined): Piece | undefined {
  const locale = useLocale();
  const version = useBundleVersion();
  return useMemo(() => {
    const found = slug ? defaultCatalogue.pieces.find((p) => p.slug === slug) : undefined;
    if (!found) return undefined;
    const bundle = bundleOf(locale);
    return localizeCatalogue({ ...defaultCatalogue, pieces: [found], stories: [], boxes: [] }, locale, bundle.content, bundle.ui.stories.alt, bundle.ui.piece.sketchAlt).pieces[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: a language has just been loaded
  }, [slug, locale, version]);
}

