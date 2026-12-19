/*
 * The 3D viewer, loaded only when it comes near the screen: three.js and its
 * tools (about 1 MB) never slow down the pages that do not show a model. If it
 * cannot load, it says so in its place (with "Retry"): the page stays.
 */
import { Component, Suspense, useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { lazyPart } from "@/lib/lazy";
import type { PublicModel } from "@/data/models";
import type { Messages } from "@/i18n";
import type { DetailMark } from "./DetailViewer";
import type { Selection, ViewerHandle } from "./JewelViewer";
import { CANVAS_SIZE, PANEL, VIEWER_GRID } from "./layout";
import { warmUp } from "./tp/prefetch";

const JewelViewer = lazyPart(() => import("./JewelViewer"));
const DetailViewer = lazyPart(() => import("./DetailViewer"));

export type { DetailMark, Selection, ViewerHandle };

type Props = {
  model: PublicModel;
  words: Messages["viewer"];
  highlight?: string | null;
  settings?: PublicModel["settings"];
  onSelection?: (selection: Selection) => void;
  /** Buttons at the foot of the panel of choices (WhatsApp): beside the jewel, right under the metals. */
  actions?: ReactNode;
  className?: string;
  /** Load at once (private link, admin) instead of when it comes near the screen. */
  eager?: boolean;
  /** The jewel alone in its frame, without the panel (the cards of the client space, the comparison). */
  bare?: boolean;
  /** With bare: nothing over the jewel (no views, no chips, no buttons). */
  alone?: boolean;
  transparent?: boolean;
  autoRotate?: boolean;
  /** Double-click or double tap: the jewel framed again. */
  recenter?: boolean;
  /** A metal or a stone chosen: a soft fade from before to after. */
  crossfade?: boolean;
  /** false: no free colour for the coloured stones (only the configurator's). */
  freeStones?: boolean;
  /** With bare, the 3D of a commission for its client: the metals and stones allowed, Front / Side / Top, View in your space. */
  client?: boolean;
  /** With client: its choices at the foot of the jewel, over the frame (the jewel framed above them), not in a band under it. */
  chipsOver?: boolean;
  /** With client and chipsOver: the views and choices shown (the page's « Customise »). */
  choicesOpen?: boolean;
  /** Share of the frame the sphere round the jewel fills. */
  fill?: number;
  /** Points kept free at the top of the frame for buttons laid over it by the page (the jewel framed under them). */
  reserveTop?: number;
  ref?: Ref<ViewerHandle>;
};

/** In the viewer's place while it loads (or when it could not): the same frame, and the panel of choices beside it (computer). */
function Waiting({ model, words, className = "", failed = false, bare = false }: { model: PublicModel; words: Messages["viewer"]; className?: string; failed?: boolean; bare?: boolean }) {
  if (bare) {
    // The jewel alone in its frame (a card, a comparison): its still image, as large as the frame.
    return (
      <div className={"relative flex h-full w-full items-center justify-center overflow-hidden " + className} role="status" data-viewer-failed={failed || undefined}>
        {model.poster ? <img src={model.poster} alt="" className="absolute inset-0 h-full w-full object-contain" /> : null}
        <span className="relative px-4 text-center text-base text-bone">{failed ? words.failed : model.poster ? "" : words.preparing}</span>
      </div>
    );
  }
  return (
    <div className={VIEWER_GRID + " lg:gap-4 " + className} data-viewer-failed={failed || undefined}>
      <div className={"relative flex w-full items-center justify-center overflow-hidden bg-ink " + CANVAS_SIZE} role="status">
        {model.poster ? <img src={model.poster} alt="" className="absolute inset-0 h-full w-full object-contain" /> : null}
        {failed ? (
          <span className="relative flex flex-col items-center gap-4 px-6 text-center">
            <span className="text-base text-bone">{words.failed}</span>
            <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-12 items-center rounded-full border border-white/40 bg-ink/60 px-6 text-base text-white hover:border-rose-light hover:text-rose-light">
              {words.retry}
            </button>
          </span>
        ) : (
          <span className="relative text-base text-bone">{words.preparing}</span>
        )}
      </div>
      <div className={"hidden lg:block " + PANEL} aria-hidden="true" />
    </div>
  );
}

/** Whatever breaks inside the viewer stays inside it: "could not be loaded" in its place, the rest of the page untouched. */
class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  override render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}

export function Jewel3D({ eager = false, ...props }: Props) {
  const spot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(() => eager || typeof IntersectionObserver === "undefined");
  // Near the screen: the new engine's code and the jewel's file asked for now, with the viewer's code (not one after the other).
  const model = props.model;
  useEffect(() => {
    if (near) warmUp(model);
  }, [near, model]);
  useEffect(() => {
    if (near || !spot.current) return undefined;
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "400px 0px" });
    io.observe(spot.current);
    return () => io.disconnect();
  }, [near]);
  if (!near) {
    return (
      <div ref={spot} className={props.bare ? "h-full w-full" : undefined}>
        <Waiting model={props.model} words={props.words} className={props.className} bare={props.bare} />
      </div>
    );
  }
  return (
    <Guard fallback={<Waiting model={props.model} words={props.words} className={props.className} bare={props.bare} failed />}>
      <Suspense fallback={<Waiting model={props.model} words={props.words} className={props.className} bare={props.bare} />}>
        <JewelViewer {...props} />
      </Suspense>
    </Guard>
  );
}

/** The frame of "The Art of Detail" in 3D while it loads: the same size, the saved image of the jewel. */
function DetailWaiting({ model, words, className = "", failed = false }: { model: PublicModel; words: Messages["viewer"]; className?: string; failed?: boolean }) {
  return (
    <div className={"relative flex w-full items-center justify-center overflow-hidden bg-ink " + className} role="status" data-viewer-failed={failed || undefined}>
      {model.poster ? <img src={model.poster} alt="" className="absolute inset-0 h-full w-full object-contain opacity-50" /> : null}
      <span className="relative px-6 text-center text-base text-bone">{failed ? words.failed : words.preparing}</span>
    </div>
  );
}

/** "The Art of Detail" in 3D (./DetailViewer.tsx), loaded when it comes near the screen (at once in the admin). */
export function Detail3D(props: {
  model: PublicModel;
  marks: DetailMark[];
  words: Messages["viewer"];
  mode?: "page" | "admin";
  onPick?: (at: [number, number, number]) => void;
  active?: number | null;
  className?: string;
}) {
  const spot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(() => props.mode === "admin" || typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (near || !spot.current) return undefined;
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "400px 0px" });
    io.observe(spot.current);
    return () => io.disconnect();
  }, [near]);
  const waiting = <DetailWaiting model={props.model} words={props.words} className={props.className} />;
  if (!near) return <div ref={spot}>{waiting}</div>;
  return (
    <Guard fallback={<DetailWaiting model={props.model} words={props.words} className={props.className} failed />}>
      <Suspense fallback={waiting}>
        <DetailViewer {...props} />
      </Suspense>
    </Guard>
  );
}
