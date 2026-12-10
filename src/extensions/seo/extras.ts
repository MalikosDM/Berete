// The title and description of the pages that show one piece or one person, in the language of the address.
import { ART_OF_SETTING_TITLE, SETTINGS, settingBySlug } from "@/data/artOfSetting";
import { defaultCatalogue } from "@/data/catalogue";
import share from "@/data/share.generated.json";
import { plainStory } from "@/data/story";
import { madeFor, publicCatalogue } from "@/data/relations";
import { resolveTheme, titleFontFile } from "@/data/themes";
import type { Catalogue } from "@/data/types";
import { bundleOf, LOCALE_INFO, localeOfPath, stripLocale } from "@/i18n";
import { localizeCatalogue } from "@/i18n/content";
import { listOf } from "@/i18n/format";
import { normalizePath, type SeoExtras } from "./head";

function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

/** `cat`: the catalogue already in the language of the page; by default the built-in one, translated here. */
export function extrasFor(path: string, cat?: Catalogue): SeoExtras | undefined {
  const p = normalizePath(path);
  const locale = localeOfPath(p);
  const bundle = bundleOf(locale);
  const t = bundle.ui;
  const c = cat ?? localizeCatalogue(publicCatalogue(defaultCatalogue), locale, bundle.content, t.stories.alt, t.piece.sketchAlt);
  const neutral = stripLocale(p);
  const piece = /^\/pieces\/([a-z0-9-]+)$/.exec(neutral);
  if (piece) {
    const found = c.pieces.find((x) => x.slug === piece[1]);
    if (!found) return undefined;
    const who = madeFor(c, found, t.common.privateCollector, (names) => listOf(LOCALE_INFO[locale].intl, names));
    // Its main photo on black (scripts/share-images.ts); a piece added since then shares the image of the site.
    const image = (share.pieces as Record<string, { src: string; width: number; height: number } | undefined>)[found.slug];
    // The title font of its universe, loaded with the page (no change of the title once it is drawn).
    const font = locale === "ar" ? null : titleFontFile(resolveTheme(found.theme));
    return {
      ...(font ? { preloads: [{ href: font, as: "font" as const, type: "font/woff2" }] } : {}),
      title: found.title,
      description: clip(t.seo.pieceDescription(found.title, t.types[found.type], who) + " " + found.line + " " + plainStory(found.story)),
      ...(image ? { image: image.src, imageWidth: image.width, imageHeight: image.height } : {}),
    };
  }
  // The Art of Setting (Yoni, Y copie 31, 07/12/2026): the twelve, and each technique at its own address.
  const setting = /^\/atelier\/art-of-setting(?:\/([a-z0-9-]+))?$/.exec(neutral);
  if (setting) {
    const tr = (english: string) => bundle.content[english] ?? english;
    const titleCase = (x: string) => x.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
    if (!setting[1]) return { title: titleCase(tr(ART_OF_SETTING_TITLE)), description: clip(SETTINGS.map((x) => x.name).join(" · ")) };
    const found = settingBySlug(setting[1]);
    if (!found) return undefined;
    return { title: found.name + (found.conventional ? " (" + tr(found.conventional) + ")" : ""), description: clip(tr(found.text)) };
  }
  // The other chapters of the atelier (08/12/2026, src/data/atelierTour.ts): their name, and their own words.
  const chapter = /^\/atelier\/(beyond-the-expected|craftsmanship|engineering|making-of)$/.exec(neutral);
  if (chapter) {
    const a = t.atelier;
    const pages: Record<string, SeoExtras> = {
      "beyond-the-expected": { title: a.philosophy.eyebrow, description: clip(a.philosophy.title + " " + a.philosophy.text.join(" ")) },
      craftsmanship: { title: a.making, description: clip(a.steps.map((x) => x.title + ". " + x.text).join(" ")) },
      engineering: { title: a.engineering.title, description: clip(a.engineering.lead) },
      "making-of": { title: t.films.sectionTitle, description: clip(t.films.sectionLead) },
    };
    return pages[chapter[1]];
  }
  const person = /^\/players\/([a-z0-9-]+)$/.exec(neutral);
  if (person) {
    const found = c.people.find((x) => x.slug === person[1]);
    if (!found) return undefined;
    return { title: t.seo.personTitle(found.name, found.kind), description: clip(t.seo.personDescription(found.name, found.kind)) };
  }
  return undefined;
}

/** Every page of one piece or one person the visitors see (without language), for the prerender and the sitemap. */
export function dynamicPaths(cat: Catalogue = publicCatalogue(defaultCatalogue)): string[] {
  return [
    ...cat.pieces.map((x) => "/pieces/" + x.slug),
    ...cat.people.map((x) => "/players/" + x.slug),
    "/atelier/beyond-the-expected",
    "/atelier/craftsmanship",
    "/atelier/engineering",
    "/atelier/art-of-setting",
    "/atelier/making-of",
    ...SETTINGS.map((x) => "/atelier/art-of-setting/" + x.slug),
  ];
}
