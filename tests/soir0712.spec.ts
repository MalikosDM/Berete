// The additions of 07/12/2026 in the evening (Malik, after the busts and the Atelier). Run online with the test pass
// (ACCESS_TEST_TOKEN, BASE_URL=https://beretejewellers.com): only a check made online counts. Silent (./fixtures).
//  1. Noah Okafor — Jersey Pendant in its own world (Y copie 19): the night stadium seen from the pitch, Nigeria on the left,
//     Switzerland on the right (scripts/universe-media.mjs « okafor-stade », a taller copy by scripts/universe-tall.py and its own
//     crop for a phone); « Watch the Making Of » leads to its steps in The Atelier; its bust may again be chosen for the home.
//  2. Eljero Elia — Clover Medallion: its front view (made again by AI from its real photos, validated by Malik) in the opening,
//     on its card and in its link preview; its real photos stay in Every Angle.
//  3. The Safi Link: its removable link in three real photos, in this order, beside its detail on the jersey page and beside
//     « 03 — The Interchangeable Connection » on its own page: the link alone, the chain clipped on the jersey pendant, the
//     necklace closed and worn. Never twice the same photo on a page.
import { expect, test, type Page } from "./fixtures";
import { CUTOUTS } from "../src/data/showcase";
import { MUSEE, cleanMusee } from "../src/data/musee";
import { SAFI_SEQUENCE } from "../src/data/magazine";
import share from "../src/data/share.generated.json" with { type: "json" };
import { skipIntro } from "./helpers";

const JERSEY = "noah-okafor-jersey-pendant";
const ELJERO = "eljero-elia-clover-medallion";
const phone = (name: string) => name.startsWith("iphone");

async function open(page: Page, path: string) {
  await skipIntro(page);
  await page.goto(path, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
}

/** Scrolls the whole page slowly (its lazy photos load), then back to the top. */
async function scrollAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
  });
}

/** "folder/file" of a photo of the site, without its size, its version or its retry ("/media/hd/x/p06.w640.webp" → "x/p06"). */
const photoKey = (src: string) => {
  const path = new URL(src, "https://x").pathname;
  const parts = path.split("/");
  let file = (parts.pop() ?? "").replace(/\.(webp|avif|jpe?g|png)$/, "");
  for (let before = ""; before !== file; ) {
    before = file;
    file = file.replace(/\.(w\d+|loupe|[0-9a-f]{10})$/, "");
  }
  return (parts.pop() ?? "") + "/" + file;
};

/** The three photos of the sequence beside a detail: their "folder/file", in order, each loaded. */
async function sequenceOf(page: Page) {
  const seq = page.locator("[data-detail-sequence]");
  await expect(seq).toHaveCount(1);
  await seq.scrollIntoViewIfNeeded();
  const imgs = seq.locator("[data-sequence-step] img");
  await expect(imgs).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await imgs.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(() => imgs.nth(i).evaluate((e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth), { timeout: 15_000 }).toBeGreaterThan(200);
  }
  return imgs.evaluateAll((els) => els.map((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src));
}

/** Every photo of the content of the page ("folder/file"), See More opened; the menu, the foot and the universe left out. */
async function pagePhotos(page: Page) {
  for (const more of await page.locator("[data-angle-more]").all()) {
    await more.scrollIntoViewIfNeeded();
    await more.click();
  }
  await scrollAll(page);
  const srcs = await page.locator("article[data-piece] img").evaluateAll((els) =>
    els
      .filter((e) => !e.closest(".universe, [data-piece-cover], [data-worn-with], [data-similar], [data-piece-nav]"))
      .map((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).getAttribute("src") || "")
      .filter((s) => s.includes("/media/")),
  );
  return srcs.map(photoKey);
}

test("the data: the stadium of the jersey, the front view of Eljero Elia, the jersey bust among the choices", () => {
  expect(CUTOUTS[ELJERO]!.map((v) => v.id)).toEqual(["front"]);
  expect(CUTOUTS[ELJERO]![0]!.clean).toBe(true);
  expect((share.pieces as Record<string, { src: string }>)[ELJERO]!.src).toMatch(new RegExp("^/media/share/pieces/" + ELJERO + "\\.jpg\\?v="));
  expect(Object.keys(MUSEE!.busts)).toContain(JERSEY);
  expect(cleanMusee([JERSEY])[0]).toBe(JERSEY);
  expect(SAFI_SEQUENCE).toEqual(["the-safi-link/clasp", JERSEY + "/p06", "the-safi-link/p01"]);
});

test("1. the jersey pendant in its night stadium, its Safi Link in three photos, its way to The Atelier", async ({ page }, info) => {
  test.setTimeout(120_000);
  await open(page, "/pieces/" + JERSEY);
  await expect(page.locator(".universe")).toHaveAttribute("data-backdrop", "okafor-stade");
  // Its own image of the stadium, loaded (its crop for a phone on an iPhone).
  const bg = page.locator(".universe img[src*='okafor-stade'], .universe source[srcset*='okafor-stade']");
  await expect.poll(() => bg.count(), { timeout: 15_000 }).toBeGreaterThan(0);
  await expect
    .poll(() => page.locator(".universe img").evaluateAll((els) => els.filter((e) => (e as HTMLImageElement).currentSrc.includes("okafor-stade") && (e as HTMLImageElement).naturalWidth > 0).map((e) => (e as HTMLImageElement).currentSrc)), { timeout: 20_000 })
    .toEqual(expect.arrayContaining([expect.stringContaining(phone(info.project.name) ? "okafor-stade-m-" : "okafor-stade-")]));
  // The title readable on the stadium (the decor never takes the eye from it).
  await expect(page.locator("[data-piece-cover] h1, article[data-piece] h1").first()).toBeVisible();
  // Its eight details of Y copie 19; the seventh, The Safi Link, in three real photos, in order.
  await scrollAll(page);
  await expect(page.locator("[data-magazine-block]")).toHaveCount(8);
  const seq = (await sequenceOf(page)).map(photoKey);
  expect(seq).toEqual(["the-safi-link/clasp", JERSEY + "/p06", "the-safi-link/p01"]);
  await expect(page.locator("[data-detail-sequence]").locator("xpath=ancestor::li[1]")).toContainText(/Safi Link/i);
  // Never twice the same photo on the page (p06 left Every Angle for the sequence; its old close-up p03 is gone).
  const photos = await pagePhotos(page);
  const twice = photos.filter((k, i) => photos.indexOf(k) !== i);
  expect(twice, "photos shown twice: " + twice.join(", ")).toEqual([]);
  const detailPhotos = (await page.locator("[data-magazine-block] img").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src))).map(photoKey);
  expect(detailPhotos).not.toContain(JERSEY + "/p03");
  // « Watch the Making Of »: discreet, toward its steps in The Atelier.
  const making = page.locator("[data-enter-atelier-link]");
  await expect(making).toHaveAttribute("href", "/atelier/making-of?piece=" + JERSEY);
  await making.scrollIntoViewIfNeeded();
  await expect(making).toBeVisible();
  // The Moment of Reveal: its film never starts by itself.
  const film = page.locator("[data-piece-section='reveal'] video").first();
  if ((await film.count()) > 0) expect(await film.evaluate((v) => (v as HTMLVideoElement).paused || (v as HTMLVideoElement).muted)).toBe(true);
});

