// Corrections of 07/12/2026 in the morning (Malik's audit of 16 pages at 8 sizes after the pass of Yoni's written messages):
// 1. FAM 1 at 2560 and 3840 px: the piece always drawn over its world (the SVG of « family-bond » was so large that the browser ran
//    out of room for the layers and left out the piece); the worlds drawn in code too. 2. The watches of Radja Nainggolan and Tajon
//    Buchanan: no halo of skin, the same share of the screen at every size. 3. The evolution of the T: never an empty frame. 4. T9
//    Every Angle ends on the macro of its diamonds and its eye. 5. N°14 — Astralis: its composition in the order of Yoni's text and
//    « All diamonds used in the creation are VVS clarity. », 6 languages. 6. SKP — « DISCOVER THE MAKING OF ». 7. The Art of Setting:
//    each card with its technical name. 8. Losene Keita, « A Father's Tribute »: the belt filling its frame. Silent (./fixtures).
import { expect, test, type Page } from "./fixtures";
import { SETTINGS } from "../src/data/artOfSetting";
import { YONI } from "../src/data/yoni2711";
import { skipIntro } from "./helpers";

const phone = (name: string) => name.startsWith("iphone");

async function open(page: Page, path: string) {
  await skipIntro(page);
  await page.goto(path, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
}

/**
 * The jewel of the opening drawn over its world: its opaque pixels (from its file) on the screen, with its world and without it.
 * A jewel left out shows its dark world in its place: its light falls and its picture is lost. Its world may light it a little (its
 * reflections, its glints): the light and the picture stay. Returns the light kept (with / without) and the likeness (correlation).
 */
async function jewelDrawn(page: Page): Promise<{ light: number; likeness: number }> {
  // The largest photo of the opening (the jewel, not its halo nor its reflections), marked.
  await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("[data-piece-cover] img")].filter((i) => (i as HTMLElement).offsetParent !== null && !i.closest(".u-jewel, .u-jewel-halo"));
    const area = (i: Element) => i.getBoundingClientRect().width * i.getBoundingClientRect().height;
    imgs.sort((a, b) => area(b) - area(a))[0]?.setAttribute("data-test-jewel", "");
  });
  const found = page.locator("[data-test-jewel]");
  await found.evaluate((e) => (e as HTMLImageElement).decode().catch(() => undefined));
  await page.waitForTimeout(600);
  const box = (await found.boundingBox())!;
  const W = 96;
  const H = Math.max(1, Math.round((W * box.height) / box.width));
  const mask = await found.evaluate(
    (e, [w, h]) => {
      const el = e as HTMLImageElement;
      const c = document.createElement("canvas");
      c.width = w!;
      c.height = h!;
      const g = c.getContext("2d")!;
      // (object-fit contain: the drawn image inside its box.)
      const b = el.getBoundingClientRect();
      const s = Math.min(b.width / el.naturalWidth, b.height / el.naturalHeight);
      const dw = (el.naturalWidth * s * w!) / b.width;
      const dh = (el.naturalHeight * s * h!) / b.height;
      g.drawImage(el, (w! - dw) / 2, (h! - dh) / 2, dw, dh);
      const d = g.getImageData(0, 0, w!, h!).data;
      return Array.from({ length: w! * h! }, (_, i) => d[i * 4 + 3]! > 235);
    },
    [W, H],
  );
  const vp = page.viewportSize()!;
  const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(box.width, vp.width - Math.max(0, box.x)), height: Math.min(box.height, vp.height - Math.max(0, box.y)) };
  const { default: sharp } = await import("sharp");
  const shot = async () => sharp(await page.screenshot({ clip, type: "png" })).resize(W, H, { fit: "fill" }).greyscale().raw().toBuffer();
  const a = await shot();
  await page.addStyleTag({ content: ".universe { visibility: hidden !important; }" });
  await page.waitForTimeout(400);
  const b = await shot();
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < W * H; i++) if (mask[i]) (xs.push(a[i]!), ys.push(b[i]!));
  expect(xs.length, "opaque pixels of the jewel").toBeGreaterThan(200);
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const [mx, my] = [mean(xs), mean(ys)];
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i]! - mx) * (ys[i]! - my);
    sxx += (xs[i]! - mx) ** 2;
    syy += (ys[i]! - my) ** 2;
  }
  return { light: mx / Math.max(1, my), likeness: sxy / Math.sqrt(Math.max(1, sxx * syy)) };
}

