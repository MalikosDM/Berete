import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import compression from "compression";
import express, { type NextFunction, type Request, type Response } from "express";
import { collectionPath, subcategoryByOldSlug } from "../src/data/collections.js";
import { RENAMED_PIECES } from "../src/data/pieces.js";
import { leftTheCircle, removedPieceTarget } from "../src/data/relations.js";
import { access, accessAdmin, gate } from "./access.js";
import { apercu } from "./apercu.js";
import { accessState, loadAccess } from "./access-state.js";
import { readCatalogue, syncCatalogue } from "./catalogue.js";
import { imagine } from "./imagine.js";
import { seedDemo } from "./models/demo.js";
import { resumeJobs } from "./models/jobs.js";
import { models } from "./routes/models.js";
import { modelExtras } from "./routes/model-extras.js";
import { hdri } from "./routes/hdri.js";
import { sendPage } from "./pages.js";
import { homeTexts } from "./routes/home-texts.js";
import { shares } from "./routes/shares.js";
import { vip } from "./routes/vip.js";
import { atelierClient, stripeWebhook } from "./routes/atelier-client.js";
import { atelierAdmin } from "./routes/atelier-admin.js";
import { atelierSpace, atelierSpaceAdmin } from "./routes/atelier-space.js";
import { migrateLegacySpaces } from "./atelier/legacy.js";
import { studio } from "./routes/studio.js";
import { loadSecret } from "./secret.js";
import { protect } from "./security.js";
import { requireAdmin, site } from "./routes/site.js";

const app = express();
app.disable("x-powered-by");
// Behind Caddy on the VPS: the real address of the visitor, the security headers, "noindex" until the launch.
protect(app);
// In production the same server serves the built front (npm run build -> dist/).
const dist = path.resolve(process.env.STATIC_DIR ?? "dist");
// While the site is under construction (server/access.ts): « Coming soon » for every visitor without access.
app.use(gate(dist));
// Pages, code and API answers travel compressed (about 5 times lighter); photos and videos already are.
app.use(compression());
// The two previews of the client space for Yoni (20/12/2026): two secret links, demo data only (server/apercu.ts).
app.use(apercu(dist));
// The private correspondence of the contact page carries its photos (up to 6, made lighter in the browser): its own limit.
// The notification of Stripe is read as it came (its signature covers its exact bytes): before any other reading.
app.use("/api/stripe/webhook", express.raw({ type: () => true, limit: "1mb" }));
app.use(stripeWebhook);
const smallJson = express.json({ limit: "2mb" });
const contactJson = express.json({ limit: "34mb" });
// The messages of The Private Atelier carry their attachments (photos, PDF: 4 of 10 MB at most).
const messageJson = express.json({ limit: "60mb" });
// (and the documents Berete publishes for a commission: a PDF or a photo of 20 MB at most, 15/12/2026; the still image of a film).
const MESSAGES = /^\/api\/(?:(?:vip\/atelier|admin\/atelier)\/projects\/[a-z0-9]+\/(?:messages|documents)|admin\/atelier\/journal-files\/[a-z0-9]+\/poster)$/i;
app.use((req, res, next) => (req.method === "POST" && req.path === "/api/contact" ? contactJson : req.method === "POST" && MESSAGES.test(req.path) ? messageJson : smallJson)(req, res, next));

