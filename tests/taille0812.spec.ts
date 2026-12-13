// The busts of the home page at the size of their plinth (Malik, 08/12/2026: « des bustes plus petits, à la taille de leur
// socle »: the Safi Link was 2.1 times as wide as its plinth, the others 1.5 times). Each bust takes its size from its own plinth,
// as seen in the room of its version: 1.17 times the width of its top (the two plinths at the same depth on the mean of their two
// tops; the shoulders just over it, never more than 1.3 times), the Safi Link in the middle at most 10 % more than the rule; its
// foot exactly on the top of the plinth; the farther the plinth, the smaller its bust. The same everywhere: computers 1280 to 2560, iPad upright and lying, iPhone, versions A and B. The decor, the
// bubble, the links and the two touches on a phone do not change (tests/bustes0812.spec.ts, yoni0212, appel2811).
// Run online with the test pass (ACCESS_TEST_TOKEN, BASE_URL=https://beretejewellers.com): only a check made online counts.
// SHOTS_DIR=<folder> writes a capture of each size and what was measured on the page (<version>-<size>[-<side>].jpg / .json), for
// the board (.local/scripts/planche-taille-0812.py); SHOTS_PHASE=avant only captures and measures (the site before the change). Silent.
import { mkdirSync, writeFileSync } from "node:fs";
import { MUSEE } from "../src/data/musee";
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const BEFORE = process.env.SHOTS_PHASE === "avant";
const SIZES = [
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1920", width: 1920, height: 1080 },
  { name: "2560", width: 2560, height: 1440 },
  { name: "ipad", width: 820, height: 1180 },
  { name: "ipad-paysage", width: 1180, height: 820 },
];
const K = 1.17;

async function visit(page: Page, path: string) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
}

const settle = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 400)))));

type Measure = {
  slug: string;
  centre: boolean;
  depth: number;
  /** The plinth: its centre and top on the screen, the width of its top as seen in the room of this version (CSS px). */
  px: number;
  py: number;
  top: number;
  /** Its column (for the board: where to look for its edges in the capture). */
  col: number;
  /** The bust: its box on the screen, the width of the file the browser took (its name says it: …-<width>.<version>.webp). */
  left: number;
  right: number;
  bottom: number;
  w: number;
  natural: number;
};

/** Each bust on the page and the plinth it stands on (the nearest plinth of the room under its middle). */
function measures(page: Page, version: "a" | "b") {
  const scene = MUSEE!;
  const plinths = [...scene.plinths, ...(version === "a" ? [scene.centre] : [])].map((p) => ({
    x: p.x,
    y: p.y,
    depth: p.depth,
    top: (version === "b" ? p.topB : undefined) ?? p.top,
    col: p.w / (p.depth === -1 ? 0.55 : 0.6),
  }));
  return page.evaluate((plinths) => {
    const d = document.querySelector("[data-musee-decor]")!.getBoundingClientRect();
    const out = [...document.querySelectorAll<HTMLElement>("[data-musee-bust]")].map((b) => {
      const img = b.querySelector("img")!;
      const r = img.getBoundingClientRect();
      const mid = (r.left + r.right) / 2;
      const p = plinths.reduce((a, q) => (Math.abs(d.left + q.x * d.width - mid) < Math.abs(d.left + a.x * d.width - mid) ? q : a));
      return {
        slug: b.getAttribute("data-musee-bust")!,
        centre: b.hasAttribute("data-musee-centre"),
        depth: p.depth,
        px: d.left + p.x * d.width,
        py: d.top + p.y * d.height,
        top: p.top * d.width,
        col: p.col * d.width,
        left: r.left,
        right: r.right,
        bottom: r.bottom,
        w: r.width,
        natural: Number(/-(\d+)\.[0-9a-f]+\.webp/.exec(img.currentSrc)?.[1] ?? 0),
      };
    });
    return { dpr: devicePixelRatio, vw: innerWidth, vh: innerHeight, decor: { left: d.left, top: d.top, width: d.width, height: d.height }, busts: out };
  }, plinths) as Promise<{ dpr: number; vw: number; vh: number; decor: { left: number; top: number; width: number; height: number }; busts: Measure[] }>;
}

