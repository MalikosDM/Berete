// The home page, 09/12/2026 (Malik: « l'ouverture plus sombre et nette, et une section sur deux en plein écran »):
// 1. the opening: the room darker (the busts and their jewels still lit), its words read at once, its decor as sharp as the screen
//    (A and B; a phone never takes a file wider than 5 000 px);
// 2. one full section, one section on the monogram BRT, in the order Malik validated: the museum, the house (SKP), The Safi Link,
//    The Mechanism, the two champion rings, The Creations and Press, The House (the portrait), The Private Atelier and the end;
// 3. the monogram seen behind every section on the logo, hidden behind the full ones (the page with and without it, compared);
// 4. the two rings side by side on a computer (Inter on the left in its blue universe, VfB on the right in its red one), one under
//    the other on a phone (Inter, then VfB);
// 5. their words and ways in unchanged; the photos of the full sections as sharp as the screen.
// Silent (fixtures).
import sharp from "sharp";
import { expect, test, type Page } from "./fixtures";
import { HOUSE_SUMMARY } from "../src/data/houseSummary";
import { SAFE_LINK_HOME, SAFE_LINK_NAME } from "../src/data/safeLink";
import { YONI } from "../src/data/yoni2711";
import { shotPath, watch } from "./helpers";

const phone = (name: string) => name.startsWith("iphone");
const INTER = "campione-d-italia-2023-2024";
const VFB = "vfb-stuttgart-dfb-pokal-2025";

async function home(page: Page, path = "/") {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path);
  await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
}

/** Every image of the page loaded: the page scrolled to its foot, then back to the top. */
async function loadAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(window.innerHeight * 0.6)) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    await Promise.all([...document.images].filter((i) => i.loading === "lazy" || !i.complete).map((i) => i.decode().catch(() => undefined)));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
}

/** The light of each pixel of a screenshot (0–255). */
async function lumaOf(png: Buffer): Promise<{ l: Float32Array; w: number; h: number }> {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const l = new Float32Array(info.width * info.height);
  for (let i = 0; i < l.length; i++) l[i] = 0.2126 * data[i * 3]! + 0.7152 * data[i * 3 + 1]! + 0.0722 * data[i * 3 + 2]!;
  return { l, w: info.width, h: info.height };
}
const region = (img: { l: Float32Array; w: number }, x0: number, y0: number, x1: number, y1: number) => {
  const out: number[] = [];
  for (let y = Math.max(0, Math.round(y0)); y < Math.round(y1); y++) for (let x = Math.max(0, Math.round(x0)); x < Math.min(img.w, Math.round(x1)); x++) out.push(img.l[y * img.w + x]!);
  return out;
};
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
const pct = (v: number[], p: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * p))] ?? 0;

/**
 * The width of the file an image shows and the largest width its set offers (the set the browser chose: a phone's own), against
 * the width it is drawn at on the screen (in pixels of the screen).
 */
async function sharpness(page: Page, selector: string) {
  return page.locator(selector).first().evaluate(async (img: HTMLImageElement) => {
    await img.decode().catch(() => undefined);
    const own = new Image();
    own.src = img.currentSrc;
    await own.decode().catch(() => undefined);
    const path = new URL(img.currentSrc, location.href).pathname;
    const sets = [...(img.closest("picture")?.querySelectorAll("source") ?? []), img].map((e) => e.getAttribute("srcset") ?? "");
    const set = sets.find((s) => s.includes(path)) ?? "";
    const widths = [...set.matchAll(/\s(\d+)w/g)].map((m) => Number(m[1]));
    return { src: path, file: own.naturalWidth, largest: Math.max(own.naturalWidth, ...widths), drawn: Math.round(img.getBoundingClientRect().width * devicePixelRatio) };
  });
}

