// The finishes of 6/12/2026 (Malik, after checking the 43 pages of the pieces and every page of the site): 1. The House, never the
// same photo twice on a page (chapters 5 and 8, 10 and 12 showed the same sitting), in the 6 languages, the home page too; 2. the
// watches of Radja Nainggolan and Tajon Buchanan set in their world, never a rectangle pasted in the middle of the gears, the watch
// itself untouched; 3. The Bespoke Journey filling the screen of a computer (the six steps in a frieze, the three questions on one
// line), the iPhone unchanged. Silent (tests/fixtures.ts).
import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { HOUSE_CHAPTERS, HOUSE_SITTINGS, housePagePhotos, photoFile } from "../src/data/house";

const LANGS = ["", "/fr", "/es", "/de", "/nl", "/ar"];
const phone = (name: string) => name.startsWith("iphone");

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
}

/** The photos of Yoni on a page (his folder of The House, his WhatsApp photos), by file, then by sitting. */
async function housePhotos(page: Page): Promise<string[]> {
  const srcs = await page.locator("img").evaluateAll((els) => els.map((e) => e.getAttribute("src") || (e.getAttribute("srcset") ?? "").split(" ")[0]!).filter((s) => /\/media\/(house|extra\/house)\//.test(s)));
  return srcs.map(photoFile);
}
const twice = (files: string[]) => {
  const seen = new Map<string, string>();
  const wrong: string[] = [];
  for (const f of files) {
    for (const key of ["file:" + f, "sitting:" + (HOUSE_SITTINGS[f] ?? f)]) {
      if (seen.has(key)) wrong.push(f + " and " + seen.get(key) + " (" + key + ")");
      seen.set(key, f);
    }
  }
  return wrong;
};

test("1. The House: each photo of Yoni once on the page, never two of one sitting (the data)", () => {
  const { portrait, chapters, quotes } = housePagePhotos(defaultCatalogue);
  expect(chapters).toHaveLength(HOUSE_CHAPTERS);
  const all = [portrait, ...chapters, ...quotes].flatMap((m) => (m ? [photoFile(m.src)] : []));
  expect(twice(all)).toEqual([]);
  // Chapters 5 and 8 (the desk and its tray), 10 and 12 (the wall of the Inter): the first keeps it, the second shows none.
  expect(chapters.flatMap((m, i) => (m ? [i + 1] : []))).toEqual([4, 5, 9, 10, 11]);
});

for (const lang of LANGS) {
  test("1. The House and the home page" + (lang ? " (" + lang.slice(1) + ")" : " (en)") + ": never the same photo twice", async ({ page }) => {
    await open(page, lang + "/about");
    // The portrait at once, the photos of the chapters with the page (the catalogue of the site).
    await expect(page.locator("[data-house-photo] img")).toHaveCount(6, { timeout: 15_000 });
    const about = await housePhotos(page);
    expect(about.length).toBe(6);
    expect(twice(about)).toEqual([]);
    await open(page, lang + "/");
    await expect(page.locator("[data-home-portrait] img")).toHaveCount(1, { timeout: 15_000 });
    const home = await housePhotos(page);
    expect(home.length).toBeGreaterThanOrEqual(1);
    expect(twice(home)).toEqual([]);
  });
}

// 2. The two watches: since 07/12/2026 (afternoon) the watch alone, image made again by AI from the real photos and validated by
// Malik, cut out in its world like every other piece; the photo of the wrist is gone: tests/montres0712.spec.ts.

test("3. The Bespoke Journey: a frieze filling the screen of a computer, the three questions on one line; the iPhone unchanged", async ({ page }, info) => {
  const tops = (sel: string) => page.locator(sel).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top + scrollY)));
  const box = (sel: string) => page.locator(sel).first().evaluate((e) => {
    const b = e.getBoundingClientRect();
    return { left: b.left, right: b.right, width: b.width };
  });
  if (phone(info.project.name)) {
    await open(page, "/process");
    // As before: the steps under each other in a column, the questions under each other.
    const steps = await tops("[data-timeline-step]");
    expect(steps).toHaveLength(6);
    for (let i = 1; i < 6; i++) expect(steps[i]!).toBeGreaterThan(steps[i - 1]!);
    const q = await tops("[data-journey-order], [data-journey-time], [data-journey-price]");
    expect(q[1]!).toBeGreaterThan(q[0]!);
    expect(q[2]!).toBeGreaterThan(q[1]!);
    expect((await box("[data-timeline-list]")).width).toBeLessThanOrEqual(762);
    return;
  }
  for (const [width, height, perLine] of [
    [1440, 900, 6],
    [1280, 800, 6],
    [1920, 1080, 6],
    [1024, 768, 3],
  ] as const) {
    await page.setViewportSize({ width, height });
    await open(page, "/process");
    const list = await box("[data-timeline-list]");
    // The width of its frame (the frame of every page, inside its margins).
    const frame = await page.locator("[data-timeline] .wrap").first().evaluate((e) => {
      const s = getComputedStyle(e);
      return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    });
    // The width of the page, no longer a column of 760 px in the middle: nothing empty on the right.
    expect(list.width, width + " px").toBeGreaterThan(frame - 2);
    expect(list.right, width + " px").toBeGreaterThan(width * 0.75);
    const steps = await tops("[data-timeline-step]");
    expect(new Set(steps.slice(0, perLine)).size, width + " px: the first line of steps").toBe(1);
    // The three questions side by side.
    const q = await tops("[data-journey-order], [data-journey-time], [data-journey-price]");
    expect(new Set(q).size, width + " px: the questions on one line").toBe(1);
    // Its first images in the first screen.
    const first = await page.locator("[data-timeline-step='1'] img").first().evaluate((e) => e.getBoundingClientRect().bottom);
    expect(first).toBeLessThanOrEqual(height);
    await page.screenshot({ path: "verification/" + info.project.name + "/finitions0612-journey-" + width + ".jpg", type: "jpeg", quality: 70 });
  }
});
