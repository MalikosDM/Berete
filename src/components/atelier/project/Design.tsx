/*
 * The design of a commission (data-project-section="design", tab /vip/project/<id>/design, 15/12/2026). The versions Berete
 * published in a timeline (« Design v3 · 12 Dec 2026 », what changed); the 3D of the version chosen, full frame: turn, zoom,
 * a double tap frames it again, « View in your space » only when the device can; the metals and the stones limited to those
 * Berete allows for this project (at the foot of the jewel; since 16/12/2026 no background nor lighting to choose: those Berete
 * set), a soft fade from one choice to the next; « Save this view » (the image of the jewel as the
 * client sees it, the BRT monogram in a corner). Two versions compared: side by side or one over the other with a slider,
 * turning together (the last one touched leads). A change asked on a version: a comment, a rose-gold marker placed on the 3D;
 * the markers stay on the jewel with the answer of the house. « APPROVE FINAL DESIGN » on the latest version only, after a
 * confirmation that names it, recorded with its date.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { Check, Crosshair, Download, GitCompareArrows, SlidersHorizontal, X } from "lucide-react";
import brand from "@/data/brand.generated.json" with { type: "json" };
import { METALS, type MetalId, type PublicModel } from "@/data/models";
import { useI18n } from "@/i18n";
import { approveDesign, day, requestChange, type Point, type Project, type Version } from "@/lib/atelier";
import { Detail3D, Jewel3D, type ViewerHandle } from "@/viewer";
import { ConfirmDialog, Msg, Spinner, labelClass } from "../ui";

/** The stones Berete may allow (admin: the checkboxes of the project), each as a material of the 3D library. */
const STONE_MATERIAL: Record<string, string> = {
  white: "gem/diamond",
  yellow: "gem/diamond-yellow",
  pink: "gem/diamond-pink",
  champagne: "gem/diamond-champagne",
  black: "gem/diamond-black",
  blue: "gem/sapphire-blue",
  red: "gem/ruby",
  green: "gem/emerald",
};

type Request = Project["requests"][number];

/** The version chosen to be seen: the one picked, else the latest published, else the first. */
export function versionOf(p: Project, chosen: string | null): Version | null {
  return p.versions.find((v) => v.id === chosen) ?? p.versions.find((v) => v.id === p.latestVersionId) ?? p.versions[0] ?? null;
}

const versionWords = (w: { versionLabel: (n: number, date: string) => string }, intl: string) => (v: Pick<Version, "number" | "publishedAt">) => w.versionLabel(v.number, day(v.publishedAt, intl, "short"));

/**
 * The piece at the top of the commission (19/12/2026, direction B): the 3D of the version chosen, large, alone in its light; its
 * settings behind one button, « Customise », at the top of its zone: the views, the metals and the stones Berete allows (at the
 * foot of the jewel), « View in your space » when the device can, « Compare two versions » (two versions or more) and « Save this
 * view ». The only 3D the page loads with it (the markers of the requests and the comparison come when he asks for them).
 */
