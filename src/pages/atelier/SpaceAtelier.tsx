/*
 * From the Atelier, inside the client space (/vip/from-the-atelier, /vip/from-the-atelier/<piece>, 15/12/2026): the published
 * creations of the house (a piece hidden in the admin is hidden here too), each told by its making from its real steps
 * (src/data/making.ts: the sketch, the metal, the setting, the polishing…, only those it has), its films (making-of, finished
 * piece), its settings, then the finished piece. Filters by type, setting technique and metal (the metal as the house wrote
 * it, never guessed). « You may also like ». Real photos only, never an image made by a machine.
 */
import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight, ExternalLink, ZoomIn } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import MakingSteps from "@/components/MakingSteps";
import { MediaView } from "@/components/Media";
import PieceThumb from "@/components/PieceThumb";
import { SETTINGS, settingsOf } from "@/data/artOfSetting";
import { resolveAtelier } from "@/data/atelier";
import { similarPieces } from "@/data/relations";
import { PIECE_TYPES, type Piece, type PieceType } from "@/data/types";
import { Link, Navigate, useI18n } from "@/i18n";
import { KeepCase, keepDot, TitleLines } from "@/lib/pieceName";
import { PRIVATE_ONLY } from "@/lib/private";
import { frameSizes } from "@/lib/responsive";
import { useScrollRow } from "@/lib/scrollRow";
import { goldsOf, useSpaceCatalogue, type GoldTone } from "@/lib/space";
import { BoardProvider, SaveButton, useBoard } from "@/components/atelier/space/Board";
import { SpaceGate, SpaceSkeleton } from "@/components/atelier/space/Shell";
import { spaceSettingHref } from "./SpaceSettings";

export default function SpaceAtelierPage() {
  const { slug } = useParams();
  return (
    <SpaceGate area="atelier">
      <BoardProvider>{slug ? <PieceRoom slug={slug} /> : <Gallery />}</BoardProvider>
    </SpaceGate>
  );
}

const GOLDS: GoldTone[] = ["yellow", "white", "rose"];

/**
 * A row of filters (16/12/2026): on a computer its chips pass to the line; on a phone the row scrolls sideways with a fade on the side
 * where there is more, the chip chosen kept in view.
 */
