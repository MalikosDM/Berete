/**
 * Phone finishing after Yoni's feedback of 14/12/2026 (prompt from Malik on 14/12): on four phones (iPhone SE 375 × 667, iPhone 15
 * 393 × 852, iPhone 15 Pro Max 430 × 932, an Android at 360 × 800), in Chrome (project desktop) and Safari (project iphone, WebKit).
 *   1. The opening of the home page: its three plinths and their three busts WHOLE on the screen, each bust at least 12 px from the
 *      edges, The Safi Link in the middle and the largest, each side bust under its lamp and on its plinth; the room still covers the
 *      opening (his floor prolonged under his 9:16 image, scripts/salle-floor.py), no veil, nothing wider than the screen.
 *   2. The Creations: its five filters all visible and whole, on two or three centred lines, never scrolled sideways; 16 px words and
 *      48 px buttons at least (the rule of the site on a phone); in the six languages on the narrowest phone.
 * SHOTS=<folder>: a capture of each page at each size.
 */
import { mkdirSync } from "node:fs";
import salle from "../src/data/salle.generated.json" with { type: "json" };
import { devices, expect, silence, test, type Browser, type Page } from "./fixtures";

const PHONES: [string, number, number, string][] = [
  ["iphone-se", 375, 667, devices["iPhone SE"]!.userAgent],
  ["iphone-15", 393, 852, devices["iPhone 15"]!.userAgent],
  ["iphone-15-pro-max", 430, 932, devices["iPhone 15 Pro Max"]!.userAgent],
  ["android-360", 360, 800, devices["Galaxy S9+"]!.userAgent],
];
const PHONE_ORDER = ["kevin-schade-dragon-ball-pendant", "the-safi-link", "skp-the-butterfly-effect"];
const MARGIN = 12;

test.skip(({ browserName }) => browserName === "firefox");

async function phonePage(browser: Browser, baseURL: string, w: number, h: number, ua: string) {
  const ctx = await browser.newContext({ baseURL, viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: ua });
  await silence(ctx);
  if (process.env.ACCESS_TEST_TOKEN) await ctx.addCookies([{ name: "bj_test", value: process.env.ACCESS_TEST_TOKEN, url: new URL("/", baseURL).href, httpOnly: true, secure: baseURL.startsWith("https"), sameSite: "Lax" }]);
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  return { ctx, page: await ctx.newPage() };
}

async function shot(page: Page, name: string) {
  if (!process.env.SHOTS) return;
  mkdirSync(process.env.SHOTS, { recursive: true });
  await page.screenshot({ path: process.env.SHOTS + "/" + name + ".jpg", type: "jpeg", quality: 80, scale: "css" });
}

