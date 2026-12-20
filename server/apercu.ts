/*
 * The two previews of the client space (20/12/2026, Malik): the two directions made from the GetLayers layers, for Yoni.
 * Two links, /apercu/espace-client-1-<token> and /apercu/espace-client-2-<token>, open without the password of the site
 * under construction, on their own: one page that chains the screens of its direction (Salon, commission, its steps,
 * messages), demo data only, nothing asked of the client space, nothing sent, nothing paid.
 *
 * The tokens are never in the code (the repository is public): only their SHA-256 fingerprint. The links themselves are
 * on Malik's Mac (.local/apercu-espace-client.txt). Their files are in public/apercu-espace-client (copied to
 * dist/apercu-espace-client by the build); that folder never opens at its own address: only through a valid link.
 * Never indexed (noindex, nofollow; nothing in the sitemap).
 */
import { createHash, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type RequestHandler, type Response } from "express";

/** The fingerprints of the two tokens (SHA-256, hexadecimal). */
const TOKENS: Record<string, Buffer> = {
  "1": Buffer.from("7e6c41e4fa1095267190a65bde2a2f400f997a2bc0a1726d36dec3502ea22a54", "hex"),
  "2": Buffer.from("de88bf66767b91ae84172b8af2879c6536da3fdcaec151ab2ab30bc0d1672b78", "hex"),
};

/** A preview and its files: /apercu/espace-client-<1|2>-<token>[/<file>]. */
const PREVIEW = /^\/apercu\/espace-client-([12])-([A-Za-z0-9_-]{10,64})(\/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*(?:[A-Za-z0-9_-][A-Za-z0-9._-]*)?)?$/;
/** The folder of the files, never served at its own address. */
const FOLDER = "apercu-espace-client";

export type Preview = { direction: "1" | "2"; base: string; rest: string };

/** A valid link (its token checked against its fingerprint), with the file asked, or null. */
export function previewOf(p: string): Preview | null {
  const m = PREVIEW.exec(p);
  if (!m) return null;
  const direction = m[1] as "1" | "2";
  const token = m[2] ?? "";
  const rest = m[3] ?? "";
  const want = TOKENS[direction];
  if (!want || rest.includes("..")) return null;
  if (!timingSafeEqual(createHash("sha256").update(token).digest(), want)) return null;
  return { direction, base: `/apercu/espace-client-${direction}-${token}`, rest };
}

function originOf(req: Request): string {
  const host = (req.get("host") ?? "").replace(/[^A-Za-z0-9.:[\]-]/g, "");
  return (req.secure || req.headers["x-forwarded-proto"] === "https" ? "https" : "http") + "://" + host;
}

function notFound(res: Response): void {
  res.status(404).setHeader("Cache-Control", "no-store");
  res.type("text/plain").send("Not found");
}

/** Serves the two previews (after the gate of server/access.ts, which lets a valid link through). */
export function apercu(dist: string): RequestHandler {
  const root = path.join(dist, FOLDER);
  const files = express.static(root, {
    redirect: false,
    index: false,
    fallthrough: true,
    setHeaders: (res, file) => {
      const relative = path.relative(root, file).split(path.sep).join("/");
      // The code has its fingerprint in its name; the images and fonts keep theirs a week; the pages are checked again.
      // The views of the ring sit in a folder named after their fingerprint (commun/media/vues-<empreinte>/): kept a year too.
      if (relative.startsWith("commun/js/") || relative.startsWith("commun/media/vues-")) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      else if (/\.(?:webp|avif|jpg|svg|woff2)$/.test(relative)) res.setHeader("Cache-Control", "public, max-age=604800");
      else res.setHeader("Cache-Control", "no-cache");
      if (relative.endsWith(".avif")) res.setHeader("Content-Type", "image/avif");
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    },
  });
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.path === "/" + FOLDER || req.path.startsWith("/" + FOLDER + "/")) return notFound(res);
    if (!req.path.startsWith("/apercu/")) return next();
    const preview = previewOf(req.path);
    if (!preview || (req.method !== "GET" && req.method !== "HEAD")) return next();
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    if (preview.rest === "" || preview.rest === "/") {
      fs.readFile(path.join(root, "d" + preview.direction, "index.html"), "utf8", (error, html) => {
        if (error) return notFound(res);
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Referrer-Policy", "no-referrer");
        res.type("html").send(html.replaceAll("{{BASE}}", originOf(req) + preview.base).replaceAll("{{PATH}}", preview.base));
      });
      return;
    }
    const file = preview.rest.slice(1);
    if (file === "index.html") return notFound(res);
    const url = req.url;
    req.url = "/" + (file.startsWith("commun/") ? file : "d" + preview.direction + "/" + file);
    files(req, res, () => {
      req.url = url;
      notFound(res);
    });
  };
}
