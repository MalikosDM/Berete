import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useParams } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Newspaper, Play } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import MagazineGallery from "@/components/MagazineGallery";
import { Lightbox } from "@/components/HorizontalGallery";
import BoxSection from "@/components/BoxSection";
import { Img, MediaView } from "@/components/Media";
import { bigSizes, coverSrcSet, frameSizes } from "@/lib/responsive";
import PieceCard from "@/components/PieceCard";
import Piece3D from "@/components/Piece3D";
import Reveal from "@/components/Reveal";
import Showcase from "@/components/Showcase";
import PieceNav from "@/components/PieceNav";
import AtelierRoom from "@/components/AtelierRoom";
import { ratioOf, ratioRows, ratioStyle, rowsStyle } from "@/components/RatioRows";
import "@/styles/piece-1112.css";
import { useFitIntro } from "@/lib/fitIntro";
import { FilmFrame } from "@/components/FeatureFilm";
import { featureFilmOf, PLAY_FROM, type FeatureFilmData } from "@/data/featureFilms";
import { AS_VICTORY, CELEBRATION_TITLE, CHAIN_PHOTOS, CIRCLE_EARLIER, CIRCLE_MADE_FOR, CIRCLE_MORE, CIRCLE_PHOTO, CUSTOM_BOX, EARLIER_LABEL, DEFAULT_ORDER, HERO_LINES, INTER_BEHIND, INTER_STORY, JERSEY_REVEAL, PAGE_ORDER, PRESENTATION_FIRST, REAL_LIFE_TITLE, SKP_BEYOND, T_EVOLUTION, VISION_PHOTO, VISION_QUOTE, WORN_ON_NAME, YONI, type PageSection } from "@/data/yoni2711";
import messagesMedia from "@/data/messages-yoni.generated.json" with { type: "json" };
import SettingText from "@/components/SettingText";
import { filmData, YONI_FILMS, YONI_MEDIA, type YoniFilm } from "@/data/yoniMedia";
import { EXPLAIN } from "@/data/magazine";
import { fileBase } from "@/data/pageMedia";
import JewelFx from "@/components/universe/JewelFx";
import StagePiece from "@/components/universe/StagePiece";
import Universe, { universeProps } from "@/components/Universe";
import { defaultCatalogue } from "@/data/catalogue";
import { collectionOf } from "@/data/collections";
import { INTER, INTER_WHITE_GLOVES, OLD_SEEN_LABEL, partOf, RENAMED_PIECES, SEEN_LABEL, SIGNATURE_PIECES, wornWith } from "@/data/pieces";
import { findPiece, initials, peopleOf, personHref, portraitOf, removedPieceTarget, similarPieces } from "@/data/relations";
import { resolveAtelier, resolveReveal, type Film, type ResolvedAtelier } from "@/data/atelier";
import { completeMakingOf, makingSteps } from "@/data/making";
import MakingSteps, { photoKey } from "@/components/MakingSteps";
import { ATELIER_SCENE } from "@/components/AtelierHero";
import { LanguageOfLinks, SignatureInMotion, VisionPhoto } from "@/components/SafeLink";
import { SAFE_LINK_CLASP_FILM, SAFE_LINK_CTA, SAFE_LINK_HERO, SAFE_LINK_NAME, SAFE_LINK_SLUG, SAFE_LINK_VISION_PHOTO } from "@/data/safeLink";
import { adminOrdered, magazineOf } from "@/data/magazine";
import openingMasks from "@/data/opening-masks.generated.json" with { type: "json" };
import { pieceMediaOf, sameViewsOf } from "@/data/pageMedia";
import { KeepCase, TitleLines } from "@/lib/pieceName";
import { resolveShowcase } from "@/data/showcase";
import { pressOfPiece } from "@/data/press";
import { storyBlocks, type StoryBlock } from "@/data/story";
import { BACKDROPS, jewelOf, resolveTheme } from "@/data/themes";
import type { MediaItem, Person, Piece, Spec } from "@/data/types";
import { listOf } from "@/i18n/format";
import { collectionWords, Link, Navigate, useContentText, useI18n, useMadeFor } from "@/i18n";
import { useCatalogue, useLocalizedPiece, useRawCatalogue } from "@/lib/catalogue";
import { clubLogo } from "@/lib/clubs";
import { usePieceModel } from "@/lib/models";
import { HAS_SERVER, waLink } from "@/lib/site";
import NotFound from "@/pages/NotFound";
import { pressDate } from "@/pages/Press";

/** The captions Yoni wrote himself for the photos where a piece is worn (shown word for word, whatever the others). */
const YONI_CAPTIONS = new Set(Object.values(YONI_MEDIA.worn ?? {}).flatMap((m) => (m?.caption ? [m.caption] : [])));

const shadow = "[text-shadow:0_2px_30px_rgba(0,0,0,0.8)]";

/** A title whose names never break at their hyphen (« DFB-Pokal », 27/11/2026): each hyphenated word held together. */
/** The pages whose only photo where the piece is worn is a selfie of a phone (Kenan Yıldız, 28/11/2026): kept, small, until a
 *  better one comes. */
const SMALL_WORN = new Set(["kenan-yildiz-celebration-pendant"]);
// (11/12/2026, Yoni: on its opening the VfB ring had become small, lost in its stadium) On a computer its main view (p13: the ring,
// its top lifted, the closed top with the crest in front) takes the whole height under the menu ([data-cover-full] of
// src/index.css, `full` of src/components/Showcase.tsx): the crest at least as large as the ring of its former opening.
const FULL_HEIGHT_OPENING = new Set(["vfb-stuttgart-dfb-pokal-2025"]);
// The making-of films Yoni sent apart from the films of the pieces (10/12/2026, his call): the jersey of Noah Okafor, whose
// « WATCH THE MAKING OF » led to the steps of its making in The Atelier (Y copie 19, 07/12/2026), now plays its own film.
const OWN_MAKING_OF: Record<string, () => YoniFilmLike | undefined> = {
  "noah-okafor-jersey-pendant": () => YONI_MEDIA.okaforMakingOf,
};
type YoniFilmLike = YoniFilm & { duration?: number };

/** A film of Yoni as the room of the atelier plays it (its poster, its light copy for phones). */
function filmOfYoni(f: YoniFilmLike | undefined): ResolvedAtelier | null {
  if (!f?.src || !f.poster || !f.width || !f.height) return null;
  const film: Film = { src: f.src, mobile: f.mobile || f.src, width: f.width, height: f.height, duration: f.duration ?? 0, audio: f.audio ?? false, posters: [f.poster], poster: 0, source: "Yoni", light: false };
  return { making: film, reveal: null, poster: f.poster };
}

/** A photo the house never shows on the page of its piece (the Inter ring at the atelier, in white gloves: Yoni, 10/12/2026). */
const hiddenPhoto = (slug: string, m: MediaItem) => slug === INTER && m.src.includes("/" + INTER + "/") && INTER_WHITE_GLOVES.includes(fileBase(m.src));

function unbroken(title: string): ReactNode {
  return title.split(/(\S+-\S+)/).map((p, i) => (/\S+-\S+/.test(p) ? <span key={i} className="whitespace-nowrap">{p}</span> : p));
}