test("1. FAM 1 and the worlds drawn in code: the piece always over its world at 2560 and 3840 px", async ({ page }, info) => {
  test.skip(phone(info.project.name), "computers");
  test.setTimeout(6 * 60_000);
  const slugs = ["tanguy-nianzou-fam-medallion", "noah-okafor-jersey-pendant", "noah-okafor-octagon-pendant", "angelo-stiller-as-pendant", "the-safi-link"];
  const wrong: string[] = [];
  for (const size of [
    { width: 1440, height: 900 },
    { width: 2560, height: 1440 },
    { width: 3840, height: 2160 },
  ]) {
    await page.setViewportSize(size);
    for (const slug of slugs) {
      await open(page, "/pieces/" + slug);
      let { light, likeness } = await jewelDrawn(page);
      // (Several large browsers at once on the same machine can starve the graphics card for a moment: once more, from the start.)
      if (light < 0.6 || likeness < 0.6) {
        await open(page, "/pieces/" + slug);
        ({ light, likeness } = await jewelDrawn(page));
      }
      // (Its world's sweeping lights move over it: 0.7 to 1 when drawn; a jewel left out falls far below.)
      if (light < 0.6 || likeness < 0.6) wrong.push(slug + " @" + size.width + ": the jewel not drawn (light " + light.toFixed(2) + ", likeness " + likeness.toFixed(2) + ")");
      if (slug === "tanguy-nianzou-fam-medallion") await page.screenshot({ path: "verification/" + info.project.name + "/corrections0712-fam-" + size.width + ".jpg", type: "jpeg", quality: 70 });
    }
  }
  expect(wrong, wrong.join("\n")).toEqual([]);
});

const WATCHES = ["tajon-buchanan-iced-watch", "radja-nainggolan-iced-watch"];

test("2. The two watches: the photo of the wrist in full frame, the same share of the screen from 1280 to 3840 px and on the iPad", async ({ page }, info) => {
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
      const h = await page.locator("[data-opening-wrist] img").evaluate((e) => e.getBoundingClientRect().height / innerHeight);
      shares.push(h);
    }
    for (const s of shares.slice(1)) expect(Math.abs(s / shares[0]! - 1), slug + " " + shares.map((x) => (x * 100).toFixed(1)).join(" / ")).toBeLessThanOrEqual(0.12);
    expect(shares[0]!, slug + " at 1440").toBeGreaterThan(0.6);
    // The iPad: whole on the screen, large.
    await page.setViewportSize({ width: 820, height: 1180 });
    await open(page, "/pieces/" + slug);
    const b = await page.locator("[data-opening-wrist] img").evaluate((e) => {
      const r = e.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, vh: innerHeight, vw: innerWidth };
    });
    expect(b.left).toBeGreaterThanOrEqual(-1);
    expect(b.right).toBeLessThanOrEqual(b.vw + 1);
    expect(b.h / b.vh, slug + " on the iPad").toBeGreaterThan(0.3);
  }
});

test("3-4. T9: the evolution without an empty frame, the first card a photo; Every Angle ends on the macro of its diamonds and its eye", async ({ page }) => {
  await open(page, "/pieces/marcus-thuram-t-serpent-pendant");
  const steps = page.locator("[data-evolution-step]");
  await expect(steps).toHaveCount(4);
  await expect(page.locator("[data-evolution-empty]")).toHaveCount(0);
  expect(await steps.evaluateAll((els) => els.map((e) => e.getAttribute("data-evolution-step")))).toEqual(["2", "3", "4", "5"]);
  const third = steps.nth(1).locator("img");
  await third.scrollIntoViewIfNeeded();
  await expect(third).toHaveAttribute("src", /\/media\/messages-yoni\/marcus-thuram-evolution\/rose-gold-hand\./);
  await expect.poll(() => third.evaluate((e) => (e as HTMLImageElement).naturalWidth), { timeout: 15_000 }).toBeGreaterThan(100);
  const srcs = await page.locator("[data-every-angle] > ol > li img").evaluateAll((els) => els.map((e) => e.getAttribute("src") ?? ""));
  expect(srcs.map((s) => /\/(p\d+)\./.exec(s)?.[1])).toEqual(["p08", "p17", "p10", "p09"]);
});

