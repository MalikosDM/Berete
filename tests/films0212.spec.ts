import sharp from "sharp";
import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { publicCatalogue } from "../src/data/relations";
import { PLAY_FROM } from "../src/data/featureFilms";

// Relecture of Malik, 2/12/2026: in his full-page captures of the pages of the pieces, black film frames (the Genki Dama, others),
// and the film of the VfB seen from its beginning (its trunk and the players). Every film frame shows its poster (the piece sharp
// and lit) as long as the film does not play, and the film shows only images from its start on, past its trunk or its fade from
// black. Silent (tests/fixtures.ts).
const cat = publicCatalogue(defaultCatalogue);

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path);
  await page.locator("[data-piece-section]").first().waitFor();
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
}

/** Scrolled down gently to its end, every image asked for, then every poster of a film drawn. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
  });
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>("[data-film-poster]")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20_000 });
}

test("1. a full-page capture of every page of a piece, its films never played: every film frame shows its poster, never black", async ({ page }, info) => {
  test.setTimeout(15 * 60_000);
  // Its films never load: what is seen is what a capture sees before any film plays.
  await page.route(/\.(mp4|webm|mov)(\?|#|$)/, (r) => r.abort());
  const black: string[] = [];
  let frames = 0;
  for (const p of cat.pieces) {
    await open(page, "/pieces/" + p.slug);
    if ((await page.locator("[data-feature-frame]").count()) === 0) continue;
    await settle(page);
    const boxes = await page.locator("[data-feature-frame]").evaluateAll((els) =>
      els
        .map((e) => {
          const r = e.getBoundingClientRect();
          return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
        })
        .filter((b) => b.w > 40 && b.h > 40),
    );
    const shot = await page.screenshot({ fullPage: true, scale: "css", animations: "disabled" });
    const meta = await sharp(shot).metadata();
    for (const [k, b] of boxes.entries()) {
      // Its inside (its border and its buttons left out).
      const left = Math.max(0, b.x + Math.round(b.w * 0.05));
      const top = Math.max(0, b.y + Math.round(b.h * 0.05));
      const width = Math.min(meta.width! - left, Math.round(b.w * 0.9));
      const height = Math.min(meta.height! - top, Math.round(b.h * 0.75));
      if (width < 10 || height < 10) continue;
      const px = await sharp(shot).extract({ left, top, width, height }).greyscale().raw().toBuffer();
      const all = [...px].sort((a, c) => a - c);
      const mean = all.reduce((a, c) => a + c, 0) / all.length;
      const bright = all[Math.floor(all.length * 0.98)]!;
      frames++;
      // A jewel on black: dark around it, bright on it (the poster of the VfB: its ring; never a black frame, 0 to 10 everywhere).
      if (mean < 12 || bright < 90) black.push(p.slug + " film " + (k + 1) + ": mean " + Math.round(mean) + ", brightest " + bright);
    }
  }
  expect(frames, info.project.name + ": film frames measured").toBeGreaterThan(15);
  expect(black, info.project.name).toEqual([]);
});

test("2. the VfB film plays from its rings set down (4 s), the Genki Dama past its fade from black (3 s), shown only from there", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Chromium plays the same film as the phone, same seconds (WebKit draws a film of the live site black in a canvas).");
  expect(PLAY_FROM["vfb-stuttgart-dfb-pokal-2025"]).toBe(4);
  expect(PLAY_FROM["kevin-schade-dragon-ball-pendant"]).toBe(3);
  for (const slug of ["vfb-stuttgart-dfb-pokal-2025", "kevin-schade-dragon-ball-pendant"]) {
    await open(page, "/pieces/" + slug);
    const frame = page.locator("[data-piece-section='film'] [data-feature-frame]").first();
    await frame.scrollIntoViewIfNeeded();
    const video = frame.locator("video");
    await expect(video).toHaveAttribute("src", new RegExp("#t=" + PLAY_FROM[slug] + "$"));
    // Its poster until it draws an image of its own, then the film.
    await expect(frame.locator("[data-film-poster]")).toHaveAttribute("data-shown", "film", { timeout: 30_000 });
    const t = await video.evaluate((v: HTMLVideoElement) => v.currentTime);
    expect(t, slug).toBeGreaterThanOrEqual(PLAY_FROM[slug]! - 0.05);
    // Off screen it rests, its poster back over it.
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect(frame.locator("[data-film-poster]")).toHaveAttribute("data-shown", "poster", { timeout: 10_000 });
  }
});