function Chips<T extends string>({ label, value, options, onChange, name }: { label: string; value: T | ""; options: { id: T; label: string }[]; onChange: (v: T | "") => void; name: string }) {
  const { t } = useI18n();
  const all = t.privateAtelier.space.gallery.all;
  const row = useScrollRow<HTMLDivElement>('[aria-checked="true"]', value);
  const chip = (on: boolean) => "min-h-11 shrink-0 rounded-full border px-4 text-sm whitespace-nowrap transition-colors " + (on ? "border-rose-light bg-rose-light/10 text-white" : "border-white/15 text-bone hover:border-rose-light/60");
  return (
    <div role="radiogroup" aria-label={label} className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-start lg:gap-4" data-filter={name}>
      <span className="w-20 shrink-0 text-xs font-medium tracking-[0.22em] text-mist uppercase lg:pt-4">{label}</span>
      <div ref={row} className="-mx-1 flex min-w-0 gap-2 px-1 py-0.5 lg:flex-wrap" data-filter-row>
        <button type="button" role="radio" aria-checked={value === ""} onClick={() => onChange("")} className={chip(value === "")} data-filter-option="">
          {all}
        </button>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={chip(value === o.id)} data-filter-option={o.id}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Gallery() {
  const { t } = useI18n();
  const w = t.privateAtelier.space.gallery;
  const cat = useSpaceCatalogue();
  const b = useBoard();
  const [query, setQuery] = useSearchParams();
  const type = (query.get("type") ?? "") as PieceType | "";
  const setting = query.get("setting") ?? "";
  const metal = (query.get("metal") ?? "") as GoldTone | "";
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value);
    else next.delete(key);
    setQuery(next, { replace: true });
  };
  const facts = useMemo(() => {
    if (!cat) return null;
    // The facts of each piece from its words as written (English): the techniques and the golds; shown in the page's language.
    return cat.localized.pieces.map((p) => {
      const raw = cat.raw.pieces.find((x) => x.slug === p.slug) ?? p;
      return { p, settings: settingsOf(raw).map((s) => s.slug), golds: goldsOf(raw) };
    });
  }, [cat]);
  if (!cat || !facts) return <SpaceSkeleton />;
  const types = PIECE_TYPES.filter((ty) => facts.some((f) => f.p.type === ty));
  const settings = SETTINGS.filter((s) => facts.some((f) => f.settings.includes(s.slug)));
  const golds = GOLDS.filter((g) => facts.some((f) => f.golds.includes(g)));
  const shown = facts.filter((f) => (!type || f.p.type === type) && (!setting || f.settings.includes(setting)) && (!metal || f.golds.includes(metal)));

  return (
    <section className="wrap pt-6 lg:pt-12" data-space-gallery aria-labelledby="space-gallery-title">
      <h1 id="space-gallery-title" className="title-caps t-title tracking-[0.1em] text-white lg:t-hero">
        {t.privateAtelier.space.nav.atelier}
      </h1>
      <p className="piece-text mt-3 max-w-2xl lg:mt-5">{w.intro}</p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 border-y border-white/10 py-5 lg:mt-10 lg:py-6">
        <Chips label={w.type} name="type" value={type} options={types.map((ty) => ({ id: ty, label: w.types[ty] ?? ty }))} onChange={(v) => set("type", v)} />
        <Chips label={w.setting} name="setting" value={setting} options={settings.map((s) => ({ id: s.slug, label: s.name }))} onChange={(v) => set("setting", v)} />
        {golds.length > 0 ? <Chips label={w.metal} name="metal" value={metal} options={golds.map((g) => ({ id: g, label: w.metals[g] ?? g }))} onChange={(v) => set("metal", v)} /> : null}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6">
        <p className="text-sm text-mist" aria-live="polite" data-gallery-count={shown.length}>
          {w.count(shown.length)}
        </p>
        {type || setting || metal ? (
          <button type="button" onClick={() => setQuery(new URLSearchParams(), { replace: true })} className="btn-quiet text-mist hover:text-white" data-filter-clear>
            {w.clear}
          </button>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <p className="piece-text mt-10" data-gallery-none>
          {w.none}
        </p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16" data-gallery-pieces>
          {shown.map(({ p }) => (
            <li key={p.slug} data-gallery-piece={p.slug}>
              <Link to={"/vip/from-the-atelier/" + p.slug} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-ink">
                  <PieceThumb piece={p} sizes={"(max-width: 1023px) 46vw, " + frameSizes(0.25, 90)} />
                  {b.find("piece", p.slug) ? <span className="absolute end-3 top-3 size-2.5 rounded-full bg-rose-light" aria-hidden="true" data-piece-saved /> : null}
                </span>
                <span className="title-caps mt-4 block text-[1.0625rem] leading-snug tracking-[0.08em] break-words text-white transition-colors group-hover:text-rose-light">
                  <KeepCase title={p.title}>{keepDot}</KeepCase>
                </span>
                <span className="mt-1 block text-sm text-mist">{w.types[p.type] ?? ""}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PieceRoom({ slug }: { slug: string }) {
  const { t } = useI18n();
  const w = t.privateAtelier.space.gallery;
  const cat = useSpaceCatalogue();
  const [zoom, setZoom] = useState<number | null>(null);
  if (!cat) return <SpaceSkeleton />;
  const piece = cat.localized.pieces.find((p) => p.slug === slug);
  // A piece unknown, or hidden in the admin: back to the creations.
  if (!piece) return <Navigate to="/vip/from-the-atelier" replace />;
  const raw = cat.raw.pieces.find((p) => p.slug === slug) ?? piece;
  const settings = settingsOf(raw);
  const atelier = resolveAtelier(piece.slug, piece.atelier);
  const films = [atelier?.making, atelier?.reveal].filter((f): f is NonNullable<typeof f> => Boolean(f));
  const box = piece.boxSlug ? cat.localized.boxes.find((x) => x.slug === piece.boxSlug) : undefined;
  const also = similarPieces(cat.localized, piece, 4);

  return (
    <article data-space-piece={piece.slug}>
      <div className="wrap pt-8">
        <Link to="/vip/from-the-atelier" className="btn-quiet text-mist hover:text-white" data-gallery-back>
          <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden="true" /> {w.back}
        </Link>
      </div>

      <header className="wrap grid gap-10 pt-8 pb-14 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pb-20">
        <div className="lg:col-span-6">
          <button type="button" onClick={() => setZoom(0)} className="group relative block w-full cursor-zoom-in overflow-hidden bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-light" data-piece-cover aria-label={t.privateAtelier.space.settings.zoom}>
            <span className="block aspect-[4/5] lg:max-h-[78svh]">
              <PieceThumb piece={piece} sizes="(max-width: 1023px) 92vw, 42rem" priority />
            </span>
            <span className="absolute end-4 bottom-4 flex size-11 items-center justify-center rounded-full border border-white/25 bg-ink/70 text-white transition-colors group-hover:border-rose-light group-hover:text-rose-light">
              <ZoomIn className="size-5" aria-hidden="true" />
            </span>
          </button>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-sm font-medium tracking-[0.22em] text-rose-light uppercase">{w.types[piece.type] ?? ""}</p>
          <h1 className="title-caps t-hero mt-3 leading-[1.1] tracking-[0.06em] text-white [text-wrap:balance]" data-piece-name>
            <TitleLines title={piece.title} />
          </h1>
          {piece.line ? <p className="piece-lead mt-5">{piece.line}</p> : null}
          <span aria-hidden="true" className="rule-rose mt-6 block w-16" />
          <div className="mt-8 flex flex-col items-start gap-3">
            <SaveButton kind="piece" refId={piece.slug} />
            {PRIVATE_ONLY ? null : (
              <Link to={"/pieces/" + piece.slug} className="btn-quiet" data-piece-page>
                {w.page} <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Its making, from its real steps (none: nothing shown) */}
      <div className="border-t border-white/10" data-piece-story>
        <MakingSteps piece={piece} boxImage={box?.images[0]} title={w.story} id="space-making-title" />
      </div>

      {films.length > 0 ? (
        <section className="wrap border-t border-white/10 py-14 lg:py-20" aria-labelledby="space-films-title" data-piece-films>
          <h2 id="space-films-title" className="title-caps t-title tracking-[0.12em]">
            {w.films}
          </h2>
          <div className={"mt-10 grid gap-8 " + (films.length > 1 ? "lg:grid-cols-2" : "lg:max-w-3xl")}>
            {films.map((f) => (
              // Never playing by itself, never a sound unasked; its sharpest frame as its image.
              <video
                key={f.src}
                controls
                playsInline
                preload="none"
                poster={f.posters[f.poster] ?? f.posters[0]}
                className="w-full bg-ink"
                style={{ aspectRatio: f.width + " / " + f.height, maxHeight: "78svh" }}
                data-piece-film
              >
                <source src={f.mobile} type="video/mp4" media="(max-width: 767px)" />
                <source src={f.src} type="video/mp4" />
              </video>
            ))}
          </div>
        </section>
      ) : null}

      {settings.length > 0 ? (
        <section className="wrap border-t border-white/10 py-14" aria-labelledby="space-piece-settings" data-piece-settings>
          <h2 id="space-piece-settings" className="title-caps t-title tracking-[0.12em]">
            {w.settings}
          </h2>
          <ul className="mt-8 flex flex-wrap gap-3">
            {settings.map((s) => (
              <li key={s.slug}>
                <Link to={spaceSettingHref(s)} className="inline-flex min-h-12 items-center gap-2 border border-white/15 px-5 text-base text-white transition-colors hover:border-rose-light hover:text-rose-light" data-piece-setting={s.slug}>
                  {s.name} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* The finished piece */}
      {piece.gallery.length > 0 ? (
        <section className="wrap border-t border-white/10 py-14 lg:py-20" aria-labelledby="space-finished-title" data-piece-finished>
          <h2 id="space-finished-title" className="title-caps t-title tracking-[0.12em]">
            {t.films.pieceSection}
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {piece.gallery
              .filter((m) => m.type === "image")
              .slice(0, 4)
              .map((m) => (
                <li key={m.src} className="aspect-[4/5] overflow-hidden bg-ink">
                  <MediaView item={m} fit="cover" sizes={"(max-width: 1023px) 46vw, " + frameSizes(0.25, 90)} frame={4 / 5} />
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      {also.length > 0 ? (
        <section className="wrap border-t border-white/10 py-14 lg:py-20" aria-labelledby="space-also-title" data-piece-also>
          <h2 id="space-also-title" className="title-caps t-title tracking-[0.12em]">
            {w.alsoLike}
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {also.map((p: Piece) => (
              <li key={p.slug}>
                <Link to={"/vip/from-the-atelier/" + p.slug} className="group block" data-also={p.slug}>
                  <span className="relative block aspect-[4/5] overflow-hidden bg-ink">
                    <PieceThumb piece={p} sizes={"(max-width: 1023px) 46vw, " + frameSizes(0.25, 90)} />
                  </span>
                  <span className="title-caps mt-4 block text-[1.0625rem] leading-snug tracking-[0.08em] break-words text-white transition-colors group-hover:text-rose-light">
                    <KeepCase title={p.title}>{keepDot}</KeepCase>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {zoom !== null ? <Lightbox items={[piece.cover, ...piece.gallery.filter((m) => m.type === "image")]} index={zoom} onIndex={setZoom} onClose={() => setZoom(null)} /> : null}
    </article>
  );
}
