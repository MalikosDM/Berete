import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import BrandIcon from "@/components/BrandIcon";
import { onTrunksPage } from "@/components/BoxSection";
import { MediaView } from "@/components/Media";
import PageIntro from "@/components/PageIntro";
import Reveal from "@/components/Reveal";
import TrunkReveal, { type TrunkPiece } from "@/components/TrunkReveal";
import { BOXES, FEATURED_BOX } from "@/data/pieces";
import { wholeView } from "@/data/showcase";
import { trunkOf } from "@/data/trunks";
import type { Box } from "@/data/types";
import { CUSTOM_BOX } from "@/data/yoni2711";
import { Link, useContentText, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { getLenis } from "@/lib/gsap";
import { waLink } from "@/lib/site";

/** The place of each box of the catalogue on the page of the trunks. */
/** Trunks Yoni sent without a name: their photos are on the page, never a name of ours (the name stays for screen readers). */
const UNNAMED = new Set(["portrait-trunk"]);
const BOX_ORDER = new Map(BOXES.map((b, i) => [b.slug, i]));

/**
 * The photos of a box, under it (Yoni, 23/11/2026): the box stays as it is (open, if it was opened) while its photos are
 * looked at; "x photos" shows them in a row of thumbnails under the box, each opened full screen with the magnifying glass
 * (src/components/Lightbox.tsx); after them, a discreet "Enter the World" when its piece has its page (never a redirection).
 */
function BoxPhotos({ box, piece, open: boxOpen, start }: { box: Box; piece: TrunkPiece | null; open: boolean; start?: { at: number | null; set: (i: number | null) => void } }) {
  const { t } = useI18n();
  const [own, setOwn] = useState<number | null>(null);
  // A trunk that does not open shares its viewer with its photo (a click on it opens the same viewer).
  const open = start ? start.at : own;
  const setOpen = start ? start.set : setOwn;
  return (
    // Its photos first (Yoni, 24/11/2026: his wife did not see there were more photos): one plain button that opens them all,
    // large (its professional photos, then the real photos and films of its handover); the way to its piece then, small,
    // once the box is open. The filled buttons of the house (10/12/2026, Yoni): white words on the rose gold, some air between.
    <div data-box-gallery={box.slug} data-card-foot className="mt-4 flex flex-col items-start gap-2">
      {box.images.length > 0 ? (
        <button type="button" onClick={() => setOpen(0)} data-box-photos={box.slug} data-cta className="btn-primary">
          {t.boxes.discoverPhotos}
        </button>
      ) : null}
      {piece && boxOpen ? (
        <Link to={"/pieces/" + piece.slug} data-box-enter={piece.slug} data-trunk-piece={piece.slug} data-cta className="btn-secondary">
          {t.boxes.discoverPiece} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          <span className="sr-only"> · {piece.title}</span>
        </Link>
      ) : null}
      {open !== null ? createPortal(<Lightbox items={box.images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </div>
  );
}

/** One trunk of the page: its square (it opens in its film), its name, its words, its photos, then the way to its piece. */
function TrunkCard({ box, piece }: { box: Box; piece: TrunkPiece | null }) {
  const [open, setOpen] = useState(false);
  const trunk = trunkOf(box.slug);
  return (
    // The selection appears as the page scrolls; every card the same: the same square, the same spaces.
    <Reveal soft card className="flex w-full flex-col">
      {trunk ? (
        <TrunkReveal slug={box.slug} name={box.name} trunk={trunk} piece={piece} onOpen={setOpen} />
      ) : (
        <div className="relative aspect-square w-full overflow-hidden bg-ink-soft">{box.images[0] ? <MediaView item={box.images[0]} fit="cover" /> : null}</div>
      )}
      <h3 className="title-caps mt-4 t-sub tracking-[0.1em] text-white">{box.name}</h3>
      {box.description ? <p className="mt-2 max-w-md text-base text-bone">{box.description}</p> : null}
      <BoxPhotos box={box} piece={piece} open={open} />
    </Reveal>
  );
}

/**
 * A trunk that does not open (10/12/2026, Yoni: "add all the trunks, even those that do not open", after those that open):
 * its first photo whole, in its own proportions (never cropped); its name; Yoni's own words for it when he gave some (only the
 * trunk of Losene Keita), never ours; its photos full screen; the way to its piece when it has its page.
 */
const STILL_FRAME = 3 / 4;

function StillTrunkCard({ box, piece }: { box: Box; piece: TrunkPiece | null }) {
  const { t } = useI18n();
  const tc = useContentText();
  const [open, setOpen] = useState<number | null>(null);
  const cover = box.images[0];
  if (!cover) return null;
  const ratio = cover.width && cover.height ? cover.width / cover.height : STILL_FRAME;
  // (12/12/2026, Yoni: « tout au carré ») Every trunk of the row in the same frame (3:4, the shape of most of their photos): a photo
  // close to it fills it (a 2:3 photo loses only the black above and under its trunk), a much wider one (the Photo Case) stands whole
  // in it, on the black of the house.
  const fills = Math.abs(ratio / STILL_FRAME - 1) <= 0.15;
  return (
    <Reveal soft card className="flex w-full flex-col">
      <button type="button" onClick={() => setOpen(0)} data-still-trunk-photo={box.slug} data-card-media aria-label={t.boxes.discoverPhotos + " · " + box.name} className="relative block w-full cursor-zoom-in overflow-hidden bg-ink" style={{ aspectRatio: String(STILL_FRAME) }}>
        <MediaView item={cover} fit={fills ? "cover" : "contain"} frame={STILL_FRAME} sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw" />
      </button>
      {/* A trunk Yoni has not named yet keeps no title on the page (« titre et texte seulement si Yoni en a donné », 10/12/2026). */}
      <h3 className={UNNAMED.has(box.slug) ? "sr-only" : "title-caps mt-4 t-sub tracking-[0.1em] text-white"}>{box.name}</h3>
      {box.slug === "keita-trunk" ? (
        <p data-still-trunk-text className="mt-2 max-w-md text-base text-bone">
          {tc(CUSTOM_BOX.text)}
        </p>
      ) : null}
      <BoxPhotos box={box} piece={piece} open start={{ at: open, set: setOpen }} />
    </Reveal>
  );
}

/** The way to one's own trunk (24/11/2026): "Begin Your Creation", and WhatsApp with the request already written. */
function CreateBox() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-x-8">
      <Link to="/contact" data-cta className="btn-primary">
        {t.boxes.create}
      </Link>
      <a href={waLink(t.whatsapp.createBox)} target="_blank" rel="noreferrer" data-create-box data-cta className="btn-secondary">
        <BrandIcon name="whatsapp" className="size-4" /> {t.common.whatsapp}
      </a>
    </div>
  );
}

/**
 * The Signature Trunks (Yoni, 21 and 22/11/2026): every box closed at first, aligned the same way in a grid of equal squares
 * (one column on a phone), with its name; a click opens it (src/components/TrunkReveal.tsx), its piece rises from it, and
 * the buttons to create one's own and to discover the piece appear. Its text, its photos (full screen) stay under it. Each
 * has its anchor (#box-<address>): the page of its piece leads to it.
 */
export default function Boxes() {
  const { t } = useI18n();
  const cat = useCatalogue();
  const all = cat.boxes;
  /** The piece of a box, cut out of its photo, when it is known and on the site: a whole view of it when it has one (it rises
   * out of its trunk: a chain cut by its photo would show its cut in mid-air). */
  const pieceOf = (box: Box): TrunkPiece | null => {
    const piece = box.pieceSlug ? cat.pieces.find((p) => p.slug === box.pieceSlug && p.published !== false) : undefined;
    return piece ? { slug: piece.slug, title: piece.title, view: wholeView(piece.slug, piece.showcase) } : null;
  };
  const { hash } = useLocation();
  // From the page of a piece (/boxes#box-<address>): its box, in view.
  useEffect(() => {
    if (!hash.startsWith("#box-")) return undefined;
    const id = window.requestAnimationFrame(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: -130, immediate: true, force: true });
      else el.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [hash]);
  // The trunk of the house first, then in the order of the catalogue (src/data/pieces.ts, BOXES); a box added in the admin after them.
  const rank = (b: Box) => (b.slug === FEATURED_BOX ? -1 : BOX_ORDER.has(b.slug) ? BOX_ORDER.get(b.slug)! : BOX_ORDER.size + all.indexOf(b));
  // Only the trunks that open in their film, in the staging of the page (Malik, 23/11/2026: one staging on the page, the v3);
  // and the Signature Trunk in its first opening (Yoni, 11/12/2026); one still waiting for its film (Keita, Malik Tillman) or
  // for its v3 files (Photo Case, Trophy Trunk, Campione)
  // stays on the page of its piece and on the profile of its person.
  const boxes = all.filter(onTrunksPage).sort((a, b) => rank(a) - rank(b));
  // (10/12/2026, Yoni) Then every other trunk he sent photos of, that does not open (no film in the staging of the page): its photos.
  const still = all.filter((b) => !onTrunksPage(b) && b.published !== false && b.images.length > 0).sort((a, b) => rank(a) - rank(b));

  return (
    <div className="pb-24">
      {/* The page starts with the trunks themselves (Yoni, 24/11/2026): its name on one small line, then the trunks. */}
      <PageIntro title={t.boxes.title} compact oneLine />

      <section aria-labelledby="boxes-list-title" className="wrap">
        <h2 id="boxes-list-title" className="sr-only uppercase">{t.boxes.listLabel}</h2>
        <ul data-card-row className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {boxes.map((box) => {
            return (
              <li key={box.slug} id={"box-" + box.slug} data-box={box.slug} className="flex scroll-mt-36">
                <TrunkCard box={box} piece={pieceOf(box)} />
              </li>
            );
          })}
        </ul>
        {still.length > 0 ? (
          <>
            <div className="rule-rose my-14" aria-hidden="true" />
            <ul data-still-trunks data-card-row className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
              {still.map((box) => (
                <li key={box.slug} id={"box-" + box.slug} data-box={box.slug} data-box-still className="flex scroll-mt-36">
                  <StillTrunkCard box={box} piece={pieceOf(box)} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <div className="rule-rose my-14" aria-hidden="true" />
        <h2 className="mx-auto max-w-2xl text-center title-caps tracking-[0.12em] t-title text-white">{t.common.yourStory}</h2>
        <div className="mt-8 flex justify-center">
          <CreateBox />
        </div>
      </section>

    </div>
  );
}