/** The soft outline of a photo as its mask, placed as the photo is (whole, centred in its box). */
function outlineMask(src: string): CSSProperties {
  const url = 'url("' + src + '")';
  return { WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskPosition: "center", maskPosition: "center", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" };
}

/** The page of one piece (a "capsule"): /pieces/:slug. */
export default function PiecePage() {
  const { slug = "" } = useParams();
  const { t, intl, locale } = useI18n();
  const tc = useContentText();
  const madeFor = useMadeFor();
  const cat = useCatalogue();
  const raw = useRawCatalogue();
  // Its words on a computer, a little smaller only where they would not hold (src/lib/fitIntro.ts).
  const introRef = useFitIntro<HTMLDivElement>(slug + ":" + locale);
  const found = findPiece(cat, slug);
  // (10/12/2026, Yoni) Its photos without those the house never shows here (also left out of its galleries in src/data/pieces.ts;
  // here too for a gallery written in the admin before).
  const piece = found ? { ...found, gallery: found.gallery.filter((m) => !hiddenPhoto(found.slug, m)), handover: found.handover.filter((m) => !hiddenPhoto(found.slug, m)) } : undefined;
  // The 3D model the jeweller attached to this piece, if any: shown right under its photos.
  const model = usePieceModel(piece?.slug ?? slug);
  // A part of the piece worn on its own (the top of the Inter ring, the chain of a pendant), in the language of the page.
  const partPiece = useLocalizedPiece(piece ? partOf(piece.slug)?.slug : null);
  // The film of the finished piece (Yoni, 24/11/2026): right after the opening, it plays by itself, silent, in a loop.
  const reveal = piece ? resolveReveal(piece.slug, piece.atelier) : null;
  const [wornOpen, setWornOpen] = useState<number | null>(null);
  // Its making-of, played on its page (10/12/2026, Yoni: closing it comes back to the piece, never to The Atelier).
  const [makingOpen, setMakingOpen] = useState(false);
  if (!piece) {
    // A renamed piece leads to its new address (a piece become part of another: to its place on that page); an unpublished
    // one to its player, else to the creations.
    const target = RENAMED_PIECES[slug] ? "/pieces/" + RENAMED_PIECES[slug] : removedPieceTarget(defaultCatalogue, slug);
    return target ? <Navigate to={target} replace /> : <NotFound />;
  }

  const collection = collectionOf(piece.type);
  const collectionName = collectionWords(t, collection.slug, collection).name;
  const people = peopleOf(cat, piece);
  const box = piece.boxSlug ? cat.boxes.find((b) => b.slug === piece.boxSlug) : undefined;
  const similar = similarPieces(cat, piece, 4);
  const wa = waLink(t.whatsapp.piece(piece.title));
  // Who it was made for, when the house may name them; a chain of the house is "A Berete Signature" (24/11/2026).
  const who = madeFor(cat, piece);
  const named = who !== t.common.privateCollector;
  const signature = SIGNATURE_PIECES.includes(piece.slug);
  // Someone to show under « Created exclusively for … » (a player, a club): else the line goes under the name of the piece.
  const showsPerson = named && people.length > 0;
  // The rows of the sheet by their English label (the page shows them translated). The row "Precious Materials" said what the
  // photos seemed to show, to be confirmed: never shown any more (25/11/2026), only what Yoni gave.
  const sheetRows = (raw.pieces.find((p) => p.slug === piece.slug)?.specs.map((s) => s.label) ?? []).map((l) => (l === OLD_SEEN_LABEL ? SEEN_LABEL : l));
  const feature = featureFilmOf(piece.slug);

  const theme = resolveTheme(piece.theme);
  // Room kept above the piece for what its world holds there (the sphere of the Genkidama v2), as its image asks.
  const below = theme.backdrop ? BACKDROPS[theme.backdrop]?.below : undefined;
  // A crowned universe (the Genki Dama, 28/11/2026): the piece under its whole sphere ([data-crown] of src/index.css).
  const crownOf = theme.backdrop ? BACKDROPS[theme.backdrop] : undefined;
  const crown = crownOf?.free && crownOf.crown && crownOf.core ? crownOf : undefined;
  // (11/12/2026) The sphere whole under the menu and the pendant under it, on a computer ([data-sphere-top] of src/index.css).
  const sphereTop = crownOf?.free && crownOf.core ? crownOf.sphereTop : undefined;
  // The effect of its universe on the piece itself (a reflection, sparkles, a halo...).
  const jewel = jewelOf(theme.effects);
  // (Evening of 13/12/2026, Yoni) A room of his: the piece posed on its podium, a layer over his image (src/components/universe/StagePiece.tsx).
  const stage = crownOf?.stage ?? null;
  // The jewel of the opening: cut out, in one view or a showcase of several; else its photo (with its soft outline, if made).
  const opening = resolveShowcase(piece.slug, piece.showcase);
  const outline = (openingMasks as Record<string, string>)[piece.cover.src];
  // Its atelier (its making-of): in The Atelier, where the cinema window lives.
  const atelier = resolveAtelier(piece.slug, piece.atelier);

  // The film of the finished piece (Yoni, 24/11/2026): one film, the one made for the page when it has one (the Dragon Ball
  // pendant, the cross of Malik Tillman that turns: "The Mechanism"), else its film of the finished piece ("The Finished
  // Piece"). A 3D animation is never shown as the finished piece (its reveal is set to none: src/data/pieces.ts). No film: no
  // section.
  const film: { data: FeatureFilmData; title: string; label: string; text?: string } | null = feature
    ? feature.kind === "film"
      ? { data: feature.film, title: t.feature.mechanism, label: t.feature.dragonLabel, text: t.feature.dragonLine }
      : { data: feature.film, title: t.feature.mechanism, label: t.feature.crossLabel, text: t.feature.crossText }
    : reveal
      ? {
          data: { video: reveal.film.src, mobile: reveal.film.mobile, poster: reveal.poster, width: reveal.film.width, height: reveal.film.height, audio: reveal.film.audio, start: PLAY_FROM[piece.slug] },
          title: t.films.pieceSection,
          label: t.films.intro(piece.title),
        }
      : null;

  // One photo, one film, once on the page (24/11/2026): what the opening shows, the film above, its trunk, the photos of the
  // part worn apart (the top of the Inter ring, the chain of a pendant) never come back in Every Angle nor among the photos
  // where it is worn (src/data/pageMedia.ts).
  const part = partOf(piece.slug);
  const own = raw.pieces.find((p) => p.slug === piece.slug);
  // The order of the photos Yoni gave in the admin comes first (src/data/magazine.ts).
  const ordered = HAS_SERVER && adminOrdered(own, defaultCatalogue.pieces.find((p) => p.slug === piece.slug));
  const { partPhotos, angles, worn } = pieceMediaOf(piece, {
    ordered,
    raw: own,
    box,
    part: part && partPiece ? { piece: partPiece, photos: part.photos } : null,
    opening,
  });
  // Its press (Yoni, 23/11/2026): the articles of the page Press that tell it, then those the admin gave it with their link;
  // an article without its link is not shown.
  const press: { outlet: string; title: string; url: string; image?: string | null; date?: string; lang?: string }[] = [
    ...pressOfPiece(piece.slug),
    ...piece.press.filter((p): p is typeof p & { url: string } => Boolean(p.url) && !pressOfPiece(piece.slug).some((a) => a.url === p.url)),
  ];
  // Its making-of lives in The Atelier (Yoni, 24/11/2026): a way there when it has one (its film, or the photos of its steps).
  // Its making-of film in The Atelier, and the real steps of its making shown at the foot of its page (28/11/2026, Yoni: « in each
  // piece we had the steps, and we lost that »).
  // (10/12/2026, Yoni) The film of its making plays here, on its page (`makingOpen`): its film of the atelier, else its complete
  // making-of (a film of its stories), else a film Yoni sent apart (OWN_MAKING_OF).
  const complete = completeMakingOf(piece.slug, piece.atelier);
  const makingFilm: ResolvedAtelier | null = atelier ?? (complete ? { making: complete, reveal: null, poster: complete.posters[complete.poster] || complete.posters[0] || "" } : null) ?? filmOfYoni(OWN_MAKING_OF[piece.slug]?.());
  const hasFilm = Boolean(makingFilm);
  // The way to its making-of: « DISCOVER THE MAKING OF » on the page of SKP — The Butterfly Effect (Yoni, Y copie 32; Malik, 07/12/2026),
  // « Watch the Making Of » everywhere else.
  const makingLabel = piece.slug === "skp-the-butterfly-effect" ? t.piece.discoverTheMakingOf : t.piece.watchMakingOf;
  // The signature chain of the house (brief « The Safe Link » of Yoni, 2/12/2026): its own sections (src/components/SafeLink.tsx).
  const safeLink = piece.slug === SAFE_LINK_SLUG;
  // Its steps never show its sketch (brief of Yoni, 2/12/2026: « Do not refer to the original sketches; they were specific to the
  // Instagram presentation »): its other steps stay; without one, no section. The steps of the other pieces are unchanged.
  const stepPiece = safeLink ? { ...piece, making: { ...piece.making, sketch: undefined, sketch2: undefined } } : piece;
  const hasSteps = makingSteps(stepPiece, box?.images[0]).length > 0;
  const inAtelier = hasFilm || hasSteps;
  // Noah Okafor's jersey (Yoni, Y copie 19, « THE ATELIER — Keep a discreet link to the full making-of content »): its own film of
  // its making since 10/12/2026 (OWN_MAKING_OF).
  const makingLink = hasFilm;
  // Its real photo beside its vision (never again in Every Angle nor in See More).
  // (FAM 1, Yoni 07/12/2026: no film; « a beautiful, carefully framed photograph » beside its vision.)
  const visionFile = safeLink ? SAFE_LINK_VISION_PHOTO : VISION_PHOTO[piece.slug];
  const visionPhoto = visionFile ? [piece.cover, ...piece.gallery].find((m) => fileBase(m.src) === visionFile) : undefined;

  // The lines of its composition that are filled (the others never show).
  const specs = piece.specs
    .map((s, i) => ({ ...s, row: sheetRows[i] }))
    .filter((s) => (s.value.trim() !== "" || isCaps(s.row ?? s.label)) && s.row !== SEEN_LABEL && s.label !== SEEN_LABEL && s.label !== OLD_SEEN_LABEL);
  // The order of its page (Yoni's pages of 26-27/11/2026 have their own: src/data/yoni2711.ts).
  const order: PageSection[] = PAGE_ORDER[piece.slug] ?? DEFAULT_ORDER;
  const yoniPage = Boolean(YONI[piece.slug]);
  // A part shown in a section of its own (the chains of the octagon); else its photos join the others (the crown of the Inter
  // ring worn as a pendant: told in its details, never twice).
  const partApart = order.includes("part");
  const chainFiles = CHAIN_PHOTOS[piece.slug] ?? [];
  const isChain = (m: MediaItem) => chainFiles.length > 0 && m.src.includes("/" + piece.slug + "/") && chainFiles.includes(fileBase(m.src));
  // Its chain in a section of its own (the tennis chain of the AS Pendant): its photos never in Every Angle.
  const chainItems = chainFiles.map((f) => [piece.cover, ...piece.gallery].find((m) => isChain(m) && fileBase(m.src) === f)).filter((m): m is MediaItem => Boolean(m));
  const galleryItems = (partApart ? angles : [...angles, ...partPhotos.filter((m) => !angles.some((x) => x.src === m.src))]).filter((m) => !isChain(m) && m.src !== visionPhoto?.src);
  // Photos it may still show beside a detail or first in Every Angle: the photos of its opening, a photo of its chain kept in the
  // folder of the chain (src/data/magazine.ts).
  const foreign = (EXPLAIN[piece.slug] ?? [])
    .flatMap((e) => [e.photo, ...(e.sequence ?? [])])
    .filter((name) => name.includes("/"))
    .map((name) => {
      const [folder, file] = name.split("/");
      // In the language of the page when it is published (or the part shown on this page), else as the catalogue has it.
      for (const other of [...(partPiece ? [partPiece] : []), ...cat.pieces, ...defaultCatalogue.pieces]) {
        const m = [other.cover, ...other.gallery].find((x) => x.src.includes("/" + folder + "/") && fileBase(x.src) === file);
        if (m) return m;
      }
      return undefined;
    })
    .filter((m): m is MediaItem => Boolean(m));
  // The close-up of TIKUS and the 9 of the Inter ring, from the 4K original of its film (1/12/2026).
  // The close-ups framed for its details from its own photos and films (Yoni's written messages, 07/12/2026:
  // scripts/messages-yoni-media.mjs): the marquises and the letters of FAM 1, the side of N°14, the panther and its belt, the SKP logo.
  const messageExtra = Object.values((messagesMedia as Record<string, Record<string, MediaItem>>)[piece.slug] ?? {});
  const ownExtra = [...(piece.slug === "campione-d-italia-2023-2024" && YONI_MEDIA.interPhotos?.tikus ? [YONI_MEDIA.interPhotos.tikus] : []), ...messageExtra];
  const extra = [piece.cover, ...piece.gallery, ...foreign, ...ownExtra].filter((m) => m.src && !isChain(m) && m.src !== visionPhoto?.src);
  // The story at the top, beside its film: without the sentences told beside the photos of its details (src/data/magazine.ts).
  const mag = magazineOf(piece, own, galleryItems, { lang: locale, ordered, sameViews: sameViewsOf(piece.slug), extra });
  const topStory = mag.story;
  const detailSrcs = new Set(mag.blocks.flatMap((b) => [b.item.src, ...(b.sequence ?? []).map((m) => m.src)]));
  // Every photo of its page (its galleries and the photos beside its details): a card toward another piece never repeats one.
  const pageSrcs = new Set([...galleryItems.map((m) => m.src), ...detailSrcs, ...mag.blocks.flatMap((b) => (b.inset ? [b.inset.src] : []))]);
  // Its sentence under the title, unless its story already says it (the last words of the Dragon Ball pendant): once.
  const storyTexts = storyBlocks(piece.story).map((b) => b.text.trim());
  const line = piece.line && !storyTexts.some((x) => x.includes(piece.line.trim().replace(/[.!]+$/, ""))) ? piece.line : "";
  // The first film of the page is the finished piece, presented (Yoni, 26/11/2026): the final film of the Inter ring.
  // (28/11/2026: the films of Yoni's albums for Samuel Ballet's Jesus Piece, the MT — Nexus Cross and the jersey of Noah Okafor.)
  const yoniFilm = filmData(YONI_FILMS[piece.slug]?.(), PLAY_FROM[piece.slug]);
  const shownFilm = yoniFilm ? { data: yoniFilm, title: t.films.pieceSection, label: t.films.intro(piece.title) } : film;
  // Its composition: the rows by their English label too (a label in capitals: Yoni's composition, src/data/yoni2711.ts).
  const compositionRows = specs.map((s) => ({ ...s, en: s.row ?? s.label }));
  // « Created Exclusively for Kevin Schade. » closes its composition and titles the section of the one it was made for: said once.
  const hideClosing = order.includes("created-for") && showsPerson;
  const people3 = named && people.length > 0 ? people : [];
  // The JL pendant worn on the 14 mm Cuban chain (Yoni, 27/11/2026), first among the photos where it is worn, with his caption.
  const jl = piece.slug === "jamie-leweling-jl-pendant" ? YONI_MEDIA.worn?.jlCuban : undefined;
  const wornShown: MediaItem[] = jl ? [jl, ...worn.filter((m) => m.src !== jl.src)] : worn;
  const wornCells = ratioRows(wornShown, 2, 4);
  // The photos the page shows above its steps (its galleries, the photos where it is worn, its trunk): never the same photo twice
  // on a page (Yoni); a step showing one of them is left out of the steps at its foot.
  const shownElsewhere = new Set(
    [piece.cover, ...piece.gallery, ...angles, ...partPhotos, ...wornShown, ...(box?.images ?? [])]
      .flatMap((m) => [m.src, m.poster ?? ""])
      .filter(Boolean)
      .map(photoKey),
  );

  // The handover of the Black Panther to Losene Keita, filmed (Yoni, 10/12/2026).
  const keitaHandover = piece.slug === "losene-keita-black-panther" ? filmData(YONI_MEDIA.keitaHandover) : null;

  const sections: Partial<Record<PageSection, ReactNode>> = {
    // 2. Its film and its story side by side, as in a magazine (Yoni, 25/11/2026): the film of the finished piece (or of its
    // mechanism) on the left, playing by itself, silent, with its bar; « The Vision Behind the Creation » on the right (one under
    // the other on a phone).
    vision: (
      <section
        id="piece-film"
        aria-labelledby="piece-story-title"
        data-piece-spread
        data-feature-film={shownFilm ? piece.slug : undefined}
        data-piece-section={shownFilm ? "film" : "story"}
        className="scroll-mt-24 border-t border-white/10"
      >
        <div className="wrap grid gap-10 py-14 lg:grid-cols-12 lg:gap-14 lg:py-20">
          {shownFilm ? (
            <div className="min-w-0 lg:col-span-6">
              <div className="flex flex-col items-center lg:sticky lg:top-28">
                <FilmFrame film={shownFilm.data} label={shownFilm.label} tall="min(76svh, 44rem" />
                <p className="eyebrow mt-4 self-center text-center">{shownFilm.title}</p>
                {shownFilm.text && !yoniPage ? <p className="mt-2 max-w-md text-center text-base text-mist">{shownFilm.text}</p> : null}
              </div>
            </div>
          ) : visionPhoto ? (
            <VisionPhoto item={visionPhoto} title={piece.title} />
          ) : null}
          <div data-piece-story className={"min-w-0 " + (shownFilm ? "lg:col-span-6" : visionPhoto ? "lg:col-span-7 lg:self-center" : "lg:col-span-8 lg:col-start-3")}>
            {/* Its name stands right above, in the opening: once on the page (the rule of the house). */}
            <h2 id="piece-story-title" className="title-caps leading-[1.15] tracking-[0.12em] t-title text-white [text-wrap:balance]">{t.piece.story}</h2>
            {line ? <p data-piece-line className="mt-5 font-display t-lead font-light italic leading-[1.25] text-white [text-wrap:balance]">{line}</p> : null}
            <StoryText blocks={topStory} lead={piece.line} closing={yoniPage} />
            {/* Its last words set apart, as a quote (the Dragon Ball pendant: « Not power taken, but power entrusted. »). */}
            {VISION_QUOTE[piece.slug] ? (
              <blockquote data-vision-quote className="mt-10 border-s pt-1 ps-6" style={{ borderColor: "color-mix(in srgb, var(--u-glow, #e8b4a0) 65%, transparent)" }}>
                <p className="font-display text-[1.625rem] leading-snug font-light italic text-white [text-wrap:balance] lg:text-[1.875rem]">{tc(VISION_QUOTE[piece.slug]!)}</p>
              </blockquote>
            ) : null}
            {order.includes("worn-with") || order.includes("beyond-pendant") ? null : <WornWith slug={piece.slug} shown={pageSrcs} />}
          </div>
        </div>
      </section>
    ),
    // 3. Every Angle: its four photos chosen first, then See More (src/components/MagazineGallery.tsx).
    angles: <MagazineGallery piece={piece} english={own} items={galleryItems} ordered={ordered} model={model} sameViews={sameViewsOf(piece.slug)} extra={extra} part="angles" />,
    // The Art of Detail: each detail beside the close-up that shows it.
    details: (
      <div id="piece-details" className="scroll-mt-32">
        <MagazineGallery piece={piece} english={own} items={galleryItems} ordered={ordered} model={model} sameViews={sameViewsOf(piece.slug)} extra={extra} part="details" loops={piece.slug === "malik-tillman-cross-pendant" && YONI_MEDIA.tillmanSpin ? { p13: YONI_MEDIA.tillmanSpin } : safeLink && SAFE_LINK_CLASP_FILM ? { clasp: SAFE_LINK_CLASP_FILM } : undefined} />
      </div>
    ),
    model3d: model ? <Piece3D piece={piece} model={model} /> : null,
    // The part of the piece worn on its own (the tennis chains of the octagon): here, never a piece apart.
    part:
      part && partPiece && partPhotos.length > 0 ? (
        <WornAs
          piece={partPiece}
          photos={partPhotos.filter((m) => !detailSrcs.has(m.src))}
          anchor={part.anchor}
          title={piece.slug === "noah-okafor-octagon-pendant" ? t.piece.accompanyingChains : part.kind === "chain" ? t.piece.itsChain : t.piece.wornAsPendant}
          words={!yoniPage}
        />
      ) : null,
    // The chain it is worn on (« Discover the Cuban Chain »: Worn on / The Two-Tone Baguette Cuban / Enter the World).
    "worn-with": wornWith(piece.slug) ? (
      <section aria-label={piece.slug === "noah-okafor-oka-pendant" ? t.piece.cubanSection : t.piece.wornOn} data-piece-section="worn-with" className="wrap border-t border-white/10 py-12 lg:py-14">
        <WornWith slug={piece.slug} name={WORN_ON_NAME[piece.slug]} shown={pageSrcs} />
      </section>
    ) : null,
    // 5. Composition & Craftsmanship: only the lines that are filled (the weight of the gold, the carats... come from Yoni, piece
    // by piece: never a figure made up).
    // (28/11/2026: a composition that says almost nothing, « Type: Pendant », waits for its figures: Yoni's composition, or at
    // least the weight of its gold or the carats of its diamonds written in the admin.)
    composition: specs.length > 0 && (specs.some((s) => isCaps(s.row ?? s.label)) || specs.some((s) => s.value.trim() !== "" && (/^(gold weight|total diamond weight|diamond weight|carats?)$/i.test((s.row ?? s.label).trim()) || /\d\s*(ct|carats?)\b/i.test(s.value)))) ? <Composition rows={compositionRows} hideClosing={hideClosing} /> : null,
    // 6. Created exclusively for…: one section (24/11/2026) for whom it was made and the photos where it is worn; a chain of the
    // house is "A Berete Signature". Shown only when it has someone or something to show (25/11/2026).
    "created-for":
      signature || showsPerson || wornShown.length > 0 ? (
        <section aria-labelledby="made-for-title" data-made-for data-piece-section="created-for" className="wrap border-t border-white/10 py-14 lg:py-16">
          <h2 id="made-for-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">
            {signature ? t.common.signature : showsPerson ? t.common.madeFor(who, piece.type) : t.piece.wornBy(named ? who : null)}
          </h2>
          {signature ? <p className="mt-4 max-w-xl text-base text-bone">{t.common.signatureText}</p> : null}
          <PeopleRow people={people3} />
          {/* The photos where it is worn, held, handed over: under the one it was made for (the jersey of Noah Okafor: in its moment
              of reveal, never twice). */}
          {wornShown.length > 0 && !order.includes("reveal") ? (
            // (10/12/2026, Yoni: no black bands, nothing cropped) Each photo in a frame of its own shape, the photos of a row the
            // same height (src/components/RatioRows.tsx); one photo alone, small, in its own shape.
            <ul data-worn-by data-small={SMALL_WORN.has(piece.slug) ? "" : undefined} style={rowsStyle(2, 4)} className={"mt-10 " + (wornShown.length > 1 ? "ratio-rows [--rg:0.75rem] sm:[--rg:1.25rem]" : SMALL_WORN.has(piece.slug) ? "max-w-[13rem]" : "max-w-sm")}>
              {wornShown.map((m, i) => {
                const cell = wornCells[i]!;
                return (
                <li key={m.src} style={cell.style}>
                  <Reveal>
                    <button type="button" onClick={() => setWornOpen(i)} className="block w-full cursor-zoom-in text-start" aria-label={t.gallery.open(m.alt ?? piece.title)}>
                      <span style={ratioStyle(m)} className="ratio-frame block overflow-hidden bg-ink-soft">
                        <MediaView item={m} alt={m.alt ?? t.piece.wornAlt(piece.title)} fit="contain" sizes={wornShown.length > 1 ? cell.sizes : "(max-width: 639px) 92vw, 24rem"} />
                      </span>
                    </button>
                    {/* (1/12/2026, Yoni) Every photo with its caption, or none: a caption only when they all have one. Yoni's own
                        captions, word for word, always (« JL + 14 mm Cuban », 27/11/2026: hidden by that rule from 1/12 to 2/12). */}
                    {m.caption && (wornShown.every((x) => x.caption) || YONI_CAPTIONS.has(m.caption)) ? <p data-worn-caption className="mt-3 text-base text-bone">{tc(m.caption)}</p> : null}
                  </Reveal>
                </li>
                );
              })}
            </ul>
          ) : null}
          {wornOpen !== null ? createPortal(<Lightbox items={wornShown.map((m) => ({ ...m, caption: undefined }))} index={wornOpen} onIndex={setWornOpen} onClose={() => setWornOpen(null)} />, document.body) : null}
        </section>
      ) : null,
    // The Berete Circle (Yoni, 27/11/2026): the one it was made for, his photo with the piece, the way to his world.
    circle: people[0] ? (
      <CircleSection
        person={people[0]}
        photo={(piece.slug === "deniz-undav-l-pendant" ? YONI_MEDIA.worn?.angelUndav : undefined) ?? [piece.cover, ...piece.gallery].find((m) => m.src === CIRCLE_PHOTO[piece.slug] || fileBase(m.src) === CIRCLE_PHOTO[piece.slug]) ?? null}
        more={(CIRCLE_MORE[piece.slug] ?? []).map((f) => [piece.cover, ...piece.gallery].find((m) => fileBase(m.src) === f)).filter((m): m is MediaItem => Boolean(m))}
        madeFor={CIRCLE_MADE_FOR.has(piece.slug) ? t.common.madeFor(people[0].name, piece.type) : undefined}
        earlier={CIRCLE_EARLIER[piece.slug] ? cat.pieces.find((p) => p.slug === CIRCLE_EARLIER[piece.slug]) : undefined}
      />
    ) : null,
    // The tennis chain worn with the AS Pendant (Yoni, 27/11/2026): apart from the pendant, whole then up close, no figure again.
    chain: chainItems.length > 0 ? <ChainSection items={chainItems} title={t.piece.accompanyingTennisChain} name={piece.title} /> : null,
    // From the championship ring of Stuttgart to his own piece (Yoni, 27/11/2026): a short block, the way to the ring.
    "as-victory": (
      <section aria-labelledby="as-victory-title" data-as-victory data-piece-section="as-victory" className="wrap border-t border-white/10 py-14 lg:py-16">
        <div className="max-w-2xl">
          <h2 id="as-victory-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{tc(AS_VICTORY.title)}</h2>
          <p data-as-victory-text className="piece-text mt-5">{tc(AS_VICTORY.text)}</p>
          <Link to="/pieces/vfb-stuttgart-dfb-pokal-2025" data-cta data-as-victory-link className="btn-secondary mt-6">
            {t.piece.discoverStuttgartRing} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      </section>
    ),
    // The signature chain (Yoni, 2/12/2026): The Language of Links, then A Signature in Motion.
    language: safeLink ? <LanguageOfLinks piece={piece} /> : null,
    motion: safeLink ? <SignatureInMotion /> : null,
    // The Inter ring: the story behind it, then the champions with their rings (Yoni, 26/11/2026).
    "story-ring": <StoryRing />,
    champions: <Champions people={people3} worn={worn} title={piece.title} />,
    // The jersey of Noah Okafor: its reveal in Dubai (Yoni, 27/11/2026).
    reveal: <MomentOfReveal title={piece.title} />,
    // Marcus Thuram's T, from the first to the T9 (Yoni, 27/11/2026).
    evolution: <Evolution piece={piece} />,
    // Yoni's written messages (07/12/2026). SKP — The Butterfly Effect: its matching chain, as part of the same creation.
    "beyond-pendant": piece.slug === "skp-the-butterfly-effect" ? <BeyondPendant piece={piece} /> : null,
    // N°14 — Astralis: « CREATED EXCLUSIVELY FOR A PRIVATE COLLECTOR », no name, no profile.
    attribution: (
      <section aria-labelledby="attribution-title" data-attribution data-piece-section="attribution" className="wrap border-t border-white/10 py-14 lg:py-16">
        <h2 id="attribution-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{t.common.madeFor(who, piece.type)}</h2>
      </section>
    ),
    // Losene Keita — Black Panther: « BEYOND THE CREATION — THE CUSTOM PRESENTATION BOX », his own box.
    "custom-box": box ? <BoxSection boxes={[box]} title={tc(CUSTOM_BOX.title)} subtitle={tc(CUSTOM_BOX.subtitle)} text={tc(CUSTOM_BOX.text)} id="piece-trunk" /> : null,
    // « FROM CREATION TO CELEBRATION »: the moment he received it, at the bottom of the page.
    // (10/12/2026, Yoni, his call) The real film of the handover in place of its photo: whole, upright, on a click only, with its
    // sound, its first image as its poster (YONI_MEDIA.keitaHandover). Its photo until the film is here.
    celebration: keitaHandover ? (
      <section aria-labelledby="celebration-title" data-moment="celebration" data-piece-section="celebration" data-handover-film className="wrap border-t border-white/10 py-14 lg:py-16">
        <h2 id="celebration-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{tc(CELEBRATION_TITLE)}</h2>
        <div className="mt-8 flex justify-center">
          <FilmFrame film={keitaHandover} label={tc(CELEBRATION_TITLE) + " · " + piece.title} tall="min(80svh, 46rem" manual />
        </div>
      </section>
    ) : worn.length > 0 ? (
      <Moment id="celebration" title={tc(CELEBRATION_TITLE)} items={worn} name={piece.title} />
    ) : null,
    // FAM 1: « THE CREATION IN REAL LIFE », one discreet photo where it is worn.
    "real-life": worn.length > 0 ? <Moment id="real-life" title={tc(REAL_LIFE_TITLE)} items={worn.slice(0, 1)} name={piece.title} /> : null,
    // 7. The Trunk: all its photos, whole; the way to it on the page of the trunks when it opens there.
    trunk: box ? <BoxSection boxes={[box]} title={t.piece.trunk} id="piece-trunk" /> : null,
    // The Art of Presentation (the Inter case): four photos chosen first, the others after; the way to Signature Trunks.
    presentation: box ? <BoxSection boxes={[box]} title={t.piece.presentation} id="piece-trunk" first={PRESENTATION_FIRST[box.slug]} /> : null,
    // 8. Its making-of, in The Atelier, where it starts at once (the cinema window lives there only): a discreet way there, « Watch
    // the Making Of » (Yoni, 26/11/2026); the Inter ring with its sentence, « Behind the Creation ».
    atelier: inAtelier ? (
      <section aria-labelledby="atelier-title" data-enter-atelier data-piece-section="atelier" className="border-t border-white/10">
        {/* The steps of its making (croquis, the raw metal, the setting, the finish…), a sober row, each photo with its magnifying
            glass full screen; then the way to its making-of in The Atelier, with the craftsman of the atelier at his bench. */}
        {hasSteps ? <MakingSteps piece={stepPiece} boxImage={box?.images[0]} compact id="piece-making-title" exclude={shownElsewhere} /> : null}
        {/* (1/12/2026, Yoni: a title « The Atelier » with nothing to follow it) The way to The Atelier only with a film of its making
            there; the Inter ring keeps its « Behind the Creation » and its sentence. */}
        {makingLink || piece.slug === "campione-d-italia-2023-2024" ? (
        <div className={"wrap flex flex-col items-start gap-5 py-10 sm:flex-row sm:items-center sm:justify-between lg:py-12" + (hasSteps ? " border-t border-white/10" : "")}>
          <div className="max-w-xl">
            <h2 id="atelier-title" className={piece.slug === "campione-d-italia-2023-2024" ? "title-caps tracking-[0.12em] t-title" : "eyebrow"}>
              {piece.slug === "campione-d-italia-2023-2024" ? t.piece.behindCreation : t.nav.atelier}
            </h2>
            {piece.slug === "campione-d-italia-2023-2024" ? <p data-atelier-text className="piece-text mt-4">{tc(INTER_BEHIND)}</p> : null}
          </div>
          {/* (10/12/2026, Yoni) « Watch the Making Of » only here, at the foot of its page; its film plays on the page, over the
              dark atelier, and closing it (its cross, Escape, the back gesture) comes back to the piece, never to The Atelier. */}
          {makingLink ? (
            <button type="button" onClick={() => setMakingOpen(true)} data-cta data-enter-atelier-link data-watch-making className="group flex shrink-0 cursor-pointer items-center gap-4 text-start">
              {ATELIER_SCENE ? (
                <img
                  src={ATELIER_SCENE.bench.src}
                  srcSet={ATELIER_SCENE.bench.webp.map((x) => x.src + " " + x.w + "w").join(", ")}
                  sizes={bigSizes("14rem")}
                  alt=""
                  width={ATELIER_SCENE.bench.width}
                  height={ATELIER_SCENE.bench.height}
                  loading="lazy"
                  decoding="async"
                  data-atelier-artisan
                  className="aspect-[8/7] w-24 border border-white/15 object-cover transition-colors group-hover:border-rose-light/70 sm:w-28"
                />
              ) : null}
              <span className="btn-secondary">
                <Play className="size-3.5 fill-current" aria-hidden="true" /> {makingLabel}
              </span>
            </button>
          ) : null}
        </div>
        ) : null}
      </section>
    ) : null,
    press:
      press.length > 0 ? (
        <section id="press" aria-labelledby="piece-press-title" data-piece-press data-piece-section="press" className="wrap border-t border-white/10 py-14 lg:py-16">
          <h2 id="piece-press-title" className="title-caps tracking-[0.12em] t-title ">{t.piece.press}</h2>
          <ul className="mt-6 grid border-t border-white/15 md:grid-cols-2 md:gap-x-10">
            {press.map((p) => (
              <li key={p.outlet + p.title} className="border-b border-white/15">
                <a href={p.url} target="_blank" rel="noreferrer" className="group flex items-start gap-5 py-5">
                  {p.image ? <Img src={p.image} alt={t.piece.pressAlt(p.outlet)} loading="lazy" className="h-28 w-20 shrink-0 object-cover object-top" /> : <Newspaper className="mt-1 size-5 shrink-0 text-rose-light" aria-hidden="true" />}
                  <span className="block">
                    <span className="block text-base font-medium uppercase tracking-[0.16em] text-rose-light lg:text-[0.75rem]">{p.outlet}</span>
                    {p.date ? <span className="mt-1 block text-base text-mist"><time dateTime={p.date}>{pressDate(p.date, intl)}</time></span> : null}
                    <span lang={p.lang} className="mt-2 flex items-start gap-2 text-base text-white transition-colors group-hover:text-rose-light">
                      {p.title} <ArrowUpRight className="mt-1 size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null,
  };

  return (
    // The page of each piece is its own element (key): entering another piece is entering another world, with its
    // entrance (data-entering, removed on a return: src/components/Universe.tsx). The same order on every piece (Yoni,
    // 24/11/2026): the piece in its world, its film, Every Angle, Behind the Creation, its composition, who it was created
    // for (and the photos where it is worn), its trunk, the way to its making-of in The Atelier, one closing block.
    <article
      key={piece.slug}
      data-piece={piece.slug}
      data-draft={piece.draft ? "true" : undefined}
      data-entering=""
      data-entrance={theme.entrance}
      data-champion={theme.effects.includes("gold-light") ? "" : undefined}
      {...universeProps(theme)}
      className="relative *:relative"
    >
      {/* The universe of the piece: its world, behind the whole page (src/data/themes.ts). Every block of the page
          is positioned, so it is drawn over it; no isolation, so the full-screen layers (photos, 3D) still come over the menu. */}
      <Universe theme={theme} slug={piece.slug} />
      {/* 1. The piece in its world, whole in the first screen. */}
      <section aria-labelledby="piece-title" data-piece-opening data-piece-section="opening" className="relative flex flex-col overflow-hidden lg:grid lg:min-h-svh lg:grid-cols-12 lg:items-end">
        {/* The jewel: the top of the screen on phones, the right of the screen on computers; behind it a calm dark light
            (.piece-calm): its universe never takes over the piece (Yoni, 23/11/2026). */}
        {stage ? (
          <div data-piece-cover data-staged="" style={{ "--sp-fy-d": stage.d[1], "--sp-fy-m": stage.m[1] } as CSSProperties} className="relative shrink-0 h-[62svh] lg:order-2 lg:col-span-7 lg:h-svh">
            <StagePiece slug={piece.slug} title={piece.title} stage={stage} jewel={jewel} views={opening.views} />
          </div>
        ) : (
        <div data-piece-cover data-below={below ? "" : undefined} data-crown={crown ? "" : undefined} data-sphere-top={sphereTop ? "" : undefined} data-sphere-tall={sphereTop && crownOf?.mobileSphereTop ? "" : undefined} data-cover-full={FULL_HEIGHT_OPENING.has(piece.slug) && opening.mode === "multi" ? "" : undefined} style={below ? ({ "--u-below": below[0], "--u-below-m": below[1], ...(sphereTop ? { "--st-d": sphereTop[0], "--st-g": sphereTop[1], "--st-o": sphereTop[2], "--st-a": sphereTop[3] } : {}) } as CSSProperties) : crown ? ({ "--crown-r": crown.core![2], "--crown-rm": (crown.mobileCore ?? crown.core)![2], "--crown-ratio": crown.ratio } as CSSProperties) : undefined} className={"piece-calm relative shrink-0 px-6 pt-20 sm:px-12 lg:order-2 lg:col-span-7 lg:h-svh lg:px-16 desk:pt-28 lg:pb-12 " + (opening.large && opening.mode !== "photo" ? "h-[62svh] sm:h-[66svh]" : "h-[52svh] sm:h-[58svh]")}>
          {opening.mode === "photo" ? (
            <>
              {/* A photo on black (no clean cut-out of the jewel): whole, its edges faded into the black (25/11/2026). A photo
                  with its soft outline (scripts/opening-masks.mjs, 26/11/2026: the pendant L, whose black showed as a rectangle
                  on the sky): only the jewel and a thin dark edge melting into its world, never the rectangle of the photo. */}
              {piece.cover.onBlack !== false && piece.cover.width && piece.cover.height ? (
                <span className="flex h-full w-full items-center justify-center">
                  <span className="relative block h-full max-w-full" style={{ aspectRatio: piece.cover.width + " / " + piece.cover.height }}>
                    {/* A soft pool of dark behind the photo: its black melts into the world around it (a light sky, an arena). */}
                    {outline ? null : <span aria-hidden="true" className="opening-halo" />}
                    <span data-opening-fade={outline ? "outline" : ""} className={(outline ? "" : "opening-fade ") + "absolute inset-0 block"} style={outline ? outlineMask(outline) : undefined}>
                      <MediaView item={piece.cover} alt={piece.cover.alt ?? piece.title} fit="contain" priority sizes="(max-width: 1023px) 75vw, 66vw" />
                    </span>
                  </span>
                </span>
              ) : (
                <MediaView item={piece.cover} alt={piece.cover.alt ?? piece.title} fit="contain" priority sizes="(max-width: 1023px) 75vw, 66vw" />
              )}
              {jewel ? (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 px-6 pt-20 sm:px-12 lg:px-16 desk:pt-28 lg:pb-12">
                  <span className="relative block h-full w-full">
                    <JewelFx kind={jewel} photo />
                  </span>
                </span>
              ) : null}
            </>
          ) : (
            <Showcase slug={piece.slug} title={piece.title} views={opening.views} jewel={jewel} large={opening.large} xl={opening.xl} full={FULL_HEIGHT_OPENING.has(piece.slug)} kind={piece.type} />
          )}
        </div>
        )}
        {/* (10/12/2026, Yoni) « Watch the Making Of » no longer here, at the top: only at the foot of the page (section atelier). */}
        {/* The next piece, straight from one universe to the next (src/components/PieceNav.tsx). */}
        <PieceNav slug={piece.slug} />
        {/* Its words (10/12/2026, Yoni, his call: from the foot of the left side to its middle, much larger: its name clearly larger,
            its sentence larger, its buttons filled), the same place and the same size on every piece (src/styles/piece-1112.css):
            the way back to all the creations, one small label (its collection), its name, its sentence, the two buttons. */}
        <div ref={introRef} data-piece-intro className="w-full px-5 pt-2 pb-8 sm:px-8 lg:order-1 lg:col-span-5 lg:pr-0 lg:pl-12">
          <div className="flex max-w-[28rem] flex-col gap-7 lg:max-w-none">
            {/* (10/12/2026, Yoni) A clear way back to all the creations, at the top of the words (and at the foot of the page). */}
            <Link to="/creations" data-back-creations="top" className="piece-back -mb-3 inline-flex min-h-12 w-fit items-center gap-2.5 text-base font-medium uppercase tracking-[0.14em] text-rose-light transition-colors hover:text-white lg:min-h-10 lg:text-[0.8125rem]">
              <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" /> {t.common.backToCreations}
            </Link>
            <div data-piece-text className={shadow}>
              <Link to={"/creations/" + collection.slug} data-piece-eyebrow className="eyebrow inline-flex min-h-11 items-center hover:text-white lg:min-h-8">
                {collectionName}
              </Link>
              <h1 id="piece-title" data-u-title className="title-caps mt-2 leading-[1.15] tracking-[0.08em] break-words text-white [text-wrap:balance]">
                {safeLink ? <span data-link-quoted>{SAFE_LINK_NAME}</span> : <TitleLines title={piece.title}>{unbroken}</TitleLines>}
              </h1>
              {/* Its words under its name, as on Yoni's mock-up (the Genki Dama): in italics, a fine rule, for whom. The signature
                  chain (2/12/2026): « Chapter I », discreet, then its subtitle. */}
              {safeLink ? (
                <div data-hero-lines>
                  <p data-hero-chapter className="eyebrow mt-3 text-mist">{tc(SAFE_LINK_HERO.chapter)}</p>
                  <span aria-hidden="true" data-hero-rule className="mt-4 block h-px w-16" style={{ background: "color-mix(in srgb, var(--u-glow, #e8b4a0) 70%, transparent)" }} />
                  <p data-hero-tagline className="mt-4 font-display text-[1.5rem] leading-snug font-normal italic text-white lg:text-[1.875rem]">{tc(SAFE_LINK_HERO.subtitle)}</p>
                </div>
              ) : HERO_LINES[piece.slug] ? (
                <div data-hero-lines>
                  <p data-hero-tagline className="mt-4 font-display text-[1.5rem] leading-snug font-normal italic text-white lg:text-[1.875rem]">{tc(HERO_LINES[piece.slug]!.tagline)}</p>
                  <span aria-hidden="true" data-hero-rule className="mt-4 block h-px w-16" style={{ background: "color-mix(in srgb, var(--u-glow, #e8b4a0) 70%, transparent)" }} />
                  {HERO_LINES[piece.slug]!.dedication ? <p data-hero-dedication className="mt-4 text-lg text-bone">{tc(HERO_LINES[piece.slug]!.dedication!)}</p> : null}
                  {/* Its technical description (Yoni's written messages, 07/12/2026: « Bespoke Celestial Pendant »). */}
                  {HERO_LINES[piece.slug]!.technical ? <p data-hero-technical className={(HERO_LINES[piece.slug]!.dedication ? "mt-1.5" : "mt-4") + " text-lg text-mist"}>{tc(HERO_LINES[piece.slug]!.technical!)}</p> : null}
                </div>
              ) : null}
              {/* For whom, when no one can be shown below (a private collector): a fine line under its name, never a section. */}
              {!showsPerson && !signature && !HERO_LINES[piece.slug] && !safeLink ? <p data-made-for-line className="mt-3 text-lg text-mist">{t.common.madeFor(who, piece.type)}</p> : null}
            </div>
            <div data-cta-row className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7">
              <Link to={"/contact?piece=" + piece.slug} data-cta data-want-piece className="btn-primary">
                {safeLink ? tc(SAFE_LINK_CTA.label) : t.common.startPiece}
              </Link>
              <a href={wa} target="_blank" rel="noreferrer" data-cta data-piece-whatsapp className="btn-secondary">
                <BrandIcon name="whatsapp" className="size-4" /> {t.common.whatsapp}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The sections of the page in its order (src/data/yoni2711.ts). */}
      {order.map((k) => (
        <Fragment key={k}>{sections[k] ?? null}</Fragment>
      ))}

      {/* 9. One closing block: the invitation to begin, then other creations and the way back to all of them. */}
      <section aria-labelledby="want-title" data-piece-end data-piece-section="end" className="border-t border-white/10 bg-black/35">
        <div className="wrap py-16 lg:py-20">
          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
            {safeLink ? (
              // Its call to action (brief « The Safe Link »): the normal enquiry of the house, the creation already named in it;
              // never a price, a basket or a payment.
              <div className="max-w-2xl" data-safe-link-cta>
                <h2 id="want-title" className="font-display t-lead font-light italic leading-[1.25] text-white [text-wrap:balance]">{tc(SAFE_LINK_CTA.text)}</h2>
              </div>
            ) : (
              <div className="max-w-2xl">
                <h2 id="want-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{t.piece.ctaTitle}</h2>
                <p className="mt-5 max-w-xl text-base text-bone">{t.piece.ctaText}</p>
              </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-7">
              <Link to={"/contact?piece=" + piece.slug} data-cta data-enquire={safeLink ? "" : undefined} className="btn-primary">
                {safeLink ? tc(SAFE_LINK_CTA.label) : t.common.startPiece}
              </Link>
              <a href={wa} target="_blank" rel="noreferrer" data-cta className="btn-secondary">
                <BrandIcon name="whatsapp" className="size-4" /> {t.common.whatsapp}
              </a>
            </div>
          </div>
          {similar.length > 0 ? (
            <div data-similar className="mt-14 border-t border-white/10 pt-12 lg:mt-16">
              <ul data-card-row className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
                {similar.map((p, i) => (
                  <li key={p.slug}>
                    <Reveal delay={i * 0.08}>
                      <PieceCard piece={p} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {/* (10/12/2026, Yoni) A clear way back to all the creations, on every piece. */}
          <div className={similar.length > 0 ? "mt-10" : "mt-12 border-t border-white/10 pt-10"}>
            <Link to="/creations" data-cta data-back-creations="end" className="btn-secondary">
              <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden="true" /> {t.common.backToCreations}
            </Link>
          </div>
        </div>
      </section>
      {/* Its making-of, played here (10/12/2026, Yoni): closing it comes back to this place of the page. */}
      {makingOpen && makingFilm ? <AtelierRoom title={piece.title} madeFor={who} type={piece.type} slug={piece.slug} atelier={makingFilm} onClose={() => setMakingOpen(false)} /> : null}
    </article>
  );
}

/**
 * A part of the piece worn on its own (24/11/2026: "une pièce = une page"): the top of the Inter ring, worn as a pendant, with
 * its photos (on black, and worn) and its words. Its old address leads here (RENAMED_PIECES).
 */
function WornAs({ piece, photos, anchor, title, words: withWords = true }: { piece: Piece; photos: MediaItem[]; anchor: string; title: string; words?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  // On Yoni's pages its words are already told in the details (the tennis chains of the octagon): its photos only.
  const words = withWords ? storyBlocks(piece.story).filter((b) => b.kind === "paragraph") : [];
  const shownPhotos = expanded ? photos : photos.slice(0, 4);
  const cells = ratioRows(shownPhotos, 2, photos.length > 2 ? 4 : 2, photos.length > 2 ? undefined : 42);
  return (
    <section id={anchor} aria-labelledby={anchor + "-title"} data-worn-as={piece.slug} data-piece-section="worn-as" className="wrap scroll-mt-28 border-t border-white/10 py-14 lg:py-16">
      <h2 id={anchor + "-title"} className="title-caps tracking-[0.12em] t-title ">{title}</h2>
      {words.map((w, i) => (
        <p key={i} className="mt-4 max-w-2xl text-base leading-relaxed text-bone">{w.text}</p>
      ))}
      {/* Four first, the others behind See More (27/11/2026: never one photo alone on a second row). */}
      {/* (10/12/2026, Yoni) Each photo in its own shape, the photos of a row the same height: no black bands, nothing cropped. */}
      <ul data-worn-as-photos style={rowsStyle(2, photos.length > 2 ? 4 : 2)} className={"mt-8 ratio-rows [--rg:0.75rem] sm:[--rg:1.25rem] " + (photos.length > 2 ? "" : "max-w-2xl")}>
        {(expanded ? photos : photos.slice(0, 4)).map((m, i) => (
          <li key={m.src} style={cells[i]?.style}>
            <button type="button" onClick={() => setOpen(i)} className="block w-full cursor-zoom-in" aria-label={t.gallery.open(m.alt ?? piece.title)}>
              <span style={ratioStyle(m)} className="ratio-frame block overflow-hidden bg-ink">
                <MediaView item={m} alt={m.alt ?? piece.title} fit="contain" sizes={cells[i]?.sizes ?? "(max-width: 1023px) 46vw, 20rem"} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!expanded && photos.length > 4 ? (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setExpanded(true)} data-worn-as-more data-cta className="btn-primary">
            {t.gallery.more(photos.length - 4)}
          </button>
        </div>
      ) : null}
      {open !== null ? createPortal(<Lightbox items={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </section>
  );
}

/**
 * The text of a piece: its paragraphs; the titles of its parts ("## " in the text) and its closing words set apart as a
 * quote ("> "), in the style of the quotes of the house (src/data/story.ts).
 */
function StoryText({ blocks, lead = "", closing = false }: { blocks: StoryBlock[]; lead?: string; closing?: boolean }) {
  const { t } = useI18n();
  // The number of each paragraph among the paragraphs.
  const numbers = blocks.map((_, i) => blocks.slice(0, i + 1).filter((x) => x.kind === "paragraph").length);
  const first = blocks.findIndex((b) => b.kind === "paragraph");
  const last = blocks.map((b) => b.kind).lastIndexOf("paragraph");
  return (
    <>
      {blocks.map((b, i) => {
        if (b.kind === "title")
          return (
            <h3 key={i} data-story-title className="title-caps mt-10 flex items-center gap-4 t-sub leading-[1.25] tracking-[0.1em] text-white first:mt-6 [text-wrap:balance]">
              <span aria-hidden="true" className="rule-rose w-10 shrink-0" />
              {b.text}
            </h3>
          );
        if (b.kind === "quote")
          return (
            <figure key={i} data-story-quote className="mt-10 border-t border-white/12 pt-8">
              <blockquote>
                <p className="font-display t-lead font-light italic leading-[1.2] text-white [text-wrap:balance]">{t.about.quoted(b.text)}</p>
              </blockquote>
              <span aria-hidden="true" className="rule-rose mt-8 block w-12" />
            </figure>
          );
        // Yoni's vision (26-27/11/2026): its first words, the line of the piece, set apart as its lead; its last short words as its
        // closing; the paragraphs between in the reading type of the pages of the pieces (larger, a little bolder).
        if (i === first && lead && b.text.trim() === lead.trim())
          return (
            <p key={i} data-story-paragraph={numbers[i]} data-story-lead className="piece-lead mt-5">
              {b.text}
            </p>
          );
        if (closing && i === last && i !== first && b.text.length <= 110)
          return (
            <p key={i} data-story-paragraph={numbers[i]} data-story-closing className="piece-lead mt-8 max-w-2xl border-t border-white/12 pt-6">
              {b.text}
            </p>
          );
        return (
          <p key={i} data-story-paragraph={numbers[i]} className="piece-text mt-5 max-w-2xl whitespace-pre-line">
            {b.text}
          </p>
        );
      })}
    </>
  );
}

/** The piece worn with this one (the Butterfly pendant and its chain): a card that leads to it. */
function WornWith({ slug, name, avoid = [], shown }: { slug: string; name?: string; avoid?: readonly string[]; shown?: ReadonlySet<string> }) {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const pair = wornWith(slug);
  const other = pair ? cat.pieces.find((p) => p.slug === pair.slug) : undefined;
  if (!pair || !other) return null;
  // Its photo: its cover, or the first of its photos not already shown beside it (never the same photo twice on a page).
  // (`shown`: every photo of the page, by its address: the Safi Link shows the jersey pendant on its chain in its See More.)
  const photo = [other.cover, ...other.gallery].find((m) => m.type === "image" && !avoid.includes(fileBase(m.src)) && !shown?.has(m.src)) ?? other.cover;
  return (
    <Link to={"/pieces/" + other.slug} data-worn-with={other.slug} className={"group flex max-w-xl " + (name ? "" : "mt-10 ") + " items-center gap-5 border border-white/15 bg-ink/60 p-4 transition-colors duration-500 hover:border-rose-light"}>
      <span style={{ aspectRatio: String(ratioOf(photo)) }} className="relative block w-24 shrink-0 overflow-hidden bg-ink sm:w-28">
        <MediaView item={photo} alt={photo.alt ?? other.title} fit="contain" sizes="112px" />
      </span>
      <span className="min-w-0">
        <span className="eyebrow block">{pair.is === "chain" ? t.piece.wornOn : t.piece.itsPendant}</span>
        <span className="title-caps mt-2 block text-xl leading-snug tracking-[0.06em] break-words text-white transition-colors group-hover:text-rose-light">{name ? tc(name) : other.title}</span>
        <span data-cta className="btn-secondary mt-1 text-rose-light group-hover:text-white">
          {t.common.enterWorld} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

/** The one(s) a piece was made for: a club with its official logo, a person with their portrait, the way to their world. */
function PeopleRow({ people }: { people: Person[] }) {
  const { t, intl } = useI18n();
  const cat = useCatalogue();
  if (people.length === 0) return null;
  return (
    <ul className="mt-8 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:gap-x-12">
      {people.slice(0, 3).map((person) => {
        const portrait = portraitOf(cat, person);
        const href = personHref(cat, person);
        // A club with its official logo (src/lib/clubs.ts): the logo, in the light of the universe of the piece.
        const logo = person.kind === "club" ? clubLogo(person.slug) : null;
        return (
          <li key={person.slug} className="flex items-center gap-5">
            {logo ? (
              <Link to={href} data-club-logo={person.slug} className="club-emblem relative block size-16 shrink-0 sm:size-20" aria-label={person.name}>
                <span aria-hidden="true" className="club-emblem-halo absolute -inset-5 rounded-full" />
                <span className="relative flex h-full w-full items-center justify-center rounded-full bg-rose-gold p-[2px]">
                  <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-ink bg-ink p-2.5">
                    <img src={logo} alt={t.players.logoOf(person.name)} width={840} height={840} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                  </span>
                </span>
              </Link>
            ) : (
              <Link to={href} className="block size-16 shrink-0 overflow-hidden rounded-full bg-rose-gold p-[2px]" aria-label={person.name}>
                <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-ink-soft">
                  {portrait ? <Img src={portrait} srcSet={coverSrcSet(portrait)} sizes="64px" alt={t.players.portrait(person.name)} loading="lazy" className="h-full w-full object-cover" /> : <span aria-hidden="true" className="font-display text-xl text-white">{initials(person.name)}</span>}
                </span>
              </Link>
            )}
            <div className="min-w-0">
              <Link to={href} data-made-for-person={person.slug} className="inline-flex min-h-11 items-baseline gap-2 font-display t-sub uppercase tracking-[0.06em] text-white hover:text-rose-light">
                {person.number !== null ? <span className="text-rose-gold text-lg">{person.number}</span> : null}
                {person.name}
              </Link>
              <p>
                <Link to={"/players/" + person.slug} data-cta className="btn-secondary text-mist">
                  {person.kind === "player" ? t.piece.discoverHisWorld : t.piece.theProfile} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              </p>
            </div>
          </li>
        );
      })}
      {people.length > 3 ? <li className="text-base text-mist">{t.piece.andOthers(listOf(intl, people.slice(3).map((p) => p.name)))}</li> : null}
    </ul>
  );
}

/** A label written in capitals (Yoni's composition, src/data/yoni2711.ts). */
const isCaps = (label: string) => /[A-Z]/.test(label) && label === label.toUpperCase();
/** The lines of its stones (its diamonds, their cuts, its coloured stones): kept together, one under the other, never split. */
const isStone = (label: string) => /DIAMOND|GEMSTONE|AMETHYST|RUBIES|RUBY|STONE CUTS|\bCUTS?\b/i.test(label);

type CompRow = { label: string; en: string; value: string };

/**
 * Composition & Craftsmanship (10/12/2026, Yoni, his call: « much more compact », the same on every piece, near the end of the page;
 * on SKP · The Butterfly Effect its diamonds were scattered in two columns, Round on the left, Marquise on the right, Pear lower on the
 * left). One thin band of technical lines, in the exact order of Yoni's document, each line the same size: its label, its figure
 * (word for word, translated by the catalogue). A group of its own under a label in capitals without value (the AS Pendant, then its
 * tennis chain). Its stones always one under the other in the same column (`.comp-stones`: a column never breaks inside them). On a
 * computer two groups stand side by side, and one long list reads down two columns (src/styles/piece-1112.css).
 */
function Composition({ rows, hideClosing }: { rows: (Spec & { en: string })[]; hideClosing: boolean }) {
  const { t } = useI18n();
  const firstLabelled = rows.findIndex((r) => r.en !== "");
  const intro: string[] = [];
  const closing: string[] = [];
  const groups: { heading: string | null; rows: CompRow[] }[] = [];
  rows.forEach((r, i) => {
    const v = r.value.trim();
    if (r.en === "") {
      // Its free sentences: its first words before its lines, its last words after them (« Created Exclusively for … » said once).
      if (v === "" || v === "⸻") return;
      if (firstLabelled === -1 || i < firstLabelled) intro.push(r.value);
      else if (!(hideClosing && i === rows.length - 1)) closing.push(r.value);
      return;
    }
    if (v === "") {
      if (isCaps(r.en)) groups.push({ heading: r.label, rows: [] });
      return;
    }
    if (groups.length === 0) groups.push({ heading: null, rows: [] });
    groups[groups.length - 1]!.rows.push({ label: isCaps(r.en) ? r.label : (t.piece.composition[r.en] ?? r.label), en: r.en, value: r.value });
  });
  const shown = groups.filter((g) => g.rows.length > 0);
  // Its lines, its stones gathered (only lines next to each other, the order of Yoni's document kept).
  const clusters = (list: CompRow[]) =>
    list.reduce<{ stones: boolean; rows: CompRow[] }[]>((acc, r) => {
      const stones = isStone(r.en);
      const last = acc[acc.length - 1];
      if (last && last.stones === stones) last.rows.push(r);
      else acc.push({ stones, rows: [r] });
      return acc;
    }, []);
  const label = "comp-label text-base font-medium uppercase leading-snug tracking-[0.08em] text-mist sm:text-[0.75rem] sm:tracking-[0.18em]";
  const line = (r: CompRow, k: number) => {
    const [main = "", ...more] = r.value.split("\n");
    return (
      <div key={k} data-composition-row className="comp-row">
        <dt className={label}>{r.label}</dt>
        <dd className="m-0 text-base leading-snug text-white">
          <SettingText text={main} label={r.en} />
          {more.length > 0 ? <span className="mt-1 block whitespace-pre-line text-mist"><SettingText text={more.join("\n")} label={r.en} /></span> : null}
        </dd>
      </div>
    );
  };
  return (
    <section aria-labelledby="sheet-title" data-composition data-piece-section="composition" className="wrap border-t border-white/10 py-10 lg:py-12">
      <h2 id="sheet-title" className="title-caps t-sub tracking-[0.14em] text-white">{t.piece.sheet}</h2>
      {intro.map((x) => (
        <p key={x} data-composition-intro className="mt-3 max-w-3xl font-display text-[1.25rem] leading-snug font-light italic text-bone">{x}</p>
      ))}
      <div data-composition-band className="comp-band mt-6" data-groups={shown.length > 1 ? "2" : "1"}>
        {shown.map((g, gi) => (
          <div key={gi} data-composition-group={g.heading ? "" : undefined} className="min-w-0">
            {g.heading ? <h3 data-composition-heading className="mb-2 font-display text-[1.125rem] leading-snug font-normal tracking-[0.14em] text-white uppercase">{g.heading}</h3> : null}
            <div className="comp-list" data-long={g.rows.length >= 4 ? "" : undefined}>
              {clusters(g.rows).map((c, ci) => (
                <dl key={ci} data-composition-stones={c.stones ? "" : undefined} className={"m-0 " + (c.stones ? "comp-stones" : "")}>
                  {c.rows.map(line)}
                </dl>
              ))}
            </div>
          </div>
        ))}
      </div>
      {closing.map((x) => (
        <p key={x} data-composition-closing className="mt-5 max-w-3xl border-t border-white/10 pt-4 text-base text-bone">{x}</p>
      ))}
    </section>
  );
}

/** The Berete Circle (Yoni, 27/11/2026): the one a piece was made for, his photo with it, « Discover His World ». */
function CircleSection({ person, photo, madeFor, earlier, more = [] }: { person: Person; photo: MediaItem | null; madeFor?: string; earlier?: Piece; more?: MediaItem[] }) {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const portrait = portraitOf(cat, person);
  const [open, setOpen] = useState<number | null>(null);
  const item: MediaItem | null = photo ?? (portrait ? { type: "image", src: portrait, alt: t.players.portrait(person.name) } : null);
  const shown = [...(item ? [item] : []), ...more.filter((m) => m.src !== item?.src)];
  return (
    <section aria-labelledby="circle-title" data-circle data-piece-section="circle" className="wrap border-t border-white/10 py-14 lg:py-20">
      <div className="grid items-center gap-8 sm:grid-cols-12 sm:gap-12">
        {item ? (
          // (10/12/2026, Yoni: no black bands, nothing cropped) The photo in its own shape (his portrait, a 4:5 crop, in its frame).
          <button type="button" onClick={() => setOpen(0)} data-circle-photo style={ratioStyle(item)} className="ratio-frame group relative block w-3/4 cursor-zoom-in overflow-hidden bg-ink sm:col-span-5 sm:w-full lg:col-span-4" aria-label={t.gallery.open(item.alt ?? person.name)}>
            <MediaView item={item} alt={item.alt ?? person.name} fit={item.width && item.height ? "contain" : "cover"} sizes="(max-width: 639px) 75vw, 26rem" frame={4 / 5} />
          </button>
        ) : null}
        <div className="sm:col-span-7 lg:col-span-6 lg:col-start-6">
          <p className="eyebrow">{t.nav.players}</p>
          <h2 id="circle-title" className="title-caps mt-3 tracking-[0.1em] t-title text-white [text-wrap:balance]">{madeFor ?? person.name}</h2>
          <Link to={"/players/" + person.slug} data-cta data-circle-link data-made-for-person={person.slug} className="btn-secondary mt-6">
            {t.piece.discoverHisWorld} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          {/* His piece before this one, to see the evolution (the MT — NEXUS CROSS → his first pendant, Yoni 28/11/2026): discreet. */}
          {earlier ? (
            <p className="mt-6 text-base text-mist">
              {tc(EARLIER_LABEL)}:{" "}
              <Link to={"/pieces/" + earlier.slug} data-circle-earlier className="text-bone underline decoration-rose-light/50 underline-offset-4 transition-colors hover:text-rose-light">
                <KeepCase title={earlier.title} />
              </Link>
            </p>
          ) : null}
          {/* More photos of him wearing it, small (SKP — The Butterfly Effect, Yoni 07/12/2026: « may be included »). */}
          {shown.length > 1 ? (
            <ul data-circle-more className="mt-8 flex flex-wrap gap-2">
              {shown.slice(1).map((m, i) => (
                <li key={m.src}>
                  <button type="button" onClick={() => setOpen(i + 1)} style={{ aspectRatio: String(ratioOf(m)) }} className="block h-36 cursor-zoom-in overflow-hidden bg-ink sm:h-40" aria-label={t.gallery.open(m.alt ?? person.name)}>
                    <MediaView item={m} alt={m.alt ?? person.name} fit="contain" sizes="10rem" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      {open !== null && shown[open] ? createPortal(<Lightbox items={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </section>
  );
}

/** The chain worn with a pendant, apart (the tennis chain of the AS Pendant): whole, then its stones up close; each opens large. */
function ChainSection({ items, title, name }: { items: MediaItem[]; title: string; name: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section aria-labelledby="chain-title" data-chain-section data-piece-section="chain" className="wrap border-t border-white/10 py-14 lg:py-16">
      <h2 id="chain-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{title}</h2>
      <ul data-chain-photos className="mt-8 flex snap-x snap-mandatory items-end gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible lg:max-w-4xl">
        {items.map((m, i) => (
          <li key={m.src} className="w-[72%] shrink-0 snap-center sm:w-auto">
            <button type="button" onClick={() => setOpen(i)} className="block w-full cursor-zoom-in" aria-label={t.gallery.open(m.alt ?? name)}>
              {/* (10/12/2026, Yoni) Each photo in its own shape: no black bands, nothing cropped. */}
              <span style={ratioStyle(m, 2 / 3)} className="ratio-frame block overflow-hidden bg-ink-soft">
                <MediaView item={m} alt={m.alt ?? name} fit="contain" sizes="(max-width: 639px) 72vw, (max-width: 1023px) 30vw, 18rem" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null ? createPortal(<Lightbox items={items.map((m) => ({ ...m, caption: undefined }))} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </section>
  );
}

/** A row of photos that open full screen; `more`: the others, behind a button. */
function PhotoRow({ first: chosen, more: others, moreLabel, name, swipe = false }: { first: MediaItem[]; more: MediaItem[]; moreLabel: string; name: string; swipe?: boolean }) {
  let first = chosen;
  let more = others;
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  // No photo chosen first (its files not here yet): the others take their place, never a button alone.
  if (first.length === 0) [first, more] = [more.slice(0, 4), more.slice(4)];
  const all = [...first, ...more];
  if (all.length === 0) return null;
  // (10/12/2026, Yoni: no black bands, nothing cropped) Every photo in a frame of its own shape; in rows, the photos of a row the
  // same height (src/components/RatioRows.tsx).
  const firstCells = ratioRows(first, 2, 4);
  const moreCells = ratioRows(more, 2, 4);
  const tile = (m: MediaItem, i: number, cell?: { style: CSSProperties; sizes: string }) => (
    <li key={m.src} style={cell?.style} className={swipe ? "w-[78%] shrink-0 snap-center sm:w-auto" : ""}>
      <button type="button" onClick={() => setOpen(i)} className="group block w-full cursor-zoom-in" aria-label={t.gallery.open(m.alt ?? name)}>
        <span style={ratioStyle(m)} className="ratio-frame block overflow-hidden bg-ink-soft">
          <MediaView item={m} alt={m.alt ?? name} fit={m.width && m.height ? "contain" : "cover"} sizes={cell?.sizes ?? "(max-width: 639px) 78vw, (max-width: 1023px) 46vw, 22rem"} frame={4 / 5} />
        </span>
      </button>
    </li>
  );
  const rows = "ratio-rows [--rg:0.75rem] sm:[--rg:1.25rem]";
  return (
    <>
      <ul data-photo-row style={swipe ? undefined : rowsStyle(2, 4)} className={swipe ? "mt-8 flex snap-x snap-mandatory items-end gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:max-w-4xl" : "mt-8 " + rows}>
        {first.map((m, i) => tile(m, i, swipe ? undefined : firstCells[i]))}
      </ul>
      {more.length > 0 ? (
        expanded ? (
          <ul data-photo-more style={rowsStyle(2, 4)} className={"mt-5 " + rows}>{more.map((m, i) => tile(m, first.length + i, moreCells[i]))}</ul>
        ) : (
          <div className="mt-8 flex justify-center">
            <button type="button" onClick={() => setExpanded(true)} data-photo-more-button data-cta className="btn-primary">
              {moreLabel}
            </button>
          </div>
        )
      ) : null}
      {open !== null ? createPortal(<Lightbox items={all.map((m) => ({ ...m, caption: undefined }))} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </>
  );
}

/** The story behind the Inter ring (Yoni, 26/11/2026), beside his photo with Marcus Thuram and Marko Arnautović in Milan. */
function StoryRing() {
  const tc = useContentText();
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const photo = YONI_MEDIA.interPhotos?.yoniWithPlayers ?? null;
  return (
    <section aria-labelledby="story-ring-title" data-story-ring data-piece-section="story-ring" className="wrap border-t border-white/10 py-16 lg:py-20">
      <div className={"grid gap-10 lg:gap-16 " + (photo ? "lg:grid-cols-12 lg:items-center" : "")}>
        {photo ? (
          // (28/11/2026, Yoni: « if it were you, you would never have left it like that ») The photo whole, in its own proportions:
          // the three of them and the case, never a head cut by a frame of another shape.
          <button type="button" onClick={() => setOpen(true)} data-story-photo className="group relative mx-auto block w-full max-w-[26rem] cursor-zoom-in overflow-hidden bg-ink lg:col-span-5" style={{ aspectRatio: (photo.width ?? 2) + " / " + (photo.height ?? 3) }} aria-label={t.gallery.open(photo.alt ?? tc(INTER_STORY.title))}>
            <MediaView item={photo} alt={photo.alt ?? tc(INTER_STORY.title)} fit="cover" sizes="(max-width: 1023px) 92vw, 26rem" />
          </button>
        ) : null}
        <div className={photo ? "lg:col-span-6 lg:col-start-7" : "max-w-3xl"}>
          <h2 id="story-ring-title" className="title-caps tracking-[0.12em] t-title">{tc(INTER_STORY.title)}</h2>
          <p data-story-lead className="piece-lead mt-5">{tc(INTER_STORY.lead)}</p>
          {INTER_STORY.paragraphs.map((x) => (
            <p key={x} className="piece-text mt-5">{tc(x)}</p>
          ))}
        </div>
      </div>
      {open && photo ? createPortal(<Lightbox items={[photo]} index={0} onIndex={() => undefined} onClose={() => setOpen(false)} />, document.body) : null}
    </section>
  );
}

/** In the Hands of the Champions (Yoni, 26/11/2026): the film of the hand-over, four photos, then all the moments. */
function Champions({ people, worn, title }: { people: Person[]; worn: MediaItem[]; title: string }) {
  const { t } = useI18n();
  // The hand-over film of Yoni is already an edit of 50 s, shorter than the 60–90 s asked: shown whole; the 29 s cut of its best
  // moments is kept beside it (scripts/yoni-2711-media.mjs), for Yoni to choose.
  const film = filmData(YONI_MEDIA.interHandoverFull) ?? filmData(YONI_MEDIA.interHandoverEdit);
  // Four photos of the hand-over first (photo 2 of Yoni among them once it is here), the real photos before the stills of the film;
  // every other moment behind « View All Moments ».
  const pics = YONI_MEDIA.interPhotos;
  const real = worn.filter((m) => !m.src.includes("/stories/"));
  const unique = (l: (MediaItem | null | undefined)[], skip: MediaItem[] = []) => {
    const seen = new Set(skip.map((m) => m.src));
    return l.filter((m): m is MediaItem => Boolean(m?.src) && !seen.has(m!.src) && Boolean(seen.add(m!.src)));
  };
  const first = unique([pics?.photo2, ...real, ...worn]).slice(0, 4);
  const more = unique([...worn, ...(pics?.firstFour ?? []), ...(pics?.rest ?? [])], first);
  return (
    <section aria-labelledby="champions-title" data-champions data-made-for data-piece-section="champions" className="wrap border-t border-white/10 py-16 lg:py-20">
      <h2 id="champions-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{t.piece.champions}</h2>
      <PeopleRow people={people} />
      {film ? (
        <div data-champions-film className="mt-10 flex justify-center">
          <FilmFrame film={film} label={t.piece.champions + " · " + title} tall="min(78svh, 46rem" manual />
        </div>
      ) : null}
      <PhotoRow first={first} more={more} moreLabel={t.piece.viewAllMoments} name={title} />
    </section>
  );
}

/** The Moment of Reveal (Yoni, 27/11/2026): the film of the hand-over in Dubai, whole, beside its words; two photos under it. */
function MomentOfReveal({ title }: { title: string }) {
  const { t } = useI18n();
  const tc = useContentText();
  const r = YONI_MEDIA.okaforReveal;
  const film = filmData(r?.film);
  // Its two photos of the hand-over (the portrait, the four arms crossed), then the fitting in the fold-out gallery only (27/11/2026):
  // never another photo in their place.
  const first = [r?.portrait, r?.group].filter((m): m is MediaItem => Boolean(m?.src));
  const more = [r?.fitting].filter((m): m is MediaItem => Boolean(m?.src));
  return (
    <section aria-labelledby="reveal-title" data-reveal data-piece-section="reveal" className="wrap border-t border-white/10 py-16 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
        {film ? (
          <div className="flex justify-center lg:col-span-6">
            <FilmFrame film={film} label={tc(JERSEY_REVEAL.title) + " · " + title} tall="min(80svh, 46rem" manual />
          </div>
        ) : null}
        <div className={film ? "lg:col-span-6" : "lg:col-span-8"}>
          <h2 id="reveal-title" className="title-caps tracking-[0.12em] t-title">{tc(JERSEY_REVEAL.title)}</h2>
          {JERSEY_REVEAL.paragraphs.map((x, i) => (
            <p key={x} className={i === JERSEY_REVEAL.paragraphs.length - 1 ? "piece-lead mt-8 border-t border-white/12 pt-6" : "piece-text mt-5"}>
              {tc(x)}
            </p>
          ))}
        </div>
      </div>
      <PhotoRow first={first} more={more} moreLabel={t.gallery.more(more.length)} name={title} swipe />
    </section>
  );
}

/**
 * The evolution of Marcus Thuram's T (Yoni, Y copie 22; Malik, 07/12/2026): his T pendants, from the first to the T9, in a restrained
 * horizontal gallery: each with the photo of its pendant, leading to its page when it is published (the Thorned T); the T9 is this
 * page. A pendant whose photo the house does not have is not shown until it comes (Malik, 07/12/2026: never an empty frame, never
 * a photo of another).
 */
const EVOLUTION_STILLS = ((messagesMedia as Record<string, Record<string, MediaItem>>)["marcus-thuram-evolution"] ?? {}) as Record<string, MediaItem>;
const EVOLUTION_COLS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

function Evolution({ piece }: { piece: Piece }) {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const [open, setOpen] = useState<number | null>(null);
  // The T9 by another photo of it whole on black than the first of Every Angle (never the same photo twice on the page).
  const t9 = piece.gallery.find((m) => fileBase(m.src) === "p18") ?? piece.cover;
  const last = T_EVOLUTION.steps.length - 1;
  const cards = T_EVOLUTION.steps
    .map((step, i) => {
      const ref = T_EVOLUTION.pieces[i];
      const photo: MediaItem | null = i === last ? t9 : ref?.still ? (EVOLUTION_STILLS[ref.still] ?? null) : ref?.photo ? { type: "image", src: ref.photo, alt: step, onBlack: false } : null;
      const page = ref?.page && i !== last ? cat.pieces.find((p) => p.slug === ref.page && p.published !== false) : undefined;
      return { step, photo, page, i };
    })
    .filter((c): c is typeof c & { photo: MediaItem } => c.photo !== null);
  const photos = cards.map((c) => c.photo);
  return (
    <section aria-labelledby="evolution-title" data-evolution data-piece-section="evolution" className="wrap border-t border-white/10 py-16 lg:py-20">
      <h2 id="evolution-title" className="title-caps tracking-[0.12em] t-title">{tc(T_EVOLUTION.title)}</h2>
      <p className="piece-text mt-5 max-w-2xl">{tc(T_EVOLUTION.intro)}</p>
      <ol data-evolution-gallery className={"mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 lg:grid lg:gap-6 lg:overflow-visible " + (EVOLUTION_COLS[cards.length] ?? "lg:grid-cols-5")}>
        {cards.map(({ step, photo, page, i }) => (
          <li key={step} data-evolution-step={i + 1} data-current={i === last ? "" : undefined} data-has-photo="" className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            {/* (10/12/2026, Yoni) Each photo in its own shape: no black bands, nothing cropped. */}
            <button type="button" onClick={() => setOpen(photos.indexOf(photo))} style={ratioStyle(photo)} className={"ratio-frame group block w-full cursor-zoom-in overflow-hidden border bg-ink " + (i === last ? "border-rose-light/70" : "border-white/12 hover:border-rose-light/60")} aria-label={t.gallery.open(tc(step))}>
              <MediaView item={photo} alt={tc(step)} fit={photo.width && photo.height ? "contain" : "cover"} sizes={"(max-width: 639px) 44vw, (max-width: 1023px) 30vw, " + frameSizes(1 / Math.min(cards.length, 5), Math.round((Math.min(cards.length, 5) - 1) * 22.5))} frame={4 / 5} />
            </button>
            <p className="piece-text mt-4">
              {/* Its number in Yoni's text (Y copie 22): the place of the pendant in the evolution of the T. */}
              <span className="text-rose-light">{i + 1}.</span>{" "}
              {page ? (
                <Link to={"/pieces/" + page.slug} data-evolution-link={page.slug} className="text-white underline decoration-rose-light/50 underline-offset-4 transition-colors hover:text-rose-light">
                  {tc(step)}
                </Link>
              ) : (
                <span className={i === last ? "text-white" : undefined}>{tc(step)}</span>
              )}
            </p>
          </li>
        ))}
      </ol>
      {open !== null ? createPortal(<Lightbox items={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </section>
  );
}

/**
 * SKP — The Butterfly Effect (Yoni, Y copie 32): « AN ARTWORK BEYOND THE PENDANT », the matching chain as part of the same creation;
 * its two photos (the chain whole, its sculpted links), then the way to the chain.
 */
function BeyondPendant({ piece }: { piece: Piece }) {
  const tc = useContentText();
  const cat = useCatalogue();
  const all = [...cat.pieces, ...defaultCatalogue.pieces].flatMap((p) => [p.cover, ...p.gallery]);
  const photos = SKP_BEYOND.photos.map((f) => all.find((m) => m.src.includes("/michy-batshuayi-butterfly-chain/") && fileBase(m.src) === f)).filter((m): m is MediaItem => Boolean(m));
  return (
    <section aria-labelledby="beyond-title" data-beyond-pendant data-piece-section="beyond-pendant" className="wrap border-t border-white/10 py-16 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-5">
          <h2 id="beyond-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{tc(SKP_BEYOND.title)}</h2>
          {SKP_BEYOND.paragraphs.map((x) => (
            <p key={x} className="piece-text mt-5">{tc(x)}</p>
          ))}
          <p data-beyond-closing className="piece-lead mt-8 border-t border-white/12 pt-6">{tc(SKP_BEYOND.closing)}</p>
          {/* (Its card never shows again a photo of the chain already on the page: the two beside it, p55 in its details.) */}
          <WornWith slug={piece.slug} avoid={[...SKP_BEYOND.photos, "p55"]} />
        </div>
        <div className="lg:col-span-7">
          <PhotoRow first={photos} more={[]} moreLabel="" name={piece.title} swipe />
        </div>
      </div>
    </section>
  );
}

/** A moment of the piece in real life, at the bottom of its page (FAM 1 worn; Losene Keita receiving his creation): discreet. */
function Moment({ id, title, items, name }: { id: string; title: string; items: MediaItem[]; name: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const cells = ratioRows(items, 2, 2, 48);
  return (
    <section aria-labelledby={id + "-title"} data-moment={id} data-piece-section={id} className="wrap border-t border-white/10 py-14 lg:py-16">
      <h2 id={id + "-title"} className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{title}</h2>
      {/* (10/12/2026, Yoni) Each photo in its own shape: no black bands, nothing cropped. */}
      <ul style={rowsStyle(2, 2)} className={"mt-8 " + (items.length > 1 ? "ratio-rows [--rg:0.75rem] sm:[--rg:1.25rem] lg:max-w-3xl" : "max-w-xs sm:max-w-sm")}>
        {items.map((m, i) => (
          <li key={m.src} style={items.length > 1 ? cells[i]!.style : undefined}>
            <button type="button" onClick={() => setOpen(i)} className="block w-full cursor-zoom-in" aria-label={t.gallery.open(m.alt ?? name)}>
              <span style={ratioStyle(m)} className="ratio-frame block overflow-hidden bg-ink-soft">
                <MediaView item={m} alt={m.alt ?? t.piece.wornAlt(name)} fit={m.width && m.height ? "contain" : "cover"} sizes="(max-width: 639px) 80vw, 24rem" frame={4 / 5} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null ? createPortal(<Lightbox items={items.map((m) => ({ ...m, caption: undefined }))} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </section>
  );
}