export function Stage({ p, version }: { p: Project; version: Version | null }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.design;
  const c = t.privateAtelier.commission;
  const [comparing, setComparing] = useState(false);
  const [custom, setCustom] = useState(false);
  // The foot of the buttons laid over the top of the 3D (« Customise »…): once the choices are open, the jewel is framed under them.
  const tools = useRef<HTMLDivElement>(null);
  const [toolsFoot, setToolsFoot] = useState(0);
  useEffect(() => {
    const el = tools.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const measure = () => setToolsFoot(el.offsetTop + el.offsetHeight + 6);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);
  const main = useRef<ViewerHandle>(null);
  const model = version?.model ?? null;
  const shown = useMemo(() => (model ? limitModel(model, p.allowedMetals, p.allowedStones) : null), [model, p.allowedMetals, p.allowedStones]);
  const label = versionWords(w, intl);

  if (!version) {
    return (
      <div className="commission-stage flex min-h-64 items-center justify-center px-6 py-16 text-center" data-stage-empty>
        <p className="sp-text max-w-md">{w.none}</p>
      </div>
    );
  }
  return (
    <div className="relative" data-stage={version.number} data-customise={custom || comparing ? "open" : "closed"}>
      {comparing ? (
        <div className="sp-fade px-4 pt-20 pb-4 sm:px-6">
          <Compare p={p} first={version} label={label} />
        </div>
      ) : (
        <div className="commission-stage" data-version-viewer={version.number}>
          {shown ? (
            <div className="relative" data-client-3d>
              <Jewel3D key={version.id} ref={main} model={shown} words={t.viewer} bare client chipsOver choicesOpen={custom} fill={STAGE_SHARE} reserveTop={custom ? toolsFoot : 0} recenter crossfade freeStones={false} eager className="h-full" />
            </div>
          ) : (
            <div className="flex min-h-64 items-center justify-center px-6 py-16 text-center" data-client-3d-preparing>
              <p className="sp-text">{w.preparing}</p>
            </div>
          )}
        </div>
      )}
      {/* At the top of the zone: « Customise » (and, once open, the version shown, the comparison and the saved view). */}
      <div ref={tools} className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4" data-stage-tools>
        {custom || comparing ? (
          <p className="sp-fade pointer-events-auto min-w-0 truncate rounded-full bg-[rgb(20_15_12/0.6)] px-4 py-2.5 text-base text-bone backdrop-blur-md max-lg:hidden" data-client-3d-foot>
            {label(version)}
            {version.approved ? (
              <span className="ms-2 inline-flex items-center gap-1 text-white">
                <Check className="size-4" aria-hidden="true" /> {w.approvedTag}
              </span>
            ) : null}
          </p>
        ) : (
          <span />
        )}
        <div className="pointer-events-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
          {(custom || comparing) && p.versions.length > 1 ? (
            <button type="button" onClick={() => setComparing((x) => !x)} aria-pressed={comparing} data-compare className="stage-pill sp-fade">
              {comparing ? <X className="size-4" aria-hidden="true" /> : <GitCompareArrows className="size-4" aria-hidden="true" />} <span className="max-sm:sr-only">{comparing ? c.closeCompare : c.compare}</span>
            </button>
          ) : null}
          {custom && !comparing && shown ? <SaveView viewer={main} name={p.title} version={version.number} /> : null}
          {comparing ? null : (
            <button type="button" onClick={() => setCustom((x) => !x)} aria-expanded={custom} className="stage-pill" data-customise-open>
              {custom ? <X className="size-4" aria-hidden="true" /> : <SlidersHorizontal className="size-[1.125rem]" aria-hidden="true" />} {c.customise}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** The share of its zone the sphere round the jewel fills on the commission page: the piece large, never cut when it turns. */
const STAGE_SHARE = 0.98;

/** « Approve the final design »: the confirmation that names the version, then its approval (recorded with its date). */
export function ApproveDialog({ p, onDone, onOut, onClose }: { p: Project; onDone: () => Promise<void>; onOut: () => void; onClose: () => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.design;
  const latest = p.versions.find((v) => v.id === p.latestVersionId) ?? null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!latest) return null;
  const approve = async () => {
    setBusy(true);
    setError("");
    const a = await approveDesign(p.id, latest.id);
    setBusy(false);
    if (a.state === "out") return onOut();
    if (a.state !== "ok") {
      setError(t.privateAtelier.error);
      return;
    }
    onClose();
    await onDone();
  };
  return (
    <ConfirmDialog kind="approve-design" title={w.confirmTitle} yes={w.confirmYes} busy={busy} onYes={() => void approve()} onNo={onClose}>
      <p>{w.confirmBody(versionWords(w, intl)(latest))}</p>
      {error ? <Msg tone="error" className="mt-4">{error}</Msg> : null}
    </ConfirmDialog>
  );
}

/**
 * The design, further down the page: the versions in a band of cards (each its image, the approved one marked); the version
 * chosen there is the one shown at the top. What changed in it, its approval (on the latest only), a change asked with a marker
 * placed on the 3D, and his requests with the answers of the house.
 */
export function DesignSection({ p, chosen, onChoose, onChanged, onOut }: { p: Project; chosen: string | null; onChoose: (id: string) => void; onChanged: () => Promise<void>; onOut: () => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.design;
  const s = t.privateAtelier.space.design;
  const c = t.privateAtelier.commission;
  const selected = versionOf(p, chosen);
  const [confirm, setConfirm] = useState(false);
  const label = versionWords(w, intl);
  const approvedVersion = p.approval ? p.versions.find((v) => v.id === p.approval!.versionId) : null;
  const isLatest = Boolean(selected && selected.id === p.latestVersionId);
  const canApprove = Boolean(selected && isLatest && !selected.approved && !p.approval);

  return (
    <section id="design" data-project-section="design" className="scroll-mt-24" aria-labelledby="design-title">
      <h2 id="design-title" className="sp-h2">
        {c.sections.design}
      </h2>

      {p.versions.length === 0 || !selected ? (
        <p className="sp-text mt-4 max-w-2xl">{w.none}</p>
      ) : (
        <>
          {p.approval ? (
            <p className="sp-soft mt-5 flex items-start gap-3 px-5 py-4 text-base text-white" data-design-approved data-version-approved={p.approval.number ?? undefined}>
              <Check className="mt-0.5 size-5 shrink-0 text-[var(--champagne)]" aria-hidden="true" />
              {w.approved(approvedVersion ? label(approvedVersion) : w.versionLabel(p.approval.number ?? 0, ""), day(p.approval.at, intl))}
            </p>
          ) : null}

          <Versions p={p} selected={selected} label={label} onChoose={onChoose} />

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="sp-card p-5 sm:p-6">
              <h3 className="font-display text-2xl text-white">{label(selected)}</h3>
              {selected.changes.trim() ? (
                <>
                  <p className="sp-label mt-4">{w.changes}</p>
                  <p className="sp-text mt-2 whitespace-pre-line" dir="auto" data-version-changes>
                    {selected.changes}
                  </p>
                </>
              ) : null}
              {canApprove ? (
                <button type="button" onClick={() => setConfirm(true)} data-approve-design className="btn-line mt-6 w-full sm:w-auto">
                  <Check className="size-4" aria-hidden="true" /> {w.approve}
                </button>
              ) : !p.approval && !isLatest ? (
                <p className="mt-6 text-sm text-mist" data-approve-latest-only>
                  {s.onlyLatest}
                </p>
              ) : null}
            </div>
            <div className="sp-card p-5 sm:p-6">
              <ChangeRequest p={p} version={selected} versionLabel={label(selected)} onChanged={onChanged} onOut={onOut} />
            </div>
          </div>

          <Requests p={p} selected={selected} />
        </>
      )}

      {confirm ? <ApproveDialog p={p} onDone={onChanged} onOut={onOut} onClose={() => setConfirm(false)} /> : null}
    </section>
  );
}

/**
 * The model as this client may see it: only the metals Berete allows for this project (when he chose some), and the stones as
 * one group of chips offering only the stones he allows (none checked: no stone choice at all). The jeweller's own stone groups
 * give way to it; his metal groups keep only the metals allowed.
 */
export function limitModel(model: PublicModel, allowedMetals: string[], allowedStones: string[]): PublicModel {
  const metals = allowedMetals.filter((m): m is MetalId => (METALS as readonly string[]).includes(m));
  const layers = model.settings.layers ?? {};
  const stoneLayers = Object.keys(layers).filter((name) => layers[name]?.role === "diamond" || layers[name]?.role === "stone");
  const options = allowedStones.map((id) => STONE_MATERIAL[id]).filter((m): m is string => Boolean(m)).map((material) => ({ material, label: "" }));
  const configurators = (model.settings.configurators ?? [])
    .filter((cfg) => !cfg.options.some((o) => o.material.startsWith("gem/")))
    .map((cfg) => ({ ...cfg, options: metals.length === 0 ? cfg.options : cfg.options.filter((o) => !o.material.startsWith("metal/") || metals.includes(o.material.split("/")[1] as MetalId)) }))
    .filter((cfg) => cfg.options.length > 0);
  if (stoneLayers.length > 0 && options.length > 0) configurators.push({ id: "berete-stones", label: "", layers: stoneLayers, options });
  return {
    ...model,
    settings: {
      ...model.settings,
      ...(metals.length > 0 ? { metals } : {}),
      configurators,
      viewer: { ...model.settings.viewer, configurator: true },
    },
  };
}

function Placeholder({ text }: { text: string }) {
  return (
    <div className="flex aspect-[4/5] w-full items-center justify-center rounded-[1.375rem] bg-white/[0.03] px-6 text-center sm:aspect-[16/9]">
      <p className="text-base text-bone">{text}</p>
    </div>
  );
}

/** The versions as a band of cards, oldest to newest (the newest in view): its image, its date, what changed, its tags. */
function Versions({ p, selected, label, onChoose }: { p: Project; selected: Version; label: (v: Version) => string; onChoose: (id: string) => void }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.design;
  const s = t.privateAtelier.space.design;
  const ordered = useMemo(() => [...p.versions].sort((a, b) => a.number - b.number), [p.versions]);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // The newest version in view (the band scrolls sideways when there are many).
    const el = list.current;
    if (el) el.scrollLeft = document.documentElement.dir === "rtl" ? -el.scrollWidth : el.scrollWidth;
  }, [ordered.length]);
  return (
    <div className="mt-6" data-version-timeline>
      <h3 className="sp-label">{s.timeline}</h3>
      <ol ref={list} className="mt-4 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none]" role="list">
        {ordered.map((v) => {
          const on = v.id === selected.id;
          const latest = v.id === p.latestVersionId;
          return (
            <li key={v.id} className="snap-start">
              <button
                type="button"
                onClick={() => onChoose(v.id)}
                aria-pressed={on}
                data-version={v.number}
                data-approved={v.approved ? "true" : undefined}
                data-latest={latest ? "true" : undefined}
                className={"group flex w-60 flex-col overflow-hidden rounded-[1.375rem] text-start transition-[background-color,box-shadow] duration-300 sm:w-64 " + (on ? "bg-[var(--sp-raise-2)] shadow-[0_0_0_2px_color-mix(in_srgb,var(--champagne)_70%,transparent)]" : "bg-[var(--sp-raise)] hover:bg-[var(--sp-raise-2)]")}
              >
                <span className="relative block aspect-[4/3] w-full bg-[radial-gradient(70%_70%_at_50%_45%,rgb(255_240_228/0.07),transparent_70%)]">
                  {v.model?.poster ? <img src={v.model.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-3 mix-blend-lighten" data-version-thumb /> : null}
                  {v.approved ? (
                    <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-sm" data-version-approved-tag>
                      <Check className="size-3" aria-hidden="true" /> {w.approvedTag}
                    </span>
                  ) : latest ? (
                    <span className="absolute start-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold tracking-[0.14em] text-[var(--champagne)] uppercase backdrop-blur-sm">{w.latest}</span>
                  ) : null}
                </span>
                <span className="flex flex-1 flex-col gap-1 px-4 pt-3 pb-4">
                  <span className="text-base font-semibold text-white">{w.versionLabel(v.number, "")}</span>
                  <span className="text-sm text-mist">{day(v.publishedAt, intl)}</span>
                  {v.changes.trim() ? (
                    <span className="mt-1 line-clamp-2 text-sm text-bone" dir="auto">
                      {v.changes}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <span className="sr-only" aria-live="polite">
        {label(selected)}
      </span>
    </div>
  );
}

/** « Save this view »: the jewel as it is seen now, on the black of the house, the BRT monogram in a corner; a PNG. */
export function SaveView({ viewer, name, version }: { viewer: RefObject<ViewerHandle | null>; name: string; version: number }) {
  const { t } = useI18n();
  const s = t.privateAtelier.space.design;
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const src = viewer.current?.capture();
    if (!src) return;
    setBusy(true);
    try {
      const blob = await watermarked(src);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "berete-" + slug(name) + "-v" + version + ".png";
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={() => void save()} disabled={busy} aria-label={s.saveView} className="stage-pill sp-fade disabled:opacity-60" data-save-view>
      {busy ? <Spinner /> : <Download className="size-4" aria-hidden="true" />} <span className="max-sm:sr-only">{busy ? s.saving : s.saveView}</span>
    </button>
  );
}

function slug(text: string): string {
  return (
    text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "design"
  );
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function watermarked(src: string): Promise<Blob | null> {
  const [shot, mark] = await Promise.all([loadImage(src), loadImage(brand.monogram.src)]);
  if (!shot) return null;
  const canvas = document.createElement("canvas");
  canvas.width = shot.naturalWidth;
  canvas.height = shot.naturalHeight;
  const g = canvas.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#0a0a0a";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(shot, 0, 0);
  if (mark) {
    const width = Math.round(Math.min(canvas.width, canvas.height) * 0.11);
    const height = Math.round(width / brand.monogram.ratio);
    const margin = Math.round(width * 0.35);
    g.globalAlpha = 0.7;
    g.drawImage(mark, canvas.width - width - margin, canvas.height - height - margin, width, height);
    g.globalAlpha = 1;
  }
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

/** A rounded mark of a camera place, to tell when it moved (and for the tests: the two compared views alike). */
function viewKey(v: { position: number[]; target: number[] } | null): string {
  return v ? [...v.position, ...v.target].map((n) => n.toFixed(4)).join(",") : "";
}

/**
 * Two viewers turning together: the one touched last leads, each frame the other is put where it looks. The two camera
 * places are written on the frame (data-view-a, data-view-b) a few times a second.
 */
function useSync(a: RefObject<ViewerHandle | null>, b: RefObject<ViewerHandle | null>, frame: RefObject<HTMLDivElement | null>, key: string) {
  const leader = useRef<0 | 1>(0);
  useEffect(() => {
    let raf = 0;
    let last = "";
    let count = 0;
    const tick = () => {
      const from = leader.current === 0 ? a.current : b.current;
      const to = leader.current === 0 ? b.current : a.current;
      const view = from?.getView() ?? null;
      const k = viewKey(view);
      if (view && to && k !== last) {
        last = k;
        to.setView(view);
      }
      if (++count % 12 === 0 && frame.current) {
        frame.current.dataset.viewA = viewKey(a.current?.getView() ?? null);
        frame.current.dataset.viewB = viewKey(b.current?.getView() ?? null);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [a, b, frame, key]);
  return (i: 0 | 1) => {
    leader.current = i;
  };
}

/** Two published versions compared: side by side (one under the other on a phone) or one over the other with a slider. */
export function Compare({ p, first, label }: { p: Project; first: Version; label: (v: Version) => string }) {
  const { t } = useI18n();
  const w = t.privateAtelier.design;
  const s = t.privateAtelier.space.design;
  const others = p.versions.filter((v) => v.id !== first.id);
  // Before (the older), after (the newer).
  const pair = [first, others[0] ?? first].sort((x, y) => x.number - y.number);
  const [a, setA] = useState(pair[0]!.id);
  const [b, setB] = useState(pair[1]!.id);
  const [mode, setMode] = useState<"side" | "slider">("side");
  const va = p.versions.find((x) => x.id === a) ?? first;
  const vb = p.versions.find((x) => x.id === b) ?? first;
  const ma = useMemo(() => (va.model ? limitModel(va.model, p.allowedMetals, p.allowedStones) : null), [va.model, p.allowedMetals, p.allowedStones]);
  const mb = useMemo(() => (vb.model ? limitModel(vb.model, p.allowedMetals, p.allowedStones) : null), [vb.model, p.allowedMetals, p.allowedStones]);
  const ra = useRef<ViewerHandle>(null);
  const rb = useRef<ViewerHandle>(null);
  const frame = useRef<HTMLDivElement>(null);
  const lead = useSync(ra, rb, frame, mode + a + b);

  const picker = (value: string, set: (id: string) => void, key: "a" | "b") => (
    <label className={labelClass}>
      <span className="text-xs font-medium uppercase tracking-[0.22em] text-mist">{w.compareWith}</span>
      <select
        value={value}
        onChange={(e) => set(e.target.value)}
        className="mt-2 block min-h-12 w-full px-3 text-base text-white"
        data-compare-select={key}
      >
        {p.versions.map((x) => (
          <option key={x.id} value={x.id}>
            {label(x)}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div data-compare-view data-compare-mode={mode}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="inline-grid grid-cols-2 gap-1 self-start rounded-full bg-white/[0.05] p-1" role="radiogroup" aria-label={w.compare}>
          {(["side", "slider"] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} data-compare-mode-choice={m} className={"min-h-11 rounded-full px-5 text-sm transition-colors " + (mode === m ? "bg-white font-medium text-ink" : "text-bone hover:text-rose-light")}>
              {m === "side" ? s.sideBySide : s.beforeAfter}
            </button>
          ))}
        </div>
        <p className="text-sm text-mist">{s.sync}</p>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        {picker(a, setA, "a")}
        {picker(b, setB, "b")}
      </div>

      <div ref={frame} data-compare-frame>
        {mode === "side" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              { v: va, m: ma, ref: ra, i: 0 as const, key: "a" },
              { v: vb, m: mb, ref: rb, i: 1 as const, key: "b" },
            ].map((pane) => (
              <div key={pane.key} className="overflow-hidden rounded-[1.375rem] bg-white/[0.03]" data-compare-pane={pane.v.number} onPointerDownCapture={() => lead(pane.i)} onWheelCapture={() => lead(pane.i)}>
                <p className="sp-label px-4 pt-4">{label(pane.v)}</p>
                <div className="relative mt-3 aspect-square w-full lg:aspect-[4/3]">{pane.m ? <Jewel3D key={pane.v.id} ref={pane.ref} model={pane.m} words={t.viewer} bare alone recenter eager /> : <Placeholder text={w.preparing} />}</div>
                {pane.v.changes.trim() ? <p className="px-4 py-4 text-base whitespace-pre-line text-bone" dir="auto">{pane.v.changes}</p> : <div className="h-4" />}
              </div>
            ))}
          </div>
        ) : (
          <BeforeAfter before={{ v: va, m: ma, ref: ra }} after={{ v: vb, m: mb, ref: rb }} label={label} lead={lead} />
        )}
      </div>
    </div>
  );
}

type Side = { v: Version; m: PublicModel | null; ref: RefObject<ViewerHandle | null> };

/** One version over the other: the older on the left of the line, the newer on its right; drag the line or the slider. */
function BeforeAfter({ before, after, label, lead }: { before: Side; after: Side; label: (v: Version) => string; lead: (i: 0 | 1) => void }) {
  const { t } = useI18n();
  const w = t.privateAtelier.design;
  const s = t.privateAtelier.space.design;
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = (e: ReactPointerEvent<HTMLElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  const viewer = (side: Side) => (side.m ? <Jewel3D key={side.v.id} ref={side.ref} model={side.m} words={t.viewer} bare alone recenter eager /> : <Placeholder text={w.preparing} />);
  return (
    <div>
      <div ref={box} dir="ltr" className="relative aspect-square w-full overflow-hidden rounded-[1.375rem] bg-white/[0.02] sm:aspect-[16/10]" data-before-after>
        <div className="absolute inset-0" data-compare-pane={after.v.number} onPointerDownCapture={() => lead(1)} onWheelCapture={() => lead(1)}>
          {viewer(after)}
        </div>
        <div className="absolute inset-0" style={{ clipPath: "inset(0 " + (100 - pos) + "% 0 0)" }} data-compare-pane={before.v.number} data-compare-before onPointerDownCapture={() => lead(0)} onWheelCapture={() => lead(0)}>
          {viewer(before)}
        </div>
        <span className="pointer-events-none absolute start-3 top-3 bg-ink/70 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-rose-light">{label(before.v)}</span>
        <span className="pointer-events-none absolute end-3 top-3 bg-ink/70 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-rose-light">{label(after.v)}</span>
        {/* The line, and its grip (44 px wide to the touch) */}
        <div
          className="absolute inset-y-0 z-10 flex w-11 -translate-x-1/2 cursor-ew-resize touch-none items-center justify-center"
          style={{ left: pos + "%" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e);
          }}
          data-compare-grip
          aria-hidden="true"
        >
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-rose-light/80" />
          <span className="relative flex size-9 items-center justify-center rounded-full bg-ink/80 shadow-[0_0_0_2px_var(--champagne)]">
            <GitCompareArrows className="size-4 text-rose-light" />
          </span>
        </div>
      </div>
      <label className="mt-4 block">
        <span className="sr-only">{s.slider}</span>
        <input type="range" min={0} max={100} step={1} value={Math.round(pos)} onChange={(e) => setPos(Number(e.target.value))} className="block h-11 w-full cursor-pointer accent-[var(--champagne)]" data-compare-slider aria-label={s.slider} />
      </label>
    </div>
  );
}

/** The requests of the client, numbered markers on the 3D of the version chosen, each with the answer of the house. */
function Requests({ p, selected }: { p: Project; selected: Version }) {
  const { t, intl } = useI18n();
  const w = t.privateAtelier.design;
  const s = t.privateAtelier.space.design;
  // Numbered in the order they were sent, per version.
  const numbered = useMemo(() => {
    const out = new Map<string, number>();
    const byVersion = new Map<string, Request[]>();
    for (const r of [...p.requests].sort((x, y) => (x.at ?? "").localeCompare(y.at ?? ""))) {
      if (!r.point) continue;
      const list = byVersion.get(r.versionId) ?? [];
      list.push(r);
      byVersion.set(r.versionId, list);
      out.set(r.id, list.length);
    }
    return out;
  }, [p.requests]);
  const marks = useMemo(
    () => p.requests.filter((r) => r.versionId === selected.id && r.point).map((r) => ({ n: numbered.get(r.id) ?? 0, title: r.comment.slice(0, 80), at: [r.point!.x, r.point!.y, r.point!.z] as [number, number, number] })),
    [p.requests, selected.id, numbered],
  );
  const [active, setActive] = useState<number | null>(null);
  // The markers on the 3D only when he asks for them: the page loads one 3D, the piece at its top.
  const [show, setShow] = useState(false);
  if (p.requests.length === 0) return null;
  const list = [...p.requests].sort((x, y) => (y.at ?? "").localeCompare(x.at ?? ""));
  const withMarks = marks.length > 0 && selected.model;
  return (
    <div className="mt-10" data-change-requests>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl text-white">{s.requestsTitle}</h3>
        {withMarks ? (
          <button type="button" onClick={() => setShow((x) => !x)} aria-pressed={show} className="btn-line" data-request-marks-open>
            <Crosshair className="size-4" aria-hidden="true" /> {show ? t.privateAtelier.commission.closeMarks : t.privateAtelier.commission.marks}
          </button>
        ) : null}
      </div>
      <div className={"mt-5 grid gap-6 " + (withMarks && show ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : "")}>
        {withMarks && show ? (
          <div className="sp-fade" data-request-marks={marks.length}>
            <p className="sp-label mb-3">{w.versionLabel(selected.number, "")}</p>
            <Detail3D key={selected.id} model={selected.model!} marks={marks} words={t.viewer} active={active} className="aspect-square w-full overflow-hidden rounded-[1.375rem] bg-white/[0.02]" />
          </div>
        ) : null}
        <ul className="grid content-start gap-4">
          {list.map((r) => {
            const n = numbered.get(r.id);
            return (
              <li
                key={r.id}
                className="sp-card px-5 py-4"
                data-request={r.id}
                data-request-version={r.number ?? undefined}
                onMouseEnter={() => (n && r.versionId === selected.id ? setActive(n) : undefined)}
                onMouseLeave={() => setActive(null)}
              >
                <p className="flex flex-wrap items-center gap-x-3 text-sm text-mist">
                  <span>
                    {w.versionLabel(r.number ?? 0, "")} · {day(r.at, intl)}
                  </span>
                  {n ? (
                    <span className="inline-flex items-center gap-1 text-[var(--champagne)]" data-request-marker={n}>
                      <Crosshair className="size-3.5" aria-hidden="true" /> {s.marker(n)}
                    </span>
                  ) : null}
                </p>
                <p className="mt-1 text-base whitespace-pre-line text-bone" dir="auto">
                  {r.comment}
                </p>
                {r.reply ? (
                  <div className="sp-soft mt-3 px-4 py-3" data-request-reply>
                    <p className="sp-label">{s.answeredOn(day(r.repliedAt ?? null, intl))}</p>
                    <p className="mt-1 text-base whitespace-pre-line text-white" dir="auto">
                      {r.reply}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-mist" data-request-awaiting>
                    {s.awaiting}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** A change asked on the version shown: a comment, and a spot of the jewel when he wants (a tap on the 3D). */
function ChangeRequest({ p, version, versionLabel, onChanged, onOut }: { p: Project; version: Version; versionLabel: string; onChanged: () => Promise<void>; onOut: () => void }) {
  const { t } = useI18n();
  const w = t.privateAtelier.design;
  const [comment, setComment] = useState("");
  const [picking, setPicking] = useState(false);
  const [point, setPoint] = useState<Point | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const marks = useMemo(() => (point ? [{ n: 1, title: "", at: [point.x, point.y, point.z] as [number, number, number] }] : []), [point]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return setNote({ tone: "error", text: w.empty });
    setBusy(true);
    setNote(null);
    const a = await requestChange(p.id, version.id, comment.trim(), point);
    setBusy(false);
    if (a.state === "out") return onOut();
    if (a.state !== "ok") return setNote({ tone: "error", text: t.privateAtelier.error });
    setComment("");
    setPoint(null);
    setPicking(false);
    setNote({ tone: "ok", text: w.sent });
    await onChanged();
  };

  return (
    <form onSubmit={submit} className="grid gap-5" data-change-request data-version-id={version.id}>
      <div>
        <h3 className="font-display text-2xl text-white">{w.changeTitle}</h3>
        <p className="sp-text mt-1">{w.changeOn(versionLabel)}</p>
      </div>
      <label className={labelClass}>
        {w.comment}
        <textarea
          name="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          maxLength={4000}
          dir="auto"
          className="mt-2 block w-full px-4 py-3 text-base text-white placeholder:text-mist/50"
        />
      </label>
      {version.model ? (
        <div>
          {picking ? (
            <div className="grid gap-3" data-pick-point>
              <p className="text-sm text-mist">{point ? w.pointPlaced : w.pickHint}</p>
              <Detail3D model={version.model} marks={marks} words={t.viewer} mode="admin" onPick={(at) => setPoint({ x: at[0], y: at[1], z: at[2] })} active={point ? 1 : null} className="aspect-square w-full overflow-hidden rounded-[1.375rem] bg-white/[0.02] sm:aspect-[4/3]" />
              <div className="flex flex-wrap gap-x-6">
                {point ? (
                  <button type="button" onClick={() => setPoint(null)} className="btn-quiet" data-remove-point>
                    <X className="size-4" aria-hidden="true" /> {w.removePoint}
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setPicking(true)} className="btn-line" data-place-point>
              <Crosshair className="size-4" aria-hidden="true" /> {w.placePoint}
            </button>
          )}
        </div>
      ) : null}
      {/* Quiet: the one full button of the page is the action expected of him (« We need from you »). */}
      <button type="submit" disabled={busy} className="btn-line w-full sm:w-auto sm:justify-self-start disabled:opacity-60" data-change-send>
        {busy ? <Spinner /> : null} {w.send}
      </button>
      {note ? <Msg tone={note.tone}>{note.text}</Msg> : null}
    </form>
  );
}
