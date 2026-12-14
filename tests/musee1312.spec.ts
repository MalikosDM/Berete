// The new direction of Yoni of 13/12/2026 (Malik, 13/12/2026). Meant to be run ONLINE (BASE_URL=https://beretejewellers.com,
// ACCESS_TEST_TOKEN): on a computer (Chromium 1280, 1440, 1512, 1728, 1920, 2560, 3840, Windows 1920 at 125 % = 1536 × 864, the iPad
// upright and flat), on Safari (WebKit 1280, 1440, 1512, 1728) and on the iPhone:
// 1. the opening of the home page is the room of Yoni (16:9 on a computer, 4:3 on an iPad, 9:16 on a phone): the busts left to right
//    Genki Dama, the cross of Malik Tillman, Baguette Cuban, The Safi Link, Loïs Openda, the AS, The Butterfly Effect (a phone: Genki
//    Dama, The Safi Link, The Butterfly Effect); each foot on the top of its plinth, in its middle, never wider than it; a bust at the
//    side never over its lamp; nothing cut at the sides; the room file never smaller than the screen draws it; no lamp, spot or beam
//    drawn by the page; the words and the filled button at the foot, never over a bust;
// 2. the section The Safi Link of the home page: the room of Yoni across the screen, the bust on the podium (about two thirds of the
//    section on a computer), the same words on the left on a darkened part (white text readable), a filled button to the piece; on a
//    phone and an upright iPad the words under the bust, above the bar of the phone;
// 3. the page The Safi Link opens in the same room (16:9, 4:3 on an iPad held flat, 9:16 on a phone).
// Silent (fixtures).
import sharp from "sharp";
import salle from "../src/data/salle.generated.json" with { type: "json" };
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const safari = (name: string) => name === "safari";
const COMPUTERS: [number, number][] = [[1280, 800], [1440, 900], [1512, 982], [1536, 864], [1728, 1117], [1920, 1080], [2560, 1440], [3840, 2160]];
const MACBOOKS: [number, number][] = [[1280, 800], [1440, 900], [1512, 982], [1728, 1117]];
const IPADS: [number, number][] = [[810, 1080], [1080, 810]];
const ORDER = ["kevin-schade-dragon-ball-pendant", "malik-tillman-cross-pendant", "baguette-cuban-chain", "the-safi-link", "lois-openda-script-pendant", "angelo-stiller-as-pendant", "skp-the-butterfly-effect"];
const PHONE_ORDER = ["kevin-schade-dragon-ball-pendant", "the-safi-link", "skp-the-butterfly-effect"];
type Fmt = "wide" | "tablet" | "phone";

function windows(name: string): ([number, number] | null)[] {
  if (phone(name)) return [null];
  if (safari(name)) return MACBOOKS;
  return [...COMPUTERS, ...IPADS];
}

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
  if (!size) return;
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.reload({ waitUntil: "load", timeout: 90_000 });
  await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
  await page.waitForTimeout(900);
}

/** The format of the room drawn: read in the name of its file (musee-wide-…, salon-tablet-…). */
const formatOf = (src: string): Fmt => (/-phone-/.test(src) ? "phone" : /-tablet-/.test(src) ? "tablet" : "wide");
const fileWidth = (src: string) => Number(/-(\d+)\.[0-9a-f]{10}\.(?:avif|webp)/.exec(src)?.[1] ?? 0);