test("1. its way to The Atelier opens on its steps", async ({ page }) => {
  await open(page, "/atelier/making-of?piece=" + JERSEY);
  const steps = page.locator("[data-atelier-piece]");
  await expect(steps).toHaveCount(1, { timeout: 15_000 });
  await expect.poll(() => steps.evaluate((e) => e.getBoundingClientRect().top), { timeout: 10_000 }).toBeLessThan(400);
});

test("1. the jersey bust for the home: its files online, at the quality of the others", async ({ page }) => {
  const bust = MUSEE!.busts[JERSEY]!;
  const base = MUSEE!.busts["the-safi-link"]!;
  expect(bust.webp.map((x) => x.w)).toEqual(base.webp.map((x) => x.w));
  for (const x of bust.webp) {
    const r = await page.request.get(x.src);
    expect(r.status(), x.src).toBe(200);
    expect(r.headers()["content-type"], x.src).toContain("image/webp");
  }
});

test("2. Eljero Elia: the medallion from the front in its opening and on its card, its real photos in Every Angle", async ({ page }) => {
  await open(page, "/pieces/" + ELJERO);
  const img = page.locator("[data-piece-cover] [data-showcase] img >> visible=true").first();
  await expect(img).toHaveAttribute("src", new RegExp("/media/cutouts/" + ELJERO + "/front-"));
  await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth), { timeout: 15_000 }).toBeGreaterThan(300);
  await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", new RegExp("/media/share/pieces/" + ELJERO + "\\.jpg"));
  await scrollAll(page);
  const angles = await page.locator("[data-angle] img").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src));
  expect(angles.some((s) => s.includes("/media/stories/eljero-elia/")), "its real photos in Every Angle").toBe(true);
  expect(angles.some((s) => s.includes("/media/extra/" + ELJERO + "/front")), "the front view never twice").toBe(false);
  await open(page, "/creations");
  const card = page.locator("[data-piece-card='" + ELJERO + "'] img").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("src", new RegExp("eljero-elia-clover-medallion/front"));
});

test("3. The Safi Link: « 03 — The Interchangeable Connection » in the same three photos, each once on the page", async ({ page }) => {
  test.setTimeout(120_000);
  await open(page, "/pieces/the-safi-link");
  await scrollAll(page);
  const seq = (await sequenceOf(page)).map(photoKey);
  expect(seq).toEqual(["the-safi-link/clasp", JERSEY + "/p06", "the-safi-link/p01"]);
  await expect(page.locator("[data-detail-sequence]").locator("xpath=ancestor::li[1]")).toContainText(/Interchangeable/i);
  // « SEE MORE » kept (Yoni's brief): its worn photo moved into the sequence, the necklace carrying the jersey pendant instead.
  await expect(page.locator("[data-piece-section='angles'] [data-angle-more]")).toBeVisible();
  const photos = await pagePhotos(page);
  const twice = photos.filter((k, i) => photos.indexOf(k) !== i);
  expect(twice, "photos shown twice: " + twice.join(", ")).toEqual([]);
  expect(photos).toContain(JERSEY + "/p20");
  // The card toward the jersey pendant never shows a photo of the page again.
  const card = (await page.locator("[data-worn-with] img").first().evaluate((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src));
  expect(photos).not.toContain(photoKey(card));
});
