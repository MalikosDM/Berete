/**
 * Bosnia and Herzegovina, the flag put back (14/12/2026, correction of Malik: Yoni never asked to take the flag away; he wanted it kept
 * and his universe darker, the eye on the ring). On a computer (1280 × 800, 1440 × 900, 1920 × 1080), an iPad upright and flat, an
 * iPhone; Chrome (desktop), Safari (safari, iphone):
 * 1. his darker decor with its flag (16:9 on a computer and an iPad, 9:16 on a phone), at its version; the decor of the morning
 *    without its flag no longer served;
 * 2. the flag seen: its blue, its band of gold and at least two of its stars on the screen (never under the menu, the ring or the
 *    words), the decor as in his file (no veil);
 * 3. the ring on the podium, in its middle, as large as before or larger, the brightest thing on the screen, the effects behind it;
 * 4. the flag ripples, the river and the lights of the town too; nothing moves when the visitor asks for less motion.
 * Silent (fixtures).
 */
import sharp from "sharp";
import universes from "../src/data/universes.generated.json" with { type: "json" };
import { expect, test, type Page } from "./fixtures";

const SLUG = "bosnia-and-herzegovina-world-cup-2026-ring";
const ID = "bosnie";
const OLD_VERSION = "ecae4bdc44";
const phone = (name: string) => name.startsWith("iphone");
const SIZES: [number, number][] = [[1280, 800], [1440, 900], [1920, 1080], [810, 1080], [1080, 810]];
type Stage = { d: number[]; m: number[]; box: number[]; ratio: number };
type Backdrop = { stage: Stage; version: string; regions: Record<string, { d?: number[]; m?: number[] }> };
const B = (universes as unknown as { backdrops: Record<string, Backdrop> }).backdrops[ID]!;
/** The visible height of the ring measured ONLINE before this pass (14/12/2026, .local/scripts/shots-1412-bosnie.mjs). */
const BEFORE: Record<string, number> = { "1280x800": 416, "1440x900": 468, "1920x1080": 562, "810x1080": 562, "1080x810": 421, iphone: 312 };
/** His stars, measured in his files (shares of the image; 9:16: of his image as he made it, 2944 × 5376). */
const STARS_D = [[0.255, 0.093], [0.307, 0.167], [0.361, 0.253], [0.411, 0.322]];
const STARS_M = [[0.022, 0.018], [0.148, 0.061], [0.267, 0.087], [0.409, 0.124], [0.512, 0.13], [0.619, 0.15], [0.74, 0.18], [0.839, 0.198]];
/** His 9:16 image cut to exactly 9:16 for the site (scripts/universe-media.mjs, portraitOf): a share of his height → of the file. */
const cutY = (y: number) => {
  const h = (2944 * 16) / 9;
  return (y * 5376 - (5376 - h) / 2) / h;
};
const windows = (name: string): ([number, number] | null)[] => (phone(name) ? [null] : SIZES);
const label = (size: [number, number] | null) => (size ? size.join("x") : "iphone");

type Clip = { x: number; y: number; width: number; height: number };
async function pixels(page: Page, clip: Clip) {
  const png = await page.screenshot({ clip, scale: "css" });
  return sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
}
const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
async function luminance(page: Page, clip: Clip): Promise<number> {
  const { data, info } = await pixels(page, clip);
  let sum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels * 3) {
    sum += 0.2126 * lin(data[i]!) + 0.7152 * lin(data[i + 1]!) + 0.0722 * lin(data[i + 2]!);
    n++;
  }
  return sum / n;
}

async function openRoom(page: Page, size: [number, number] | null) {
  if (size) await page.setViewportSize({ width: size[0], height: size[1] });
  await page.goto("/pieces/" + SLUG, { waitUntil: "load", timeout: 90_000 });
  await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator("article[data-piece]")).not.toHaveAttribute("data-entering", "", { timeout: 20_000 });
  await expect(page.locator(`.universe[data-backdrop="${ID}"]`).first()).toHaveAttribute("data-stage", /tall|mid|wide/, { timeout: 15_000 });
  await expect.poll(() => page.locator("[data-stage-piece] .stage-piece-jewel img").first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
  await expect.poll(() => page.locator(".universe .u-backdrop img").first().evaluate((i: HTMLImageElement) => (i.complete && i.naturalWidth > 0 ? i.currentSrc : "")), { timeout: 20_000 }).toContain("/" + ID + "-");
  await page.waitForTimeout(900);
}

