/*
 * The site « under construction » (Yoni, 25/11/2026): until he opens it, a visitor without access sees one page, « Coming
 * soon » (server/door.ts), at every address of the site (pages, languages, photos, films, files of /media asked directly,
 * the sitemap). The right password of the private access opens the real site, at the page asked first, for 180 days on that
 * device (cookie bj_access: HttpOnly, Secure, SameSite=Lax, signed with the secret of the server and the current password,
 * so a new password closes every device). At most 5 tries per minute and per address.
 *
 * Always reachable, with their own protection: /admin and its API (the admin password; logging in also opens the site on
 * that device), the private links of the clients (/vip/<token>, /view/<token>, the sealed share links /s/<token>, the client
 * space once entered, the embed code of a 3D link /embed/<token>) and only the files these pages need (the code of the
 * pages, the brand), the checks of the server (/api/health), the two previews of the client space for Yoni (20/12/2026,
 * /apercu/espace-client-<1|2>-<token> and their files, server/apercu.ts). Nothing else.
 *
 * The embed code (27/11/2026) lives in a frame of another site, where a browser may refuse the cookies of this one: its
 * pass is set for that case (SameSite=None, Partitioned, on https), and its files are also given to a request whose
 * referrer is the embed page of a valid link (what a browser sends for the files of that page). Same as a 3D link: the
 * token opens the page and its files, nothing more. The page itself is served here, open site or not (the app shows it
 * alone: <meta name="bj-private">).
 *
 * Settings, in the base (table ServerSetting, so in the backups, and kept through updates, reinstalls and restores):
 *   access.construction   "on" | "off"    (missing = on: the site never opens to the public by mistake)
 *   access.password       scrypt$<salt>$<hash>   only the fingerprint, never the password
 * Changed from the admin (« Accès au site ») or, in the Terminal, `npm run vps -- access` (server/access-cli.ts).
 * While under construction: "noindex, nofollow" everywhere, robots.txt forbids everything, no sitemap.
 */
import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { Router, type NextFunction, type Request, type RequestHandler, type Response } from "express";
import { z } from "zod";
import { accessState, cookie, grantAccess, hasAccess, loadAccess, matches, MIN_PASSWORD, refreshAccess, setConstruction, setCookie, setPassword, valid } from "./access-state.js";
import { prisma } from "./db.js";
import { doorLang, doorPage, type DoorMessage, type DoorMode } from "./door.js";
import { shareExists } from "./routes/shares.js";
import { sessionClient } from "./routes/vip.js";
import { currentClient } from "./atelier/auth.js";
import { keyOf } from "./atelier/crypto.js";
import { serverSecret } from "./secret.js";
import { EMBED_PAGE, limiter, LOCAL, visitor } from "./security.js";
import { previewOf } from "./apercu.js";

/** The pass of a private page (a client link, a 3D link): the code of the page and the brand, for a day. */
const PASS = "bj_pass";
const PASS_HOURS = 24;

function passSig(exp: number): string {
  return createHmac("sha256", serverSecret()).update("private-pass:" + exp).digest("base64url");
}

function grantPass(req: Request, res: Response): void {
  const exp = Math.floor(Date.now() / 1000) + PASS_HOURS * 3600;
  setCookie(req, res, PASS, exp + "." + passSig(exp), PASS_HOURS * 3600);
}

/** A client entered in his space, or a visitor of a private link: the files of these pages only. */
function hasPass(req: Request): boolean {
  return valid(cookie(req, PASS), passSig) || sessionClient(req) !== null;
}

/** The pass of the embed page, in a frame of another site: sent back there too (on https; else the usual one). */
function grantEmbedPass(req: Request, res: Response): void {
  if (!(req.secure || req.headers["x-forwarded-proto"] === "https")) return grantPass(req, res);
  const exp = Math.floor(Date.now() / 1000) + PASS_HOURS * 3600;
  res.append("Set-Cookie", PASS + "=" + exp + "." + passSig(exp) + "; Path=/; Max-Age=" + PASS_HOURS * 3600 + "; HttpOnly; Secure; SameSite=None; Partitioned");
}

/** The embed tokens checked lately (a frame asks for some thirty files at once): token → until when the answer holds. */
const embedChecked = new Map<string, { ok: boolean; until: number }>();

async function validEmbedToken(token: string): Promise<boolean> {
  const known = embedChecked.get(token);
  if (known && known.until > Date.now()) return known.ok;
  const ok = await validPrivateToken("view", token);
  if (embedChecked.size > 500) embedChecked.clear();
  embedChecked.set(token, { ok, until: Date.now() + 60_000 });
  return ok;
}

