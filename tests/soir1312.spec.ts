// The feedback of Yoni of the evening of 13/12/2026 (Malik, 13/12/2026). Meant to be run ONLINE (BASE_URL=https://beretejewellers.com,
// ACCESS_TEST_TOKEN): on a computer (Chromium 1440, 1920, the iPad upright and flat), on Safari (WebKit, the same sizes) and on the
// iPhone:
// 1. the opening of the home page: his new room, espresso (the colour measured on the screen is the colour of his file, about RGB
//    41, 24, 18: nothing laid over it tints it); each bust on its plinth, under the lamp of the room, never touching it; The Safi Link
//    in the middle and the largest; no lamp, beam or spot drawn by the page;
// 2. the section The Safi Link: his salon (its colour that of his file), the bust cut under the necklace, its foot on the podium, the
//    same words, a filled button;
// 3. the pages The Safi Link, Bosnia and Herzegovina, VfB and Genki Dama: his decor across the screen (16:9, 9:16 on a phone; the 4:3
//    of the salon on an iPad), OUR cut-out as a layer on it, its foot on the point of the decor, whole on the screen, under the menu,
//    clear of the words on a computer; the name readable; no long dash; nothing wider than the screen;
// 4. the effects run, rest out of sight, and none moves when the visitor asks for less motion.
// Silent (fixtures).
import sharp from "sharp";
import salle from "../src/data/salle.generated.json" with { type: "json" };
import universes from "../src/data/universes.generated.json" with { type: "json" };
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const SIZES: [number, number][] = [[1440, 900], [1920, 1080], [810, 1080], [1080, 810]];
const ORDER = ["kevin-schade-dragon-ball-pendant", "malik-tillman-cross-pendant", "baguette-cuban-chain", "the-safi-link", "lois-openda-script-pendant", "angelo-stiller-as-pendant", "skp-the-butterfly-effect"];
const PHONE_ORDER = ["kevin-schade-dragon-ball-pendant", "the-safi-link", "skp-the-butterfly-effect"];
const ROOMS: [string, string][] = [
  ["the-safi-link", "safi-salon"],
  ["bosnia-and-herzegovina-world-cup-2026-ring", "bosnie"],
  ["vfb-stuttgart-dfb-pokal-2025", "vfb-pokal"],
  ["kevin-schade-dragon-ball-pendant", "genki-yoni"],
];
type Fmt = "wide" | "tablet" | "phone";
type Stage = { d: number[]; t?: number[]; m: number[]; box: number[]; ratio: number };
const BACKDROPS = (universes as unknown as { backdrops: Record<string, { stage: Stage }> }).backdrops;

const windows = (name: string): ([number, number] | null)[] => (phone(name) ? [null] : SIZES);
const label = (size: [number, number] | null) => (size ? size.join("x") : "iphone");
/** The format a screen asks for (src/lib/rooms.ts): 9:16 for a phone, 4:3 up to 29/20, 16:9 beyond. */
const formatFor = (name: string, size: [number, number] | null): Fmt => (phone(name) || !size || size[0] / size[1] <= 0.7 ? "phone" : size[0] / size[1] <= 1.45 ? "tablet" : "wide");
const formatOf = (src: string): Fmt => (/-phone-|-m-/.test(src) ? "phone" : /-tablet-|-t-/.test(src) ? "tablet" : "wide");

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path, { waitUntil: "load", timeout: 90_000 });
  await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
}

/** A visitor arrives at the size of his screen: the page loaded again at each size (WebKit keeps the file it chose first). */
async function resize(page: Page, size: [number, number] | null) {
  if (size) await page.setViewportSize({ width: size[0], height: size[1] });
  await page.reload({ waitUntil: "load", timeout: 90_000 });
  await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
  await page.waitForTimeout(900);
}

/** The mean colour of a part of the screen (sRGB). */
async function meanColour(page: Page, clip: { x: number; y: number; width: number; height: number }): Promise<number[]> {
  const png = await page.screenshot({ clip, scale: "css" });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    sum[0] += data[i]!;
    sum[1] += data[i + 1]!;
    sum[2] += data[i + 2]!;
    n++;
  }
  return sum.map((s) => Math.round((s / n) * 10) / 10);
}

