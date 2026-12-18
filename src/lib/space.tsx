/*
 * The client space of The Private Atelier, its new rooms (15/12/2026): one typed call per route of server/routes/atelier-space.ts
 * (the Salon, the bell, the creations of the house, the Inspiration Board, the older link of a client), and the catalogue as the
 * space reads it: from /api/vip/atelier/catalogue (the published pieces only, the pieces hidden in the admin hidden here too),
 * in the language of the page. Every call is same-origin with the cookie of the client.
 */
import { useEffect, useMemo, useState } from "react";
import { publicCatalogue } from "@/data/relations";
import type { Catalogue, Piece } from "@/data/types";
import type { PublicModel } from "@/data/models";
import { bundleOf, useBundleVersion, useLocale } from "@/i18n";
import { localizeCatalogue } from "@/i18n/content";
import { call, type NextAction } from "@/lib/atelier";
import type { CommissionState } from "@/lib/commission";
import { HAS_SERVER } from "@/lib/site";

/* ---------- Le Salon ---------- */

export type SalonCard = {
  id: string;
  title: string;
  demo: boolean;
  model: PublicModel | null;
  photo: { url: string; width: number | null; height: number | null } | null;
  step: number;
  stepLabel: string | null;
  stepAt: string | null;
  reached: number;
  delivery: { from: string | null; to: string | null } | null;
  next: NextAction | null;
  unread: number;
  production: boolean;
  moment: { id: string; date: string | null; note: string; file: { id: string; kind: "image" | "video"; url: string; width: number | null; height: number | null; poster?: string | null } | null } | null;
  /* 18/12/2026: where it stands (src/lib/commission.ts), its last message, the latest photos and films of the atelier. */
  state?: CommissionState;
  lastMessage?: { author: "client" | "house"; at: string; body: string; files: number; read: boolean } | null;
  media?: { id: string; kind: "image" | "video"; url: string; width: number | null; height: number | null; poster?: string | null; date: string | null; step: number | null }[];
};
export type Features = { inspiration: boolean; payment: boolean; aiStudio: boolean };
export type Salon = { state: "ok"; name: string; demo: boolean; cards: SalonCard[]; bell: number; features: Features };
export const salon = () => call<Salon>("GET", "salon");

/* ---------- The bell ---------- */

export type Notice = { id: string; kind: string; tab: string; projectId: string | null; project: string | null; data: Record<string, unknown> | null; at: string; read: boolean };
export type Notices = { state: "ok"; unread: number; items: Notice[] };
export const notifications = () => call<Notices>("GET", "notifications");
export const readNotices = (what: { ids?: string[]; projectId?: string; tab?: string; all?: boolean }) => call<{ state: "ok"; count: number }>("POST", "notifications/read", what);

/** The bell of the shell hears it when something was read elsewhere (a tab opened). */
export const NOTICES_CHANGED = "bj-notices-changed";
export function noticesChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(NOTICES_CHANGED));
}

/* ---------- The Inspiration Board ---------- */

export type BoardItem = { id: string; kind: "setting" | "piece"; ref: string; note: string; at: string };
export type BoardSend = { id: string; at: string; project: string | null; count: number };
export type Board = { state: "ok"; items: BoardItem[]; sends: BoardSend[] };
export type BoardAnswer = Board | { state: "off" | "full" | "empty" | "wait" };
export const board = () => call<Board | { state: "off" }>("GET", "inspiration");
export const saveItem = (kind: "setting" | "piece", ref: string, note?: string) => call<BoardAnswer>("POST", "inspiration", note === undefined ? { kind, ref } : { kind, ref, note });
export const noteItem = (id: string, note: string) => call<BoardAnswer>("PUT", "inspiration/" + encodeURIComponent(id), { note });
export const removeItem = (id: string) => call<BoardAnswer>("DELETE", "inspiration/" + encodeURIComponent(id));
export const sendBoard = (projectId: string | null, note: string) => call<BoardAnswer>("POST", "inspiration/send", { projectId, note });
export const exploreSetting = (setting: string, projectId: string | null) => call<(Board & { posted: boolean }) | { state: "off" | "wait" }>("POST", "inspiration/explore", { setting, projectId });

/* ---------- The older link or access code of a client ---------- */

export type LegacyAnswer = { state: "invite"; token: string } | { state: "signin"; email: string } | { state: "paused" | "missing" | "wait" };
export const claimLegacy = (what: { token?: string; code?: string; session?: boolean }) => call<LegacyAnswer>("POST", "legacy", what);

/* ---------- The creations of the house, as the space reads them ---------- */

function isCatalogue(v: unknown): v is Catalogue {
  if (v === null || typeof v !== "object") return false;
  const c = v as Record<string, unknown>;
  return Array.isArray(c.pieces) && Array.isArray(c.people) && Array.isArray(c.boxes) && Array.isArray(c.stories);
}

let cached: Catalogue | null = null;

/**
 * The catalogue of the house for the space: null while it comes, then the published pieces only (in the admin too), in the
 * language of the page (`raw`: as written, in English, for the words compared with the data: metals, techniques).
 */
export function useSpaceCatalogue(): { localized: Catalogue; raw: Catalogue } | null {
  const [raw, setRaw] = useState<Catalogue | null>(cached);
  const locale = useLocale();
  const version = useBundleVersion();
  useEffect(() => {
    if (cached || !HAS_SERVER) return undefined;
    let alive = true;
    fetch("/api/vip/atelier/catalogue", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: unknown) => {
        if (!alive || !isCatalogue(json)) return;
        cached = publicCatalogue(json);
        setRaw(cached);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return useMemo(() => {
    if (!raw) return null;
    const bundle = bundleOf(locale);
    return { raw, localized: localizeCatalogue(raw, locale, bundle.content, bundle.ui.stories.alt, bundle.ui.piece.sketchAlt) };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: a language has just been loaded
  }, [raw, locale, version]);
}

export type GoldTone = "yellow" | "white" | "rose";

/**
 * The golds of a piece, read from what the house wrote of it (« GOLD COMPOSITION: White & Rose Gold », « Precious Materials:
 * Rose gold · round diamonds… »): nothing when it says nothing (never a guess).
 */
export function goldsOf(piece: Pick<Piece, "specs">): GoldTone[] {
  const text = piece.specs
    .filter((s) => /gold composition|precious materials|^metal/i.test(s.label))
    .map((s) => s.value.split("·")[0] ?? "")
    .join(" ")
    .toLowerCase();
  if (!/gold/.test(text)) return [];
  return (["yellow", "white", "rose"] as const).filter((tone) => new RegExp("\\b" + tone + "\\b").test(text));
}

/** A first name for the welcome: the first word of the name the house wrote. */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** The tabs of a commission, each at its own address (/vip/project/<id>/<tab>). */
export const TABS = ["overview", "design", "quotation", "making", "messages", "documents"] as const;
export type Tab = (typeof TABS)[number];
export const tabOf = (v: string | undefined): Tab => ((TABS as readonly string[]).includes(v ?? "") ? (v as Tab) : "overview");