/** A file asked by the embed page of a valid link (its referrer, on this very site), when the frame has no cookie. */
async function fromEmbed(req: Request): Promise<boolean> {
  const referrer = req.get("referer");
  if (!referrer) return false;
  try {
    const from = new URL(referrer);
    const here = new URL(originOf(req));
    if (from.host !== here.host) return false;
    const page = EMBED_PAGE.exec(from.pathname);
    return page ? await validEmbedToken(page[1] ?? "") : false;
  } catch {
    return false;
  }
}

/** The page of the app, alone (<meta name="bj-private">: src/App.tsx shows that page only), with the pass of its files. */
function sendPrivateShell(req: Request, res: Response, shell: string, pass: (req: Request, res: Response) => void, otherwise: () => void): void {
  fs.readFile(shell, "utf8", (error, html) => {
    if (error) return otherwise();
    pass(req, res);
    res.setHeader("Cache-Control", "no-store");
    res.type("html").send(html.replace("<head>", '<head>\n    <meta name="bj-private" content="1" />'));
  });
}

/* ---------- The gate ---------- */

/**
 * The API open to everyone: the checks, the private access, the admin, the client space, the 3D links (signed files), a
 * sealed share link (what its page needs to decrypt, and the ciphertext).
 */
const OPEN_API = /^\/api\/(?:health$|access$|admin\/|vip\/|view\/|s\/[A-Za-z0-9_-]+(?:\/blob)?$|models\/[A-Za-z0-9_-]+\/files\/|stripe\/webhook$)/;
/**
 * The pages of The Private Atelier (27/11/2026): an invitation and a sign-in link (their token valid), a project (the client
 * signed in), alone like the client space.
 */
const CLIENT_PAGE = /^\/(?:(?:fr|es|de|nl|ar)\/)?vip\/(invite|signin|project)\/([A-Za-z0-9_-]+)(?:\/(?:overview|design|quotation|making|messages|documents))?\/?$/;
/**
 * The rooms of the client space (15/12/2026): The Art of Setting, From the Atelier (a creation told by its making), his
 * Inspiration Board, his security: open to a client signed in.
 */
const SPACE_PAGE = /^\/(?:(?:fr|es|de|nl|ar)\/)?vip\/(?:art-of-setting|from-the-atelier|inspiration|security)(?:\/[a-z0-9-]{1,120})?\/?$/;
/** The photos and films of the creations, for a client signed in (his gallery, the macros of the settings). */
const SPACE_MEDIA = /^\/media\/[A-Za-z0-9_-][A-Za-z0-9._/-]*$/;
/** The private pages, in every language: a 3D link, a sealed share link, the client space (with his link, or once entered). */
const PRIVATE_PAGE = /^\/(?:(?:fr|es|de|nl|ar)\/)?(view|vip|s)(?:\/([A-Za-z0-9_-]+))?\/?$/;
/**
 * What the private pages load: the code of the pages (and its fonts), the brand, and what the 3D viewer reads (its lights
 * /hdri and /hdri/<set>, its decoders /draco, its grounds /decor; the ring try-on's hand tracker /mediapipe, 26/11/2026);
 * one file by its exact name.
 */
const PRIVATE_FILES = /^\/(?:(?:assets|media\/brand|hdri(?:\/[a-z0-9-]+)?|draco|decor)\/[A-Za-z0-9_-][A-Za-z0-9._-]*|mediapipe\/(?:hand_landmarker\.task|wasm\/vision_wasm_(?:nosimd_)?internal\.(?:js|wasm)))$/;
/** The files of the door itself, by their exact name (public/soon). */
const DOOR_FILES = /^\/soon\/[a-z0-9-]+\.(?:svg|jpg|woff2)$/;
/** An address that climbs out of its folder or hides its signs (.., encoded dots, slashes or backslashes). */
const TWISTED = /(?:^|\/)\.\.?(?:\/|$)|%2e|%2f|%5c|\\|\/\//i;

/** The address a visitor goes back to once in: a page of this site only. */
function safeNext(value: unknown): string {
  const next = typeof value === "string" ? value : "";
  return /^\/(?![/\\])/.test(next) && !/[\\\r\n]/.test(next) && !next.startsWith("/api/") && next.length < 2000 ? next : "/";
}

function originOf(req: Request): string {
  const host = (req.get("host") ?? "").replace(/[^A-Za-z0-9.:[\]-]/g, "");
  return (req.secure || req.headers["x-forwarded-proto"] === "https" ? "https" : "http") + "://" + host;
}

