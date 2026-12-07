import sharp from "sharp";
import { expect, silence, test, type Page } from "./fixtures";
import { HOUSE_SUMMARY, composeHouseSummary } from "../src/data/houseSummary";
import { YONI } from "../src/data/yoni2711";
import { ar } from "../src/i18n/house/ar";
import { de } from "../src/i18n/house/de";
import { en } from "../src/i18n/house/en";
import { es } from "../src/i18n/house/es";
import { fr } from "../src/i18n/house/fr";
import { nl } from "../src/i18n/house/nl";

// The home page of 28/11/2026 (Yoni and Malik): the photo of the opening fills the screen from edge to edge (its ground extended
// around the trunk, never an edge between it and the black of the page), the trunk the size it always had; each great section
// tells more of its piece (real photos, a sentence of Yoni word for word, its way in); the other mechanisms under the Dragon
// Ball; « The House » after Press. At 1280×800, 1440×900, 1920×1080, 2560×1440, 2560×1080 and on an iPhone (WebKit). Silent.
const phone = (name: string) => name.startsWith("iphone");
const SIZES = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 2560, height: 1080 },
];

async function home(page: Page, path = "/") {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path);
  await page.waitForFunction(() => {
    const i = document.querySelector<HTMLImageElement>("[data-home-photo-img]");
    return !!i && i.complete && i.naturalWidth > 0;
  });
  await page.locator("[data-home-photo-img]").evaluate((i: HTMLImageElement) => i.decode().catch(() => undefined));
  await page.waitForTimeout(400);
}

const lum = (d: Buffer, i: number) => 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;

/**
 * The opening seen as pixels: its room under the menu (a computer) or its section under the menu (a phone), a little of what
 * is above and under it, the box of the original photo and the words on its floor.
 */
async function measureOpening(page: Page) {
  const g = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const header = r("header");
    const section = r("[data-home-photo]");
    const frame = r("[data-home-photo-frame]");
    const box = r("[data-home-photo-original]");
    const upright = matchMedia("(max-aspect-ratio: 1/1)").matches;
    const words = ["[data-home-tagline]", "[data-home-discover]"].map((s) => {
      const b = r(s);
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    });
    return { upright, header: header.bottom, top: upright ? header.bottom : frame.top, bottom: upright ? section.bottom : frame.bottom, width: innerWidth, box: { x: box.x, y: box.y, w: box.width, h: box.height }, words, dpr: devicePixelRatio };
  });
  // From 6 px above the room (the menu) to 6 px under it (the next section, after its fine line).
  const clip = { x: 0, y: Math.max(0, g.top - 6), width: g.width, height: g.bottom - g.top + 12 };
  const png = await page.screenshot({ clip, animations: "disabled" });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { g, clip, data, W: info.width, H: info.height, k: info.width / g.width };
}

// (1. The photo of the opening and its extended ground: replaced by the museum on the call of 28/11/2026, tests/appel2811.spec.ts.)

