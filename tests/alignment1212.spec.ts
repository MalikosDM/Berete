// « Tout aligné, tout au carré » (Yoni, 11/12/2026; prompt of Malik of 12/12/2026), measured on every page in the browser itself.
//
// Every page of the site (the home page, The Creations, each piece, The Atelier and its chapters, Signature Trunks, The Bespoke
// Journey, The Berete Circle, The House, Press) at 1280 × 800, 1440 × 900, 1728 × 1117, 1920 × 1080 and on an iPhone, in English;
// the longest languages (French, German, Dutch) and Arabic (right to left) on the pages of every kind. Run in Chromium (project
// "desktop") and in WebKit (project "safari": Safari on a Mac, Safari on an iPhone). On each page, after scrolling to its foot
// (every photo and every word shown), tests/support/alignment-audit.js checks:
//   - no sideways scroll, nothing cut by the edge of the screen;
//   - two buttons side by side: the same height, the same top, the same bottom (to the pixel); the buttons of one kind one height;
//   - a row of cards: the same height, photos the same height at the same top, titles on one line, buttons on one line;
//   - in a section, its title, texts, photos and buttons from one left edge (the right edge in Arabic).
// And the five doors of The Atelier (Yoni's MacBook Pro 13" in Safari, 11/12/2026): whole in the screen at every width, the same
// margin on the left and on the right, five cards of one width and one height, their photos, numbers, names and arrows on one line
// per row (five in a row from 1 024 px, three then two centred on a tablet, one under the other on a phone).
//
// Live: BASE_URL=https://beretejewellers.com ACCESS_TEST_TOKEN=… npx playwright test tests/alignment1212.spec.ts --project=desktop
// then --project=safari (never both at once). Silent (tests/fixtures.ts).
import { readFileSync } from "node:fs";
import { devices, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { expect, silence, test } from "./fixtures";

const AUDIT = readFileSync(new URL("./support/alignment-audit.js", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "")
  .trim()
  .replace(/;\s*$/, "");

type Size = { name: string; width: number; height: number; phone?: boolean };
const SIZES: Size[] = [
  { name: "1280x800", width: 1280, height: 800 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1728x1117", width: 1728, height: 1117 },
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "iphone", width: 390, height: 844, phone: true },
];
const PAGES = ["/", "/creations", "/atelier", "/atelier/beyond-the-expected", "/atelier/craftsmanship", "/atelier/engineering", "/atelier/art-of-setting", "/atelier/making-of", "/boxes", "/process", "/players", "/about", "/press"];
// The pages of every kind, in the other languages: a piece with a film, its details and its trunk, the Safi Link, Dragon Ball, a
// page of the Circle.
const LANG_PAGES = [...PAGES, "/pieces/campione-d-italia-2023-2024", "/pieces/the-safi-link", "/pieces/kevin-schade-dragon-ball-pendant", "/players/marcus-thuram"];
const LANGS = ["fr", "de", "nl", "ar"];

async function open(browser: Browser, baseURL: string, size: Size, webkit: boolean): Promise<BrowserContext> {
  const phone = webkit ? { ...devices["iPhone 13"] } : { userAgent: devices["iPhone 13"].userAgent, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
  const context = await browser.newContext(size.phone ? { ...phone, viewport: { width: size.width, height: size.height } } : { viewport: { width: size.width, height: size.height } });
  await silence(context);
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* private mode */
    }
  });
  if (process.env.ACCESS_TEST_TOKEN) {
    await context.addCookies([{ name: "bj_test", value: process.env.ACCESS_TEST_TOKEN, url: new URL("/", baseURL).href, httpOnly: true, secure: baseURL.startsWith("https"), sameSite: "Lax" }]);
  }
  return context;
}