/** The mean colour of the same part of the file itself, drawn where the page draws it (nothing over it). */
function fileColour(page: Page, selector: string, clip: { x: number; y: number; width: number; height: number }): Promise<number[]> {
  return page.evaluate(
    async ({ selector, clip }) => {
      const img = document.querySelector<HTMLImageElement>(selector)!;
      await img.decode().catch(() => undefined);
      const s = 0.5;
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(clip.width * s));
      c.height = Math.max(1, Math.round(clip.height * s));
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, c.width, c.height);
      const r = img.getBoundingClientRect();
      ctx.drawImage(img, (r.left - clip.x) * s, (r.top - clip.y) * s, r.width * s, r.height * s);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      const sum = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) {
        sum[0] += d[i]!;
        sum[1] += d[i + 1]!;
        sum[2] += d[i + 2]!;
      }
      const n = d.length / 4;
      return sum.map((v) => Math.round((v / n) * 10) / 10);
    },
    { selector, clip },
  );
}

/** Contrast of white text on the 95th percentile of the brightness behind an element (the element hidden). */
async function contrastBehind(page: Page, selector: string): Promise<number> {
  // (A phone: the words under the piece, perhaps below the first screen.)
  await page.locator(selector).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    if (r.bottom > innerHeight || r.top < 0) window.scrollBy({ top: r.top - innerHeight / 2, behavior: "instant" });
  });
  await page.waitForTimeout(300);
  const box = await page.locator(selector).first().boundingBox();
  if (!box) return 0;
  await page.locator(selector).first().evaluate((e) => ((e as HTMLElement).style.visibility = "hidden"));
  const png = await page.screenshot({ clip: { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.max(1, box.width), height: Math.max(1, box.height) }, scale: "css" });
  await page.locator(selector).first().evaluate((e) => ((e as HTMLElement).style.visibility = ""));
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const lum: number[] = [];
  for (let i = 0; i < data.length; i += info.channels * 5) lum.push(0.2126 * lin(data[i]!) + 0.7152 * lin(data[i + 1]!) + 0.0722 * lin(data[i + 2]!));
  lum.sort((a, b) => a - b);
  return 1.05 / ((lum[Math.floor(lum.length * 0.95)] ?? 1) + 0.05);
}

const report: string[] = [];
test.afterAll(() => {
  if (report.length) console.log("\n" + report.join("\n"));
});

