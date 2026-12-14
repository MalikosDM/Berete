import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Lightbox from "@/components/Lightbox";
import JewelFx, { jewelSource } from "@/components/universe/JewelFx";
import { SALLE } from "@/data/musee";
import { CUTOUTS, cutoutLargest, cutoutSrcSet, fadeTop, type CutoutView } from "@/data/showcase";
import type { Backdrop, JewelEffect } from "@/data/themes";
import { useI18n } from "@/i18n";

/*
 * (Evening of 13/12/2026, Yoni) The piece in a room of his (Bosnia and Herzegovina, the DFB-Pokal, the Genki Dama, The Safi Link): our
 * cut-out, a layer of the page laid on the podium of his image, never merged into it. src/components/Universe.tsx measures where its
 * file goes (--sp-l, --sp-t, --sp-w, --sp-h on the cover of the piece): its foot on the point of the podium, its height the share of
 * his render. A click opens the views of the piece full screen (the magnifying glass lives there); under the pointer it rises a hair.
 * A piece on a mirror floor (the Genki Dama) has its reflection under it, which trembles barely. Its universe's light passes over it
 * (src/components/universe/JewelFx.tsx). Hidden until it is placed (no jump).
 */
export default function StagePiece({ slug, title, stage, jewel, views }: { slug: string; title: string; stage: NonNullable<Backdrop["stage"]>; jewel: JewelEffect | null; views: CutoutView[] }) {
  const { t } = useI18n();
  const [opened, setOpened] = useState<number | null>(null);
  const bust = stage.view === "bust";
  const view = bust ? null : ((CUTOUTS[slug] ?? []).find((v) => v.id === stage.view) ?? null);
  const src = bust ? SALLE.safiBust.src : view ? cutoutLargest(slug, view) : "";
  const srcSet = bust ? SALLE.safiBust.webp.map((f) => f.src + " " + f.w + "w").join(", ") : view ? cutoutSrcSet(slug, view) : undefined;
  if (!src) return null;
  const kindName = (v: CutoutView) => t.piece.views[v.kind];
  const alt = view ? t.piece.viewAlt(title, kindName(view)) : title;
  // The full-screen views: the views of its opening, the one on the podium first.
  const shown = view ? [view, ...views.filter((v) => v.id !== view.id)] : views;
  const items = shown.length
    ? shown.map((v) => ({ type: "image" as const, src: cutoutLargest(slug, v), width: v.width, height: v.height, alt: t.piece.viewAlt(title, kindName(v)), onBlack: true }))
    : [{ type: "image" as const, src, width: 1000, height: Math.round(1000 * stage.ratio), alt, onBlack: true }];
  const fade = view ? fadeTop(slug, view) : 0;
  const [l, , r, b] = stage.box;
  // The soft shadow where it touches the podium: as wide as its foot (the cut of the bust), else most of its width.
  const foot = bust ? SALLE.safiBust.footW : (r - l) * 0.62;
  const img = (mirror: boolean) => (
    <img
      src={src}
      srcSet={srcSet}
      sizes="(min-width: 64rem) 52vw, 90vw"
      alt={mirror ? "" : alt}
      aria-hidden={mirror ? true : undefined}
      decoding="async"
      loading="eager"
      fetchPriority={mirror ? undefined : "high"}
      draggable={false}
      ref={!mirror && jewel ? jewelSource : undefined}
      className="stage-piece-img"
    />
  );
  return (
    <div className="stage-piece" data-stage-piece={stage.view} style={{ "--sp-foot": foot, "--sp-b": b, "--sp-cx": (l + r) / 2 } as CSSProperties}>
      <span aria-hidden="true" className="stage-shadow" />
      {stage.reflect ? (
        <span aria-hidden="true" className="stage-reflection" data-stage-reflection="">
          {img(true)}
        </span>
      ) : null}
      <button
        type="button"
        onClick={() => setOpened(0)}
        aria-label={t.gallery.open(alt)}
        data-stage-open=""
        className="stage-piece-frame cursor-zoom-in"
      >
        <span data-stage-fade={fade ? "" : undefined} style={fade ? ({ "--fade": fade * 100 + "%" } as CSSProperties) : undefined} className={"stage-piece-jewel" + (jewel ? " isolate" : "")}>
          {img(false)}
          {jewel ? <JewelFx kind={jewel} /> : null}
        </span>
      </button>
      {opened !== null
        ? createPortal(<Lightbox items={items} index={opened} onIndex={setOpened} onClose={() => setOpened(null)} />, document.body)
        : null}
    </div>
  );
}