/** Every piece of the site, from its plan (English addresses). */
async function piecesOf(context: BrowserContext, baseURL: string): Promise<string[]> {
  const xml = await (await context.request.get(new URL("/sitemap.xml", baseURL).href)).text();
  const all = [...xml.matchAll(/<loc>[^<]*?(\/pieces\/[^<]+)<\/loc>/g)].map((m) => m[1]!).filter((p) => !/^\/(fr|es|de|nl|ar)\//.test(p));
  return [...new Set(all)];
}

/** The page loaded, scrolled to its foot (every photo and every word shown), then measured. */
async function audit(page: Page, url: string): Promise<string[]> {
  await page.goto(url, { waitUntil: "load", timeout: 90_000 });
  await page.waitForTimeout(700);
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.85);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 900));
  });
  const result = (await page.evaluate("(" + AUDIT + ")()")) as { problems: string[] };
  return result.problems;
}

async function sweep(page: Page, baseURL: string, paths: string[], lang: string): Promise<string[]> {
  const found: string[] = [];
  for (const path of paths) {
    const url = new URL((lang ? "/" + lang : "") + (lang && path === "/" ? "" : path), baseURL).href;
    let problems = await audit(page, url);
    // A page measured while a late photo still moved it: measured once more before it counts.
    if (problems.length) problems = await audit(page, url);
    for (const p of problems) found.push((lang || "en") + " " + path + "  " + p);
  }
  return found;
}