// (14/12/2026) His new room (full screen, the busts further from the lamps, the upright iPad on the 9:16 room): tests/yoni1412.spec.ts 1.
test.skip("1. The opening: the espresso room of Yoni, each bust on its plinth, under its lamp, never touching it", async ({ page }, info) => {
  test.setTimeout(300_000);
  await open(page, "/");
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    await page.evaluate(() => window.scrollTo(0, 0));
    const at = info.project.name + " " + label(size);
    await expect
      .poll(() => page.evaluate(() => [...document.querySelectorAll("[data-musee-bust]")].filter((e) => (e as HTMLElement).offsetParent).every((e) => e.hasAttribute("data-loaded"))), { timeout: 20_000, message: at + ": busts drawn" })
      .toBe(true);
    await expect.poll(() => page.locator("[data-musee-decor]").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
    const m = await page.evaluate(() => {
      const R = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      };
      return {
        vw: document.documentElement.clientWidth,
        vh: innerHeight,
        src: document.querySelector<HTMLImageElement>("[data-musee-decor]")!.currentSrc,
        world: R(document.querySelector("[data-musee-world]")!),
        header: document.querySelector("header")!.getBoundingClientRect().bottom,
        busts: [...document.querySelectorAll<HTMLElement>("[data-musee-bust]")].filter((e) => e.offsetParent).map((e) => ({ slug: e.getAttribute("data-musee-bust")!, foot: Number(getComputedStyle(e).getPropertyValue("--foot")), ...R(e) })),
        caption: R(document.querySelector("[data-opening-ctas]")!),
        drawnByCode: document.querySelectorAll("[data-musee-lamp], [data-musee-spot], .musee-beam, .musee-edge, [data-musee-dim]").length,
        wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
      };
    });
    const fmt = formatOf(m.src);
    expect(fmt, at).toBe(formatFor(info.project.name, size));
    expect(m.drawnByCode, at + ": no lamp, beam or spot drawn by the page").toBe(0);
    expect(m.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
    const room = salle.museum[fmt];
    const plinths = [...room.plinths].sort((a, b) => a.x - b.x);
    const busts = [...m.busts].sort((a, b) => a.l + a.r - (b.l + b.r));
    expect(busts.map((b) => b.slug), at + ": the busts, left to right").toEqual(fmt === "phone" ? PHONE_ORDER : ORDER);
    busts.forEach((b, i) => {
      const p = plinths[i]!;
      const W = m.world.w;
      const play = Math.max(0, (p.w * W - b.w * b.foot) / 2);
      const lampX = (p as { lampX?: number | null }).lampX ?? p.x;
      const want = m.world.l + Math.min(p.x * W + play, Math.max(p.x * W - play, lampX * W));
      expect(Math.abs((b.l + b.r) / 2 - want), at + " " + b.slug + ": under its lamp, its foot on its plinth").toBeLessThan(2.5);
      expect(Math.abs(b.b - (m.world.t + p.y * m.world.h)), at + " " + b.slug + ": its foot on the top of its plinth").toBeLessThan(2.5);
      expect(b.w * b.foot, at + " " + b.slug + ": its foot never wider than its plinth").toBeLessThanOrEqual(p.w * W + 1);
      if (p.lamp != null) expect(b.t, at + " " + b.slug + ": never touching its lamp").toBeGreaterThanOrEqual(m.world.t + p.lamp * m.world.h + 2);
      if (b.slug === "the-safi-link") busts.filter((o) => o !== b).forEach((o) => expect(b.h, at + ": The Safi Link the largest").toBeGreaterThan(o.h));
      expect(b.l, at + " " + b.slug).toBeGreaterThanOrEqual(0);
      expect(b.r, at + " " + b.slug).toBeLessThanOrEqual(m.vw);
      expect(b.t, at + " " + b.slug + ": under the menu").toBeGreaterThanOrEqual(m.header);
      expect(m.caption.t, at + " " + b.slug + ": the words under the busts").toBeGreaterThanOrEqual(b.b - 1);
    });
    // The colour of the room: on the screen as in his file (busts, words and dust hidden).
    await page.evaluate(() => document.querySelectorAll<HTMLElement>("[data-musee-bust], [data-opening-ctas], .musee-fx, .musee-shadow").forEach((e) => (e.style.visibility = "hidden")));
    const x = Math.max(0, m.world.l);
    const y = Math.max(m.header, m.world.t);
    const clip = { x, y, width: Math.min(m.vw, m.world.r) - x, height: Math.min(m.vh, m.world.b) - y };
    const shown = await meanColour(page, clip);
    const file = await fileColour(page, "[data-musee-decor]", clip);
    await page.evaluate(() => document.querySelectorAll<HTMLElement>("[data-musee-bust], [data-opening-ctas], .musee-fx, .musee-shadow").forEach((e) => (e.style.visibility = "")));
    report.push(`salle ${at} (${fmt}) : écran ${shown.join(", ")} / fichier ${file.join(", ")}`);
    shown.forEach((c, k) => expect(Math.abs(c - file[k]!), at + ": the room not tinted (channel " + k + ")").toBeLessThanOrEqual(5));
    if (fmt !== "phone") [41, 24, 18].forEach((c, k) => expect(Math.abs(shown[k]! - c), at + ": espresso (channel " + k + ")").toBeLessThanOrEqual(6));
    if (size) await page.screenshot({ path: "test-results/soir1312-salle-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
});

test("2. The Safi Link on the home page: his salon untinted, the bust cut under the necklace on the podium", async ({ page }, info) => {
  test.setTimeout(300_000);
  await open(page, "/");
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    const at = info.project.name + " " + label(size);
    await page.locator("[data-safi-salon]").evaluate((e) => {
      const menu = document.querySelector("header")!.getBoundingClientRect().bottom;
      window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - menu, behavior: "instant" });
    });
    await page.waitForTimeout(1200);
    await expect.poll(() => page.locator("[data-safi-decor]").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000, message: at }).toBe(true);
    await expect.poll(() => page.locator("[data-safi-bust] img").first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000, message: at }).toBe(true);
    const m = await page.evaluate(() => {
      const R = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      };
      return {
        vw: document.documentElement.clientWidth,
        src: document.querySelector<HTMLImageElement>("[data-safi-decor]")!.currentSrc,
        bustSrc: document.querySelector<HTMLImageElement>("[data-safi-bust] img")!.currentSrc,
        world: R(document.querySelector("[data-safi-world]")!),
        frame: R(document.querySelector("[data-safi-frame]")!),
        bust: R(document.querySelector("[data-safi-bust]")!),
        words: R(document.querySelector("[data-home-safe-link-words]")!),
        title: document.querySelector("#home-safe-link-title")!.textContent,
        lead: document.querySelector("[data-safi-salon] [data-home-lead]")!.textContent,
        primary: document.querySelector("[data-home-safe-link-cta]")!.classList.contains("btn-primary"),
      };
    });
    const fmt = formatOf(m.src);
    expect(fmt, at).toBe(formatFor(info.project.name, size));
    expect(m.bustSrc, at + ": the bust cut under the necklace (a copy)").toMatch(/\/media\/pages\/safi\/bust-cut-/);
    const room = salle.safi[fmt];
    expect(Math.abs((m.bust.l + m.bust.r) / 2 - (m.world.l + room.podium.x * m.world.w)), at + ": in the middle of the podium").toBeLessThan(2.5);
    expect(Math.abs(m.bust.b - (m.world.t + room.podium.y * m.world.h)), at + ": its foot on the podium").toBeLessThan(2.5);
    expect(m.bust.l, at).toBeGreaterThanOrEqual(0);
    expect(m.bust.r, at).toBeLessThanOrEqual(m.vw);
    expect(m.title).toContain("The Safi Link");
    expect(m.lead?.trim()).toBe("The Birth of a Signature.");
    expect(m.primary, at + ": filled button").toBe(true);
    if (m.frame.w / m.frame.h > 1 && !phone(info.project.name)) expect(m.words.r, at + ": the words beside the bust").toBeLessThanOrEqual(m.bust.l + m.bust.w * 0.12);
    else expect(m.words.t, at + ": the words under the bust").toBeGreaterThanOrEqual(m.bust.b - 1);
    expect(await contrastBehind(page, "#home-safe-link-title"), at + ": title readable").toBeGreaterThanOrEqual(3);
    // The colour of the salon above the words: that of his file.
    const hide = "[data-safi-bust], [data-home-safe-link-words], .safi-shadow, .safi-shade";
    await page.evaluate((h) => document.querySelectorAll<HTMLElement>(h).forEach((e) => (e.style.visibility = "hidden")), hide);
    const x = Math.max(0, m.world.l) + 8;
    const y = Math.max(m.frame.t, m.world.t) + 8;
    const bottom = m.words.t > m.bust.b - 1 ? m.words.t : Math.min(m.frame.b, m.world.b);
    const clip = { x, y, width: Math.min(m.vw, m.world.r) - 8 - x, height: bottom - 8 - y };
    const shown = await meanColour(page, clip);
    const file = await fileColour(page, "[data-safi-decor]", clip);
    await page.evaluate((h) => document.querySelectorAll<HTMLElement>(h).forEach((e) => (e.style.visibility = "")), hide);
    report.push(`salon Safi ${at} (${fmt}) : écran ${shown.join(", ")} / fichier ${file.join(", ")}`);
    shown.forEach((c, k) => expect(Math.abs(c - file[k]!), at + ": the salon not tinted (channel " + k + ")").toBeLessThanOrEqual(5));
    if (size) await page.screenshot({ path: "test-results/soir1312-safi-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
});