test("1. the opening: darker, its words read at once, the busts still lit, its decor as sharp as the screen (A and B)", async ({ page }, info) => {
  test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
  const problems = watch(page);
  const onPhone = phone(info.project.name);
  for (const v of ["a", "b"] as const) {
    await home(page, "/?musee=" + v);
    const decor = page.locator("[data-musee-decor]");
    await expect.poll(() => decor.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 30_000 }).toBe(true);
    // Sharp: the file as wide as the room is drawn (its whole width, 7 602 px, at most; 5 000 px at most on a phone).
    const s = await sharpness(page, "[data-musee-decor]");
    const w = Number(new RegExp("decor-" + v + "-(\\d+)\\.").exec(s.src)?.[1] ?? 0);
    expect(w, s.src).toBeGreaterThan(0);
    expect(w, v + ": " + s.src + " for " + s.drawn + " px").toBeGreaterThanOrEqual(Math.min(onPhone ? 5000 : 7602, s.drawn * 0.9));
    if (onPhone) expect(w).toBeLessThanOrEqual(5000);
    await page.waitForTimeout(1200);
    const shot = await page.screenshot();
    const img = await lumaOf(shot);
    const k = img.w / page.viewportSize()!.width;
    const header = await page.evaluate(() => document.querySelector("header")!.getBoundingClientRect().bottom);
    // Darker (09/12/2026): the room above the words. Before: 21.3 (A) and 16.2 (B) at 1440, 21.3 and 17.9 on a phone.
    const room = mean(region(img, 0, header * k, img.w, img.h * 0.7));
    expect(room, v + " room").toBeLessThanOrEqual(v === "a" ? 18.5 : 16.5);
    // The busts and their jewels still lit: the brightest points of each bust whole on the screen.
    const busts = await page.locator("[data-musee-bust] img").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).filter((r) => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && r.width > 20).map((r) => [r.left, r.top, r.right, r.bottom]));
    expect(busts.length).toBeGreaterThanOrEqual(onPhone ? 1 : 4);
    for (const [x0, y0, x1, y1] of busts) expect(pct(region(img, x0! * k, y0! * k, x1! * k, y1! * k), 0.995), v + " bust").toBeGreaterThanOrEqual(110);
    // Its words read at once: light letters on a dark ground.
    for (const sel of ["[data-home-tagline]", "[data-home-opening-line]"]) {
      const r = (await page.locator(sel).boundingBox())!;
      const px = region(img, r.x * k, r.y * k, (r.x + r.width) * k, (r.y + r.height) * k);
      expect(pct(px, 0.5), v + " " + sel + " ground").toBeLessThanOrEqual(26);
      expect(pct(px, 0.99), v + " " + sel + " letters").toBeGreaterThanOrEqual(170);
    }
    await page.screenshot({ path: shotPath(info, "accueil0912-ouverture-" + v), type: "jpeg", quality: 75 });
  }
  expect(problems.errors).toEqual([]);
});

