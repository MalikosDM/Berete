// The two watches, 07/12/2026 in the afternoon (Malik refused the photo of the wrist melting into the decor: the tattooed arm and
// the sleeve of Radja Nainggolan, the hairy wrist of Tajon Buchanan, a blurred stain around them). The watch alone, its image made
// again by AI from the real photos and validated by Malik (.local/montres-ia-0712/, used as it is): cut out in the world of the
// gears like every other piece (scripts/cutouts.mjs "alone"), its version on black for its cover, its card and its link preview
// (scripts/extra-media.mjs "alone"). Nowhere a photo of the wrist presents the watch: no hand, no wrist, no skin, no sleeve. The
// same share of the screen from 1280 to 3840 px and on the iPad; 6 languages. Silent (./fixtures).
import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { CUTOUTS } from "../src/data/showcase";
import share from "../src/data/share.generated.json" with { type: "json" };
import { skipIntro } from "./helpers";

const WATCHES = ["radja-nainggolan-iced-watch", "tajon-buchanan-iced-watch"];
const phone = (name: string) => name.startsWith("iphone");
/** The old presentations: the photo of the wrist (its cover until 07/12) and the wrist melting into the decor. */
const WRIST = (slug: string) => new RegExp("/media/pieces/" + slug + "/(cover|opening)");

async function open(page: Page, path: string) {
  await skipIntro(page);
  await page.goto(path, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
}

async function scrollAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
}

test("the data: each watch opens on its cut-out of the validated image, its cover the same image on black, never the wrist", () => {
  for (const slug of WATCHES) {
    const views = CUTOUTS[slug]!;
    expect(views.map((v) => v.id)).toEqual(["alone"]);
    expect(views[0]!.clean).toBe(true);
    expect(views[0]!.cut).toBeNull();
    expect(views[0]!.source).toBe(".local/montres-ia-0712/" + slug.replace("-iced-watch", "") + "-montre-detouree.png");
    const piece = defaultCatalogue.pieces.find((p) => p.slug === slug)!;
    expect(piece.cover.src).toMatch(new RegExp("^/media/extra/" + slug + "/alone\\.[0-9a-f]{10}\\.webp$"));
    expect([piece.cover, ...piece.gallery].some((m) => WRIST(slug).test(m.src))).toBe(false);
    expect((share.pieces as Record<string, { src: string }>)[slug]!.src).toMatch(new RegExp("^/media/share/pieces/" + slug + "\\.jpg\\?v="));
  }
});

for (const slug of WATCHES) {
  test(slug + ": the watch alone in the world of the gears, whole, its edges clean; never a photo of the wrist on the page", async ({ page }) => {
    await open(page, "/pieces/" + slug);
    await expect(page.locator("[data-opening-wrist], [data-opening-framed]")).toHaveCount(0);
    await expect(page.locator(".universe")).toHaveAttribute("data-backdrop", "mecanique");
    const img = page.locator("[data-piece-cover] [data-showcase] img >> visible=true").first();
    await expect(img).toHaveAttribute("src", new RegExp("/media/cutouts/" + slug + "/alone-"));
    await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth), { timeout: 15_000 }).toBeGreaterThan(300);
    const r = await img.evaluate((e) => {
      const el = e as HTMLImageElement;
      const c = document.createElement("canvas");
      c.width = el.naturalWidth;
      c.height = el.naturalHeight;
      const g = c.getContext("2d")!;
      g.drawImage(el, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const a = (x: number, y: number) => d[(y * c.width + x) * 4 + 3]!;
      // Transparent all around (a cut-out with its margin, never a rectangle of photo), opaque in its middle.
      let edge = 0;
      for (let x = 0; x < c.width; x++) edge = Math.max(edge, a(x, 0), a(x, c.height - 1));
      for (let y = 0; y < c.height; y++) edge = Math.max(edge, a(0, y), a(c.width - 1, y));
      const b = el.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      return { edge, middle: a(Math.round(c.width / 2), Math.round(c.height / 2)), top: b.top, bottom: b.bottom, left: b.left, right: b.right, vw: innerWidth, vh: innerHeight, header };
    });
    expect(r.edge, "transparent edges").toBe(0);
    expect(r.middle, "the watch opaque").toBeGreaterThanOrEqual(250);
    expect(r.left).toBeGreaterThanOrEqual(-1);
    expect(r.right).toBeLessThanOrEqual(r.vw + 1);
    // Whole in the first screen (its file has a transparent margin: the watch itself stays clear of the menu).
    expect(r.bottom).toBeLessThanOrEqual(r.vh + 1);
    expect(r.top).toBeGreaterThanOrEqual(r.header - 0.06 * (r.bottom - r.top));
    // Nowhere on the page a photo of the wrist presents the watch (its cards on the other watch, its preview).
    await scrollAll(page);
    const srcs = await page.locator("img, source").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).currentSrc || e.getAttribute("src") || e.getAttribute("srcset") || ""));
    for (const other of WATCHES) expect(srcs.filter((s) => WRIST(other).test(s)), other).toEqual([]);
    await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", new RegExp("/media/share/pieces/" + slug + "\\.jpg"));
    // Every Angle never shows the opening again (its version on black is the same picture).
    await expect(page.locator("main img[src*='/media/extra/" + slug + "/alone']")).toHaveCount(0);
  });
}

