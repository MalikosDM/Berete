// The feedback of Yoni late on 13/12/2026 (Malik, 14/12/2026). Meant to be run ONLINE (BASE_URL=https://beretejewellers.com,
// ACCESS_TEST_TOKEN): on a computer (Chromium 1280 × 800, 1440, 1920, the iPad upright and flat), on Safari (WebKit, the same sizes)
// and on the iPhone:
// 1. the opening of the home page: his chocolate room across the whole opening (no dark side, no veil, no fade: the screen shows the
//    colour of his file, about RGB 41, 24, 18); each bust well under its lamp (at least 4 % of the screen between them); The Safi Link
//    in the middle and the largest; every plinth of the 16:9 and of the 4:3 taken, three on a phone;
// 2. the page The Safi Link: the bust about 30 % larger than before, on its podium, clear of the menu and of the words; on a computer
//    the words at 60 % of their size; only the salon of his file behind it;
// 3. the Genki Dama: his darker decor, the pendant about a third larger, clear of the menu, the brightest thing on the screen, the
//    effects behind it; on a phone at least 60 % of the width;
// 4. (skipped since the flag came back: tests/bosnie1412.spec.ts) Bosnia and Herzegovina: his decor without its flag, the ring on the podium;
// 5. The Creations: the archive (centred header, filters with their counts, four cards on a row on a computer, two on a tablet, one
//    or two on a phone, cards of a row of one height, the whole card a link), no long dash, no shift, nothing wider than the screen.
// Silent (fixtures).
import sharp from "sharp";
import salle from "../src/data/salle.generated.json" with { type: "json" };
import universes from "../src/data/universes.generated.json" with { type: "json" };
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const SIZES: [number, number][] = [[1280, 800], [1440, 900], [1920, 1080], [810, 1080], [1080, 810]];
const ORDER = ["kevin-schade-dragon-ball-pendant", "malik-tillman-cross-pendant", "baguette-cuban-chain", "the-safi-link", "lois-openda-script-pendant", "angelo-stiller-as-pendant", "skp-the-butterfly-effect"];
const PHONE_ORDER = ["kevin-schade-dragon-ball-pendant", "the-safi-link", "skp-the-butterfly-effect"];
type Fmt = "wide" | "tablet" | "phone";
type Stage = { d: number[]; t?: number[]; m: number[]; box: number[]; ratio: number };
type Backdrop = { stage: Stage; version: string };
const BACKDROPS = (universes as unknown as { backdrops: Record<string, Backdrop> }).backdrops;
/**
 * The visible height of the piece measured ONLINE before this pass (14/12/2026, Chromium; .local/scripts/sizes-1412.mjs), per size.
 */
const BEFORE: Record<string, Record<string, number>> = {
  "safi-salon": { "1280x800": 353, "1440x900": 433, "1920x1080": 549, "810x1080": 626, "1080x810": 502, iphone: 306 },
  "genki-yoni": { "1280x800": 496, "1440x900": 558, "1920x1080": 670, "810x1080": 670, "1080x810": 502, iphone: 503 },
};

const windows = (name: string): ([number, number] | null)[] => (phone(name) ? [null] : SIZES);
const label = (size: [number, number] | null) => (size ? size.join("x") : "iphone");
/** The format of the room of the home page (src/data/musee.ts, MUSEE_PHONE): 9:16 up to 4/5, 4:3 up to 29/20, 16:9 beyond. */
const museeFormat = (name: string, size: [number, number] | null): Fmt => (phone(name) || !size || size[0] / size[1] <= 0.8 ? "phone" : size[0] / size[1] <= 1.45 ? "tablet" : "wide");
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

type Clip = { x: number; y: number; width: number; height: number };
async function pixels(page: Page, clip: Clip) {
  const png = await page.screenshot({ clip, scale: "css" });
  return sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
}