test("1. Home on a phone: the three plinths and their busts whole, 12 px from the edges, The Safi Link in the middle and the largest", async ({ browser, baseURL, browserName }) => {
  test.setTimeout(300_000);
  for (const [name, w, h, ua] of PHONES) {
    const at = browserName + " " + name + " " + w + "x" + h;
    const { ctx, page } = await phonePage(browser, baseURL!, w, h, ua);
    await page.goto("/", { waitUntil: "load", timeout: 90_000 });
    await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
    await expect
      .poll(() => page.evaluate(() => [...document.querySelectorAll("[data-musee-bust]")].filter((e) => (e as HTMLElement).offsetParent).every((e) => e.hasAttribute("data-loaded"))), { timeout: 25_000, message: at + ": busts drawn" })
      .toBe(true);
    await expect.poll(() => page.locator("[data-musee-decor]").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 25_000, message: at + ": room" }).toBe(true);
    await page.waitForTimeout(600);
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
        busts: [...document.querySelectorAll<HTMLElement>("[data-musee-bust]")].filter((e) => e.offsetParent).map((e) => ({ slug: e.getAttribute("data-musee-bust")!, out: e.hasAttribute("data-out"), ...R(e) })),
        veils: document.querySelectorAll("[data-musee-dim], .musee-beam, [data-musee-lamp], [data-musee-spot]").length,
        wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
      };
    });
    await shot(page, "accueil-" + browserName + "-" + name + "-" + w + "x" + h);
    expect(m.src, at + ": the phone room").toMatch(/musee-phone-/);
    expect(m.mask, at + ": no fade").toMatch(/^none$/);
    expect(m.veils, at + ": no veil, no lamp drawn").toBe(0);
    expect(m.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
    // The room covers the opening: no band at its sides, at its top or at its foot.
    expect(m.world.l, at + ": room to the left edge").toBeLessThanOrEqual(m.frame.l + 0.5);
    expect(m.world.r, at + ": room to the right edge").toBeGreaterThanOrEqual(m.frame.r - 0.5);
    expect(m.world.t, at + ": room to the top").toBeLessThanOrEqual(m.frame.t + 0.5);
    expect(m.world.b, at + ": room to the bottom").toBeGreaterThanOrEqual(m.frame.b - 0.5);
    const room = salle.museum.phone;
    const plinths = [...room.plinths].sort((a, b) => a.x - b.x);
    const busts = [...m.busts].sort((a, b) => a.l + a.r - (b.l + b.r));
    expect(busts.map((b) => b.slug), at + ": three plinths, three busts").toEqual(PHONE_ORDER);
    busts.forEach((b, i) => {
      const p = plinths[i]!;
      expect(b.out, at + " " + b.slug + ": shown").toBe(false);
      // Whole on the screen, 12 px from its edges at least.
      expect(b.l, at + " " + b.slug + ": 12 px from the left edge").toBeGreaterThanOrEqual(MARGIN - 0.5);
      expect(b.r, at + " " + b.slug + ": 12 px from the right edge").toBeLessThanOrEqual(m.vw - MARGIN + 0.5);
      expect(b.t, at + " " + b.slug + ": under the menu").toBeGreaterThanOrEqual(m.header);
      // Its plinth whole on the screen too.
      const pl = m.world.l + (p.x - p.w / 2) * m.world.w;
      const pr = m.world.l + (p.x + p.w / 2) * m.world.w;
      expect(pl, at + " " + b.slug + ": its plinth whole (left)").toBeGreaterThanOrEqual(-0.5);
      expect(pr, at + " " + b.slug + ": its plinth whole (right)").toBeLessThanOrEqual(m.vw + 0.5);
      // On its plinth, under its lamp, never touching it.
      expect(Math.abs(b.b - (m.world.t + p.y * m.world.h)), at + " " + b.slug + ": its foot on its plinth").toBeLessThan(2.5);
      const mid = (b.l + b.r) / 2;
      expect(mid, at + " " + b.slug + ": over its plinth").toBeGreaterThanOrEqual(pl);
      expect(mid, at + " " + b.slug + ": over its plinth").toBeLessThanOrEqual(pr);
      if (p.lamp != null && p.lampX != null) {
        const lx = m.world.l + p.lampX * m.world.w;
        expect(Math.abs(mid - lx), at + " " + b.slug + ": under its lamp").toBeLessThan((p.w / 2) * m.world.w);
        expect(b.t - (m.world.t + p.lamp * m.world.h), at + " " + b.slug + ": well under its lamp").toBeGreaterThanOrEqual(0.04 * m.vh - 0.5);
      }
    });
    const safi = busts[1]!;
    const gaps = busts.map((b, i) => {
      const p = plinths[i]!;
      return p.lamp != null ? (((b.t - (m.world.t + p.lamp * m.world.h)) / m.vh) * 100).toFixed(1) + "%" : "-";
    });
    console.log(
      `accueil ${at} : bord ${Math.round(Math.min(...busts.map((b) => Math.min(b.l, m.vw - b.r))))} px au plus près ; sous les lampes ${gaps.join(" ")} ; bustes ${busts.map((b) => Math.round(b.h)).join(" / ")} px de haut`,
    );
    expect(Math.abs((safi.l + safi.r) / 2 - m.vw / 2), at + ": The Safi Link in the middle").toBeLessThan(m.vw * 0.03);
    expect(safi.h, at + ": The Safi Link the largest").toBeGreaterThan(Math.max(busts[0]!.h, busts[2]!.h));
    await ctx.close();
  }
});

/** The filters as drawn: each box, the rows they make, their words and height. */
async function filters(page: Page) {
  return page.evaluate(() => {
    const box = document.querySelector<HTMLElement>("[data-archive-filters]")!;
    const br = box.getBoundingClientRect();
    const items = [...box.querySelectorAll<HTMLElement>("[data-filter]")].map((e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return { key: e.getAttribute("data-filter")!, l: r.left, r: r.right, t: Math.round(r.top), h: r.height, font: parseFloat(cs.fontSize), on: e.getAttribute("aria-pressed") === "true", border: cs.borderTopColor, text: e.textContent!.replace(/\s+/g, " ").trim(), clipped: e.scrollWidth > e.clientWidth + 1 };
    });
    return {
      vw: document.documentElement.clientWidth,
      box: { l: br.left, r: br.right },
      scroll: box.scrollWidth - box.clientWidth,
      overflowX: getComputedStyle(box).overflowX,
      wider: document.scrollingElement!.scrollWidth - document.documentElement.clientWidth,
      items,
    };
  });
}