test.describe("on a Retina screen of 1 920 px", () => {
  test.use({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  test("the decor of the opening as sharp as the screen (no more 3 200 px for 6 800 drawn)", async ({ page }, info) => {
    test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
    test.skip(phone(info.project.name), "a computer");
    for (const v of ["a", "b"] as const) {
      await home(page, "/?musee=" + v);
      await expect.poll(() => page.locator("[data-musee-decor]").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 30_000 }).toBe(true);
      const s = await sharpness(page, "[data-musee-decor]");
      expect(s.file, s.src + " for " + s.drawn).toBeGreaterThanOrEqual(Math.min(7602, s.drawn * 0.95));
    }
  });
});

test("2. one full section, one section on the monogram, in the order validated by Malik", async ({ page }, info) => {
  const problems = watch(page);
  await home(page);
  await loadAll(page);
  const sections = await page.evaluate(() =>
    [...document.querySelectorAll("main section")]
      .filter((s) => !s.parentElement?.closest("section"))
      .map((s) => {
        const name = s.hasAttribute("data-home-musee") ? "musee" : s.hasAttribute("data-home-champions") ? "rings" : s.hasAttribute("data-home-selection") ? "creations" : s.hasAttribute("data-home-press") ? "press" : s.hasAttribute("data-home-beyond") ? "beyond" : s.hasAttribute("data-home-begin") ? "begin" : (s.getAttribute("data-home-story") ?? s.id);
        return { name, full: s.hasAttribute("data-home-full") || s.hasAttribute("data-home-musee"), bg: getComputedStyle(s).backgroundColor };
      }),
  );
  const names = sections.map((s) => s.name).filter((n) => n !== "beyond");
  expect(names).toEqual(["musee", "house", "safe-link", "mechanism", "rings", "creations", "press", "house-summary", "begin"]);
  const full = new Set(["musee", "safe-link", "rings", "house-summary"]);
  for (const s of sections) {
    expect(s.full, s.name).toBe(full.has(s.name));
    // A full section has its own ground; a section on the monogram none (the monogram of the page shows through).
    if (s.full) expect(s.bg, s.name).not.toBe("rgba(0, 0, 0, 0)");
    else expect(s.bg, s.name).toBe("rgba(0, 0, 0, 0)");
  }
  // The full sections: the whole width, about the height of the screen under the header.
  const vp = page.viewportSize()!;
  const header = await page.evaluate(() => document.querySelector("header")!.getBoundingClientRect().height);
  const room = vp.height - header;
  for (const sel of ["#home-safe-link", "#home-house", "#commission-1", "#commission-2"]) {
    const r = (await page.locator(sel).boundingBox())!;
    const ring = sel.startsWith("#commission");
    expect(r.width, sel).toBeGreaterThanOrEqual((ring && !phone(info.project.name) ? vp.width / 2 : vp.width) - 2);
    expect(r.height, sel).toBeGreaterThanOrEqual(room * 0.95);
    // (On a phone the long story of the house may make its section longer than the screen.)
    if (!phone(info.project.name)) expect(r.height, sel).toBeLessThanOrEqual(room * 1.2);
  }
  // No line between a full section and its neighbours.
  for (const sel of ["#home-next", "#innovation", "[data-home-selection]"]) expect(await page.locator(sel).evaluate((e) => getComputedStyle(e).borderTopWidth), sel).toBe("0px");
  await page.screenshot({ path: shotPath(info, "accueil0912-page"), fullPage: true, type: "jpeg", quality: 55, scale: "css" });
  expect(problems.errors).toEqual([]);
});

test("3. the monogram BRT behind every section on the logo, hidden behind the full ones", async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const LOGO = ["#home-next", "#innovation", "[data-home-selection]", "[data-home-press]", "[data-home-begin]"];
  const FULL = ["#home-safe-link", "#commission-1", "#home-house"];
  const shots: Record<string, Buffer[]> = {};
  const clips: Record<string, { x: number; y: number; width: number; height: number }> = {};
  for (const mark of ["1", "0"]) {
    await home(page, "/?filigrane=" + mark);
    // The bar of the phone at the foot of the screen shows or hides with the scroll: out of the way, the same region compared.
    await page.addStyleTag({ content: "[data-mobile-bar]{display:none!important}" });
    await loadAll(page);
    for (const sel of [...LOGO, ...FULL]) {
      const el = page.locator(sel).first();
      // The section in the middle of the screen (the monogram stands there), its part on the screen under the header.
      await el.evaluate((e) => {
        const r = e.getBoundingClientRect();
        window.scrollTo(0, r.top + window.scrollY + r.height / 2 - window.innerHeight / 2);
      });
      await page.waitForTimeout(500);
      const clip = (clips[sel] ??= await el.evaluate((e) => {
        const r = e.getBoundingClientRect();
        const top = Math.max(r.top, document.querySelector("header")!.getBoundingClientRect().bottom);
        const bottom = Math.min(r.bottom, innerHeight);
        return { x: Math.round(Math.max(0, r.left)), y: Math.round(top), width: Math.round(Math.min(innerWidth, r.right) - Math.max(0, r.left)), height: Math.round(bottom - top) };
      }));
      expect(clip.height, sel).toBeGreaterThan(60);
      // In a full section its photos are covered the same in both passes: the phone may pick another size of a photo from
      // one visit to the next (a few grains of difference on the ring, nothing to do with the monogram); the ground around
      // them is what must hide the monogram.
      const mask = FULL.includes(sel) ? [el.locator("img")] : [];
      (shots[sel] ??= []).push(await page.screenshot({ clip, mask, maskColor: "#000000" }));
    }
  }
  const differ = async (a: Buffer, b: Buffer) => {
    const [x, y] = await Promise.all([a, b].map((p) => sharp(p).removeAlpha().raw().toBuffer()));
    expect(x!.length, "the same region").toBe(y!.length);
    let n = 0;
    for (let i = 0; i + 2 < Math.min(x!.length, y!.length); i += 3) if (Math.abs(x![i]! - y![i]!) + Math.abs(x![i + 1]! - y![i + 1]!) + Math.abs(x![i + 2]! - y![i + 2]!) >= 9) n++;
    return n;
  };
  for (const sel of LOGO) expect(await differ(shots[sel]![0]!, shots[sel]![1]!), sel + ": the monogram seen").toBeGreaterThanOrEqual(300);
  for (const sel of FULL) {
    const n = await differ(shots[sel]![0]!, shots[sel]![1]!);
    if (n > 60) for (const [i, b] of shots[sel]!.entries()) await sharp(b).toFile(info.outputPath(sel.replace(/\W+/g, "") + "-" + i + ".png"));
    expect(n, sel + ": nothing of the monogram").toBeLessThanOrEqual(60);
  }
  await page.locator("#innovation").scrollIntoViewIfNeeded();
  await page.screenshot({ path: shotPath(info, "accueil0912-monogramme"), type: "jpeg", quality: 75 });
});