test("2. each great section tells more of its piece: real photos, a sentence of Yoni, its way in; one screen high on a computer", async ({ page }, info) => {
  test.setTimeout(3 * 60_000);
  await home(page);
  // The house: the Butterfly in three moments (the hand of Yoni drawing it, its metal before the setting, its wings set), the
  // sentence of The Bespoke Journey, its world and The Bespoke Journey.
  const house = page.locator("[data-home-story='house']");
  const thread = house.locator("[data-home-thumb]");
  await expect(thread).toHaveCount(3);
  expect(await thread.nth(0).getAttribute("data-home-thumb")).toMatch(/^\/media\/sketches\/michy-batshuayi-butterfly-chain\./);
  expect(await thread.nth(1).getAttribute("data-home-thumb")).toMatch(/\/michy-batshuayi-butterfly-chain\/p77\./);
  expect(await thread.nth(2).getAttribute("data-home-thumb")).toMatch(/michy-batshuayi-butterfly-pendant\/setting\./);
  await expect(house.locator("[data-home-more]")).toHaveText("From a first sketch to the handover in its case: six steps, followed with you on WhatsApp.");
  // One way in per section: The Bespoke Journey; the photo of the piece leads into its world.
  await expect(house.locator("[data-cta]")).toHaveCount(1);
  await expect(house.locator("a[href='/process'][data-cta]")).toHaveCount(1);
  await expect(house.locator("a[data-hero-piece]")).toHaveAttribute("href", "/pieces/skp-the-butterfly-effect");
  // A photo of the thread opens full screen, among the others.
  await thread.nth(0).click();
  await expect(page.locator("[role='dialog']")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[role='dialog']")).toHaveCount(0);

  // The Mechanism: the Dragon Ball and its sphere first, its sentence of Yoni; then the five other mechanisms, each its circle,
  // its title and its sentence (word for word), leading to its piece.
  const mech = page.locator("[data-home-story='mechanism']");
  await expect(mech.locator("[data-sphere-film]")).toHaveCount(1);
  await expect(mech.locator("[data-home-more]")).toHaveText("We therefore engineered the Spirit Bomb to rotate, transforming symbolism into movement.");
  const cards = mech.locator("[data-mechanism]");
  expect(await cards.evaluateAll((as) => as.map((a) => a.getAttribute("data-mechanism")))).toEqual(["vfb-stuttgart-dfb-pokal-2025", "campione-d-italia-2023-2024", "noah-okafor-oka-pendant", "malik-tillman-cross-pendant", "eljero-elia-clover-medallion"]);
  const words = await cards.evaluateAll((as) => as.map((a) => (a as HTMLElement).innerText.replace(/\s+/g, " ").trim()));
  const sentence = (slug: string, label: string) => YONI[slug]!.specs!.find(([l]) => l === label)![1];
  expect(words[0]).toContain(sentence("vfb-stuttgart-dfb-pokal-2025", "HIDDEN MECHANISM"));
  expect(words[1]).toContain(sentence("campione-d-italia-2023-2024", "MECHANISM"));
  expect(words[2]).toContain(sentence("noah-okafor-oka-pendant", "SPECIAL MECHANISM"));
  expect(words[3]).toContain("The central element is designed to rotate, bringing movement to the creation.");
  expect(words[4]).toContain("In the film, the centre turns under the finger.");
  for (const slug of ["vfb-stuttgart-dfb-pokal-2025", "campione-d-italia-2023-2024", "noah-okafor-oka-pendant", "malik-tillman-cross-pendant", "eljero-elia-clover-medallion"]) {
    await expect(mech.locator(`a[data-mechanism='${slug}']`)).toHaveAttribute("href", "/pieces/" + slug);
  }

  // The two championship rings: three real photos each, the sentence of Yoni on the commission, « Enter the World ».
  for (const [slug, re] of [
    ["campione-d-italia-2023-2024", /^Born from a special project/],
    ["vfb-stuttgart-dfb-pokal-2025", /^Created to immortalise/],
  ] as const) {
    const s = page.locator(`[data-home-story='ring-${slug}']`);
    await expect(s.locator("[data-home-thumb]")).toHaveCount(3);
    await expect(s.locator("[data-home-more]")).toHaveText(YONI[slug]!.story.find((x) => re.test(x))!);
    await expect(s.locator(`a[href='/pieces/${slug}'][data-cta]`)).toHaveCount(1);
  }
  // Never a photo of a player taken on the web: the photos of the Inter come from its folder or the hand-over film of Yoni.
  const inter = await page.locator("[data-home-story='ring-campione-d-italia-2023-2024'] [data-home-thumb]").evaluateAll((bs) => bs.map((b) => b.getAttribute("data-home-thumb")));
  for (const src of inter) expect(src).toMatch(/^\/media\/(hd\/campione-d-italia-2023-2024|yoni-2711\/inter-photos)\//);

  // One screen at most on a computer, at every size.
  if (!phone(info.project.name)) {
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await page.waitForTimeout(200);
      const heights = await page.locator("[data-home-story]").evaluateAll((ss) => ss.map((s) => [s.getAttribute("data-home-story"), Math.round(s.getBoundingClientRect().height)] as const));
      for (const [name, h] of heights) expect(h, size.width + "x" + size.height + " " + name).toBeLessThanOrEqual(size.height);
    }
  }
});

test("3. never the same image twice on the home page", async ({ page }) => {
  await home(page);
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await page.waitForTimeout(1200);
  const keys = await page.evaluate(() => {
    const key = (s: string) =>
      s
        .replace(/^https?:\/\/[^/]+/, "")
        .replace(/[?#].*$/, "")
        .replace(/\.(webp|avif|jpe?g|png|mp4)$/i, "")
        .replace(/\.(w\d+|loupe)$/, "")
        .replace(/\.[0-9a-f]{10}$/, "")
        .replace(/-(poster|frame)$/, "")
        .replace(/-(\d{3,4})$/, "");
    const out: string[] = [];
    for (const el of document.querySelectorAll("main img, main video, main [data-home-thumb]")) {
      if (el.closest("header, footer, picture source")) continue;
      // A thumbnail button holds its own photo (counted through its button: its photo is the same file).
      if (el.matches("img") && el.closest("[data-home-thumb]")) continue;
      const src = el.getAttribute("data-home-thumb") ?? el.getAttribute("src") ?? (el as HTMLVideoElement).poster ?? "";
      if (!src || src.startsWith("data:")) continue;
      out.push(key(src));
    }
    return out;
  });
  const seen = new Map<string, number>();
  for (const k of keys) seen.set(k, (seen.get(k) ?? 0) + 1);
  expect([...seen].filter(([, n]) => n > 1).map(([k]) => k)).toEqual([]);
});

test("4. « The House » after Press: the portrait of Yoni, his story in a few sentences of the page The House, its way", async ({ page }) => {
  // Each summary is made of the chapters of its language, nothing added (the recipe of src/data/houseSummary.ts).
  for (const [lang, h] of Object.entries({ en, fr, es, de, nl, ar })) expect(composeHouseSummary(h.chapters, lang as "en"), lang).toBe(HOUSE_SUMMARY[lang as "en"]);
  for (const [path, lang] of [
    ["/", "en"],
    ["/fr", "fr"],
    ["/ar", "ar"],
  ] as const) {
    await home(page, path);
    const order = await page.evaluate(() => [...document.querySelectorAll("main section")].map((s) => s.getAttribute("data-home-story") ?? (s.hasAttribute("data-home-press") ? "press" : "")).filter(Boolean));
    expect(order.indexOf("house-summary"), path).toBe(order.indexOf("press") + 1);
    const s = page.locator("[data-home-story='house-summary']");
    await expect(s.locator("[data-home-text='house-summary']")).toHaveText(HOUSE_SUMMARY[lang]);
    await expect(s.locator("[data-home-portrait] img")).toHaveAttribute("src", /\/media\/house\/portrait/);
    await expect(s.locator("[data-home-house-link]")).toHaveAttribute("href", lang === "en" ? "/about" : "/" + lang + "/about");
  }
});

test("5. the loops of The Mechanism: silent, loaded only on screen, still with « reduce motion »", async ({ page, browser }, info) => {
  await home(page);
  const loops = page.locator("[data-home-loop]");
  expect(await loops.count()).toBeGreaterThanOrEqual(3);
  // Nothing loaded before they come on screen.
  expect(await loops.evaluateAll((vs) => vs.filter((v) => v.getAttribute("src")).length)).toBe(0);
  for (const v of await loops.all()) expect(await v.evaluate((e: HTMLVideoElement) => e.muted && e.loop && e.preload === "none")).toBe(true);
  // (On a phone the cards scroll sideways: the cross of Malik Tillman brought into view.)
  await page.locator("[data-mechanism='malik-tillman-cross-pendant']").scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator("[data-mechanisms] [data-home-loop]").evaluateAll((vs) => vs.filter((v) => v.getAttribute("src")).length), { timeout: 10_000 }).toBeGreaterThan(0);
  // With « reduce motion »: their first image only.
  if (phone(info.project.name)) return;
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 }, baseURL: info.project.use.baseURL });
  await silence(context);
  if (process.env.ACCESS_PASSWORD) await context.request.post(new URL("/api/access", info.project.use.baseURL!).href, { form: { password: process.env.ACCESS_PASSWORD, next: "/" }, maxRedirects: 0 });
  // (The short test pass, tests/fixtures.ts: this second window too passes the door of the site in construction.)
  const base = info.project.use.baseURL!;
  if (process.env.ACCESS_TEST_TOKEN) await context.addCookies([{ name: "bj_test", value: process.env.ACCESS_TEST_TOKEN, url: new URL("/", base).href, httpOnly: true, secure: base.startsWith("https"), sameSite: "Lax" }]);
  const still = await context.newPage();
  await home(still);
  await still.locator("[data-mechanisms]").scrollIntoViewIfNeeded();
  await still.waitForTimeout(1500);
  expect(await still.locator("[data-home-loop]").evaluateAll((vs) => vs.filter((v) => v.getAttribute("src")).length)).toBe(0);
  await context.close();
});