/** The mean colour of a part of the screen (sRGB). */
async function meanColour(page: Page, clip: Clip): Promise<number[]> {
  const { data, info } = await pixels(page, clip);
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
function fileColour(page: Page, selector: string, clip: Clip): Promise<number[]> {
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

/** Mean relative luminance of a part of the screen. */
async function luminance(page: Page, clip: Clip): Promise<number> {
  const { data, info } = await pixels(page, clip);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  let sum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels * 3) {
    sum += 0.2126 * lin(data[i]!) + 0.7152 * lin(data[i + 1]!) + 0.0722 * lin(data[i + 2]!);
    n++;
  }
  return sum / n;
}

const report: string[] = [];
test.afterAll(() => {
  if (report.length) console.log("\n" + report.join("\n"));
});

test("1. The opening: the chocolate room across the whole opening, each bust well under its lamp, The Safi Link the largest", async ({ page }, info) => {
  test.setTimeout(360_000);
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
      const decor = document.querySelector<HTMLImageElement>("[data-musee-decor]")!;
      const cs = getComputedStyle(decor);
      return {
        vw: document.documentElement.clientWidth,
        vh: innerHeight,
        src: decor.currentSrc,
        mask: cs.maskImage || cs.getPropertyValue("-webkit-mask-image") || "none",
        frame: R(document.querySelector("[data-home-photo-frame]")!),
        world: R(document.querySelector("[data-musee-world]")!),
        header: document.querySelector("header")!.getBoundingClientRect().bottom,
        busts: [...document.querySelectorAll<HTMLElement>("[data-musee-bust]")]
          .filter((e) => e.offsetParent && !e.hasAttribute("data-out"))
          .map((e) => ({ slug: e.getAttribute("data-musee-bust")!, ...R(e) })),
        hidden: [...document.querySelectorAll<HTMLElement>("[data-musee-bust][data-out]")].filter((e) => e.offsetParent).length,
        caption: R(document.querySelector("[data-opening-ctas]")!),
        drawnByCode: document.querySelectorAll("[data-musee-lamp], [data-musee-spot], .musee-beam, .musee-edge, [data-musee-dim]").length,
        wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
      };
    });
    const fmt = formatOf(m.src);
    expect(fmt, at).toBe(museeFormat(info.project.name, size));
    expect(m.drawnByCode, at + ": no lamp, beam, spot or veil drawn by the page").toBe(0);
    expect(m.mask, at + ": no fade on the room").toMatch(/^none$/);
    expect(m.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
    // Full screen: the room covers its whole frame.
    expect(m.world.l, at + ": room to the left edge").toBeLessThanOrEqual(m.frame.l + 0.5);
    expect(m.world.r, at + ": room to the right edge").toBeGreaterThanOrEqual(m.frame.r - 0.5);
    expect(m.world.t, at + ": room to the top").toBeLessThanOrEqual(m.frame.t + 0.5);
    expect(m.world.b, at + ": room to the bottom").toBeGreaterThanOrEqual(m.frame.b - 0.5);
    const room = salle.museum[fmt];
    const plinths = [...room.plinths].sort((a, b) => a.x - b.x);
    const busts = [...m.busts].sort((a, b) => a.l + a.r - (b.l + b.r));
    expect(m.hidden, at + ": no bust hidden").toBe(0);
    expect(busts.map((b) => b.slug), at + ": every plinth taken, left to right").toEqual(fmt === "phone" ? PHONE_ORDER : ORDER);
    const gaps: string[] = [];
    busts.forEach((b, i) => {
      const p = plinths[i]!;
      const lamp = m.world.t + (p.lamp ?? 0) * m.world.h;
      if (p.lamp != null) {
        gaps.push(Math.round(((b.t - lamp) / m.vh) * 1000) / 10 + "%");
        expect(b.t - lamp, at + " " + b.slug + ": at least 4 % of the screen under its lamp").toBeGreaterThanOrEqual(0.04 * m.vh - 0.5);
      }
      expect(Math.abs(b.b - (m.world.t + p.y * m.world.h)), at + " " + b.slug + ": its foot on the top of its plinth").toBeLessThan(2.5);
      if (b.slug === "the-safi-link") busts.filter((o) => o !== b).forEach((o) => expect(b.h, at + ": The Safi Link the largest").toBeGreaterThan(o.h));
      // Whole on the screen; (14/12/2026, phone finishing) on a phone 12 px from its edges at least (tests/tel1412.spec.ts).
      const edge = fmt === "phone" ? 12 : 0;
      expect(b.l, at + " " + b.slug + ": whole on the left").toBeGreaterThanOrEqual(edge - 0.5);
      expect(b.r, at + " " + b.slug + ": whole on the right").toBeLessThanOrEqual(m.vw - edge + 0.5);
      expect(b.t, at + " " + b.slug + ": under the menu").toBeGreaterThanOrEqual(m.header);
    });
    // The Safi Link in the middle.
    const safi = busts.find((b) => b.slug === "the-safi-link")!;
    expect(Math.abs((safi.l + safi.r) / 2 - m.vw / 2), at + ": The Safi Link in the middle").toBeLessThan(m.vw * 0.03);
    // The colour of the room, on the screen as in his file, everywhere and on its sides and bottom (busts, words and dust hidden).
    await page.evaluate(() => document.querySelectorAll<HTMLElement>("[data-musee-bust], [data-opening-ctas], .musee-fx, .musee-shadow, .musee-lamp-glow").forEach((e) => (e.style.visibility = "hidden")));
    const y = Math.max(m.header, m.frame.t);
    const h = Math.min(m.vh, m.frame.b) - y;
    const all = { x: 0, y, width: m.vw, height: h };
    const strips: [string, Clip][] = [
      ["left", { x: 0, y, width: Math.max(8, m.vw * 0.06), height: h }],
      ["right", { x: m.vw - Math.max(8, m.vw * 0.06), y, width: Math.max(8, m.vw * 0.06), height: h }],
      ["bottom", { x: 0, y: y + h * 0.88, width: m.vw, height: h * 0.12 }],
    ];
    const shown = await meanColour(page, all);
    const file = await fileColour(page, "[data-musee-decor]", all);
    report.push(`salle ${at} (${fmt}) : écran ${shown.join(", ")} / fichier ${file.join(", ")} ; sous les lampes ${gaps.join(" ")}`);
    shown.forEach((c, k) => expect(Math.abs(c - file[k]!), at + ": the room not tinted (channel " + k + ")").toBeLessThanOrEqual(5));
    // Chocolate: about 41, 24, 18 (an upright screen shows the brighter middle of his file: the same hue).
    [41, 24, 18].forEach((c, k) => expect(Math.abs(shown[k]! - c), at + ": chocolate (channel " + k + ")").toBeLessThanOrEqual(fmt === "wide" ? 6 : 10));
    expect(Math.abs(shown[1]! / shown[0]! - 24 / 41), at + ": chocolate hue (green)").toBeLessThanOrEqual(0.04);
    expect(Math.abs(shown[2]! / shown[0]! - 18 / 41), at + ": chocolate hue (blue)").toBeLessThanOrEqual(0.05);
    for (const [where, clip] of strips) {
      const s = await meanColour(page, clip);
      const f = await fileColour(page, "[data-musee-decor]", clip);
      s.forEach((c, k) => expect(Math.abs(c - f[k]!), at + ": no dark " + where + " (channel " + k + ")").toBeLessThanOrEqual(5));
    }
    await page.evaluate(() => document.querySelectorAll<HTMLElement>("[data-musee-bust], [data-opening-ctas], .musee-fx, .musee-shadow, .musee-lamp-glow").forEach((e) => (e.style.visibility = "")));
    if (size) await page.screenshot({ path: "test-results/yoni1412-salle-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
});

/** The piece of a room: its visible box (the cut-out minus its transparent margins), the menu, the words. */
async function stageOf(page: Page, id: string) {
  const box = BACKDROPS[id]!.stage.box;
  return page.evaluate((box) => {
    const img = document.querySelector<HTMLImageElement>("[data-stage-piece] .stage-piece-jewel img")!;
    const r = img.getBoundingClientRect();
    const intro = document.querySelector<HTMLElement>("[data-piece-intro]")!;
    let edge = -Infinity;
    let wordsTop = Infinity;
    const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const q of range.getClientRects())
        if (q.width > 0 && q.bottom > 0 && q.top < innerHeight) {
          edge = Math.max(edge, q.right);
          wordsTop = Math.min(wordsTop, q.top);
        }
    }
    intro.querySelectorAll("a, button").forEach((a) => {
      const q = a.getBoundingClientRect();
      if (q.width > 0 && q.bottom > 0 && q.top < innerHeight) edge = Math.max(edge, q.right);
    });
    const [bl, bt, br, bb] = box as [number, number, number, number];
    return {
      vw: document.documentElement.clientWidth,
      vh: innerHeight,
      header: document.querySelector("header")!.getBoundingClientRect().bottom,
      piece: { l: r.left + bl * r.width, t: r.top + bt * r.height, r: r.left + br * r.width, b: r.top + bb * r.height, w: (br - bl) * r.width, h: (bb - bt) * r.height },
      edge,
      wordsTop,
      introText: intro.innerText,
      backdrop: [...document.querySelectorAll<HTMLImageElement>(".universe .u-backdrop img")].map((i) => i.currentSrc),
      wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
    };
  }, box);
}