test("3. The rooms of The Safi Link, Bosnia, VfB and Genki Dama: our cut-out as a layer, on its point, whole, clear of the words", async ({ page }, info) => {
  test.setTimeout(480_000);
  for (const [slug, id] of ROOMS) {
    await open(page, "/pieces/" + slug);
    const stage = BACKDROPS[id]!.stage;
    for (const size of windows(info.project.name)) {
      await resize(page, size);
      await page.evaluate(() => window.scrollTo(0, 0));
      const at = info.project.name + " " + id + " " + label(size);
      await expect(page.locator("article[data-piece]")).not.toHaveAttribute("data-entering", "", { timeout: 20_000 });
      await expect(page.locator(`.universe[data-backdrop="${id}"]`).first(), at).toHaveAttribute("data-stage", /tall|mid|wide/, { timeout: 15_000 });
      await expect.poll(() => page.locator("[data-stage-piece] .stage-piece-jewel img").first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000, message: at }).toBe(true);
      await expect.poll(() => page.locator(".universe .u-backdrop img").first().evaluate((i: HTMLImageElement) => (i.complete && i.naturalWidth > 0 ? i.currentSrc : "")), { timeout: 20_000, message: at }).toContain("/" + id + "-");
      await page.waitForTimeout(700);
      const m = await page.evaluate(() => {
        const u = document.querySelector<HTMLElement>(".universe")!;
        const cs = getComputedStyle(u);
        const ur = u.getBoundingClientRect();
        const img = document.querySelector<HTMLImageElement>("[data-stage-piece] .stage-piece-jewel img")!;
        const r = img.getBoundingClientRect();
        const intro = document.querySelector<HTMLElement>("[data-piece-intro]")!;
        // The words as drawn (their lines, their buttons), as the page measures them.
        let edge = -Infinity;
        const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const q of range.getClientRects()) if (q.width > 0 && q.bottom > 0 && q.top < innerHeight) edge = Math.max(edge, q.right);
        }
        intro.querySelectorAll("a, button").forEach((a) => {
          const q = a.getBoundingClientRect();
          if (q.width > 0 && q.bottom > 0 && q.top < innerHeight) edge = Math.max(edge, q.right);
        });
        return {
          vw: document.documentElement.clientWidth,
          vh: innerHeight,
          format: u.getAttribute("data-stage"),
          src: document.querySelector<HTMLImageElement>(".universe .u-backdrop img")!.currentSrc,
          img: { l: parseFloat(cs.getPropertyValue("--u-img-l")) + ur.left, t: parseFloat(cs.getPropertyValue("--u-img-t")) + ur.top, w: parseFloat(cs.getPropertyValue("--u-img-w")), ratio: parseFloat(cs.getPropertyValue("--u-img-ratio")) },
          piece: { l: r.left, t: r.top, w: r.width, h: r.height },
          header: document.querySelector("header")!.getBoundingClientRect().bottom,
          edge,
          introText: intro.innerText,
          wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
        };
      });
      const want = formatFor(info.project.name, size);
      // 9:16 on a phone; the 4:3 of the salon on an upright iPad (its words under the piece); 16:9 otherwise (held flat, the words
      // beside the piece: the wide room slides to keep it clear of them).
      expect(formatOf(m.src), at + ": the decor").toBe(want === "phone" ? "phone" : want === "tablet" && id === "safi-salon" && m.vw < 1024 ? "tablet" : "wide");
      const [fx, fy] = (m.format === "tall" ? stage.m : m.format === "mid" ? (stage.t ?? stage.d) : stage.d) as number[];
      const h = m.img.w / m.img.ratio;
      const [bl, bt, br, bb] = stage.box as [number, number, number, number];
      const foot = { x: m.piece.l + ((bl + br) / 2) * m.piece.w, y: m.piece.t + bb * m.piece.h };
      expect(Math.abs(foot.x - (m.img.l + fx! * m.img.w)), at + ": the piece on its point (x)").toBeLessThan(3);
      expect(Math.abs(foot.y - (m.img.t + fy! * h)), at + ": the piece on its point (y)").toBeLessThan(3);
      const left = m.piece.l + bl * m.piece.w;
      const right = m.piece.l + br * m.piece.w;
      const top = m.piece.t + bt * m.piece.h;
      expect(left, at + ": whole on the left").toBeGreaterThanOrEqual(0);
      expect(right, at + ": whole on the right").toBeLessThanOrEqual(m.vw);
      expect(top, at + ": under the menu").toBeGreaterThanOrEqual(m.header - 1);
      if (m.vw >= 1024) expect(left, at + ": clear of the words").toBeGreaterThanOrEqual(m.edge + 20);
      expect(m.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
      expect(m.introText, at + ": no long dash").not.toMatch(/[—–]/);
      if (m.vw >= 1024 || phone(info.project.name)) expect(await contrastBehind(page, "[data-piece-intro] h1"), at + ": the name readable").toBeGreaterThanOrEqual(3);
      if (size === null || size[0] === 1440) report.push(`${id} ${info.project.name} ${label(size)} : « ${m.introText.replace(/\s+/g, " ").trim().slice(0, 200)} »`);
      await page.screenshot({ path: "test-results/soir1312-" + id + "-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
    }
  }
});

