// The 34 written documents of Yoni (.local/messages-yoni/, 7/12/2026): every one applied as he wrote it. This test holds the points of
// this pass: The Art of Setting (Y copie 31: 12 techniques, one page each, the names clickable in the pages of the pieces), SKP — The
// Butterfly Effect (Y copie 32), N°14 — Astralis (Y copie 30: the film v07 gone everywhere, the collector never named), Losene Keita —
// Black Panther (Y copie 29 and Malik: the official name, his texts, the old address), FAM 1 (Y copie 28: no Atelier, no Circle), the
// Dragon Ball quote, the 5 T of Marcus Thuram, the Atelier « BEYOND THE EXPECTED », the opening of the home page and The House
// (Y copie 2). Silent (tests/fixtures.ts).
import { expect, test, type Page } from "./fixtures";
import { SETTINGS } from "../src/data/artOfSetting";
import { YONI } from "../src/data/yoni2711";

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
const text = (page: Page) => page.locator("body").innerText();

test("The Art of Setting: in the Atelier, the 12 techniques, each card a real macro, its name and its sentence, each with its own page", async ({ page }) => {
  await open(page, "/atelier/art-of-setting");
  const gallery = page.locator("[data-art-of-setting]");
  await expect(gallery).toHaveCount(1);
  await expect(gallery.locator("[data-setting-card]")).toHaveCount(12);
  const names = await gallery.locator("[data-setting-card]").allTextContents();
  for (const s of SETTINGS) expect(names.join(" | ").toUpperCase()).toContain(s.name.toUpperCase());
  // Never the old names (Yoni renamed them): Invisible, Prong. (His technical subtitles say what the technique is called elsewhere,
  // « Herringbone Invisible Setting »: on its page and on its card since 07/12/2026, left out here.)
  const all = await gallery.evaluate((e) => {
    const c = e.cloneNode(true) as HTMLElement;
    c.querySelectorAll("[data-setting-conventional]").forEach((x) => x.remove());
    return c.textContent ?? "";
  });
  expect(all).not.toMatch(/\bInvisible Setting\b|\bProng\b/i);
  // One page per technique, at its own address: its macro, its name, its sentence, the creations that carry it.
  for (const s of SETTINGS) {
    await open(page, "/atelier/art-of-setting/" + s.slug);
    await expect(page.locator("[data-setting-page]")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(new RegExp(s.name, "i"));
    await expect(page.locator("[data-setting-text]")).toHaveText(s.text);
    await expect(page.locator("[data-setting-macro] img")).toHaveCount(1);
    expect(await page.locator("[data-setting-macro] img").evaluate((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0)).toBe(true);
    // The journey works both ways: from the technique to its creations (« EXPLORE THE CREATION »).
    const creations = page.locator("[data-setting-creation]");
    expect(await creations.count()).toBeGreaterThan(0);
    await expect(page.locator("[data-all-settings]")).toHaveCount(1);
  }
  // Never: the house invented a technique.
  for (const s of SETTINGS) expect(s.text).not.toMatch(/invent|first to|pioneer/i);
});

test("The Art of Setting: from a piece to the technique (the names in Composition and The Art of Detail are links)", async ({ page }) => {
  await open(page, "/pieces/skp-the-butterfly-effect");
  const links = page.locator("[data-setting-link]");
  expect(await links.count()).toBeGreaterThan(3);
  const href = await links.first().getAttribute("href");
  expect(href).toMatch(/\/atelier\/art-of-setting\/[a-z-]+-setting$/);
  await links.first().click();
  await expect(page).toHaveURL(/\/atelier\/art-of-setting\//);
  await expect(page.locator("[data-setting-page]")).toHaveCount(1);
});

test("SKP — The Butterfly Effect: its name, its three lines, its texts word for word, the chain as an artwork beyond the pendant", async ({ page }) => {
  await open(page, "/pieces/skp-the-butterfly-effect");
  await expect(page.locator("h1")).toContainText(/SKP/);
  const main = await text(page);
  expect(main).toContain("The Art of Standing Apart");
  expect(main).toContain("Created exclusively for Michy Batshuayi");
  expect(main).toContain("Bespoke SKP Butterfly Pendant & Matching Butterfly Chain");
  for (const p of YONI["skp-the-butterfly-effect"]!.story) expect(main.replace(/\s+/g, " ")).toContain(p.replace(/\s+/g, " "));
  await expect(page.locator("[data-piece-section='beyond-pendant']")).toHaveCount(1);
  expect(main).toContain("Two elements. One complete vision.");
});

test("N°14 — Astralis: the film « WORN — In motion » (v07) gone everywhere, the collector never named, his lines", async ({ page }) => {
  await open(page, "/pieces/celestial-initial-medallion");
  await expect(page.locator("h1")).toContainText(/Astralis/i);
  const html = await page.content();
  expect(html).not.toMatch(/celestial-initial-medallion\/v07/);
  const main = await text(page);
  expect(main).toContain("An Identity Written in the Stars");
  expect(main).not.toMatch(/In motion/i);
  for (const p of YONI["celestial-initial-medallion"]!.story) expect(main.replace(/\s+/g, " ")).toContain(p.replace(/\s+/g, " "));
});

test("Losene Keita — Black Panther: the official name, his texts (never « claws polished black » nor a belt « in yellow and rose gold »), the old address", async ({ page }) => {
  await open(page, "/pieces/panther-champion-pendant");
  await expect(page).toHaveURL(/\/pieces\/losene-keita-black-panther$/);
  await expect(page.locator("h1")).toContainText(/Losene Keita/i);
  await expect(page.locator("h1")).toContainText(/Black Panther/i);
  const main = await text(page);
  expect(main).not.toMatch(/polished black|yellow and rose gold|Paris, 5 September/i);
  for (const p of YONI["losene-keita-black-panther"]!.story) expect(main.replace(/\s+/g, " ")).toContain(p.replace(/\s+/g, " "));
  expect(main).toContain("FROM CREATION TO CELEBRATION");
  await expect(page.locator("[data-box-subtitle]")).toHaveText(/THE CUSTOM PRESENTATION BOX/i);
  // The same name in the other languages.
  for (const lang of ["/fr", "/ar"]) {
    await open(page, lang + "/pieces/losene-keita-black-panther");
    await expect(page.locator("h1")).toContainText(/Losene Keita/i);
  }
});

test("FAM 1: its name, Family First, never the Atelier nor the Circle (no permission yet)", async ({ page }) => {
  await open(page, "/pieces/tanguy-nianzou-fam-medallion");
  await expect(page.locator("h1")).toContainText("FAM 1");
  const main = await text(page);
  expect(main).toContain("Family First");
  await expect(page.locator("[data-piece-section='atelier'], [data-piece-section='circle'], [data-watch-making]")).toHaveCount(0);
  await expect(page.locator("[data-piece-section='real-life']")).toHaveCount(1);
});

test("Dragon Ball: « Not power taken, but power entrusted. » closes The Vision, in the 6 languages", async ({ page }) => {
  for (const lang of ["", "/fr", "/es", "/de", "/nl", "/ar"]) {
    await open(page, lang + "/pieces/kevin-schade-dragon-ball-pendant");
    const q = page.locator("[data-vision-quote]");
    await expect(q).toHaveCount(1);
    if (!lang) await expect(q).toContainText("Not power taken, but power entrusted.");
    else expect((await q.innerText()).trim().length).toBeGreaterThan(10);
  }
});

test("T9: The Evolution of a Signature shows the T pendants of Marcus with their photo, in a gallery, each linked to its page when it has one", async ({ page }, info) => {
  await open(page, "/pieces/marcus-thuram-t-serpent-pendant");
  const steps = page.locator("[data-evolution-step]");
  // (Malik, 07/12/2026: never an empty frame; the first card a photo, on the iPhone too.)
  await expect(steps).toHaveCount(4);
  await expect(page.locator("[data-evolution-step][data-has-photo]")).toHaveCount(4);
  await expect(steps.first().locator("img")).toBeVisible();
  await expect(page.locator("[data-evolution-link]")).not.toHaveCount(0);
  if (!phone(info.project.name)) {
    // One row on a computer: the five frames at the same height.
    const boxes = await steps.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(boxes).size).toBe(1);
  }
});

test("The Atelier: BEYOND THE EXPECTED, his philosophy and the sentence of the house", async ({ page }) => {
  await open(page, "/atelier/beyond-the-expected");
  const section = page.locator("[data-philosophy]");
  await section.scrollIntoViewIfNeeded();
  const main = (await section.textContent()) ?? "";
  expect(main).toMatch(/Beyond the Expected/i);
  expect(main).toContain("No vision too bold. No detail without purpose.");
  await expect(page.locator("[data-philosophy-signature]")).toHaveText("We don't begin with what has been done. We begin with what could be.");
});

test("Home: THE ART OF INDIVIDUALITY, Where Diamond Heritage Meets Contemporary Culture, EXPLORE THE CREATIONS, on the floor of the museum", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator("[data-home-tagline]")).toHaveText(/The Art of Individuality/i);
  await expect(page.locator("[data-home-opening-line]")).toHaveText("Where Diamond Heritage Meets Contemporary Culture");
  const explore = page.locator("[data-home-explore]");
  await expect(explore).toHaveText(/Explore the Creations/i);
  // All three inside the room, never over the header.
  const room = (await page.locator("[data-home-photo-frame]").boundingBox())!;
  const b = (await explore.boundingBox())!;
  expect(b.y + b.height).toBeLessThanOrEqual(room.y + room.height + 1);
  await explore.click();
  await expect(page).toHaveURL(/\/creations$/);
  await open(page, "/fr/");
  await expect(page.locator("[data-home-tagline]")).toHaveText(/L’Art de la singularité/i);
});

test("The House: the three quotes weightier than the text, more air between the chapters", async ({ page }) => {
  await open(page, "/about");
  const quotes = page.locator("[data-house-quote-text]");
  await expect(quotes).toHaveCount(3);
  const size = await quotes.first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  const body = await page.locator("[data-house-chapter] p").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(size).toBeGreaterThan(body * 1.5);
  const pad = await page.locator("[data-house-chapter]").first().evaluate((e) => parseFloat(getComputedStyle(e).paddingTop));
  expect(pad).toBeGreaterThanOrEqual(52);
});
