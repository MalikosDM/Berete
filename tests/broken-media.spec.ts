import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { publicCatalogue } from "../src/data/relations";
import { SETTINGS } from "../src/data/artOfSetting";

// No broken photo nor film anywhere (Malik, 7/12/2026: the Tulips on Tour Medallion seen broken in its opening, online).
// Every page that shows the pieces (the 43 pieces, the home, the Atelier and its 12 settings, The House, The Bespoke
// Journey, the trunks), in English and in French, at 1440 and on the iPhone: the page is scrolled to its bottom, then
// every image that finished with nothing to show (width 0), every film in error, every file of the site answered with an
// error (404…) or with the door of the site under construction (a page instead of a photo), and every request that failed
// are listed. Meant to be run ONLINE (BASE_URL=https://beretejewellers.com, ACCESS_TEST_TOKEN): silent (fixtures).
const pieces = publicCatalogue(defaultCatalogue).pieces.map((p) => "/pieces/" + p.slug);
// ONLY_PAGES="/,/pieces/the-safi-link": only these pages (a pass that touched a few of them).
const ONLY = process.env.ONLY_PAGES?.split(",").filter(Boolean);
const PAGES = ONLY ?? ["/", "/atelier", ...SETTINGS.map((s) => "/atelier/art-of-setting/" + s.slug), "/about", "/process", "/boxes", ...pieces];
const LANGS = ["", "/fr"];
const CHUNKS = ONLY ? 1 : 10;

type Problem = { page: string; what: string };

async function scan(page: Page, path: string): Promise<Problem[]> {
  const problems: Problem[] = [];
  const origin = new URL(process.env.BASE_URL ?? "http://localhost:3001").origin;
  const onResponse = (res: import("@playwright/test").Response) => {
    const url = res.url();
    if (!url.startsWith(origin) || url.includes("/api/")) return;
    const type = res.request().resourceType();
    if (res.status() >= 400) problems.push({ page: path, what: res.status() + " " + url });
    else if ((type === "image" || type === "media") && (res.headers()["content-type"] ?? "").includes("text/html"))
      problems.push({ page: path, what: "door instead of a file: " + url });
  };
  const onFailed = (req: import("@playwright/test").Request) => {
    const error = req.failure()?.errorText ?? "";
    const type = req.resourceType();
    // A film or a preloaded image dropped by the browser itself (it changed its mind, the page moved on) is not a failure.
    if (/ERR_ABORTED|cancelled|Load request cancelled|NS_BINDING_ABORTED/i.test(error)) return;
    if (type === "image" || type === "media" || type === "stylesheet" || type === "script" || type === "font")
      problems.push({ page: path, what: "failed (" + error + ") " + req.url() });
  };
  page.on("response", onResponse);
  page.on("requestfailed", onFailed);
  await page.goto(path, { waitUntil: "load", timeout: 90_000 });
  await page.waitForTimeout(800);
  // Down to the bottom, a screen at a time: the lazy photos and films ask for their files on the way.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 260));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 900));
  });
  // The images still on their way: a few seconds more.
  await page
    .waitForFunction(() => [...document.images].every((i) => i.complete || i.loading === "lazy"), null, { timeout: 10_000 })
    .catch(() => undefined);
  await page.waitForTimeout(400);
  const broken = await page.evaluate(() => {
    const out: string[] = [];
    for (const img of [...document.images]) {
      const src = img.currentSrc || img.src;
      if (!src || src.startsWith("data:")) continue;
      if (img.complete && img.naturalWidth === 0) out.push("image " + (img.getAttribute("alt") ?? "") + " " + src);
    }
    for (const v of [...document.querySelectorAll("video")]) {
      if (v.error) out.push("film error " + v.error.code + " " + (v.currentSrc || v.querySelector("source")?.src || ""));
    }
    return out;
  });
  for (const what of broken) problems.push({ page: path, what });
  page.off("response", onResponse);
  page.off("requestfailed", onFailed);
  return problems;
}

for (let c = 0; c < CHUNKS; c++) {
  test("no broken photo nor film, pages " + (c + 1) + "/" + CHUNKS, async ({ page }) => {
    test.setTimeout(30 * 60_000);
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("bj-intro-seen", "1");
      } catch {
        /* private browsing */
      }
    });
    const mine = LANGS.flatMap((l) => PAGES.map((p) => (l + p === "/fr/" ? "/fr" : l + p))).filter((_, i) => i % CHUNKS === c);
    const all: Problem[] = [];
    for (const path of mine) {
      let found = await scan(page, path).catch((e: Error) => [{ page: path, what: "page did not open: " + e.message.split("\n")[0] }]);
      // A failure seen once is checked again: what stays broken is real.
      if (found.length) {
        const again = await scan(page, path).catch((e: Error) => [{ page: path, what: "page did not open: " + e.message.split("\n")[0] }]);
        found = found.map((p) => ({ ...p, what: p.what + (again.some((a) => a.what === p.what) ? "  [again]" : "  [once]") }));
      }
      all.push(...found);
    }
    for (const p of all) console.log("BROKEN " + test.info().project.name + " " + p.page + "  " + p.what);
    expect(all.filter((p) => p.what.endsWith("[again]")), all.map((p) => p.page + " " + p.what).join("\n")).toEqual([]);
  });
}
