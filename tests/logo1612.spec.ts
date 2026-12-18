import { expect, test, type Page } from "./fixtures";

// Yoni's notes of 16/12/2026: the monogram BRT alone (no « BERETE JEWELLERS » under it), about 1.6 times larger, top left on
// every page, the header no taller; every filled button in champagne rose gold (--champagne #D9B89C of src/index.css, its light
// and deep shades around it), its words dark, contrast AA (4.5 at least) on every shade of its gradient. Computer (1440 × 900 and
// 1280 × 800) and iPhone, silent.

const CHAMPAGNE: [number, number, number] = [217, 184, 156];
// The pages where a filled button lives: home, the creations and a collection, a piece (and The Safi Link), The Bespoke Journey,
// a person of the Circle, The Art of Setting and one technique.
const PAGES = ["/", "/creations", "/creations/pendants", "/process", "/pieces/the-safi-link", "/pieces/kevin-schade-dragon-ball-pendant", "/players/marcus-thuram", "/atelier/art-of-setting", "/atelier/art-of-setting/phantom-setting"];

/** page.goto, once more if the page before it was still writing its address (React Router marks its place in the history as the
 * page starts: online it can fall at the very moment of the next goto, « interrupted by another navigation »). */
async function go(page: Page, url: string) {
  try {
    await page.goto(url);
  } catch (e) {
    if (!String(e).includes("interrupted by another navigation")) throw e;
    await page.waitForLoadState("load");
    await page.goto(url);
  }
}

/** Every filled button seen on the page: the colours of its background (read by the browser itself) and of its words. */
async function filledButtons(page: Page) {
  return page.evaluate(() => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgb = (c: string): [number, number, number] => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0]!, d[1]!, d[2]!];
    };
    const out: { name: string; stops: [number, number, number][]; ink: [number, number, number] }[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(".btn-primary, .btn-secondary, .card-enter")) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || el.closest("[aria-hidden='true']")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      // WhatsApp is drawn outlined, never filled (11/12/2026).
      if (el.matches("a[href^='https://wa.me/']")) continue;
      const colours = (cs.backgroundImage.match(/(rgba?|color|oklab|oklch|lab|lch)\([^()]*\)|#[0-9a-f]{3,8}/gi) ?? []).map(rgb);
      if (!colours.length && cs.backgroundColor !== "rgba(0, 0, 0, 0)") colours.push(rgb(cs.backgroundColor));
      out.push({ name: (el.textContent ?? "").trim().slice(0, 40) + " [" + el.className.toString().slice(0, 40) + "]", stops: colours, ink: rgb(cs.color) });
    }
    return out;
  });
}

const lum = ([r, g, b]: [number, number, number]) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: [number, number, number], b: [number, number, number]) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
const near = (a: [number, number, number], b: [number, number, number], d: number) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= d;

test("the monogram alone, larger, top left; the header no taller; nothing written under it", async ({ page }, info) => {
  const phone = info.project.name.startsWith("iphone");
  for (const size of phone ? [null] : [{ width: 1440, height: 900 }, { width: 1280, height: 800 }]) {
    if (size) await page.setViewportSize(size);
    // The pages of the site, and the client space (its own thin bar: the monogram alone there too).
    for (const path of [...PAGES.slice(0, 4), "/vip"]) {
      await go(page, path);
      const mark = page.locator("header a[data-brand] img").first();
      await expect(mark).toHaveAttribute("src", /\/media\/brand\/mark\.[0-9a-f]{10}\.svg$/);
      await expect(page.locator("header a[data-brand] img"), path + ": the monogram alone in its link").toHaveCount(1);
      const box = (await mark.boundingBox())!;
      // Top left.
      expect(box.x, path + ": at the left").toBeLessThan(phone ? 40 : 80);
      expect(box.y, path + ": at the top").toBeLessThan(20);
      // About 1.6 times the monogram of the old logo (26 px high in its 41 px on a computer, 25 in its 40 on a phone).
      expect(box.height, path + ": larger").toBeGreaterThanOrEqual(phone ? 40 : 44);
      // The header no taller: the bar of the logo stays 56 px (64 on a computer), the mark inside it.
      const bar = (await page.locator("header").first().boundingBox())!;
      expect(box.y + box.height, path + ": inside the bar").toBeLessThanOrEqual(bar.y + (phone ? 64 : 72));
      // Nothing under the monogram in its link (the words of the house are no longer under it).
      const under = await page.locator("header a[data-brand]").first().evaluate((a, m) =>
        Array.from(a.querySelectorAll("*")).filter((e) => {
          const r = e.getBoundingClientRect();
          const words = e.tagName === "IMG" ? e !== a.querySelector("img") : (e.textContent ?? "").trim().length > 0;
          return words && r.width > 0 && r.height > 0 && r.top > m.y + m.height * 0.6;
        }).length,
      box);
      expect(under, path + ": no words under the monogram").toBe(0);
    }
  }
  // The file itself: the monogram and its diamond, no text, no words drawn under them (wider than high, as the mark is).
  const src = await page.locator("header a[data-brand] img").first().getAttribute("src");
  const svg = await (await page.request.get(src!)).text();
  expect(svg).not.toMatch(/<text\b/);
  const view = /viewBox="([\d.\s-]+)"/.exec(svg)![1]!.trim().split(/\s+/).map(Number);
  expect(view[2]! / view[3]!, "the monogram alone (wider than high)").toBeGreaterThan(1.1);
});

test("every filled button in champagne rose gold, its words dark and readable (AA)", async ({ page }, info) => {
  const phone = info.project.name.startsWith("iphone");
  let seen = 0;
  for (const path of PAGES) {
    await go(page, path);
    await page.waitForTimeout(800);
    // Down the page, so every section has drawn its buttons.
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    const all = new Map<string, Awaited<ReturnType<typeof filledButtons>>[number]>();
    for (let y = 0; y < h; y += 900) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(120);
      for (const b of await filledButtons(page)) all.set(b.name, b);
    }
    for (const b of all.values()) {
      if (!b.stops.length) continue;
      seen++;
      const at = info.project.name + " " + path + " " + b.name;
      // The champagne itself among its colours, and every shade of the same family (golden, soft: red above blue, never pink).
      expect(b.stops.some((s) => near(s, CHAMPAGNE, 8)), at + ": the champagne " + JSON.stringify(b.stops)).toBe(true);
      for (const s of b.stops) {
        expect(s[0] >= s[1] && s[1] >= s[2], at + ": a champagne shade " + s.join(",")).toBe(true);
        expect(contrast(s, b.ink), at + ": contrast on " + s.join(",")).toBeGreaterThanOrEqual(4.5);
      }
      expect(lum(b.ink), at + ": dark words").toBeLessThan(0.1);
    }
  }
  expect(seen, phone ? "buttons seen on a phone" : "buttons seen").toBeGreaterThan(3);
});
