import fs from "node:fs";
import type { Request, Response } from "express";
import { isMuseeVersion, MUSEE_VERSION_DEFAULT, MUSEE_VERSION_KEY, type MuseeVersion } from "../src/data/musee.js";
import { isLinkName, LINK_NAME_DEFAULT, LINK_NAME_KEY, withLinkName, type LinkName } from "../src/lib/linkName.js";
import { prisma } from "./db.js";

/*
 * The pre-rendered pages, sent with two choices of the admin written in them (2/12/2026), so that a page never changes under the
 * eyes once it is drawn:
 * - the version of the museum of the home page (src/data/musee.ts: A or B; /?musee=a or /?musee=b shows one without changing the
 *   choice): its room in the page (the files decor-a-… or decor-b-…) and data-musee-version;
 * - the name of the signature chain (src/lib/linkName.ts: « The Safi Link » or « “The Safe Link„ »; ?nom=safe or ?nom=safi shows one
 *   without changing the choice): data-link-name on <html> and
 *   the name in the text.
 * The pages are built with the defaults (version A, « The Safi Link »): with them, the file is sent as it is.
 */

type Choices = { version: MuseeVersion; name: LinkName };
let known: Choices & { at: number } = { version: MUSEE_VERSION_DEFAULT, name: LINK_NAME_DEFAULT, at: 0 };
let reading: Promise<Choices> | null = null;

/** The choices of the admin (read again at most every 5 seconds). */
export async function pageChoices(): Promise<Choices> {
  if (Date.now() - known.at < 5000) return known;
  reading ??= prisma.serverSetting
    .findMany({ where: { key: { in: [MUSEE_VERSION_KEY, LINK_NAME_KEY] } } })
    .then((rows) => {
      const of = (k: string) => rows.find((r) => r.key === k)?.value;
      const v = of(MUSEE_VERSION_KEY);
      const n = of(LINK_NAME_KEY);
      known = { version: isMuseeVersion(v) ? v : MUSEE_VERSION_DEFAULT, name: isLinkName(n) ? n : LINK_NAME_DEFAULT, at: Date.now() };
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
  // /…?nom=safe or ?nom=safi shows the page (and the rest of the visit) with that name, without changing the choice of the admin.
  const askedName = typeof req.query.nom === "string" ? req.query.nom.toLowerCase() : "";
  const name: LinkName = isLinkName(askedName) ? askedName : choices.name;
  const changeName = name !== LINK_NAME_DEFAULT;
  if (!changeRoom && !changeName) {
    res.status(status).sendFile(file, { headers });
    return;
  }
  let html = readPage(file);
  if (html === null) {
    res.status(status).sendFile(file, { headers });
    return;
  }
  if (changeRoom) html = html.replaceAll('data-musee-version="a"', 'data-musee-version="' + version + '"').replaceAll("/media/pages/musee/decor-a-", "/media/pages/musee/decor-" + version + "-");
  if (changeName) html = withLinkName(html, name).replace(/<html(\s)/, '<html data-link-name="' + name + '"$1');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).type("html").send(html);
}