test.describe("Everything aligned, everything square (12/12/2026)", () => {
  // Chromium (project "desktop") and WebKit (project "safari") only: each test makes its own sizes.
  const only = () => test.skip(!["desktop", "safari"].includes(test.info().project.name), "Chromium (desktop) and WebKit (safari) only");

  for (const size of SIZES) {
    test("every page in English at " + size.name, async ({ browser, browserName, baseURL }) => {
      only();
      test.setTimeout(40 * 60_000);
      const context = await open(browser, baseURL!, size, browserName === "webkit");
      const page = await context.newPage();
      const pages = [...PAGES, ...(await piecesOf(context, baseURL!))];
      expect(pages.length, "the pieces of the plan of the site").toBeGreaterThan(PAGES.length + 30);
      const found = await sweep(page, baseURL!, pages, "");
      await context.close();
      expect(found, found.join("\n")).toEqual([]);
    });
  }

  for (const lang of LANGS) {
    for (const size of [SIZES[0]!, SIZES[1]!, SIZES[4]!]) {
      test("the pages of every kind in " + lang + " at " + size.name, async ({ browser, browserName, baseURL }) => {
        only();
        test.setTimeout(30 * 60_000);
        const context = await open(browser, baseURL!, size, browserName === "webkit");
        const page = await context.newPage();
        const found = await sweep(page, baseURL!, LANG_PAGES, lang);
        await context.close();
        expect(found, found.join("\n")).toEqual([]);
      });
    }
  }

  // The five doors of The Atelier, at every width where Yoni or a visitor may see them (his MacBook Pro 13" in Safari: 1280 × 800,
  // 1440 × 900), in English, French and Arabic.
  const DOOR_SIZES: Size[] = [
    { name: "iphone", width: 390, height: 844, phone: true },
    { name: "ipad-portrait", width: 810, height: 1080 },
    { name: "ipad-landscape", width: 1080, height: 810 },
    { name: "1024x700", width: 1024, height: 700 },
    { name: "1280x800", width: 1280, height: 800 },
    { name: "1280x690", width: 1280, height: 690 },
    { name: "1440x900", width: 1440, height: 900 },
    { name: "1440x790", width: 1440, height: 790 },
    { name: "1512x982", width: 1512, height: 982 },
    { name: "1728x1117", width: 1728, height: 1117 },
    { name: "1920x1080", width: 1920, height: 1080 },
    { name: "2560x1440", width: 2560, height: 1440 },
  ];
  test("the five doors of The Atelier: whole, centred, one size, on one line", async ({ browser, browserName, baseURL }) => {
    only();
    test.setTimeout(20 * 60_000);
    const problems: string[] = [];
    for (const size of DOOR_SIZES) {
      const context = await open(browser, baseURL!, size, browserName === "webkit");
      const page = await context.newPage();
      for (const lang of ["", "/fr", "/ar"]) {
        await page.goto(new URL(lang + "/atelier", baseURL!).href, { waitUntil: "load", timeout: 90_000 });
        const doors = page.locator("[data-atelier-door]");
        await expect(doors).toHaveCount(5);
        await doors.last().scrollIntoViewIfNeeded();
        await page.waitForTimeout(900);
        const m = await page.evaluate(() => {
          const cw = document.documentElement.clientWidth;
          const r = (e: Element | null) => (e ? e.getBoundingClientRect() : null);
          const doors = [...document.querySelectorAll("[data-atelier-door]")].map((d) => {
            const box = r(d)!;
            const frame = r(d.querySelector(".atelier-door-frame"));
            const num = r(d.querySelector(".atelier-door-num"));
            const name = r(d.querySelector("[data-card-name], .atelier-door-name"));
            const go = r(d.querySelector(".atelier-door-go"));
            return { left: box.left, right: box.right, top: box.top, width: box.width, height: box.height, frameTop: frame?.top ?? null, frameH: frame?.height ?? null, numTop: num?.top ?? null, nameTop: name?.top ?? null, goTop: go?.top ?? null };
          });
          return { cw, scroll: document.documentElement.scrollWidth, doors };
        });
        const tag = (lang || "/en") + " " + size.name + ": ";
        if (m.scroll > m.cw) problems.push(tag + "the page scrolls sideways (" + m.scroll + " > " + m.cw + ")");
        const L = Math.min(...m.doors.map((d) => d.left));
        const R = Math.max(...m.doors.map((d) => d.right));
        if (L < 0 || R > m.cw + 0.5) problems.push(tag + "a door cut by the edge of the screen (" + Math.round(L) + " → " + Math.round(R) + " of " + m.cw + ")");
        if (Math.abs(L - (m.cw - R)) > 1.5) problems.push(tag + "margins " + Math.round(L) + " / " + Math.round(m.cw - R) + " px");
        const widths = m.doors.map((d) => d.width);
        const heights = m.doors.map((d) => d.height);
        if (Math.max(...widths) - Math.min(...widths) > 1) problems.push(tag + "widths " + widths.map(Math.round).join(" / "));
        // Rows: the doors that share a top.
        const rows = new Map<number, typeof m.doors>();
        for (const d of m.doors) {
          const key = [...rows.keys()].find((k) => Math.abs(k - d.top) <= 2) ?? d.top;
          rows.set(key, [...(rows.get(key) ?? []), d]);
        }
        const expected = size.width >= 1024 ? [5] : size.width >= 640 ? [3, 2] : [1, 1, 1, 1, 1];
        const counts = [...rows.values()].map((row) => row.length);
        if (counts.join(",") !== expected.join(",")) problems.push(tag + "rows of " + counts.join(" + ") + " (expected " + expected.join(" + ") + ")");
        if (size.width >= 640 && Math.max(...heights) - Math.min(...heights) > 1) problems.push(tag + "heights " + heights.map(Math.round).join(" / "));
        for (const row of rows.values()) {
          if (row.length < 2) continue;
          for (const key of ["frameTop", "frameH", "numTop", "nameTop", "goTop"] as const) {
            const values = row.map((d) => d[key]).filter((v): v is number => v !== null);
            if (values.length && Math.max(...values) - Math.min(...values) > 1) problems.push(tag + key + " " + values.map(Math.round).join(" / "));
          }
        }
        // Three then two: the row of two centred under the row of three.
        if (counts.join(",") === "3,2") {
          const second = [...rows.values()][1]!;
          const l = Math.min(...second.map((d) => d.left));
          const r = Math.max(...second.map((d) => d.right));
          if (Math.abs(l - L - (R - r)) > 1.5) problems.push(tag + "the row of two not centred (" + Math.round(l - L) + " / " + Math.round(R - r) + ")");
        }
      }
      await context.close();
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });
});