function checkFilters(f: Awaited<ReturnType<typeof filters>>, at: string) {
  expect(f.items.length, at + ": five filters").toBe(5);
  expect(f.scroll, at + ": never scrolled sideways").toBeLessThanOrEqual(0);
  expect(f.overflowX, at).not.toMatch(/auto|scroll/);
  expect(f.wider, at + ": nothing wider than the screen").toBeLessThanOrEqual(1);
  for (const it of f.items) {
    expect(it.l, at + " " + it.text + ": whole (left)").toBeGreaterThanOrEqual(0);
    expect(it.r, at + " " + it.text + ": whole (right)").toBeLessThanOrEqual(f.vw);
    expect(it.clipped, at + " " + it.text + ": its words whole").toBe(false);
    expect(it.font, at + " " + it.text + ": 16 px words").toBeGreaterThanOrEqual(16);
    expect(it.h, at + " " + it.text + ": 48 px high").toBeGreaterThanOrEqual(47.5);
  }
  // Two or three lines, each centred in the column.
  const rows = [...new Set(f.items.map((i) => i.t))];
  expect(rows.length, at + ": two or three lines").toBeGreaterThanOrEqual(2);
  expect(rows.length, at + ": two or three lines").toBeLessThanOrEqual(3);
  for (const t of rows) {
    const row = f.items.filter((i) => i.t === t);
    const left = Math.min(...row.map((i) => i.l)) - f.box.l;
    const right = f.box.r - Math.max(...row.map((i) => i.r));
    expect(Math.abs(left - right), at + ": line centred").toBeLessThanOrEqual(2);
  }
}

test("2. The Creations on a phone: the five filters whole on two or three centred lines, never scrolled sideways", async ({ browser, baseURL, browserName }) => {
  test.setTimeout(300_000);
  for (const [name, w, h, ua] of PHONES) {
    const at = browserName + " " + name + " " + w + "x" + h;
    const { ctx, page } = await phonePage(browser, baseURL!, w, h, ua);
    await page.goto("/creations", { waitUntil: "load", timeout: 90_000 });
    await expect(page.locator("[data-archive-filters] [data-filter]")).toHaveCount(5, { timeout: 20_000 });
    const f = await filters(page);
    checkFilters(f, at);
    console.log(`créations ${at} : ${new Set(f.items.map((i) => i.t)).size} lignes, mots ${f.items[0]!.font} px, boutons ${Math.round(f.items[0]!.h)} px`);
    const on = f.items.find((i) => i.on)!;
    expect(on.key, at + ": All creations chosen").toBe("all");
    expect(on.border, at + ": the chosen one in rose gold").toMatch(/rgba?\(217, 184, 156|color\(srgb 0\.85\d* 0\.72\d* 0\.61\d*/);
    expect(f.items.map((i) => i.text), at).toEqual([expect.stringMatching(/^ALL CREATIONS ?\d+$/i), expect.stringMatching(/^PENDANTS ?\d+$/i), expect.stringMatching(/^CHAINS ?\d+$/i), expect.stringMatching(/^RINGS ?\d+$/i), expect.stringMatching(/^WATCHES ?\d+$/i)]);
    await shot(page, "creations-" + browserName + "-" + name + "-" + w + "x" + h);
    // Another filter chosen: the same lines, the chosen one in rose gold.
    await page.locator('[data-filter="pendant"]').click();
    await expect(page.locator('[data-filter="pendant"]')).toHaveAttribute("aria-pressed", "true");
    const g = await filters(page);
    checkFilters(g, at + " (pendants)");
    expect(g.items.map((i) => i.t), at + ": the filters never move").toEqual(f.items.map((i) => i.t));
    await ctx.close();
  }
  // The six languages on the narrowest phone.
  const [, w, h, ua] = PHONES[3]!;
  const { ctx, page } = await phonePage(browser, baseURL!, w, h, ua);
  for (const lang of ["/fr", "/es", "/de", "/nl", "/ar"]) {
    await page.goto(lang + "/creations", { waitUntil: "load", timeout: 90_000 });
    await expect(page.locator("[data-archive-filters] [data-filter]")).toHaveCount(5, { timeout: 20_000 });
    const f = await filters(page);
    checkFilters(f, browserName + " " + lang + " " + w + "x" + h);
    console.log(`créations ${browserName} ${lang} ${w}x${h} : ${new Set(f.items.map((i) => i.t)).size} lignes`);
  }
  await ctx.close();
});