async function openRoom(page: Page, slug: string, id: string, size: [number, number] | null) {
  await resize(page, size);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("article[data-piece]")).not.toHaveAttribute("data-entering", "", { timeout: 20_000 });
  await expect(page.locator(`.universe[data-backdrop="${id}"]`).first()).toHaveAttribute("data-stage", /tall|mid|wide/, { timeout: 15_000 });
  await expect.poll(() => page.locator("[data-stage-piece] .stage-piece-jewel img").first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000, message: slug }).toBe(true);
  await expect.poll(() => page.locator(".universe .u-backdrop img").first().evaluate((i: HTMLImageElement) => (i.complete && i.naturalWidth > 0 ? i.currentSrc : "")), { timeout: 20_000, message: slug }).toContain("/" + id + "-");
  await page.waitForTimeout(700);
}

test("2. The Safi Link: the bust about 30 % larger, on its podium, clear of the menu and of the words, the words at 60 %", async ({ page }, info) => {
  test.setTimeout(300_000);
  const id = "safi-salon";
  await open(page, "/pieces/the-safi-link");
  for (const size of windows(info.project.name)) {
    await openRoom(page, "the-safi-link", id, size);
    const at = info.project.name + " " + label(size);
    const m = await stageOf(page, id);
    const before = BEFORE[id]![label(size)] ?? 0;
    report.push(`Safi ${at} : buste ${Math.round(m.piece.h)} px (${Math.round((m.piece.h / m.vh) * 100)} % de l'écran)` + (before ? `, avant ${before} px : ${Math.round((m.piece.h / before - 1) * 100)} %` : ""));
    // Larger by a quarter to two fifths on a computer (it takes 62 % of the screen, as on his render); on an iPad held flat it took
    // that share already; on an upright iPad and a phone as much as the width of the screen allows.
    if (m.vw >= 1280) expect(m.piece.h / before, at + ": the bust larger").toBeGreaterThanOrEqual(1.2);
    else if (m.vw >= 1024) expect(m.piece.h / m.vh, at + ": the bust as on a computer").toBeGreaterThanOrEqual(0.6);
    else expect(m.piece.h / before, at + ": the bust larger").toBeGreaterThanOrEqual(1.08);
    if (m.vw >= 1024) expect(m.piece.h / m.vh, at + ": the bust 62 % of the screen").toBeGreaterThanOrEqual(0.6);
    expect(m.piece.h / before, at + ": not too large").toBeLessThanOrEqual(1.5);
    expect(m.piece.t, at + ": under the menu").toBeGreaterThanOrEqual(m.header + 8);
    expect(m.piece.l, at).toBeGreaterThanOrEqual(0);
    expect(m.piece.r, at).toBeLessThanOrEqual(m.vw);
    if (m.vw >= 1024) expect(m.piece.l, at + ": clear of the words").toBeGreaterThanOrEqual(m.edge + 20);
    else expect(m.wordsTop, at + ": the words under the bust").toBeGreaterThanOrEqual(m.piece.b - 1);
    expect(m.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
    // Only the salon of his file behind it (its version of today).
    expect(m.backdrop.length, at).toBeGreaterThan(0);
    m.backdrop.forEach((src) => expect(src, at + ": the salon of today").toContain("/" + id + "-"));
    m.backdrop.forEach((src) => expect(src, at + ": the salon of today").toContain(BACKDROPS[id]!.version));
    // The words at 60 % on a computer: each line drawn at 0.6 of its size (measured against the same words at full size).
    if (m.vw >= 1024) {
      const ratios = await page.evaluate(() => {
        const box = document.querySelector<HTMLElement>('[data-piece="the-safi-link"] [data-piece-intro] > div')!;
        // The first line of each piece of text (its height follows the size of its letters, however the lines wrap).
        const texts: Text[] = [];
        const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.textContent?.trim() && (n.parentElement as HTMLElement).offsetParent) texts.push(n as Text);
        const line = (t: Text) => {
          const r = document.createRange();
          r.selectNodeContents(t);
          return r.getClientRects()[0]?.height ?? 0;
        };
        const now = texts.map(line);
        const was = box.style.zoom;
        box.style.zoom = "1";
        const full = texts.map(line);
        box.style.zoom = was;
        return texts.map((t, i) => ({ tag: (t.textContent ?? "").trim().slice(0, 24), r: full[i] ? now[i]! / full[i]! : 0 }));
      });
      expect(ratios.length, at).toBeGreaterThanOrEqual(5);
      ratios.forEach((x) => expect(Math.abs(x.r - 0.6), at + " " + x.tag + ": at 60 %").toBeLessThanOrEqual(0.04));
    }
    await page.screenshot({ path: "test-results/yoni1412-safi-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
});

test("3. Genki Dama: his darker decor, the pendant about a third larger, clear of the menu, the brightest, the effects behind it", async ({ page }, info) => {
  test.setTimeout(300_000);
  const id = "genki-yoni";
  await open(page, "/pieces/kevin-schade-dragon-ball-pendant");
  for (const size of windows(info.project.name)) {
    await openRoom(page, "kevin-schade-dragon-ball-pendant", id, size);
    const at = info.project.name + " " + label(size);
    const m = await stageOf(page, id);
    const before = BEFORE[id]![label(size)] ?? 0;
    report.push(`Genki ${at} : pendentif ${Math.round(m.piece.h)} px de haut (${Math.round((m.piece.h / m.vh) * 100)} %), ${Math.round((m.piece.w / m.vw) * 100)} % de la largeur, ${Math.round(m.piece.t - m.header)} px sous le menu` + (before ? `, avant ${before} px : ${Math.round((m.piece.h / before - 1) * 100)} %` : ""));
    expect(m.piece.h / before, at + ": the pendant larger").toBeGreaterThanOrEqual(phone(info.project.name) ? 1.08 : 1.2);
    m.backdrop.forEach((src) => expect(src, at + ": his darker decor").toContain(BACKDROPS[id]!.version));
    expect(m.piece.t - m.header, at + ": a clear space under the menu").toBeGreaterThanOrEqual(Math.min(28, m.vh * 0.03));
    expect(m.piece.l, at).toBeGreaterThanOrEqual(0);
    expect(m.piece.r, at).toBeLessThanOrEqual(m.vw);
    if (m.vw >= 1024) {
      expect(m.piece.l, at + ": clear of the words").toBeGreaterThanOrEqual(m.edge + 20);
      expect((m.piece.l + m.piece.r) / 2, at + ": right of the centre").toBeGreaterThan(m.vw / 2);
    }
    if (phone(info.project.name)) expect(m.piece.w / m.vw, at + ": at least 60 % of the width").toBeGreaterThanOrEqual(0.6);
    // The effects behind the piece: its middle is the same with them and without them (the animations of the page held).
    await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const core: Clip = { x: m.piece.l + m.piece.w * 0.35, y: m.piece.t + m.piece.h * 0.4, width: m.piece.w * 0.3, height: m.piece.h * 0.25 };
    const a = await pixels(page, core);
    await page.evaluate(() => document.querySelectorAll<HTMLElement>(".universe canvas").forEach((c) => (c.style.visibility = "hidden")));
    const b = await pixels(page, core);
    await page.evaluate(() => document.querySelectorAll<HTMLElement>(".universe canvas").forEach((c) => (c.style.visibility = "")));
    let diff = 0;
    for (let i = 0; i < a.data.length; i++) diff += Math.abs(a.data[i]! - b.data[i]!);
    expect(diff / a.data.length, at + ": no effect in front of the pendant").toBeLessThan(1.5);
    // The brightest: the pendant brighter than the screen around it.
    const pieceBox = { x: m.piece.l, y: Math.max(m.header, m.piece.t), width: m.piece.w, height: Math.min(m.vh, m.piece.b) - Math.max(m.header, m.piece.t) };
    const screenBox = { x: 0, y: m.header, width: m.vw, height: m.vh - m.header };
    const piece = await luminance(page, pieceBox);
    const all = await luminance(page, screenBox);
    const ap = pieceBox.width * pieceBox.height;
    const as = screenBox.width * screenBox.height;
    const around = (all * as - piece * ap) / (as - ap);
    report.push(`Genki ${at} : luminance pièce ${piece.toFixed(3)} / autour ${around.toFixed(3)}`);
    expect(piece, at + ": the pendant the brightest").toBeGreaterThan(around * 1.4);
    await page.evaluate(() => document.getAnimations().forEach((a) => a.play()));
    await page.screenshot({ path: "test-results/yoni1412-genki-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
});

// (14/12/2026, correction of Malik: the flag put back, his darker decor with its flag) Replaced by tests/bosnie1412.spec.ts.
test.skip("4. Bosnia and Herzegovina: his decor without its flag, no flag drawn, the ring on the podium, the words on the left", async ({ page }, info) => {
  test.setTimeout(300_000);
  const id = "bosnie";
  const stage = BACKDROPS[id]!.stage;
  await open(page, "/pieces/bosnia-and-herzegovina-world-cup-2026-ring");
  for (const size of windows(info.project.name)) {
    await openRoom(page, "bosnia-and-herzegovina-world-cup-2026-ring", id, size);
    const at = info.project.name + " " + label(size);
    const m = await stageOf(page, id);
    m.backdrop.forEach((src) => expect(src, at + ": his decor without its flag").toContain(BACKDROPS[id]!.version));
    expect(await page.locator(".universe canvas.u-flag").count(), at + ": no flag drawn").toBe(0);
    const img = await page.evaluate(() => {
      const u = document.querySelector<HTMLElement>(".universe")!;
      const cs = getComputedStyle(u);
      const ur = u.getBoundingClientRect();
      return { l: parseFloat(cs.getPropertyValue("--u-img-l")) + ur.left, t: parseFloat(cs.getPropertyValue("--u-img-t")) + ur.top, w: parseFloat(cs.getPropertyValue("--u-img-w")), ratio: parseFloat(cs.getPropertyValue("--u-img-ratio")), format: u.getAttribute("data-stage") };
    });
    const [fx, fy] = (img.format === "tall" ? stage.m : stage.d) as number[];
    expect(Math.abs((m.piece.l + m.piece.r) / 2 - (img.l + fx! * img.w)), at + ": the ring in the middle of the podium").toBeLessThan(3);
    expect(Math.abs(m.piece.b - (img.t + (fy! * img.w) / img.ratio)), at + ": the ring on the podium").toBeLessThan(3);
    expect(m.piece.t, at + ": under the menu").toBeGreaterThanOrEqual(m.header);
    if (m.vw >= 1024) expect(m.piece.l, at + ": the words on the left, clear of the ring").toBeGreaterThanOrEqual(m.edge + 20);
    expect(m.introText, at + ": no long dash").not.toMatch(/[—–]/);
    expect(m.wider, at).toBeLessThanOrEqual(1);
    await page.screenshot({ path: "test-results/yoni1412-bosnie-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
  // The effects that stay: the water, the lights of the town, discreet.
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLCanvasElement>(".universe canvas.u-fx")].filter((c) => "running" in c.dataset).length), { timeout: 20_000 }).toBe(1);
});

test("5. The Creations: the archive, its filters and their counts, four cards on a row, one height, no shift", async ({ page }, info) => {
  test.setTimeout(300_000);
  await page.addInitScript(() => {
    (window as unknown as { __shift: number }).__shift = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await open(page, "/creations");
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    const at = info.project.name + " " + label(size);
    await expect(page.locator("[data-archive-title]")).toHaveText(/the creations/i);
    await expect(page.locator("[data-archive-tagline]")).toHaveText("A collection of singular expressions.");
    await expect(page.locator("[data-archive-intro]")).toHaveText("Each creation tells its own story. Discover the world behind the piece.");
    expect(await page.locator("[data-page-intro] .eyebrow").count(), at + ": no small label above").toBe(0);
    // The filters: each count is the number of cards it shows.
    const filters = await page.locator("[data-filter]").evaluateAll((els) => els.map((e) => ({ key: e.getAttribute("data-filter")!, label: (e.textContent ?? "").replace(/\s+/g, " ").trim(), count: Number(e.querySelector("[data-filter-count]")?.textContent ?? NaN) })));
    expect(filters.length, at).toBe(5);
    if (size === null || size[0] === 1440) report.push(`Créations ${at} : ${filters.map((f) => f.label).join(" | ")}`);
    const all = filters[0]!.count;
    expect(filters.slice(1).reduce((s, f) => s + f.count, 0), at + ": the counts add up").toBe(all);
    for (const f of filters) {
      const head = await page.locator("[data-archive-filters]").boundingBox({ timeout: 5_000 });
      await page.locator(`[data-filter="${f.key}"]`).click();
      await expect(page.locator(`[data-filter="${f.key}"]`)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("[data-archive-card]"), at + " " + f.key).toHaveCount(f.count, { timeout: 10_000 });
      const after = await page.locator("[data-archive-filters]").boundingBox({ timeout: 5_000 });
      if (head && after) expect(Math.abs(after.y - head.y), at + " " + f.key + ": the filters never move").toBeLessThan(1);
    }
    await page.locator(`[data-filter="${filters[0]!.key}"]`).click();
    await expect(page.locator("[data-archive-card]")).toHaveCount(all);
    await page.waitForTimeout(700);
    const g = await page.evaluate(() => {
      const cards = [...document.querySelectorAll<HTMLElement>("[data-archive-card]")].map((c) => {
        const r = c.getBoundingClientRect();
        return { t: Math.round(r.top + scrollY), h: r.height, l: r.left, r: r.right, button: c.querySelectorAll(".btn-primary, .btn-secondary, .card-enter").length, img: c.querySelector("img")?.currentSrc ?? "" };
      });
      const rows = new Map<number, typeof cards>();
      for (const c of cards) rows.set(c.t, [...(rows.get(c.t) ?? []), c]);
      return {
        vw: document.documentElement.clientWidth,
        perRow: rows.get(cards[0]!.t)!.length,
        heights: [...rows.values()].map((r) => Math.max(...r.map((c) => c.h)) - Math.min(...r.map((c) => c.h))),
        buttons: cards.reduce((s, c) => s + c.button, 0),
        foreign: cards.filter((c) => c.img && !c.img.includes("/media/")).length,
        dashes: (document.querySelector("main")?.innerText ?? document.body.innerText).match(/[—–]/g)?.length ?? 0,
        wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
        overflow: cards.filter((c) => c.l < -0.5 || c.r > document.documentElement.clientWidth + 0.5).length,
      };
    });
    const want = g.vw >= 1024 ? [4] : g.vw >= 480 ? [2] : [1, 2];
    expect(want, at + ": cards on a row (" + g.perRow + ")").toContain(g.perRow);
    g.heights.forEach((d, i) => expect(d, at + ": row " + (i + 1) + " of one height").toBeLessThanOrEqual(1));
    expect(g.buttons, at + ": no large button in a card").toBe(0);
    expect(g.foreign, at + ": only our photos").toBe(0);
    expect(g.dashes, at + ": no long dash").toBe(0);
    expect(g.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
    expect(g.overflow, at).toBe(0);
    if (size) await page.screenshot({ path: "test-results/yoni1412-creations-" + info.project.name + "-" + label(size) + ".jpg", type: "jpeg", quality: 60 });
  }
  // No shift while the page loads (a fresh visit at the size of the project).
  await page.goto("/creations", { waitUntil: "load" });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo({ top: 1600, behavior: "instant" }));
  await page.waitForTimeout(1500);
  const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
  report.push(`Créations ${info.project.name} : décalage de mise en page ${shift.toFixed(4)}`);
  expect(shift, "no layout shift").toBeLessThan(0.02);
  // The whole card is a link to the universe of its piece.
  const first = page.locator("[data-archive-card]").first();
  const href = await first.getAttribute("href");
  expect(href).toMatch(/\/pieces\//);
  expect(await first.locator("[data-thumb-frame]").count()).toBe(1);
  expect(await first.locator("[data-card-title]").count()).toBe(1);
});

test("5b. The Creations in the six languages: the header, no long dash, the counts", async ({ page }) => {
  test.setTimeout(180_000);
  for (const lang of ["fr", "es", "de", "nl", "ar"]) {
    await open(page, "/" + lang + "/creations");
    const t = await page.evaluate(() => ({
      tagline: document.querySelector("[data-archive-tagline]")?.textContent?.trim() ?? "",
      intro: document.querySelector("[data-archive-intro]")?.textContent?.trim() ?? "",
      text: document.querySelector("main")?.innerText ?? document.body.innerText,
      counts: [...document.querySelectorAll("[data-filter-count]")].map((e) => Number(e.textContent)),
      cards: document.querySelectorAll("[data-archive-card]").length,
    }));
    expect(t.tagline.length, lang).toBeGreaterThan(10);
    expect(t.intro.length, lang).toBeGreaterThan(20);
    expect(t.tagline, lang + ": translated").not.toBe("A collection of singular expressions.");
    expect(t.text, lang + ": no long dash").not.toMatch(/[—–]/);
    expect(t.counts[0], lang).toBe(t.cards);
    report.push(`Créations ${lang} : « ${t.tagline} » / « ${t.intro} »`);
  }
});
