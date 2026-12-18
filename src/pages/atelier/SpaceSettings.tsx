/*
 * The Art of Setting inside the client space (/vip/art-of-setting, /vip/art-of-setting/<technique>, 15/12/2026). The twelve
 * techniques of the house (src/data/artOfSetting.ts): their official names never translated, Yoni's sentences word for word,
 * the real macro of each (opened full screen, with the loupe), then « CREATIONS FEATURING THIS SETTING », each creation
 * opened in From the Atelier. « I'd love this for my piece »: the technique on the Inspiration Board and, for a commission,
 * a message in its thread with the macro (« The client would like to explore the Phantom Setting for this piece »).
 */
import { useState } from "react";
import { useParams } from "react-router";
import { ArrowLeft, ArrowRight, Heart, ZoomIn } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import { MediaView } from "@/components/Media";
import PieceThumb from "@/components/PieceThumb";
import { ALL_SETTINGS, ART_OF_SETTING_TITLE, CREATIONS_FEATURING, EXPLORE_CREATION, SETTINGS, creationsFeaturing, macroOf, settingBySlug, type Setting } from "@/data/artOfSetting";
import { defaultCatalogue } from "@/data/catalogue";
import type { Piece } from "@/data/types";
import { Link, Navigate, useContentText, useI18n } from "@/i18n";
import { KeepCase, keepDot } from "@/lib/pieceName";
import { frameSizes } from "@/lib/responsive";
import { exploreSetting, useSpaceCatalogue } from "@/lib/space";
import { BoardProvider, useBoard } from "@/components/atelier/space/Board";
import { SpaceGate, SpaceSkeleton, useSpace } from "@/components/atelier/space/Shell";
import { Msg, Spinner } from "@/components/atelier/ui";
import "@/styles/space-1812.css";

export const spaceSettingHref = (s: Pick<Setting, "slug">) => "/vip/art-of-setting/" + s.slug;

export default function SpaceSettingsPage() {
  const { setting } = useParams();
  return (
    <SpaceGate area="settings">
      <BoardProvider>{setting ? <SettingRoom slug={setting} /> : <SettingsGrid />}</BoardProvider>
    </SpaceGate>
  );
}

/** The macro of a technique among the photos of the pieces (as the public page finds it). */
function useMacros(): ((s: Setting) => ReturnType<typeof macroOf>) | null {
  const cat = useSpaceCatalogue();
  if (!cat) return null;
  return (s) => macroOf(s, [...cat.localized.pieces, ...defaultCatalogue.pieces]);
}