// The private access of the site under construction (the form of « Coming soon ») and its settings in the admin (before
// the routes of the site: /admin/:kind would take /admin/access).
app.use("/api", access);
app.use("/api", accessAdmin(requireAdmin));
// The 3D editor's presets and the versions kept at each save of a model (before the save itself): server/routes/model-extras.ts.
app.use("/api", modelExtras);
app.use("/api", models);
// The share links sealed on the admin's device (/s/<token> and its API): server/routes/shares.ts.
app.use(shares);
// The lightings uploaded in the 3D editor (/api/admin/hdri, their files at /hdri/custom/<file>): server/routes/hdri.ts.
app.use(hdri);
app.use("/api", vip);
// The Private Atelier (27/11/2026): the client's space for his commissions, and its admin (server/routes/atelier-*.ts).
app.use("/api", atelierClient);
app.use("/api", atelierAdmin);
app.use("/api", atelierSpace);
app.use("/api", atelierSpaceAdmin);
// The AI Creation Studio (Phase 2, 27/11/2026): « Create your own piece » (server/routes/studio.ts).
app.use("/api", studio);
// The texts beside the pieces of the home page (before the routes of the site: /admin/:kind would take /admin/home-texts).
app.use("/api", homeTexts);
app.use("/api", site);
// « Imaginez votre création » (Private Enquiries): a first image of the idea of the visitor, made by OpenAI (server/imagine.ts).
app.use("/api", imagine);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

const LANGUAGES = ["fr", "es", "de", "nl", "ar"];

// How long the browser keeps each file. The pages are checked again at every visit (a new version
// shows at once). The code, styles and fonts of a build have their fingerprint in their name: kept a
// year. The photos and videos keep their name when they are encoded again: kept a day, then checked
// in the background for a week.
const PAGE_CACHE = "no-cache";
function cacheFor(file: string): string {
  const relative = path.relative(dist, file).split(path.sep).join("/");
  if (relative.startsWith("assets/")) return "public, max-age=31536000, immutable";
  // The try-on's hand tracker and the lightings of the 3D (their address carries their version): kept 30 days.
  if (relative.startsWith("mediapipe/") || relative.startsWith("hdri/")) return "public, max-age=2592000";
  // Under construction, a photo is kept by the browser of its visitor only (never by a cache on the way).
  if (relative.startsWith("media/")) return (accessState().construction ? "private" : "public") + ", max-age=86400, stale-while-revalidate=604800";
  return PAGE_CACHE;
}

// A private link to a 3D model (/view/<token>) and the client space (/vip, /vip/<token>, a tab of a commission, The Art of
// Setting, From the Atelier, the Inspiration Board), in every language: the empty page of the app, which asks the API. Never indexed.
app.get(/^\/(?:(?:fr|es|de|nl|ar)\/)?(?:view\/[A-Za-z0-9_-]+|vip(?:\/[A-Za-z0-9_-]+)?|vip\/(?:invite|signin)\/[A-Za-z0-9_-]+|vip\/project\/[A-Za-z0-9_-]+(?:\/(?:overview|design|quotation|making|messages|documents))?|vip\/(?:art-of-setting|from-the-atelier)\/[a-z0-9-]{1,120}|create(?:\/[A-Za-z0-9_-]+)?)\/?$/, (_req, res, next) => {
  const shell = path.join(dist, "app.html");
  fs.stat(shell, (error) => (error ? next() : res.sendFile(shell, { headers: { "Cache-Control": PAGE_CACHE, "X-Robots-Tag": "noindex, nofollow" } })));
});

// (08/12/2026) The making-of of a piece is a chapter of the atelier now: /atelier?piece=<piece> → /atelier/making-of?piece=<piece>
// (the links sent before keep working; the page does the same for a link followed inside the site).
app.get(/^\/(?:(?:fr|es|de|nl|ar)\/)?atelier\/?$/, (req, res, next) => {
  const piece = req.query.piece;
  if (typeof piece !== "string" || !/^[a-z0-9-]+$/.test(piece)) return next();
  res.redirect(301, req.path.replace(/\/+$/, "") + "/making-of?piece=" + piece);
});