function sendDoor(req: Request, res: Response, mode: DoorMode, status: number, message?: DoorMessage, next?: string): void {
  res.status(status);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Accept-Language, Cookie");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(doorPage({ lang: doorLang(req.headers["accept-language"]), mode, message, next: next ?? safeNext(req.originalUrl), origin: originOf(req) }));
}

/** An invitation not used and not expired, a sign-in link not used, or a project of the client signed in. */
async function validClientPage(req: Request, kind: string, token: string): Promise<boolean> {
  if (kind === "project") {
    // A signed-in client always gets the page of his space: for a commission that is not his (or no longer exists) it says
    // so (« not in your space ») and offers the way back, the same answer for both, so nothing tells whether it exists. The
    // API checks that the commission is his before giving anything of it. Without a session: the door of the clients.
    // The admin's preview (a header sent by the space's own requests, never by a page load) opens the API only, never a page.
    const c = await currentClient(req);
    return c !== null && !c.preview && /^[a-z0-9]{10,40}$/i.test(token);
  }
  if (!/^[A-Za-z0-9_-]{30,80}$/.test(token)) return false;
  if (kind === "invite") {
    const inv = await prisma.clientInvite.findUnique({ where: { tokenKey: keyOf("invite", token) }, select: { usedAt: true, expiresAt: true } });
    return inv !== null && !inv.usedAt && inv.expiresAt.getTime() > Date.now();
  }
  const code = await prisma.clientCode.findUnique({ where: { codeKey: keyOf("magic", token) }, select: { usedAt: true, expiresAt: true } });
  return code !== null && !code.usedAt && code.expiresAt.getTime() > Date.now();
}

async function validPrivateToken(kind: string, token: string): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return false;
  if (kind === "vip") return (await prisma.client.findUnique({ where: { token }, select: { id: true } })) !== null;
  // A sealed share link that exists, even expired: its page says so (server/routes/shares.ts).
  if (kind === "s") return shareExists(token);
  const link = await prisma.viewLink.findUnique({ where: { token }, include: { model: { select: { status: true } } } });
  return link !== null && link.model.status === "ready" && (!link.expiresAt || link.expiresAt.getTime() > Date.now());
}

/**
 * Before everything else: while under construction, only the visitors with access go further. The machine itself (the
 * checks and tests on the Mac) is not stopped, unless ACCESS_LOCAL=closed (to test the gate itself).
 */