test("4. the two champion rings: side by side on a computer, Inter on the left in its blue universe, VfB on the right in its red one; one under the other on a phone", async ({ page }, info) => {
  const problems = watch(page);
  await home(page);
  await page.locator("[data-home-champions]").scrollIntoViewIfNeeded();
  const inter = page.locator(`[data-home-world='${INTER}']`);
  const vfb = page.locator(`[data-home-world='${VFB}']`);
  for (const [w, re] of [
    [inter, /\/media\/universes\/inter-victoire/],
    [vfb, /\/media\/universes\/vfb-(victoire|calme)/],
  ] as const) {
    await w.scrollIntoViewIfNeeded();
    const decor = w.locator("[data-home-world-decor]");
    await expect.poll(() => decor.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
    expect(await decor.evaluate((i: HTMLImageElement) => i.currentSrc)).toMatch(re);
    // The ring whole in its world, as in its opening.
    const ring = w.locator("[data-special-ring] img");
    await expect.poll(() => ring.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
    const box = (await w.boundingBox())!;
    const r = (await ring.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(box.x - 1);
    expect(r.x + r.width).toBeLessThanOrEqual(box.x + box.width + 1);
    expect(r.y).toBeGreaterThanOrEqual(box.y - 1);
  }
  const a = (await inter.boundingBox())!;
  const b = (await vfb.boundingBox())!;
  const vw = page.viewportSize()!.width;
  if (phone(info.project.name)) {
    expect(a.y + a.height).toBeLessThanOrEqual(b.y + 1);
    expect(a.width).toBeGreaterThanOrEqual(vw - 2);
  } else {
    expect(a.x + a.width).toBeLessThanOrEqual(b.x + 1);
    expect(Math.abs(a.y - b.y)).toBeLessThan(2);
    expect(Math.abs(a.width - vw / 2)).toBeLessThan(3);
  }
  await page.locator("[data-home-champions]").evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - document.querySelector("header")!.getBoundingClientRect().bottom));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: shotPath(info, "accueil0912-bagues"), type: "jpeg", quality: 75 });
  expect(problems.errors).toEqual([]);
});

test("5. their words and ways in unchanged, and the photos of the full sections as sharp as the screen", async ({ page }) => {
  for (const [path, lang] of [
    ["/", "en"],
    ["/fr", "fr"],
  ] as const) {
    await home(page, path);
    await loadAll(page);
    const pre = lang === "en" ? "" : "/" + lang;
    const safi = page.locator("#home-safe-link");
    await expect(safi.locator("h2")).toHaveText(SAFE_LINK_NAME);
    if (lang === "en") await expect(safi.locator("[data-home-lead]")).toHaveText(SAFE_LINK_HOME.subtitle);
    await expect(safi.locator("[data-home-safe-link-cta]")).toHaveAttribute("href", pre + "/pieces/the-safi-link");
    for (const [slug, re] of [
      [INTER, /^Born from a special project/],
      [VFB, /^Created to immortalise/],
    ] as const) {
      const s = page.locator(`[data-home-story='ring-${slug}']`);
      await expect(s.locator("h2")).toHaveCount(1);
      await expect(s.locator("[data-home-thumb]")).toHaveCount(3);
      await expect(s.locator("[data-cta]")).toHaveAttribute("href", pre + "/pieces/" + slug);
      if (lang === "en") await expect(s.locator("[data-home-more]")).toHaveText(YONI[slug]!.story.find((x) => re.test(x))!);
    }
    const house = page.locator("#home-house");
    await expect(house.locator("[data-home-text='house-summary']")).toHaveText(HOUSE_SUMMARY[lang]);
    await expect(house.locator("[data-home-house-link]")).toHaveAttribute("href", pre + "/about");
  }
  // Sharp: each photo of a full section from a file as wide as it is drawn (or the largest its set has).
  for (const sel of ["#home-safe-link [data-home-safe-link-photo] img", "#home-house [data-home-portrait] img", `[data-home-world='${INTER}'] [data-home-world-decor]`, `[data-home-world='${VFB}'] [data-home-world-decor]`, `[data-home-world='${INTER}'] [data-special-ring] img`, `[data-home-world='${VFB}'] [data-special-ring] img`]) {
    await page.locator(sel).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const s = await sharpness(page, sel);
    expect(s.file, sel + " " + s.src + " for " + s.drawn + " px").toBeGreaterThanOrEqual(Math.min(s.largest, s.drawn * 0.9));
  }
});
