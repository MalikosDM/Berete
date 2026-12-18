/*
 * From the Atelier, inside the client space (/vip/from-the-atelier, /vip/from-the-atelier/<piece>, 15/12/2026): the published
 * creations of the house (a piece hidden in the admin is hidden here too), each told by its making from its real steps
 * (src/data/making.ts: the sketch, the metal, the setting, the polishing…, only those it has), its films (making-of, finished
 * piece), its settings, then the finished piece. Filters by type, setting technique and metal (the metal as the house wrote
 * it, never guessed). « You may also like ». Real photos only, never an image made by a machine.
 */
import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight, ExternalLink, Play, ZoomIn } from "lucide-react";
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
import "@/styles/space-1812.css";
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
 * A row of filters: one line that scrolls sideways at every size (18/12/2026), a fade on the side where there is more, the chip
 * chosen kept in view; soft pills, the chosen one in champagne.
 */
function Chips<T extends string>({ label, value, options, onChange, name }: { label: string; value: T | ""; options: { id: T; label: string }[]; onChange: (v: T | "") => void; name: string }) {
  const { t } = useI18n();
  const all = t.privateAtelier.space.gallery.all;
  const row = useScrollRow<HTMLDivElement>('[aria-checked="true"]', value);
  const chip = (on: boolean) =>
    "min-h-11 shrink-0 rounded-full px-4 text-[0.9375rem] whitespace-nowrap transition-colors " +
    (on ? "bg-[var(--champagne)] font-medium text-ink" : "bg-white/[0.05] text-bone hover:bg-white/[0.09] hover:text-white");
  return (
    <div role="radiogroup" aria-label={label} className="grid min-w-0 gap-2 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-center sm:gap-4" data-filter={name}>
      <span className="sp-label shrink-0">{label}</span>
      <div ref={row} className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 py-0.5" data-filter-row>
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
    // A piece with no photo is not shown (never an empty card).
    return cat.localized.pieces
      .filter((p) => Boolean(p.cover?.src) || p.gallery.length > 0)
      .map((p) => {
        const raw = cat.raw.pieces.find((x) => x.slug === p.slug) ?? p;
        const a = resolveAtelier(p.slug, p.atelier);
        return { p, settings: settingsOf(raw).map((s) => s.slug), golds: goldsOf(raw), film: Boolean(a?.making || a?.reveal) };
      });
  }, [cat]);
  if (!cat || !facts) return <SpaceSkeleton />;
  const types = PIECE_TYPES.filter((ty) => facts.some((f) => f.p.type === ty));
  const settings = SETTINGS.filter((s) => facts.some((f) => f.settings.includes(s.slug)));
  const golds = GOLDS.filter((g) => facts.some((f) => f.golds.includes(g)));
  const shown = facts.filter((f) => (!type || f.p.type === type) && (!setting || f.settings.includes(setting)) && (!metal || f.golds.includes(metal)));

  return (
    <section className="wrap pt-6 lg:pt-10" data-space-gallery aria-labelledby="space-gallery-title">
      <p className="sp-label">{t.privateAtelier.eyebrow}</p>
      <h1 id="space-gallery-title" className="sp-title mt-2">
        {t.privateAtelier.space.nav.atelier}
      </h1>
      <p className="sp-text mt-3 max-w-2xl">{w.intro}</p>

      <div className="sp-card mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 lg:mt-10 lg:px-7" data-gallery-filters>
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
        <p className="sp-text mt-10" data-gallery-none>
          {w.none}
        </p>
      ) : (
        // An editorial feed of large images: the first piece across the page, then two by two (one by one on a phone).
        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:gap-8" data-gallery-pieces>
          {shown.map(({ p, film }, i) => {
            const lead = i === 0 && shown.length > 2;
            const image = (
              <span className="relative block aspect-[4/5] overflow-hidden">
                <span className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-[1.03]">
                  <PieceThumb piece={p} sizes={"(max-width: 767px) 92vw, " + frameSizes(0.5, 32)} />
                </span>
                {lead ? null : <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(10_7_5/0.9),transparent)]" aria-hidden="true" />}
                {film ? (
                  <span className="sp-float absolute start-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-white" data-gallery-film>
                    <Play className="size-3.5 text-[var(--champagne)]" aria-hidden="true" /> {w.film}
                  </span>
                ) : null}
                {b.find("piece", p.slug) ? <span className="absolute end-4 top-4 size-3 rounded-full bg-[var(--champagne)]" aria-hidden="true" data-piece-saved /> : null}
              </span>
            );
            const name = (
              <span className={"mt-1 block font-display leading-tight text-white transition-colors group-hover:text-[var(--champagne)] " + (lead ? "text-[2rem] sm:text-[2.75rem]" : "text-[1.75rem]")}>
                <KeepCase title={p.title}>{keepDot}</KeepCase>
              </span>
            );
            return (
              <li key={p.slug} className={lead ? "md:col-span-2" : ""} data-gallery-piece={p.slug} data-gallery-lead={lead ? "true" : undefined}>
                <Link to={"/vip/from-the-atelier/" + p.slug} className={"group block overflow-hidden rounded-[28px] bg-[var(--sp-raise)] shadow-[var(--sp-shadow)] " + (lead ? "md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] md:items-center" : "relative")}>
                  {image}
                  {lead ? (
                    // The first creation told like the opening of a magazine: its image, then its name and its line beside it.
                    <span className="block p-6 sm:p-10">
                      <span className="block text-sm text-bone">{w.types[p.type] ?? ""}</span>
                      {name}
                      {p.line ? <span className="mt-4 block max-w-md font-display text-xl leading-snug text-bone">{p.line}</span> : null}
                      <span className="btn-quiet mt-8">
                        {w.story} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                      </span>
                    </span>
                  ) : (
                    <span className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                      <span className="block text-sm text-bone">{w.types[p.type] ?? ""}</span>
                      {name}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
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