// (13/12/2026 au soir: new room, the busts under their lamps: tests/soir1312.spec.ts.)
test.skip("1. The opening: the room of Yoni, each bust on its plinth, under its lamp, nothing cut", async ({ page }, info) => {
  test.setTimeout(300_000);
  await open(page, "/");
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    await page.evaluate(() => window.scrollTo(0, 0));
    const label = size ? size.join("x") : "iphone";
    // Every bust drawn.
    await expect
      .poll(() => page.evaluate(() => [...document.querySelectorAll("[data-musee-bust]")].filter((e) => (e as HTMLElement).offsetParent).every((e) => e.hasAttribute("data-loaded"))), { timeout: 20_000, message: label + ": busts drawn" })
      .toBe(true);
    await expect.poll(() => page.locator("[data-musee-decor]").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
    const m = await page.evaluate(() => {
      const R = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      };
      const img = document.querySelector<HTMLImageElement>("[data-musee-decor]")!;
      return {
        vw: document.documentElement.clientWidth,
        dpr: devicePixelRatio,
        src: img.currentSrc,
        world: R(document.querySelector("[data-musee-world]")!),
        frame: R(document.querySelector("[data-home-photo-frame]")!),
        header: document.querySelector("header")!.getBoundingClientRect().bottom,
        busts: [...document.querySelectorAll<HTMLElement>("[data-musee-bust]")].filter((e) => e.offsetParent).map((e) => ({ slug: e.getAttribute("data-musee-bust")!, foot: Number(getComputedStyle(e).getPropertyValue("--foot")), ...R(e) })),
        caption: R(document.querySelector("[data-opening-ctas]")!),
        explore: document.querySelector("[data-opening-ctas] .btn-primary") !== null,
        drawnByCode: document.querySelectorAll("[data-musee-lamp], [data-musee-spot], .musee-beam, .musee-edge, [data-musee-dim]").length,
      };
    });
    const fmt = formatOf(m.src);
    const room = salle.museum[fmt];
    expect(m.drawnByCode, label + ": nothing drawn by the page over the room").toBe(0);
    expect(m.explore, label + ": the filled button").toBe(true);
    // The format of the screen: 9:16 on a phone, 4:3 on an iPad, 16:9 on a computer.
    expect(fmt, label).toBe(phone(info.project.name) ? "phone" : size && size[0] / size[1] <= 1.45 ? "tablet" : "wide");
    // Never pixelated: the file at least as wide as the room is drawn (or the whole image of Yoni).
    expect(fileWidth(m.src), label + ": file of the room").toBeGreaterThanOrEqual(Math.min(room.width, Math.round(m.world.w * m.dpr * 0.95)));
    const slugs = [...m.busts].sort((a, b) => a.l + a.r - (b.l + b.r)).map((b) => b.slug);
    expect(slugs, label + ": the busts, left to right").toEqual(fmt === "phone" ? PHONE_ORDER : ORDER);
    // The plinths of the room, left to right (the phone: its three).
    const plinths = [...room.plinths].sort((a, b) => a.x - b.x);
    const busts = [...m.busts].sort((a, b) => a.l + a.r - (b.l + b.r));
    busts.forEach((b, i) => {
      const p = plinths[i]!;
      const px = m.world.l + p.x * m.world.w;
      const py = m.world.t + p.y * m.world.h;
      expect(Math.abs((b.l + b.r) / 2 - px), label + " " + b.slug + ": in the middle of its plinth").toBeLessThan(2.5);
      expect(Math.abs(b.b - py), label + " " + b.slug + ": its foot on the top of its plinth").toBeLessThan(2.5);
      expect(b.w * b.foot, label + " " + b.slug + ": its foot never wider than the top of its plinth").toBeLessThanOrEqual(p.w * m.world.w + 1);
      if (p.lamp != null && b.slug !== "the-safi-link") expect(b.t, label + " " + b.slug + ": under its lamp").toBeGreaterThanOrEqual(m.world.t + p.lamp * m.world.h - 1);
      if (fmt !== "phone" && b.slug === "the-safi-link") busts.filter((o) => o !== b).forEach((o) => expect(b.h, label + ": The Safi Link the largest").toBeGreaterThan(o.h));
      // Nothing cut at the sides, nothing under the menu.
      expect(b.l, label + " " + b.slug + ": not cut on the left").toBeGreaterThanOrEqual(0);
      expect(b.r, label + " " + b.slug + ": not cut on the right").toBeLessThanOrEqual(m.vw);
      expect(b.t, label + " " + b.slug + ": under the menu").toBeGreaterThanOrEqual(m.header);
      // The words never over a bust.
      expect(m.caption.t, label + " " + b.slug + ": the words under the busts").toBeGreaterThanOrEqual(b.b - 1);
    });
    for (const p of plinths) {
      expect(m.world.l + (p.x - p.w / 2) * m.world.w, label + ": a plinth not cut on the left").toBeGreaterThanOrEqual(-1);
      expect(m.world.l + (p.x + p.w / 2) * m.world.w, label + ": a plinth not cut on the right").toBeLessThanOrEqual(m.vw + 1);
    }
    // The words and the button on the screen.
    expect(m.caption.b, label + ": the words on the screen").toBeLessThanOrEqual(m.frame.b + 1);
    if (size) await page.screenshot({ path: "test-results/musee1312-" + info.project.name + "-" + label + ".jpg", type: "jpeg", quality: 60 });
  }
});