export function gate(dist: string): RequestHandler {
  const shell = path.join(dist, "app.html");
  return (req: Request, res: Response, next: NextFunction) => {
    refreshAccess();
    const p = req.path;
    // The embed code of a 3D link: its page alone, open site or not.
    const embed = req.method === "GET" || req.method === "HEAD" ? EMBED_PAGE.exec(p) : null;
    if (embed) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
      const open = !accessState().construction || hasAccess(req) || (LOCAL.test(visitor(req)) && process.env.ACCESS_LOCAL !== "closed");
      if (open) return sendPrivateShell(req, res, shell, () => undefined, next);
      void validEmbedToken(embed[1] ?? "").then(
        (ok) => (ok ? sendPrivateShell(req, res, shell, grantEmbedPass, () => sendDoor(req, res, "soon", 200)) : sendDoor(req, res, "soon", 200)),
        () => sendDoor(req, res, "soon", 200),
      );
      return;
    }
    if (!accessState().construction) return next();
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    if (p === "/robots.txt") {
      res.type("text/plain").setHeader("Cache-Control", "no-store");
      res.send("User-agent: *\nDisallow: /\n");
      return;
    }
    if (LOCAL.test(visitor(req)) && process.env.ACCESS_LOCAL !== "closed") return next();
    // A twisted address (/soon/../media/…) never goes further without access.
    if (TWISTED.test(p) && !hasAccess(req)) return sendDoor(req, res, "soon", 200, undefined, "/");
    // The files of the door itself (its fonts, monogram, preview image).
    if (DOOR_FILES.test(p)) return next();
    // The two previews of the client space for Yoni (server/apercu.ts): a valid link and its files, nothing else.
    if ((req.method === "GET" || req.method === "HEAD") && previewOf(p)) return next();
    if (p.startsWith("/api/")) {
      if (OPEN_API.test(p) || hasAccess(req)) return next();
      res.status(403).setHeader("Cache-Control", "no-store");
      res.json({ error: "closed" });
      return;
    }
    if (hasAccess(req)) return next();
    if (req.method !== "GET" && req.method !== "HEAD") return sendDoor(req, res, "soon", 403);
    if (/^\/admin\/?$/.test(p)) return sendDoor(req, res, "admin", 200);
    if (SPACE_PAGE.test(p) || (SPACE_MEDIA.test(p) && !PRIVATE_FILES.test(p) && !p.includes(".."))) {
      void currentClient(req).then(
        (c) => {
          if (!c || c.preview) return sendDoor(req, res, SPACE_PAGE.test(p) ? "vip" : "soon", 200);
          if (!SPACE_PAGE.test(p)) return next();
          fs.readFile(shell, "utf8", (error, html) => {
            if (error) return sendDoor(req, res, "soon", 200);
            grantPass(req, res);
            res.setHeader("Cache-Control", "no-store");
            res.type("html").send(html.replace("<head>", '<head>\n    <meta name="bj-private" content="1" />'));
          });
        },
        () => sendDoor(req, res, "soon", 200),
      );
      return;
    }
    const client = CLIENT_PAGE.exec(p);
    const page = client ? ([p, "vip", ""] as const) : PRIVATE_PAGE.exec(p);
    if (page) {
      const [, kind = "", token = ""] = page;
      const open = client
        ? validClientPage(req, client[1] ?? "", client[2] ?? "")
        : token
          ? validPrivateToken(kind, token)
          : kind === "vip"
            ? (async () => {
                if (sessionClient(req) !== null) return true;
                const c = await currentClient(req);
                return c !== null && !c.preview;
              })()
            : Promise.resolve(false);
      void open.then(
        (ok) => {
          if (!ok) return sendDoor(req, res, kind === "vip" && !token ? "vip" : "soon", 200);
          // The page of the client, alone (src/App.tsx: without the menu and the pages of the site).
          fs.readFile(shell, "utf8", (error, html) => {
            if (error) return sendDoor(req, res, "soon", 200);
            grantPass(req, res);
            res.setHeader("Cache-Control", "no-store");
            res.type("html").send(html.replace("<head>", '<head>\n    <meta name="bj-private" content="1" />'));
          });
        },
        () => sendDoor(req, res, "soon", 200),
      );
      return;
    }
    if (PRIVATE_FILES.test(p) && hasPass(req)) return next();
    // The files of the embed page in a frame of another site that refused its cookie.
    if (PRIVATE_FILES.test(p)) {
      void fromEmbed(req).then(
        (ok) => (ok ? next() : sendDoor(req, res, "soon", 200)),
        () => sendDoor(req, res, "soon", 200),
      );
      return;
    }
    sendDoor(req, res, "soon", 200);
  };
}

/* ---------- The private access (the door's form) ---------- */

export const access = Router();

/** 5 tries per minute and per address. */
const tries = limiter(5, 1);

access.post("/access", express.urlencoded({ extended: false, limit: "8kb" }), async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const next = safeNext(body.next);
  const current = await loadAccess();
  if (!current.construction || hasAccess(req)) {
    res.redirect(303, next);
    return;
  }
  if (!tries.hit(req)) {
    sendDoor(req, res, "soon", 429, "tooMany", next);
    return;
  }
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!password || !(await matches(password, current.hash))) {
    await new Promise((r) => setTimeout(r, 500));
    sendDoor(req, res, "soon", 401, "wrong", next);
    return;
  }
  tries.clear(req);
  grantAccess(req, res);
  res.setHeader("Cache-Control", "no-store");
  res.redirect(303, next);
});

/* ---------- The admin (« Accès au site ») ---------- */

export function accessAdmin(requireAdmin: RequestHandler): Router {
  const admin = Router();
  admin.get("/admin/access", requireAdmin, async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    await loadAccess();
    res.json(accessState());
  });
  admin.put("/admin/access", requireAdmin, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const body = z.object({ construction: z.boolean().optional(), password: z.string().max(200).optional() }).safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: "Réglage invalide." });
      return;
    }
    const { construction, password } = body.data;
    if (password !== undefined) {
      if (password.trim().length < MIN_PASSWORD) {
        res.status(400).json({ error: "Le mot de passe doit avoir au moins " + MIN_PASSWORD + " caractères." });
        return;
      }
      await setPassword(password);
    }
    if (construction !== undefined) await setConstruction(construction);
    // The device of the admin stays open (a new password closes all the others).
    grantAccess(req, res);
    res.json(accessState());
  });
  /** Forgets the password (the site stays under construction, nobody enters until a new one is chosen). */
  admin.delete("/admin/access/password", requireAdmin, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    await setPassword(null);
    await setConstruction(true);
    grantAccess(req, res);
    res.json(accessState());
  });
  return admin;
}