test("the creations: both watches on their card, cut out on black, never on the wrist", async ({ page }) => {
  await open(page, "/creations/watches");
  for (const slug of WATCHES) {
    const card = page.locator("[data-piece-card='" + slug + "']");
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("[data-thumb='cutout'] img")).toHaveAttribute("src", new RegExp("/media/cutouts/" + slug + "/alone-"));
    await expect(card.locator("img[src*='/media/pieces/" + slug + "/']")).toHaveCount(0);
  }
});

test("the same share of the screen from 1280 to 3840 px and on the iPad", async ({ page }, info) => {
  test.skip(phone(info.project.name), "computers and tablet: the viewport is set here");
  test.setTimeout(4 * 60_000);
  for (const slug of WATCHES) {
    const shares: number[] = [];
    for (const size of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 1920, height: 1080 },
      { width: 2560, height: 1440 },
      { width: 3840, height: 2160 },
    ]) {
      await page.setViewportSize(size);
      await open(page, "/pieces/" + slug);
      const img = page.locator("[data-piece-cover] [data-showcase] img >> visible=true").first();
      await expect(img).toBeVisible();
      shares.push(await img.evaluate((e) => e.getBoundingClientRect().height / innerHeight));
    }
    for (const s of shares.slice(1)) expect(Math.abs(s / shares[0]! - 1), slug + " " + shares.map((x) => (x * 100).toFixed(1)).join(" / ")).toBeLessThanOrEqual(0.12);
    // The iPad: whole on the screen, large.
    await page.setViewportSize({ width: 820, height: 1180 });
    await open(page, "/pieces/" + slug);
    const b = await page.locator("[data-piece-cover] [data-showcase] img >> visible=true").first().evaluate((e) => {
      const r = e.getBoundingClientRect();
      return { left: r.left, right: r.right, h: r.height, vh: innerHeight, vw: innerWidth };
    });
    expect(b.left).toBeGreaterThanOrEqual(-1);
    expect(b.right).toBeLessThanOrEqual(b.vw + 1);
    expect(b.h / b.vh, slug + " on the iPad").toBeGreaterThan(0.3);
  }
});

test("6 languages: each watch described in each, never « on the wrist » any more", async () => {
  const want: Record<string, [string, string]> = {
    fr: ["La montre pavée de Radja Nainggolan", "La montre carrée sertie de diamants de Tajon Buchanan"],
    es: ["El reloj cuajado de diamantes de Radja Nainggolan", "El reloj cuadrado engastado con diamantes de Tajon Buchanan"],
    de: ["Die Pavé-Uhr von Radja Nainggolan", "Die diamantbesetzte quadratische Uhr von Tajon Buchanan"],
    nl: ["Het pavé-horloge van Radja Nainggolan", "Het vierkante horloge van Tajon Buchanan, bezet met diamanten"],
    ar: ["ساعة راديا ناينغولان المرصعة بالكامل", "الساعة المربعة المرصعة بالألماس لتاجون بوكانان"],
  };
  const [radja, tajon] = WATCHES.map((slug) => defaultCatalogue.pieces.find((p) => p.slug === slug)!.cover.alt!);
  expect([radja, tajon]).toEqual(["Radja Nainggolan's iced watch", "Tajon Buchanan's square watch set with diamonds"]);
  for (const [lang, [r, t]] of Object.entries(want)) {
    const dict = (await import("../src/i18n/content/" + lang + ".ts")).default as Record<string, string>;
    expect(dict[radja!], lang).toBe(r);
    expect(dict[tajon!], lang).toBe(t);
    expect(Object.keys(dict).filter((k) => /iced watch on his wrist|set with diamonds, on the wrist/.test(k)), lang).toEqual([]);
  }
});