/** The share of white text a background allows: contrast of white on the 95th percentile of the brightness behind the words. */
async function contrastBehind(page: Page, selector: string): Promise<number> {
  const box = await page.locator(selector).boundingBox();
  if (!box) return 0;
  await page.locator(selector).evaluate((e) => ((e as HTMLElement).style.visibility = "hidden"));
  const png = await page.screenshot({ clip: { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.max(1, box.width), height: Math.max(1, box.height) }, scale: "css" });
  await page.locator(selector).evaluate((e) => ((e as HTMLElement).style.visibility = ""));
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const lum: number[] = [];
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  for (let i = 0; i < data.length; i += info.channels * 7) lum.push(0.2126 * lin(data[i]!) + 0.7152 * lin(data[i + 1]!) + 0.0722 * lin(data[i + 2]!));
  lum.sort((a, b) => a - b);
  const l95 = lum[Math.floor(lum.length * 0.95)] ?? 1;
  return 1.05 / (l95 + 0.05);
}

test("2. The Safi Link on the home page: the bust on the podium of Yoni, its words beside or under it", async ({ page }, info) => {
  test.setTimeout(300_000);
  await open(page, "/");
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    const label = size ? size.join("x") : "iphone";
    // The section under the menu, as a visitor sees it.
    await page.locator("[data-safi-salon]").evaluate((e) => {
      const menu = document.querySelector("header")!.getBoundingClientRect().bottom;
      window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - menu, behavior: "instant" });
    });
    await page.waitForTimeout(1200);
    await expect.poll(() => page.locator("[data-safi-decor]").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000, message: label + ": room" }).toBe(true);
    await expect.poll(() => page.locator("[data-safi-bust] img").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000, message: label + ": bust" }).toBe(true);
    const m = await page.evaluate(() => {
      const R = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      };
      const bar = document.querySelector<HTMLElement>("[data-mobile-bar]");
      const barShown = bar && getComputedStyle(bar).display !== "none" && getComputedStyle(bar).visibility !== "hidden";
      return {
        vw: document.documentElement.clientWidth,
        vh: innerHeight,
        dpr: devicePixelRatio,
        src: document.querySelector<HTMLImageElement>("[data-safi-decor]")!.currentSrc,
        world: R(document.querySelector("[data-safi-world]")!),
        frame: R(document.querySelector("[data-safi-frame]")!),
        header: document.querySelector("header")!.getBoundingClientRect().bottom,
        bust: R(document.querySelector("[data-safi-bust]")!),
        foot: Number(getComputedStyle(document.querySelector("[data-safi-frame]")!).getPropertyValue("--foot")),
        words: R(document.querySelector("[data-home-safe-link-words]")!),
        title: document.querySelector("#home-safe-link-title")!.textContent,
        lead: document.querySelector("[data-safi-salon] [data-home-lead]")!.textContent,
        cta: (() => {
          const a = document.querySelector<HTMLAnchorElement>("[data-home-safe-link-cta]")!;
          return { ...R(a), primary: a.classList.contains("btn-primary"), href: a.getAttribute("href") };
        })(),
        barTop: barShown ? bar!.getBoundingClientRect().top : null,
      };
    });
    const fmt = formatOf(m.src);
    const room = salle.safi[fmt];
    expect(fmt, label).toBe(phone(info.project.name) ? "phone" : size && size[0] / size[1] <= 1.45 ? "tablet" : "wide");
    expect(fileWidth(m.src), label + ": file of the room").toBeGreaterThanOrEqual(Math.min(room.width, Math.round(m.world.w * m.dpr * 0.95)));
    // The bust on the podium: its foot on its top, in its middle, never wider.
    const px = m.world.l + room.podium.x * m.world.w;
    const py = m.world.t + room.podium.y * m.world.h;
    expect(Math.abs((m.bust.l + m.bust.r) / 2 - px), label + ": the bust in the middle of the podium").toBeLessThan(2.5);
    expect(Math.abs(m.bust.b - py), label + ": its foot on the podium").toBeLessThan(2.5);
    expect(m.bust.w * m.foot, label + ": its foot narrower than the podium").toBeLessThan(room.podium.w * m.world.w);
    expect(m.bust.t, label + ": the bust under the menu").toBeGreaterThanOrEqual(m.frame.t - 1);
    expect(m.bust.l, label).toBeGreaterThanOrEqual(0);
    expect(m.bust.r, label).toBeLessThanOrEqual(m.vw);
    // The same words, a filled button to the piece.
    expect(m.title).toContain("The Safi Link");
    expect(m.lead?.trim()).toBe("The Birth of a Signature.");
    expect(m.cta.primary, label + ": filled button").toBe(true);
    expect(m.cta.href).toMatch(/\/pieces\/the-safi-link$/);
    expect(m.cta.b, label + ": the button on the screen").toBeLessThanOrEqual(m.vh);
    if (m.barTop !== null) expect(m.cta.b, label + ": the button above the bar of the phone").toBeLessThanOrEqual(m.barTop);
    const upright = m.frame.w / m.frame.h <= 1 || phone(info.project.name);
    if (upright) {
      // The words under the bust.
      expect(m.words.t, label + ": the words under the bust").toBeGreaterThanOrEqual(m.bust.b - 1);
    } else {
      // About two thirds of the section; the words on the left, never over the bust.
      expect(m.bust.h / m.frame.h, label + ": the bust about two thirds of the section").toBeGreaterThan(0.55);
      // (14/12/2026, Yoni: « plus grand le buste ») About a quarter larger: up to nine tenths of the section, never under the menu.
      expect(m.bust.h / m.frame.h, label).toBeLessThan(0.95);
      expect(m.words.r, label + ": the words beside the bust").toBeLessThanOrEqual(m.bust.l - 8);
      expect(m.words.l, label).toBeGreaterThanOrEqual(0);
    }
    // White text readable on the darkened part (AA for large text, its title and its line).
    expect(await contrastBehind(page, "#home-safe-link-title"), label + ": title readable").toBeGreaterThanOrEqual(3);
    expect(await contrastBehind(page, "[data-safi-salon] [data-home-lead]"), label + ": line readable").toBeGreaterThanOrEqual(3);
    if (size) await page.screenshot({ path: "test-results/safi1312-" + info.project.name + "-" + label + ".jpg", type: "jpeg", quality: 60 });
  }
});