// The pre-rendered pages are served at their address: /about is about.html,
// /fr is fr.html, /fr/creations is fr/creations.html. This comes before the
// static files, so an address that is also a folder (/creations, /fr) gets its
// page and not a redirect.
app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  let address: string;
  try {
    address = decodeURIComponent(req.path).replace(/\/+$/, "");
  } catch {
    return next();
  }
  if (path.extname(address) !== "") return next();
  // (The home page too: the choices of the admin are written in it, server/pages.ts.)
  const file = address === "" ? path.join(dist, "index.html") : path.join(dist, address + ".html");
  if (!file.startsWith(dist + path.sep)) return next();
  fs.stat(file, (error, stats) => (error || !stats.isFile() ? next() : void sendPage(req, res, file, dist, { "Cache-Control": PAGE_CACHE }).catch(next)));
});
app.use(express.static(dist, { redirect: false, setHeaders: (res, file) => res.setHeader("Cache-Control", cacheFor(file)) }));

// The old addresses of the site lead to the new ones (permanent redirects, in every language):
// /pieces and /capsules/... to /creations, a sub-category under its old address (/creations/jesus-pieces) to its place in
// its collection (/creations/pendants/jesus-pieces), a piece under /creations/<slug> to /pieces/<slug>,
// a renamed piece to its new address, an unpublished piece to the page of its player (else /creations),
// the page of a person who left the circle (all their pieces unpublished) to /players, the address of a box (a box removed
// by Yoni, 21/11/2026, or any other) to the page of the trunks.
app.get(/^(?!\/api\/).*/, async (req, res, next) => {
  const parts = req.path.replace(/\/+$/, "").split("/").slice(1);
  const prefix = LANGUAGES.includes(parts[0] ?? "") ? "/" + parts.shift() : "";
  const [section = "", slug = "", ...rest] = parts;
  let target: string | null = null;
  if ((section === "pieces" && slug === "") || section === "capsules") target = "/creations";
  else if (section === "creations" && slug !== "" && rest.length === 0 && subcategoryByOldSlug(slug)) target = collectionPath(subcategoryByOldSlug(slug)!);
  else if (section === "creations" && slug !== "" && rest.length === 0) target = "/pieces/" + (RENAMED_PIECES[slug] ?? slug);
  else if (section === "pieces" && rest.length === 0 && RENAMED_PIECES[slug]) target = "/pieces/" + RENAMED_PIECES[slug];
  else if (section === "boxes" && slug !== "") target = "/boxes";
  else if ((section === "pieces" || section === "players") && slug !== "" && rest.length === 0) {
    // Only an address without its page comes here: the catalogue of the base says where it leads.
    try {
      const full = await readCatalogue();
      target = section === "pieces" ? removedPieceTarget(full, slug) : leftTheCircle(full, slug) ? "/players" : null;
    } catch {
      target = null;
    }
  }
  if (!target) return next();
  // A place on a page ("…#worn-as-pendant": the part of a piece on the page of that piece) checks the page itself.
  const page = path.join(dist, prefix + target.split("#")[0] + ".html");
  if (!page.startsWith(dist + path.sep)) return next();
  fs.stat(page, (error) => (error ? next() : res.redirect(301, prefix + target)));
});

// Any other address: the "page not found" of its language, with the 404 status.
app.get(/^(?!\/api\/).*/, (req, res) => {
  const language = req.path.split("/")[1] ?? "";
  const page = path.join(dist, ...(LANGUAGES.includes(language) ? [language, "404.html"] : ["404.html"]));
  fs.stat(page, (error) => {
    if (error) res.sendFile(path.join(dist, "index.html"));
    else res.status(404).sendFile(page);
  });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // A form too heavy (photos): the page says it in its language.
  if (typeof error === "object" && error !== null && (error as { type?: string }).type === "entity.too.large") {
    res.status(413).json({ error: "Too large." });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong." });
});

await loadSecret();
await loadAccess();
await syncCatalogue();
await seedDemo();
// The older client spaces moved into their commissions of The Private Atelier (once each; nothing doubled when run again).
await migrateLegacySpaces().catch((e: unknown) => console.error("legacy spaces:", e instanceof Error ? e.message : e));
await resumeJobs();

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
