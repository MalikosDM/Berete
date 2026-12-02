import fs from "node:fs";
import type { Request, Response } from "express";
import { isMuseeVersion, MUSEE_VERSION_DEFAULT, MUSEE_VERSION_KEY, type MuseeVersion } from "../src/data/musee.js";
import { prisma } from "./db.js";

/*
 * The pre-rendered pages, sent with the choice of the admin written in them (2/12/2026), so that a page never changes under the
 * eyes once it is drawn: the version of the museum of the home page (src/data/musee.ts: A or B; /?musee=a or /?musee=b shows one
 * without changing the choice): its room in the page (the files decor-a-… or decor-b-…) and data-musee-version. The pages are built
 * with version A: with it, the file is sent as it is. (The name of the signature chain is no longer a choice: « The Safi Link »,
 * Malik, 2/12/2026.)
 */

type Choices = { version: MuseeVersion };
let known: Choices & { at: number } = { version: MUSEE_VERSION_DEFAULT, at: 0 };
let reading: Promise<Choices> | null = null;

/** The choices of the admin (read again at most every 5 seconds). */
export async function pageChoices(): Promise<Choices> {
  if (Date.now() - known.at < 5000) return known;
  reading ??= prisma.serverSetting
    .findMany({ where: { key: { in: [MUSEE_VERSION_KEY] } } })
    .then((rows) => {
      const of = (k: string) => rows.find((r) => r.key === k)?.value;
      const v = of(MUSEE_VERSION_KEY);
      known = { version: isMuseeVersion(v) ? v : MUSEE_VERSION_DEFAULT, at: Date.now() };
      return known;
    })
    .catch(() => known)
    .finally(() => {
      reading = null;
    });
  return reading;
}

/** A choice just changed in the admin: read again at the next page. */
export function forgetPageChoices(): void {
  known = { ...known, at: 0 };
}

const cache = new Map<string, { mtime: number; html: string }>();

function readPage(file: string): string | null {
  try {
    const stat = fs.statSync(file);
    const hit = cache.get(file);
    if (hit && hit.mtime === stat.mtimeMs) return hit.html;
    const html = fs.readFileSync(file, "utf8");
    cache.set(file, { mtime: stat.mtimeMs, html });
    return html;
  } catch {
    return null;
  }
}

/** The home page of a language (/, /fr, /es…): index.html or <lang>.html at the root of the site. */
const HOME = /(?:^|[/\\])(?:index|fr|es|de|nl|ar)\.html$/;

/**
 * Sends a pre-rendered page with the choices written in it. `root` is the folder of the site: a home page is one of its files
 * index.html, fr.html… (never a page of the same name deeper).
 */
export async function sendPage(req: Request, res: Response, file: string, root: string, headers: Record<string, string>, status = 200): Promise<void> {
  const choices = await pageChoices();
  const asked = typeof req.query.musee === "string" ? req.query.musee.toLowerCase() : "";
  const home = HOME.test(file) && file.slice(root.length + 1).indexOf("/") === -1 && file.slice(root.length + 1).indexOf("\\") === -1;
  const version: MuseeVersion = isMuseeVersion(asked) ? asked : choices.version;
  const changeRoom = home && version !== "a";
  if (!changeRoom) {
    res.status(status).sendFile(file, { headers });
    return;
  }
  let html = readPage(file);
  if (html === null) {
    res.status(status).sendFile(file, { headers });
    return;
  }
  html = html.replaceAll('data-musee-version="a"', 'data-musee-version="' + version + '"').replaceAll("/media/pages/musee/decor-a-", "/media/pages/musee/decor-" + version + "-");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).type("html").send(html);
}
