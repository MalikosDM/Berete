// The world of the FAM medallion of Tanguy Nianzou (Yoni, 07/12/2026: « a completely new visual universe… family, unity and
// legacy, without using literal roses… without unnecessary visual effects »): « family-bond », drawn in code
// (src/components/universe/FamilyBond.tsx). No image, no rose, no petal; six lights on one circle around the medallion (the bond
// scrolls with it), the fluted band of the legacy behind; the title readable; still with "reduce motion"; resting off screen.
// Computer (Chromium) and iPhone (WebKit), silent (./fixtures).
import { devices, expect, silence, test, type Locator, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { THEME_PRESETS, cleanTheme, resolveTheme } from "../src/data/themes";
import { skipIntro } from "./helpers";

const SLUG = "tanguy-nianzou-fam-medallion";
/** Nothing of a flower in this world: no effect, texture or entrance of the roses. */
const FLOWERS = ["petals", "maple", "butterflies", "bloom", "dew", "roses"];

/** Opens the piece as a visitor (the intro of the house seen), its entrance over; the requests for AI backgrounds counted. */
async function open(page: Page) {
  const images: string[] = [];
  page.on("request", (r) => (r.url().includes("/media/universes/") ? images.push(r.url()) : undefined));
  // The catalogue built into the site, as a visitor gets it first (a local server may still hold the former world).
  await page.route("**/api/catalogue", (r) => r.abort());
  await skipIntro(page);
  await page.goto("/pieces/" + SLUG, { waitUntil: "load" });
  await expect(page.locator("article[data-piece]")).not.toHaveAttribute("data-entering", "", { timeout: 20_000 });
  return images;
}

/** The contrast of two colours (WCAG). */
function contrast(a: number[], b: number[]): number {
  const lum = (c: number[]) => {
    const [r, g, bl] = c.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

/** A light text (#F4F2EF) on what lies behind it: the screenshot of its box without the text, its light taken high. */
async function groundContrast(page: Page, el: Locator): Promise<number> {
  const box = (await el.boundingBox())!;
  const vw = page.viewportSize()!.width;
  const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(box.width, vw - Math.max(0, box.x)), height: box.height };
  await el.evaluate((e) => ((e as HTMLElement).style.visibility = "hidden"));
  const ground = await page.screenshot({ clip, type: "png" });
  await el.evaluate((e) => ((e as HTMLElement).style.visibility = ""));
  const { default: sharp } = await import("sharp");
  const stats = await sharp(ground).stats();
  return contrast(
    [244, 242, 239],
    stats.channels.slice(0, 3).map((c) => Math.min(255, c.mean + c.stdev)),
  );
}

test("the preset of the house: drawn in code, on the FAM, no flower", () => {
  const preset = THEME_PRESETS["fam-family"];
  expect(preset, "fam-family").toBeTruthy();
  const piece = defaultCatalogue.pieces.find((p) => p.slug === SLUG)!;
  expect(piece.theme?.preset).toBe("fam-family");
  const theme = resolveTheme(piece.theme);
  // Its backdrop is the world itself, never an image; it survives the base (cleanTheme).
  expect(theme.backdrop).toBe("family-bond");
  expect(cleanTheme({ preset: "fam-family", backdrop: "family-bond" })?.backdrop).toBe("family-bond");
  for (const word of FLOWERS) {
    expect(theme.effects as readonly string[], word).not.toContain(word);
    expect([theme.texture, theme.entrance, theme.backdrop, theme.preset], word).not.toContain(word);
  }
});

test("family-bond: drawn in code around the medallion, no rose, the title readable, resting off screen", async ({ page }, info) => {
  const phone = info.project.name !== "desktop";
  const images = await open(page);
  const world = page.locator("article[data-piece] > .universe[data-backdrop='family-bond']");
  await expect(world).toHaveCount(1);
  await expect(world.locator(".u-scene[data-scene='family-bond'] svg")).toHaveCount(1);
  await expect(world).toHaveAttribute("data-scene-placed", "");
  // No image: no AI background asked, none in the page; no flower drawn or falling.
  await expect(world.locator(".u-backdrop")).toHaveCount(0);
  expect(images, "no AI background").toEqual([]);
  const effects = (await world.getAttribute("data-effects")) ?? "";
  for (const word of FLOWERS) expect(effects.split(" "), word).not.toContain(word);
  expect(await world.getAttribute("data-texture")).not.toBe("petals");
  await expect(world.locator('[class*="petal"], [class*="rose"], [class*="flower"], [class*="maple"]')).toHaveCount(0);

  // The bond: six lives on one circle, its centre on the medallion of the jewel (the lower part of the photo, on its axis).
  const lives = world.locator(".u-scene-near[data-scene='family-bond'] [data-life]");
  await expect(lives).toHaveCount(6);
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const img = [...document.querySelectorAll<HTMLImageElement>('[data-piece-cover] [data-place="0"] img, [data-piece-cover] [data-showcase-slide="0"] img')].find(
            (e) => e.getBoundingClientRect().width > 0,
          );
          return Boolean(img?.complete && img.naturalWidth > 0);
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const cover = document.querySelector<HTMLElement>("[data-piece-cover]")!;
    const frame = [...cover.querySelectorAll<HTMLElement>('[data-place="0"] .sv-float, [data-showcase-slide="0"] .sv-float')].map((e) => e.getBoundingClientRect()).find((r) => r.width > 0)!;
    const img = [...cover.querySelectorAll<HTMLImageElement>('[data-place="0"] img, [data-showcase-slide="0"] img')].find((e) => e.getBoundingClientRect().width > 0)!;
    const k = Math.min(frame.width / img.naturalWidth, frame.height / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    const jewel = { left: frame.left + (frame.width - w) / 2, top: frame.top + (frame.height - h) / 2, width: w, height: h };
    const centres = [...document.querySelectorAll("[data-life]")].map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    const cx = centres.reduce((s, p) => s + p.x, 0) / centres.length;
    const cy = centres.reduce((s, p) => s + p.y, 0) / centres.length;
    const radii = centres.map((p) => Math.hypot(p.x - cx, p.y - cy));
    return { jewel, cx, cy, radii };
  });
  expect(Math.abs(m.cx - (m.jewel.left + m.jewel.width / 2)), "the bond on the axis of the jewel").toBeLessThan(m.jewel.width * 0.05);
  expect(m.cy, "the bond around the medallion").toBeGreaterThan(m.jewel.top + m.jewel.height * 0.55);
  expect(m.cy).toBeLessThan(m.jewel.top + m.jewel.height * 0.8);
  // One circle: the six at the same distance from its centre, wider than the medallion (a third of the photo across).
  for (const r of m.radii) expect(Math.abs(r - m.radii[0]!), "one circle").toBeLessThan(2);
  expect(m.radii[0]!).toBeGreaterThan(m.jewel.width * 0.4);

  // The title on its ground, and the words of the menu of a computer.
  const title = page.locator("h1#piece-title");
  expect(await groundContrast(page, title), "the title on its ground").toBeGreaterThanOrEqual(4.5);
  if (!phone) {
    for (const link of await page.locator("header nav a").all()) {
      if (await link.isVisible()) expect(await groundContrast(page, link), "a word of the menu").toBeGreaterThanOrEqual(4.5);
    }
  }

  // Deep in the page the world rests: its slow motions paused.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.6));
  await expect(world).toHaveAttribute("data-scene-idle", "");
  for (const sel of [".s-plane", ".fb-breath", ".fb-haze"]) {
    expect(
      await world
        .locator(sel)
        .first()
        .evaluate((e) => getComputedStyle(e).animationPlayState),
      sel,
    ).toBe("paused");
  }
});

test("family-bond asked for less motion: nothing moves", async ({ browser, baseURL }, info) => {
  const phone = info.project.name !== "desktop";
  const ctx = await browser.newContext({
    reducedMotion: "reduce",
    baseURL,
    ...(phone ? { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } } : { viewport: { width: 1440, height: 900 } }),
  });
  await silence(ctx);
  if (process.env.ACCESS_PASSWORD && baseURL) await ctx.request.post(new URL("/api/access", baseURL).href, { form: { password: process.env.ACCESS_PASSWORD, next: "/" }, maxRedirects: 0 });
  // The short pass of the checks online (as tests/fixtures.ts), the real password never touched.
  if (process.env.ACCESS_TEST_TOKEN && baseURL) {
    await ctx.addCookies([{ name: "bj_test", value: process.env.ACCESS_TEST_TOKEN, url: new URL("/", baseURL).href, httpOnly: true, secure: baseURL.startsWith("https"), sameSite: "Lax" }]);
  }
  const page = await ctx.newPage();
  await open(page);
  const anims = await page.evaluate(() =>
    [...document.querySelectorAll(".u-scene .s-plane, .u-scene .fb-haze, .u-scene-near .fb-breath, .u-scene-near .fb-on")].map((e) => getComputedStyle(e).animationName),
  );
  expect(anims.length).toBeGreaterThan(6);
  expect(
    anims.every((a) => a === "none"),
    "no animation",
  ).toBe(true);
  expect(await page.locator("article[data-piece]").getAttribute("data-depth")).toBeNull();
  await ctx.close();
});