async function measure(page: Page) {
  return page.evaluate((box) => {
    const u = document.querySelector<HTMLElement>(".universe")!;
    const cs = getComputedStyle(u);
    const ur = u.getBoundingClientRect();
    const img = { l: parseFloat(cs.getPropertyValue("--u-img-l")) + ur.left, t: parseFloat(cs.getPropertyValue("--u-img-t")) + ur.top, w: parseFloat(cs.getPropertyValue("--u-img-w")), ratio: parseFloat(cs.getPropertyValue("--u-img-ratio")), format: u.getAttribute("data-stage") };
    const jewel = document.querySelector<HTMLImageElement>("[data-stage-piece] .stage-piece-jewel img")!.getBoundingClientRect();
    const [bl, bt, br, bb] = box as [number, number, number, number];
    const words: { l: number; t: number; r: number; b: number }[] = [];
    const intro = document.querySelector<HTMLElement>("[data-piece-intro]")!;
    const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const q of range.getClientRects()) if (q.width > 0) words.push({ l: q.left, t: q.top, r: q.right, b: q.bottom });
    }
    intro.querySelectorAll("a, button").forEach((a) => {
      const q = a.getBoundingClientRect();
      if (q.width > 0) words.push({ l: q.left, t: q.top, r: q.right, b: q.bottom });
    });
    return {
      vw: document.documentElement.clientWidth,
      vh: innerHeight,
      header: document.querySelector("header")!.getBoundingClientRect().bottom,
      img,
      ring: { l: jewel.left + bl * jewel.width, t: jewel.top + bt * jewel.height, r: jewel.left + br * jewel.width, b: jewel.top + bb * jewel.height, w: (br - bl) * jewel.width, h: (bb - bt) * jewel.height },
      words,
      decor: [...document.querySelectorAll<HTMLImageElement>(".universe .u-backdrop img")].map((i) => i.currentSrc),
      html: document.documentElement.outerHTML.includes("bosnie-") ? [...document.documentElement.outerHTML.matchAll(/bosnie-(?:m-)?\d+\.([0-9a-f]{10})/g)].map((x) => x[1]) : [],
      wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
    };
  }, B.stage.box);
}

const report: string[] = [];
test.afterAll(() => {
  if (report.length) console.log("\n" + report.join("\n"));
});