// (13/12/2026 au soir: the piece as a layer on the room: tests/soir1312.spec.ts.)
test.skip("3. The page The Safi Link opens in the same room", async ({ page }, info) => {
  test.setTimeout(240_000);
  await open(page, "/pieces/the-safi-link");
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    await page.evaluate(() => window.scrollTo(0, 0));
    const label = size ? size.join("x") : "iphone";
    await expect(page.locator('.universe[data-backdrop="safi-salon"]').first(), label).toBeAttached();
    await expect.poll(() => page.locator(".universe .u-backdrop img").first().evaluate((i: HTMLImageElement) => (i.complete && i.naturalWidth > 0 ? i.currentSrc : "")), { timeout: 20_000, message: label }).toContain("/safi-salon-");
    const src = await page.locator(".universe .u-backdrop img").first().evaluate((i: HTMLImageElement) => i.currentSrc);
    const ratio = size ? size[0] / size[1] : 0.46;
    // 9:16 on a phone and an upright iPad, 4:3 on an iPad held flat, 16:9 on a computer.
    if (ratio <= 0.8) expect(src, label).toMatch(/safi-salon-m-/);
    else if (ratio <= 1.45) expect(src, label).toMatch(/safi-salon-t-/);
    else expect(src, label).toMatch(/safi-salon-\d+\./);
    // The piece on the screen, its name readable.
    await expect(page.locator("[data-piece-cover]").first()).toBeVisible();
    expect(await contrastBehind(page, "[data-piece-intro] h1"), label + ": the name readable").toBeGreaterThanOrEqual(3);
    if (size) await page.screenshot({ path: "test-results/safipage1312-" + info.project.name + "-" + label + ".jpg", type: "jpeg", quality: 60 });
  }
});
