/*
 * The lab of the new engine (16/12/2026), on the Mac only (its route exists in development only): a jewel drawn by the
 * new engine with the lightings given in the address, for the comparisons with the iJewel3D editor's pictures
 * (.local/scripts/tp-compare.mjs).
 *   /labtp?model=<glb>&info=<layers.json>&metalEnv=<hdr>&gemEnv=<exr|hdr>[,<coloured stones>]&gems=<layer>:<preset>,…
 * window.__tp: the engine, and `ready` once the jewel is drawn.
 */
import { useEffect, useRef } from "react";
import { BereteEngine, type LayerRole } from "@/viewer/tp/engine";
import type { GemPreset } from "@/viewer/tp/scene";

type Info = {
  frame: { center: [number, number, number]; radius: number };
  layers: Record<string, { role: string; metal: string | null }>;
};

export default function LabTp() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let engine: BereteEngine | null = null;
    let gone = false;
    const w = window as unknown as { __tp?: { engine: BereteEngine; ready: boolean; error?: string } };
    (async () => {
      engine = await BereteEngine.create({ canvas: canvas.current!, renderScale: Number(q.get("scale") ?? 1), phone: q.get("phone") === "1", effects: q.get("effects") !== "0" });
      if (gone) return engine.dispose();
      w.__tp = { engine, ready: false };
      await engine.setLightings(q.get("metalEnv")!, (q.get("gemEnv") ?? "").split(",").filter(Boolean));
      const info: Info | null = q.get("info") ? await (await fetch(q.get("info")!)).json() : null;
      await engine.load(q.get("model")!, info?.frame);
      engine.hideApart();
      const gems = Object.fromEntries((q.get("gems") ?? "").split(",").filter(Boolean).map((p) => p.split(":") as [string, string]));
      const maps = Object.fromEntries((q.get("maps") ?? "").split(",").filter(Boolean).map((p) => { const [k, v] = p.split(":"); return [k!, Number(v)]; }));
      const roles: Record<string, LayerRole> = {};
      for (const [layer, l] of Object.entries(info?.layers ?? {})) {
        if (l.role === "metal") roles[layer] = { role: "metal", metal: (l.metal ?? "rose-gold") as never };
        else if (l.role === "diamond" || l.role === "gem") roles[layer] = { role: "gem", preset: (gems[layer] ?? "diamond") as GemPreset };
      }
      if (q.get("way")) engine.diamonds.forceWay = q.get("way") as "fast" | "trace";
      engine.applyLayers(roles, maps);
      // Trials on the metal: without the screen's occlusion (metalAo=0) or reflections (metalSsr=0).
      engine.viewer.scene.traverse((o) => {
        const m = (o as { material?: { isPhysicalMaterial?: boolean; metalness?: number; userData: Record<string, unknown>; setDirty?: () => void } }).material;
        if (!m?.isPhysicalMaterial || m.metalness !== 1) return;
        if (q.get("metalAo") === "0") m.userData.ssaoDisabled = true;
        if (q.get("metalSsr") === "0") m.userData.ssreflDisabled = true;
        m.setDirty?.();
      });
      if (q.get("bg")) engine.setBackground(q.get("bg"));
      w.__tp.ready = true;
    })().catch((e: unknown) => {
      console.error(e);
      w.__tp = Object.assign(w.__tp ?? { engine: null as never, ready: false }, { error: String(e) });
    });
    return () => {
      gone = true;
      engine?.dispose();
    };
  }, []);
  return <canvas ref={canvas} data-labtp style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", display: "block" }} />;
}