test("4. The effects run, rest out of sight and never move when the visitor asks for less motion", async ({ page }, info) => {
  test.setTimeout(300_000);
  const running = (sel: string) => page.evaluate((s) => [...document.querySelectorAll<HTMLCanvasElement>(s)].filter((c) => "running" in c.dataset && !("paused" in c.dataset) && !("resting" in c.dataset)).length, sel);
  // The room: the golden dust in the beams, the lamps that breathe.
  await open(page, "/");
  await expect.poll(() => running(".musee-fx"), { timeout: 20_000, message: "room: dust" }).toBe(1);
  expect(await page.locator("[data-musee-lamp-glow]").first().evaluate((e) => getComputedStyle(e).animationName)).not.toBe("none");
  // The rooms of the pieces: their canvas (and the flag of Bosnia); the sheen on the Safi chain.
  for (const [slug, id] of ROOMS) {
    await open(page, "/pieces/" + slug);
    await expect(page.locator("article[data-piece]")).not.toHaveAttribute("data-entering", "", { timeout: 20_000 });
    if (id === "safi-salon") {
      expect(await page.locator('[data-stage-piece] .u-jewel[data-jewel="jewel-sheen"]').first().evaluate((e) => getComputedStyle(e, "::before").animationName), id).not.toBe("none");
      continue;
    }
    await expect.poll(() => running(".universe canvas.u-fx"), { timeout: 20_000, message: id + ": effects" }).toBe(1);
    // The flag of Bosnia ripples (put back on 14/12/2026: tests/bosnie1412.spec.ts).
    if (id === "bosnie") await expect.poll(() => running(".universe canvas.u-flag"), { timeout: 20_000, message: "bosnie: the flag" }).toBe(1);
    // Out of sight (deep in the page): nothing drawn.
    await page.evaluate(() => window.scrollTo(0, innerHeight * 3));
    await expect.poll(() => running(".universe canvas"), { timeout: 10_000, message: id + ": resting out of sight" }).toBe(0);
  }
  // Less motion: no canvas started, no animation running in the rooms.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", ...ROOMS.map(([s]) => "/pieces/" + s)]) {
    await open(page, path);
    await page.waitForTimeout(2500);
    expect(await page.locator("canvas[data-running]").count(), path + ": no effect started").toBe(0);
    const moving = await page.evaluate(
      () =>
        document.getAnimations().filter((a) => {
          const t = (a.effect as KeyframeEffect | null)?.target;
          const d = Number(a.effect?.getTiming().duration ?? 0);
          return a.playState === "running" && d > 50 && t instanceof Element && t.closest(".universe, [data-home-musee], [data-safi-salon], [data-stage-piece]");
        }).length,
    );
    expect(moving, path + ": nothing moves").toBe(0);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  void info;
});