test("1. His darker decor with its flag, the flag seen, the ring on the podium, as large as before, the brightest", async ({ page }, info) => {
  test.setTimeout(400_000);
  // The decor of the morning (without its flag) is no longer served.
  for (const f of ["bosnie-1600." + OLD_VERSION + ".webp", "bosnie-3840." + OLD_VERSION + ".avif", "bosnie-m-1080." + OLD_VERSION + ".webp"]) {
    const r = await page.request.get("/media/universes/" + f);
    expect(r.status(), f + ": no longer served").toBe(404);
  }
  for (const size of windows(info.project.name)) {
    await openRoom(page, size);
    const at = info.project.name + " " + label(size);
    const m = await measure(page);
    const tall = m.img.format === "tall";
    // 1. His decor with its flag, its own format, nothing of the morning.
    m.decor.forEach((src) => expect(src, at + ": his decor with its flag").toContain("/" + ID + (tall ? "-m-" : "-")));
    if (!tall) m.decor.forEach((src) => expect(src, at + ": the 16:9 decor").not.toContain("-m-"));
    m.decor.forEach((src) => expect(src, at).toContain(B.version));
    expect(m.html, at + ": no file of the morning in the page").not.toContain(OLD_VERSION);
    expect(tall, at + ": 9:16 on a phone only").toBe(phone(info.project.name));
    const ih = m.img.w / m.img.ratio;
    const toScreen = (x: number, y: number) => ({ x: m.img.l + x * m.img.w, y: m.img.t + y * ih });
    // 2. The flag seen: at least two stars on the screen, clear of the menu, of the ring and of the words, each drawn there.
    await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const stars = (tall ? STARS_M.map(([x, y]) => [x!, cutY(y!)]) : STARS_D).map(([x, y]) => toScreen(x!, y!));
    const seen = stars.filter(
      (s) =>
        s.x > 8 && s.x < m.vw - 8 && s.y > m.header + 8 && s.y < m.vh - 8 &&
        !(s.x > m.ring.l - 8 && s.x < m.ring.r + 8 && s.y > m.ring.t - 8 && s.y < m.ring.b + 8) &&
        !m.words.some((q) => s.x > q.l - 10 && s.x < q.r + 10 && s.y > q.t - 10 && s.y < q.b + 10),
    );
    let lit = 0;
    for (const s of seen) {
      const { data, info: i } = await pixels(page, { x: Math.round(s.x - 4), y: Math.round(s.y - 4), width: 8, height: 8 });
      let mn = 0;
      let spread = 0;
      let n = 0;
      for (let k = 0; k < data.length; k += i.channels) {
        const c = [data[k]!, data[k + 1]!, data[k + 2]!];
        mn += Math.min(...c);
        spread += Math.max(...c) - Math.min(...c);
        n++;
      }
      // A star of his darker flag: a light warm grey (about 70 to 110 on each channel in his file) on a dark blue (about 4, 3, 30).
      if (mn / n > 30 && spread / n < 60) lit++;
    }
    // The blue and the gold of the flag on the screen (its region, under the menu).
    const fr = (tall ? B.regions.flag!.m : B.regions.flag!.d)!;
    const a = toScreen(fr[0]!, fr[1]!);
    const b = toScreen(fr[2]!, fr[3]!);
    const clip = { x: Math.max(0, a.x), y: Math.max(m.header, a.y), width: 0, height: 0 };
    clip.width = Math.min(m.vw, b.x) - clip.x;
    clip.height = Math.min(m.vh, b.y) - clip.y;
    let blue = 0;
    let gold = 0;
    let all = 0;
    if (clip.width > 20 && clip.height > 20) {
      const { data, info: i } = await pixels(page, clip);
      for (let k = 0; k < data.length; k += i.channels * 2) {
        const [r, g, bl] = [data[k]!, data[k + 1]!, data[k + 2]!];
        if (bl > r + 15 && bl > g + 15 && bl > 25) blue++;
        if (r > 70 && g > 45 && bl < 0.55 * g) gold++;
        all++;
      }
    }
    report.push(`drapeau ${at} : ${seen.length} étoiles à l'écran (${lit} dessinées), bleu ${((blue / all) * 100).toFixed(1)} %, or ${((gold / all) * 100).toFixed(1)} % de sa zone visible`);
    expect(lit, at + ": at least two stars of the flag seen").toBeGreaterThanOrEqual(2);
    expect(blue / all, at + ": the blue of the flag").toBeGreaterThan(0.04);
    expect(gold / all, at + ": the gold of the flag").toBeGreaterThan(0.01);
    // 3. The ring on the podium, in its middle, as large as before (or larger), whole, under the menu, clear of the words.
    const [fx, fy] = (tall ? B.stage.m : B.stage.d) as number[];
    const foot = toScreen(fx!, fy!);
    expect(Math.abs((m.ring.l + m.ring.r) / 2 - foot.x), at + ": the ring in the middle of the podium").toBeLessThan(3);
    expect(Math.abs(m.ring.b - foot.y), at + ": the ring on the podium").toBeLessThan(3);
    expect(m.ring.h, at + ": as large as before").toBeGreaterThanOrEqual(BEFORE[label(size)]! - 1);
    expect(m.ring.t, at + ": under the menu").toBeGreaterThanOrEqual(m.header);
    expect(m.ring.l, at).toBeGreaterThanOrEqual(0);
    expect(m.ring.r, at).toBeLessThanOrEqual(m.vw);
    expect(m.wider, at).toBeLessThanOrEqual(1);
    if (m.vw >= 1024) expect(m.words.filter((q) => q.b > m.ring.t && q.t < m.ring.b).every((q) => q.r <= m.ring.l - 20), at + ": the words clear of the ring").toBe(true);
    // The brightest: the ring brighter than the rest of the screen, than the flag and than the town.
    const ringBox = { x: m.ring.l, y: Math.max(m.header, m.ring.t), width: m.ring.w, height: Math.min(m.vh, m.ring.b) - Math.max(m.header, m.ring.t) };
    const screen = { x: 0, y: m.header, width: m.vw, height: m.vh - m.header };
    const ring = await luminance(page, ringBox);
    const whole = await luminance(page, screen);
    const ar = ringBox.width * ringBox.height;
    const as = screen.width * screen.height;
    const around = (whole * as - ring * ar) / (as - ar);
    const flag = clip.width > 20 && clip.height > 20 ? await luminance(page, clip) : 0;
    report.push(`bague ${at} : ${Math.round(m.ring.h)} px de haut (avant ${BEFORE[label(size)]}), milieu ${Math.round((m.ring.l + m.ring.r) / 2)} px, pied ${Math.round(m.ring.b)} px ; luminance bague ${ring.toFixed(3)}, drapeau ${flag.toFixed(3)}, reste ${around.toFixed(3)}`);
    expect(ring, at + ": the ring the brightest").toBeGreaterThan(around * 1.4);
    expect(ring, at + ": brighter than the flag").toBeGreaterThan(flag * 1.4);
    // The effects behind the ring: a magenta panel laid exactly where each of them is drawn (the flag, the river and the town),
    // in its place among the layers; nothing of it in the middle of the ring. (Hiding a canvas makes Chromium draw the ring again a
    // little differently: a panel does not.)
    const core: Clip = { x: m.ring.l + m.ring.w * 0.3, y: m.ring.t + m.ring.h * 0.3, width: m.ring.w * 0.4, height: m.ring.h * 0.3 };
    await page.evaluate(() =>
      document.querySelectorAll<HTMLCanvasElement>(".universe canvas.u-flag, .universe canvas.u-fx").forEach((c) => {
        const d = document.createElement("div");
        d.className = c.className + " test-panel";
        d.setAttribute("style", c.getAttribute("style") ?? "");
        d.style.background = "rgb(255, 0, 255)";
        d.style.maskImage = "none";
        d.style.webkitMaskImage = "none";
        if (!c.classList.contains("u-flag")) Object.assign(d.style, { position: "absolute", inset: "0" });
        c.after(d);
      }),
    );
    await page.waitForTimeout(200);
    const shown = await page.screenshot({ scale: "css" });
    const snap = await sharp(shown).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const magenta = (x0: number, y0: number, x1: number, y1: number) => {
      let n = 0;
      for (let y = Math.max(0, Math.round(y0)); y < Math.min(snap.info.height, Math.round(y1)); y++)
        for (let x = Math.max(0, Math.round(x0)); x < Math.min(snap.info.width, Math.round(x1)); x++) {
          const k = (y * snap.info.width + x) * snap.info.channels;
          if (snap.data[k]! > 200 && snap.data[k + 1]! < 80 && snap.data[k + 2]! > 200) n++;
        }
      return n;
    };
    await page.evaluate(() => document.querySelectorAll(".test-panel").forEach((d) => d.remove()));
    expect(magenta(0, m.header, m.vw, m.vh), at + ": the panels drawn (the test sees them)").toBeGreaterThan(1000);
    expect(magenta(core.x, core.y, core.x + core.width, core.y + core.height), at + ": no effect in front of the ring").toBe(0);
    await page.evaluate(() => document.getAnimations().forEach((a) => a.play()));
    await page.screenshot({ path: "test-results/bosnie1412-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
});

test("2. The flag ripples behind the ring, the river and the town shimmer; nothing moves with less motion", async ({ page }, info) => {
  test.setTimeout(200_000);
  const running = (sel: string) => page.evaluate((s) => [...document.querySelectorAll<HTMLCanvasElement>(s)].filter((c) => "running" in c.dataset && !("paused" in c.dataset) && !("resting" in c.dataset)).length, sel);
  for (const size of phone(info.project.name) ? [null] : ([[1440, 900], [810, 1080]] as [number, number][])) {
    await openRoom(page, size);
    const at = info.project.name + " " + label(size);
    await expect.poll(() => running(".universe canvas.u-flag"), { timeout: 20_000, message: at + ": the flag ripples" }).toBe(1);
    await expect.poll(() => running(".universe canvas.u-fx"), { timeout: 20_000, message: at + ": the river and the town" }).toBe(1);
    // The flag over its place in the image, behind the ring (the ring is drawn over it).
    const order = await page.evaluate(() => {
      const flag = document.querySelector(".universe canvas.u-flag")!;
      const ring = document.querySelector("[data-stage-piece] .stage-piece-jewel img")!;
      return Boolean(flag.compareDocumentPosition(ring) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(order, at + ": the ring drawn over the flag").toBe(true);
    // It moves, barely: two moments of the flag differ a little.
    const box = await page.locator(".universe canvas.u-flag").boundingBox();
    const clip = { x: Math.max(0, box!.x + box!.width * 0.25), y: Math.max(80, box!.y + box!.height * 0.3), width: Math.min(160, box!.width * 0.3), height: Math.min(120, box!.height * 0.3) };
    const one = await pixels(page, clip);
    await page.waitForTimeout(1200);
    const two = await pixels(page, clip);
    let diff = 0;
    for (let k = 0; k < one.data.length; k++) diff += Math.abs(one.data[k]! - two.data[k]!);
    report.push(`ondulation ${at} : écart moyen ${(diff / one.data.length).toFixed(2)} sur 255 en 1,2 s`);
    expect(diff / one.data.length, at + ": it moves").toBeGreaterThan(0.05);
    // Barely: a wave of 1.2 to 2.4 pixels (src/components/universe/flag.ts); measured 4.5 to 7 on the edges of its stars and folds.
    expect(diff / one.data.length, at + ": barely").toBeLessThan(10);
  }
  // Less motion: no flag, no effect started.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoom(page, phone(info.project.name) ? null : [1440, 900]);
  await page.waitForTimeout(2500);
  expect(await page.locator("canvas[data-running]").count(), "less motion: nothing started").toBe(0);
});
