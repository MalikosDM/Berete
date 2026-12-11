import SettingText from "@/components/SettingText";
import { Numbered } from "@/lib/pieceName";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Play, ZoomIn } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import { MediaView } from "@/components/Media";
import { ratioOf, ratioRows, ratioStyle, rowsStyle } from "@/components/RatioRows";
import { strongestFirst } from "@/components/EveryAngle";
import { angleOf, ownCaption } from "@/data/angles";
import { pointsFor } from "@/data/details3d";
import { fileBase } from "@/data/pageMedia";
import { magazineOf } from "@/data/magazine";
import type { PublicModel } from "@/data/models";
import type { MediaItem, Piece } from "@/data/types";
import { useI18n } from "@/i18n";
import { Detail3D, type DetailMark } from "@/viewer";

/**
 * The photos of a piece as in a magazine (Yoni, 25/11/2026), from the whole to the detail: "Every Angle", its four photos of
 * the whole piece; "The Art of Detail", at most five photos of its details, each small with the sentence of the house that it
 * shows beside it, the photo and the text changing sides from one to the next (src/data/magazine.ts); then "See more" for the
 * others. Every photo opens full screen, where the magnifying glass lives (src/components/Lightbox.tsx).
 */
export default function MagazineGallery({
  piece,
  english,
  items: given,
  ordered,
  model,
  sameViews,
  extra = [],
  part = "both",
  loops = {},
}: {
  piece: Piece;
  english?: Piece;
  items: MediaItem[];
  ordered: boolean;
  model: PublicModel | null;
  sameViews: string[][];
  /** Photos it may still show beside a detail or first in Every Angle (its opening, a photo of its chain): src/data/magazine.ts. */
  extra?: MediaItem[];
  /** Its two sections may stand apart on the page (Yoni's order of 26-27/11/2026): "angles", "details", or both together. */
  part?: "angles" | "details" | "both";
  /** A short silent loop shown small in the corner of a close-up (by the file of the close-up: the centre of the MT — Nexus
   *  Cross that spins, 28/11/2026). */
  loops?: Record<string, MediaItem>;
}) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const items = ordered ? given : strongestFirst(given);
  const mag = magazineOf(piece, english, items, { lang: locale, ordered, sameViews, extra });
  const blockItems = (b: (typeof mag.blocks)[number]) => b.sequence ?? (b.inset ? [b.item, b.inset] : [b.item]);
  const all = [...mag.overview, ...mag.blocks.flatMap(blockItems), ...mag.rest];
  if (all.length === 0) return null;
  // Only the captions Yoni wrote in the admin are shown (under the photo and full screen); the others stay in the alt texts.
  const captionShown = (item: MediaItem) => (ownCaption(english, item.src) ? (angleOf(piece, item.src)?.title.trim() ?? "") : "");
  const viewed = all.map((item) => ({ ...item, caption: captionShown(item) || undefined }));
  const nameOf = (item: MediaItem) => {
    const caption = angleOf(piece, item.src)?.title.trim() ?? "";
    return item.alt ?? (caption ? piece.title + " · " + caption : piece.title);
  };
  const show = (item: MediaItem, e?: { clientX: number; clientY: number }) => {
    // The universe of the piece may answer the opening of a photo (an impact: src/components/Universe.tsx).
    if (e) window.dispatchEvent(new CustomEvent("universe:impact", { detail: { x: e.clientX, y: e.clientY } }));
    setOpen(all.indexOf(item));
  };
  // The details not told beside a photo (the Inter ring): listed after the photos of the details.
  const leftDetails = piece.details.map((d, i) => ({ d, i })).filter(({ i }) => !mag.usedDetails.has(i));
  const marks: DetailMark[] = model && piece.details.length > 0 ? pointsFor(piece.detailPoints, model.id, piece.details.length).map((p) => ({ n: p.detail + 1, title: piece.details[p.detail]!.title, at: p.at })) : [];
  const hasDetails = mag.blocks.length > 0 || leftDetails.length > 0 || marks.length > 0;
  const more = mag.rest.length > 0 ? (
    <div className="mt-10 lg:mt-12">
      {expanded ? (
        <Grid items={mag.rest} first={mag.overview.length + mag.blocks.reduce((n, b) => n + blockItems(b).length, 0) + 1} onOpen={show} nameOf={nameOf} captionOf={captionShown} rest />
      ) : (
        <div className="flex justify-center">
          <button type="button" onClick={() => setExpanded(true)} data-angle-more data-cta className="btn-primary">
            {t.gallery.more(mag.rest.length)}
          </button>
        </div>
      )}
    </div>
  ) : null;

  // See More right under the four photos of Every Angle (Yoni, 26/11/2026); a page without Every Angle: after its details.
  const showAngles = part !== "details" && mag.overview.length > 0;
  const showDetails = part !== "angles" && hasDetails;
  const moreInAngles = mag.overview.length > 0;
  return (
    <>
      {showAngles ? (
        <section aria-labelledby="every-angle" data-every-angle data-piece-section="angles" className="wrap py-16 lg:py-20">
          <h2 id="every-angle" className="title-caps tracking-[0.12em] t-title ">
            {t.gallery.everyAngle}
          </h2>
          <Grid items={mag.overview} first={1} onOpen={show} nameOf={nameOf} captionOf={captionShown} />
          {more}
        </section>
      ) : null}
      {showDetails ? (
        <section aria-labelledby="details-title" data-magazine data-details={piece.details.length > 0 ? "" : undefined} data-piece-section="details" className="wrap border-t border-white/10 py-16 lg:py-20">
          <h2 id="details-title" className="title-caps tracking-[0.12em] t-title ">
            {t.piece.details}
          </h2>
          {marks.length > 0 && model ? (
            <div className="mt-10" data-details-3d>
              <Detail3D model={model} marks={marks} words={t.viewer} className="h-[62svh] max-h-[calc(760*var(--px))] min-h-[calc(340*var(--px))] border border-white/10 lg:h-[72svh]" />
              <p className="mt-4 text-base text-mist">
                <span className="[@media(pointer:coarse)]:hidden">{t.viewer.detailHint}</span>
                <span className="hidden [@media(pointer:coarse)]:inline">{t.viewer.detailHintTouch}</span>
              </p>
            </div>
          ) : null}
          {mag.blocks.length > 0 ? (
            <ol className="mt-10 flex flex-col gap-10 lg:mt-12 lg:gap-12">
              {mag.blocks.map((b, i) => {
                // The photo against the edge of the page and its sentence right beside it (the air on the other side): the photo
                // on the left first, right under the title, then on the right (26/11/2026: the text first left the top left of
                // the section empty, and each text floated far from its photo). On a phone, the photo on the left then on the right.
                const flip = i % 2 === 1;
                // The close-ups a little larger, the words larger, more air between them (Yoni, 26/11/2026); the strongest moment
                // (the mechanism of the Inter ring) larger still.
                // (27/11/2026: the close-ups larger again, the words centred on their height, less air between the blocks.)
                // A wide close-up (the belt of the Black Panther, its three plates side by side; Malik, 07/12/2026: small in a tall black
                // frame, a claw cut) in a frame of its own proportions, which it fills whole, wider.
                // (10/12/2026, Yoni: no black bands, nothing cropped) Every close-up in a frame of its own shape, never taller than
                // most of the screen (`.detail-frame` of src/styles/piece-1112.css).
                const ratio = ratioOf(b.item);
                const wide = ratio >= 1.45 && !b.inset && !b.sequence && !loops[fileBase(b.item.src)];
                const big = b.big || wide;
                // A gesture told in several photos (the Safi Link, 07/12/2026): side by side, whole, in a wider column still (two
                // thirds of the row on a computer), its words beside them.
                const photoCols = b.sequence ? "sm:col-span-7 lg:col-span-8 " : big ? "sm:col-span-7 lg:col-span-7 " : "sm:col-span-6 lg:col-span-6 ";
                return (
                  <li key={b.item.src} data-magazine-block={i + 1} data-big={big ? "" : undefined} data-wide={wide ? "" : undefined} data-angle={mag.overview.length + i + 1} className="grid items-center gap-6 sm:grid-cols-12 sm:gap-10 lg:gap-12">
                    {b.sequence ? (
                    <div data-detail-sequence className={"w-full " + photoCols + (flip ? "sm:order-2 sm:col-start-6 lg:col-start-5" : "sm:order-1 sm:col-start-1")}>
                      {/* On a phone the photos slide (each large enough to read); from a tablet on, the three side by side. */}
                      <ol className="-mx-5 flex snap-x snap-mandatory items-end gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 lg:gap-4 [&::-webkit-scrollbar]:hidden">
                        {b.sequence.map((m, k) => (
                          <li key={m.src} className="w-[64%] shrink-0 snap-center sm:w-auto">
                            <button
                              type="button"
                              onClick={(e) => show(m, e)}
                              data-sequence-step={k + 1}
                              data-sequence-photo={fileBase(m.src)}
                              style={ratioStyle(m, 2 / 3)}
                              className="ratio-frame group relative block w-full cursor-zoom-in overflow-hidden bg-ink"
                              aria-label={t.gallery.open(nameOf(m))}
                            >
                              <span className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-90">
                                <MediaView item={m} alt={nameOf(m)} fit="contain" sizes="(max-width: 639px) 64vw, (max-width: 1023px) 18vw, 22rem" />
                              </span>
                            </button>
                            <span aria-hidden="true" className="mt-2 block text-center text-xs tracking-[0.2em] text-rose-light/80">{String(k + 1).padStart(2, "0")}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    ) : (
                    <div className={"relative w-full " + photoCols + (flip ? "justify-self-end sm:order-2 " + (big ? "sm:col-start-6" : "sm:col-start-7") : "sm:order-1 sm:col-start-1")}>
                    <div data-detail-frame style={ratioStyle(b.item)} className={"detail-frame relative " + (flip ? "ms-auto" : "")}>
                    <button
                      type="button"
                      onClick={(e) => show(b.item, e)}
                      data-magazine-photo
                      className="group absolute inset-0 block cursor-zoom-in overflow-hidden bg-ink"
                      aria-label={t.gallery.open(nameOf(b.item))}
                    >
                      <span className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-90">
                        <MediaView item={b.item} alt={nameOf(b.item)} fit="contain" sizes={big ? "(max-width: 639px) 92vw, (max-width: 1023px) 56vw, 44rem" : "(max-width: 639px) 92vw, (max-width: 1023px) 48vw, 38rem"} />
                      </span>
                      {loops[fileBase(b.item.src)] ? (
                        <span data-detail-loop className="absolute start-3 bottom-3 block aspect-square w-[38%] overflow-hidden rounded-full border border-rose-light/40 bg-ink shadow-[0_0_24px_rgba(0,0,0,0.6)]">
                          <video className="h-full w-full object-cover" src={loops[fileBase(b.item.src)]!.src} poster={loops[fileBase(b.item.src)]!.poster} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
                        </span>
                      ) : null}
                      <span className="absolute end-3 bottom-3 hidden size-10 items-center justify-center rounded-full border border-white/30 bg-ink/60 text-white opacity-0 transition-opacity group-hover:opacity-100 lg:inline-flex">
                        <ZoomIn className="size-4" aria-hidden="true" />
                      </span>
                    </button>
                    {/* A second photo in its corner (the clasp beside the reverse of FAM 1, the SKP logo beside its reverse), small,
                        opening large on its own (Yoni, 07/12/2026). */}
                    {b.inset ? (
                      <button
                        type="button"
                        onClick={(e) => show(b.inset!, e)}
                        data-detail-inset={fileBase(b.inset.src)}
                        style={ratioStyle(b.inset, 1)}
                        className={"ratio-frame absolute top-3 block w-[34%] cursor-zoom-in overflow-hidden border border-rose-light/45 bg-ink shadow-[0_0_28px_rgba(0,0,0,0.7)] transition-colors hover:border-rose-light " + (flip ? "start-3" : "end-3")}
                        aria-label={t.gallery.open(nameOf(b.inset))}
                      >
                        <MediaView item={b.inset} alt={nameOf(b.inset)} fit="contain" sizes="(max-width: 639px) 26vw, 14rem" />
                      </button>
                    ) : null}
                    </div>
                    </div>
                    )}
                    <div data-magazine-text className={"self-center " + (b.sequence ? "sm:col-span-5 lg:col-span-4 " + (flip ? "sm:order-1 sm:col-start-1 sm:justify-self-end" : "sm:order-2 sm:col-start-8 lg:col-start-9") : (big ? "sm:col-span-5 " : "sm:col-span-6 lg:col-span-5 ") + (flip ? "sm:order-1 sm:col-start-1 sm:justify-self-end " + (big ? "" : "lg:col-start-2") : "sm:order-2 " + (big ? "sm:col-start-8" : "sm:col-start-7 lg:col-start-8")))}>
                      {b.texts.map((x, k) => (
                        <div key={k} className={k > 0 ? "mt-6" : ""}>
                          {x.title ? <h3 className="title-caps t-sub leading-tight tracking-[0.08em] text-white"><Numbered title={x.title} /></h3> : null}
                          <p className={"piece-text whitespace-pre-line " + (x.title ? "mt-3" : "")}><SettingText text={x.text} /></p>
                        </div>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : null}
          {/* The details not told beside a photo; one shown by a photo opens it full screen from its title. */}
          {leftDetails.length > 0 ? (
            <ul className="mt-12 grid gap-x-10 gap-y-8 border-t border-white/12 pt-9 md:grid-cols-2 xl:grid-cols-3">
              {leftDetails.map(({ d, i }) => {
                const shown = d.photo ? all.find((m) => m.src === d.photo) : undefined;
                return (
                  <li key={d.title + i} data-detail={i + 1}>
                    {shown ? (
                      <button type="button" data-detail-photo onClick={() => show(shown)} aria-label={t.gallery.open(d.title)} className="group flex items-start gap-2 text-start">
                        <span className="title-caps t-sub leading-tight tracking-[0.08em] text-white transition-colors group-hover:text-rose-light"><Numbered title={d.title} /></span>
                        <ZoomIn className="mt-0.5 size-4 shrink-0 text-rose-light" aria-hidden="true" />
                      </button>
                    ) : (
                      <h3 className="title-caps t-sub leading-tight tracking-[0.08em] text-white"><Numbered title={d.title} /></h3>
                    )}
                    <p className="mt-2 text-base text-bone"><SettingText text={d.text} /></p>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {moreInAngles ? null : more}
        </section>
      ) : null}
      {open !== null ? createPortal(<Lightbox items={viewed} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, document.body) : null}
    </>
  );
}

/** A row of four on a computer, two by two on a phone, each photo in its own shape; a film plays silently only while it is on screen. */
function Grid({ items, first, onOpen, nameOf, captionOf, rest = false }: { items: MediaItem[]; first: number; onOpen: (m: MediaItem, e: { clientX: number; clientY: number }) => void; nameOf: (m: MediaItem) => string; captionOf: (m: MediaItem) => string; rest?: boolean }) {
  const { t } = useI18n();
  // Every Angle, on every page the same (28/11/2026): four photos in a row. (10/12/2026, Yoni: no black bands, nothing cropped) Each
  // in a frame of its own shape, the four of a row the same height; fewer than four keep that size, centred. Behind See More: the
  // same rows.
  const cells = ratioRows(items, 2, 4);
  return (
    <ol data-angle-rest={rest ? "" : undefined} style={rowsStyle(2, 4)} className={"ratio-rows [--rg-y:1.5rem] [--rg:0.75rem] sm:[--rg:1rem] lg:[--rg-y:2rem] lg:[--rg:1.25rem]" + (rest ? "" : " mt-8 lg:mt-10")}>
      {items.map((item, k) => (
        <li key={item.src} data-angle={first + k} data-angle-type={item.type} style={cells[k]!.style}>
          <button type="button" onClick={(e) => onOpen(item, e)} className="ratio-frame group relative block w-full cursor-zoom-in overflow-hidden bg-ink" aria-label={t.gallery.open(nameOf(item))}>
            <span className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-90">
              <MediaView item={item} alt={nameOf(item)} fit="contain" sizes={cells[k]!.sizes} />
            </span>
            {item.type === "video" ? (
              <span className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-ink/60 px-3 py-1 text-sm text-white">
                <Play className="size-3.5 fill-current" aria-hidden="true" /> {t.gallery.film}
              </span>
            ) : null}
          </button>
          {captionOf(item) ? <p data-angle-caption className="mt-2 text-base leading-snug text-mist">{captionOf(item)}</p> : null}
        </li>
      ))}
    </ol>
  );
}