function check(m: { dpr: number; busts: Measure[] }, where: string) {
  const ratio = (b: Measure) => b.w / b.top;
  const six = m.busts.filter((b) => !b.centre);
  for (const b of m.busts) {
    const at = where + " " + b.slug;
    // Its foot exactly on the top of its plinth: never floating, never sunk into it.
    expect.soft(Math.abs(b.bottom - b.py), at + " on the top of its plinth").toBeLessThanOrEqual(1);
    // Centred on its plinth.
    expect.soft(Math.abs((b.left + b.right) / 2 - b.px), at + " in the middle of its plinth").toBeLessThanOrEqual(1);
    // Never more than 1.3 times as wide as its plinth.
    expect.soft(ratio(b), at + " bust / plinth").toBeLessThanOrEqual(1.3);
    // Sharp: its file at least as wide as it is drawn on this screen.
    expect.soft(b.natural, at + " sharp").toBeGreaterThanOrEqual(Math.floor(b.w * m.dpr * 0.98));
  }
  // The same rule for every bust: about 1.15 to 1.2 times its plinth (the two plinths at the same depth on the mean of their two
  // measures: in B, where the side of one is lost in the black, a little under or over).
  for (const b of six) {
    expect.soft(ratio(b), where + " " + b.slug + " bust / plinth").toBeGreaterThanOrEqual(1.1);
    expect.soft(ratio(b), where + " " + b.slug + " bust / plinth").toBeLessThanOrEqual(1.25);
  }
  // The room is symmetric: the two busts at the same depth the same size.
  for (const d of [0, 1, 2]) {
    const twins = six.filter((b) => b.depth === d);
    if (twins.length === 2) expect.soft(Math.abs(twins[0].w - twins[1].w), where + " the two busts at depth " + d).toBeLessThanOrEqual(1);
  }
  // The Safi Link: a little more, at most 10 % more than the rule.
  const c = m.busts.find((b) => b.centre);
  if (c) {
    expect.soft(ratio(c), where + " the Safi Link / its plinth").toBeGreaterThan(K);
    expect.soft(ratio(c), where + " the Safi Link / its plinth").toBeLessThanOrEqual(K * 1.1);
  }
  // The depth by itself: on each side, the bust in front larger than the one in the middle, larger than the one at the back.
  for (const left of [true, false]) {
    const side = six.filter((b) => (b.px < m.busts.reduce((a, x) => a + x.px, 0) / m.busts.length) === left);
    const by = (d: number) => side.find((b) => b.depth === d)?.w ?? 0;
    expect.soft(by(0), where + (left ? " left" : " right") + " front > middle").toBeGreaterThan(by(1));
    expect.soft(by(1), where + (left ? " left" : " right") + " middle > back").toBeGreaterThan(by(2));
  }
}

async function shoot(page: Page, name: string, m: object) {
  const dir = process.env.SHOTS_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: dir + "/" + name + ".jpg", type: "jpeg", quality: 92 });
  writeFileSync(dir + "/" + name + ".json", JSON.stringify(m, null, 1));
}

/** Upright (iPad, iPhone): the room scrolled to its left end, then its right end, for the busts at the sides. */
async function sides(page: Page, version: string, size: string) {
  for (const side of ["gauche", "droite"] as const) {
    await page.locator("[data-musee-scroll]").evaluate((s, side) => {
      s.scrollLeft = side === "gauche" ? 0 : s.scrollWidth;
    }, side);
    await settle(page);
    await shoot(page, version + "-" + size + "-" + side, await measures(page, version as "a" | "b"));
  }
}

for (const version of ["a", "b"] as const) {
  test(`version ${version.toUpperCase()}: each bust at the size of its own plinth, standing on it (computers, iPad, iPhone)`, async ({ page }, info) => {
    test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
    test.setTimeout(240_000);
    const sizes = phone(info.project.name) ? [{ name: "iphone", width: 0, height: 0 }] : SIZES;
    for (const size of sizes) {
      if (size.width) await page.setViewportSize({ width: size.width, height: size.height });
      await visit(page, "/?musee=" + version);
      await expect(page.locator("[data-musee-bust][data-loaded]")).toHaveCount(version === "a" ? 7 : 6, { timeout: 20_000 });
      await settle(page);
      const m = await measures(page, version);
      expect(m.busts.length).toBe(version === "a" ? 7 : 6);
      if (!BEFORE) check(m, version + " " + size.name);
      await shoot(page, version + "-" + size.name, m);
      if (phone(info.project.name) || size.width < size.height) await sides(page, version, size.name);
    }
  });
}