function SettingsGrid() {
  const { t } = useI18n();
  const tc = useContentText();
  const w = t.privateAtelier.space;
  const macro = useMacros();
  const b = useBoard();
  if (!macro) return <SpaceSkeleton />;
  return (
    <section className="wrap pt-6 lg:pt-12" data-space-settings aria-labelledby="space-settings-title">
      <p className="sp-label">{t.privateAtelier.eyebrow}</p>
      <h1 id="space-settings-title" className="sp-title mt-2">
        {tc(ART_OF_SETTING_TITLE)}
      </h1>
      <p className="sp-text mt-3 max-w-2xl">{w.settings.intro}</p>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14" data-settings-gallery>
        {SETTINGS.map((s, i) => {
          const m = macro(s);
          const saved = Boolean(b.find("setting", s.slug));
          return (
            <li key={s.slug} data-setting-card={s.slug}>
              <Link to={spaceSettingHref(s)} className="group block" data-setting-open={s.slug}>
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-[var(--sp-raise)] shadow-[var(--sp-shadow)] transition-transform duration-500 group-hover:-translate-y-0.5">
                  {m ? <MediaView item={m} alt={s.name} fit="cover" sizes="(max-width: 1023px) 46vw, (max-width: 1919px) 24vw, 420px" frame={4 / 5} /> : null}
                  {saved ? (
                    <span className="sp-float absolute end-3 top-3 flex size-9 items-center justify-center rounded-full text-[var(--champagne)]" data-setting-saved>
                      <Heart className="size-4 fill-current" aria-hidden="true" />
                      <span className="sr-only">{w.inspiration.saved}</span>
                    </span>
                  ) : null}
                </span>
                <span className="mt-4 block text-sm font-medium tracking-[0.22em] text-mist">{String(i + 1).padStart(2, "0")}</span>
                <span className="title-caps mt-1 block text-lg leading-snug tracking-[0.1em] text-white transition-colors group-hover:text-[var(--champagne)]">{s.name}</span>
                {s.conventional ? <span className="mt-1 block font-display text-lg leading-snug italic text-bone">{tc(s.conventional)}</span> : null}
                <span className="mt-2 block text-base leading-relaxed text-bone">{tc(s.text)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SettingRoom({ slug }: { slug: string }) {
  const { t } = useI18n();
  const tc = useContentText();
  const w = t.privateAtelier.space;
  const cat = useSpaceCatalogue();
  const macro = useMacros();
  const [zoom, setZoom] = useState(false);
  const setting = settingBySlug(slug);
  if (!setting) return <Navigate to="/vip/art-of-setting" replace />;
  if (!cat || !macro) return <SpaceSkeleton />;
  const m = macro(setting);
  const ratio = m?.width && m.height ? m.width / m.height : 4 / 5;
  const index = SETTINGS.indexOf(setting);
  const prev = SETTINGS[(index - 1 + SETTINGS.length) % SETTINGS.length]!;
  const next = SETTINGS[(index + 1) % SETTINGS.length]!;
  // Its creations by their techniques as written (English), shown in the language of the page; published only.
  const pieces = creationsFeaturing(setting, cat.raw.pieces)
    .map((p) => cat.localized.pieces.find((x) => x.slug === p.slug))
    .filter((p): p is Piece => Boolean(p));

  return (
    <article data-space-setting={setting.slug}>
      <div className="wrap pt-4 lg:pt-8">
        <Link to="/vip/art-of-setting" className="btn-quiet text-mist hover:text-white" data-all-settings>
          <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden="true" /> {tc(ART_OF_SETTING_TITLE)}
        </Link>
      </div>
      <header className="wrap grid gap-8 pt-4 pb-14 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pt-8 lg:pb-20">
        <div className="lg:col-span-6">
          {m ? (
            // The macro whole in its frame, at its own proportions, never taller than the screen (16/12/2026: it was cut at the side);
            // the magnifier inside the frame.
            <button
              type="button"
              onClick={() => setZoom(true)}
              className="group relative mx-auto block w-full cursor-zoom-in overflow-hidden rounded-[28px] bg-[var(--sp-raise)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--champagne)]"
              style={{ aspectRatio: String(ratio), maxWidth: "min(100%, calc((100svh - 15rem) * " + ratio.toFixed(4) + "))" }}
              aria-label={w.settings.zoom}
              data-setting-macro
            >
              <span className="absolute inset-0 block">
                <MediaView item={m} alt={setting.name} fit="contain" sizes="(max-width: 1023px) 92vw, 42rem" frame={ratio} priority />
              </span>
              <span className="absolute end-3 bottom-3 flex size-11 items-center justify-center rounded-full border border-white/25 bg-ink/70 text-white transition-colors group-hover:border-rose-light group-hover:text-rose-light" data-setting-zoom>
                <ZoomIn className="size-5" aria-hidden="true" />
              </span>
            </button>
          ) : null}
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-sm font-medium tracking-[0.22em] text-rose-light">{String(index + 1).padStart(2, "0")}</p>
          <h1 className="title-caps t-hero mt-2 leading-[1.1] tracking-[0.08em] text-white [text-wrap:balance]" data-setting-name>
            {setting.name}
          </h1>
          {setting.conventional ? <p className="mt-4 font-display text-[1.375rem] leading-snug italic text-bone lg:text-[1.5rem]">{tc(setting.conventional)}</p> : null}
          <span aria-hidden="true" className="rule-rose mt-6 block w-16" />
          <p className="piece-text mt-6 max-w-md" data-setting-text>
            {tc(setting.text)}
          </p>
          <Love setting={setting} />
        </div>
      </header>

      {pieces.length > 0 ? (
        <section aria-labelledby="featuring-title" className="wrap border-t border-white/10 py-14 lg:py-20" data-setting-creations>
          <h2 id="featuring-title" className="title-caps t-title tracking-[0.12em]">
            {tc(CREATIONS_FEATURING)}
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {pieces.map((p) => (
              <li key={p.slug} data-setting-creation={p.slug}>
                <Link to={"/vip/from-the-atelier/" + p.slug} className="group block">
                  <span className="relative block aspect-[4/5] overflow-hidden bg-ink">
                    <PieceThumb piece={p} sizes={"(max-width: 1023px) 46vw, " + frameSizes(0.25, 90)} />
                  </span>
                  <span className="title-caps mt-4 block text-[1.0625rem] leading-snug tracking-[0.08em] break-words text-white transition-colors group-hover:text-rose-light">
                    <KeepCase title={p.title}>{keepDot}</KeepCase>
                  </span>
                  {/* Two columns on a phone: less padding and no arrow there, so the words take two lines, never three. */}
                  <span className="btn-quiet mt-2 group-hover:text-white max-sm:text-center">
                    {tc(EXPLORE_CREATION)} <ArrowRight className="size-3.5 max-sm:hidden rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className="wrap flex flex-col items-stretch gap-4 border-t border-white/10 py-12 sm:flex-row sm:items-center sm:justify-between" aria-label={tc(ART_OF_SETTING_TITLE)}>
        <Link to={spaceSettingHref(prev)} className="btn-quiet" data-setting-prev={prev.slug}>
          <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" /> {prev.name}
        </Link>
        <Link to="/vip/art-of-setting" className="btn-quiet justify-center">
          {tc(ALL_SETTINGS)}
        </Link>
        <Link to={spaceSettingHref(next)} className="btn-quiet sm:justify-end" data-setting-next={next.slug}>
          {next.name} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </nav>

      {zoom && m ? <Lightbox items={[m]} index={0} onIndex={() => undefined} onClose={() => setZoom(false)} /> : null}
    </article>
  );
}

/**
 * « I'd love this for my piece »: the technique saved on the Inspiration Board; with a commission under way, the client
 * chooses it (or the board only) and the house reads it in the messages of that commission, with the macro.
 */
function Love({ setting }: { setting: Setting }) {
  const { t } = useI18n();
  const w = t.privateAtelier.space;
  const { me } = useSpace();
  const b = useBoard();
  const [choosing, setChoosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"posted" | "loved" | "error" | null>(null);
  if (!b.on) return null;
  const projects = me.projects;

  const go = async (projectId: string | null) => {
    setBusy(true);
    setDone(null);
    const a = await exploreSetting(setting.slug, projectId);
    setBusy(false);
    setChoosing(false);
    if (a.state !== "ok") return setDone("error");
    b.set(a.items);
    setDone(a.posted ? "posted" : "loved");
  };

  return (
    <div className="mt-10" data-love={setting.slug}>
      {!choosing ? (
        <button type="button" onClick={() => (projects.length > 0 ? setChoosing(true) : void go(null))} disabled={busy} className="btn-primary w-full sm:w-auto disabled:opacity-60" data-love-open>
          {busy ? <Spinner /> : <Heart className="size-4" aria-hidden="true" />} {w.settings.love}
        </button>
      ) : (
        <fieldset className="grid gap-3 border border-white/15 p-5" data-love-choose>
          <legend className="px-2 text-sm font-medium tracking-[0.18em] text-rose-light uppercase">{w.settings.forWhich}</legend>
          {projects.map((pr) => (
            <button key={pr.id} type="button" onClick={() => void go(pr.id)} disabled={busy} className="flex min-h-12 items-center justify-between gap-4 border border-white/15 px-4 text-start text-base text-white transition-colors hover:border-rose-light disabled:opacity-60" data-love-project={pr.id}>
              <span className="min-w-0 truncate" dir="auto">
                {pr.title}
              </span>
              <ArrowRight className="size-4 shrink-0 text-rose-light rtl:-scale-x-100" aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={() => void go(null)} disabled={busy} className="btn-quiet justify-self-start disabled:opacity-60" data-love-board-only>
            {w.settings.boardOnly}
          </button>
        </fieldset>
      )}
      {done === "posted" || done === "loved" ? (
        <Msg tone="ok" className="mt-4">
          <span data-love-done={done}>{done === "posted" ? w.settings.posted : w.settings.loved}</span>
        </Msg>
      ) : done === "error" ? (
        <Msg tone="error" className="mt-4">
          {t.privateAtelier.error}
        </Msg>
      ) : null}
    </div>
  );
}
