/*
 * The jewel's file and the new engine's code, asked for together as soon as a viewer is about to show (16/12/2026). Before,
 * the file was asked for only once the viewer's code, then the engine's, had arrived one after the other: on a phone in 4G,
 * 1.3 s of the bracelet's 5.3 s were spent waiting with the line half used. The stage (./TpStage.tsx) takes the file from
 * here when it is already on its way, else asks for it itself (a retry, a file that failed here).
 * Nothing of three.js here: this module is in the page's own code.
 */
import type { PublicModel } from "@/data/models";
import { engineOf, isPhone } from "./choose";

export type EarlyFile = {
  /** The file's bytes, once all arrived. */
  done: Promise<ArrayBuffer>;
  /** Called at each piece that arrives (bytes arrived, bytes in all), and once at once with where it is. */
  listen: (fn: (loaded: number, total: number) => void) => void;
};

const early = new Map<string, EarlyFile>();

function fetchEarly(url: string, bytes: number): EarlyFile {
  let loaded = 0;
  let total = bytes;
  const listeners = new Set<(loaded: number, total: number) => void>();
  const done = (async () => {
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) throw new Error("model " + res.status);
    // The file travels compressed: its own size is in X-File-Size (the length of what travels is smaller).
    total = Number(res.headers.get("X-File-Size")) || bytes || Number(res.headers.get("Content-Length")) || 0;
    if (!res.body) return res.arrayBuffer();
    const reader = res.body.getReader();
    const parts: Uint8Array[] = [];
    for (;;) {
      const { done: end, value } = await reader.read();
      if (end) break;
      parts.push(value);
      loaded += value.byteLength;
      for (const fn of listeners) fn(loaded, total);
    }
    const out = new Uint8Array(loaded);
    let at = 0;
    for (const part of parts) {
      out.set(part, at);
      at += part.byteLength;
    }
    return out.buffer;
  })();
  // A failure here is no failure of the page: the stage asks for the file again itself.
  done.catch(() => early.delete(url));
  return {
    done,
    listen: (fn) => {
      listeners.add(fn);
      fn(loaded, total);
    },
  };
}

/**
 * A page made to show a 3D model (a private link, its embed code) asks for the viewer's code and the new engine's as soon as
 * it opens, while it asks the server for the link: on 4G, the jewel's file then has the line to itself. Unused when the link
 * turns out expired or the admin chose the old engine (the code only, never a file).
 */
export function warmUpCode(): void {
  if (typeof window === "undefined") return;
  void import("../JewelViewer").catch(() => undefined);
  void import("./TpStage").catch(() => undefined);
}

/** A viewer of the new engine is about to show this model: its code and its file, asked for now (once). */
export function warmUp(model: Pick<PublicModel, "engine" | "files" | "bytes">): void {
  if (typeof window === "undefined" || typeof fetch === "undefined" || engineOf(model) !== "new") return;
  void import("./TpStage").catch(() => undefined);
  const phone = isPhone();
  const url = phone ? model.files.light : model.files.full;
  if (!url || early.has(url)) return;
  early.set(url, fetchEarly(url, phone ? model.bytes.light : model.bytes.full));
}

/** The file asked for early, if it was (given once: a second stage asks for it itself). */
export function takeEarly(url: string): EarlyFile | undefined {
  const found = early.get(url);
  early.delete(url);
  return found;
}