const N14 = YONI["celestial-initial-medallion"]!.specs!.map(([label]) => label).filter((l) => l !== "");

test("5. N°14 — Astralis: its composition in the exact order of Yoni's text, with « All diamonds used in the creation are VVS clarity. », 6 languages", async ({ page }) => {
  await open(page, "/pieces/celestial-initial-medallion");
  const comp = page.locator("[data-composition]");
  await expect(comp).toHaveAttribute("data-composition-even");
  expect(await comp.locator("dt").evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()))).toEqual(N14);
  await expect(comp.locator("[data-composition-closing]")).toHaveText("All diamonds used in the creation are VVS clarity.");
  for (const [lang, words] of [
    ["/fr", "pureté VVS"],
    ["/es", "pureza VVS"],
    ["/de", "Reinheit VVS"],
    ["/nl", "VVS-zuiverheid"],
    ["/ar", "نقاء VVS"],
  ] as const) {
    await open(page, lang + "/pieces/celestial-initial-medallion");
    await expect(page.locator("[data-composition] [data-composition-closing]")).toContainText(words);
    await expect(page.locator("[data-composition] dt")).toHaveCount(N14.length);
  }
});

test("6. SKP — The Butterfly Effect: « DISCOVER THE MAKING OF », on its page only", async ({ page }) => {
  await open(page, "/pieces/skp-the-butterfly-effect");
  const ways = page.locator("[data-watch-making], [data-enter-atelier] a[href^='/atelier']");
  expect(await ways.count()).toBeGreaterThan(0);
  for (const t of await ways.allInnerTexts()) if (t.trim()) expect(t).toMatch(/Discover the Making Of/i);
  await open(page, "/fr/pieces/skp-the-butterfly-effect");
  expect((await page.locator("[data-watch-making]").allInnerTexts()).join(" ")).toMatch(/Découvrir la fabrication/i);
  // Elsewhere: « Watch the Making Of ».
  await open(page, "/pieces/noah-okafor-oka-pendant");
  expect((await page.locator("[data-watch-making]").allInnerTexts()).join(" ")).toMatch(/Watch the Making Of/i);
});

test("7. The Art of Setting: each card with its technical name, as on its page", async ({ page }) => {
  await open(page, "/atelier/art-of-setting");
  for (const s of SETTINGS) {
    const card = page.locator("[data-setting-card='" + s.slug + "']");
    if (s.conventional) await expect(card.locator("[data-setting-conventional]")).toHaveText(s.conventional);
    else await expect(card.locator("[data-setting-conventional]")).toHaveCount(0);
  }
  expect(SETTINGS.filter((s) => s.conventional).map((s) => s.conventional)).toEqual(expect.arrayContaining(["Connected Bezel Setting", "Invisible Diamond Setting"]));
});

test("8. Losene Keita, 05 « A Father's Tribute »: the belt filling its frame, whole", async ({ page }) => {
  await open(page, "/pieces/losene-keita-black-panther");
  const block = page.locator("[data-magazine-block]").filter({ has: page.locator("img[src*='/messages-yoni/losene-keita-black-panther/tribute.']") });
  await expect(block).toHaveCount(1);
  await expect(block).toHaveAttribute("data-wide", "");
  const img = block.locator("img[src*='/tribute.']");
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth), { timeout: 15_000 }).toBeGreaterThan(100);
  const r = await img.evaluate((e) => {
    const el = e as HTMLImageElement;
    const frame = el.closest("[data-magazine-photo]")!.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const s = Math.min(b.width / el.naturalWidth, b.height / el.naturalHeight);
    const fit = getComputedStyle(el).objectFit;
    // The drawn image (object-fit) against its frame.
    const dw = fit === "contain" ? el.naturalWidth * s : b.width;
    const dh = fit === "contain" ? el.naturalHeight * s : b.height;
    return { fw: frame.width, fh: frame.height, dw, dh, ratio: el.naturalWidth / el.naturalHeight, frameRatio: frame.width / frame.height };
  });
  // Its frame has its proportions (nothing cut), and it fills it.
  expect(Math.abs(r.frameRatio / r.ratio - 1)).toBeLessThan(0.03);
  expect(r.dw / r.fw).toBeGreaterThan(0.97);
  expect(r.dh / r.fh).toBeGreaterThan(0.97);
});
