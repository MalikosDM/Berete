import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { publicCatalogue } from "../src/data/relations";

// The jewel of the opening the same share of the screen on every computer (Malik, 7/12/2026: on a large screen the pieces
// shrank, the Genki Dama to a fifth of the height at 2560 × 1440). The composition of 1440 × 900 (approved) is the reference:
// at 1280 × 800, 1920 × 1080, 2560 × 1440 and 3840 × 2160 the jewel keeps its share of the height of the screen (±12 %), whole
// (never cut by a side or by the bottom, never under the menu), its words beside it never over it. Computer only (the viewport
// set here), silent (fixtures).
const SIZES = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3840, height: 2160 },
];
const REF = 1;
const TOLERANCE = 0.12;
const pieces = publicCatalogue(defaultCatalogue).pieces.map((p) => p.slug);
// A few pages per test: they run side by side.
const CHUNKS = 6;

async function visit(page: Page, slug: string) {
  await page.goto("/pieces/" + slug, { waitUntil: "load" });
  // (The first page of a worker may wait for the dev server to prepare its modules.)
  await page.locator("[data-piece-cover]").waitFor({ timeout: 60_000 });
  await page.waitForFunction(() => !document.querySelector("[data-entering]"), null, { timeout: 15_000 }).catch(() => undefined);
  // The universe placed under the piece (ResizeObserver), the views settled.
  await page.waitForTimeout(350);
}

type Measure = { top: number; bottom: number; left: number; right: number; hb: number; vw: number; vh: number; cut: boolean; atFileSize: boolean; text: { top: number; bottom: number; left: number; right: number } | null };

/** The jewel of the opening: its opaque pixels (a cut-out) or its photo; the bottom of the menu; the box of its words. */
function measure(page: Page): Promise<Measure | null> {
  return page.evaluate(async () => {
    const hb = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const cover = document.querySelector("[data-piece-cover]")!;
    const cut = !!cover.querySelector("[data-showcase-cut='top']");
    const imgs = [...cover.querySelectorAll("img")].filter((i) => {
      const b = i.getBoundingClientRect();
      return b.width > 40 && b.height > 40 && b.right > 0 && b.left < innerWidth && i.offsetParent !== null && !i.src.startsWith("data:") && !i.closest(".u-jewel, .u-jewel-halo");
    });
    const area = (i: Element) => i.getBoundingClientRect().width * i.getBoundingClientRect().height;
    const img = imgs.sort((a, b) => area(b) - area(a))[0];
    if (!img) return null;
    await img.decode().catch(() => undefined);
    const b = img.getBoundingClientRect();
    let dx = 0, dy = 0, dw = b.width, dh = b.height;
    if (getComputedStyle(img).objectFit === "contain" && img.naturalWidth) {
      const s = Math.min(b.width / img.naturalWidth, b.height / img.naturalHeight);
      dw = img.naturalWidth * s;
      dh = img.naturalHeight * s;
      const [px, py] = getComputedStyle(img).objectPosition.split(" ");
      const at = (v: string | undefined, room: number) => (!v ? room / 2 : v.endsWith("%") ? (room * parseFloat(v)) / 100 : parseFloat(v));
      dx = at(px, b.width - dw);
      dy = at(py, b.height - dh);
    }
    let box = { x0: 0, y0: 0, x1: 1, y1: 1 };
    if (/\/cutouts\//.test(img.currentSrc || img.src)) {
      const c = document.createElement("canvas");
      const W = 160, H = Math.max(1, Math.round((160 * img.naturalHeight) / img.naturalWidth));
      c.width = W;
      c.height = H;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]! > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      box = { x0: x0 / W, y0: y0 / H, x1: (x1 + 1) / W, y1: (y1 + 1) / H };
    }
    // A photo never drawn larger than its file (the two watches at the wrist, 6/12/2026): held at its own size.
    const wrist = img.closest("[data-opening-wrist]");
    const atFileSize = !!wrist && dh >= Number(img.getAttribute("height")) - 1;
    const t = document.querySelector("[data-piece-text]")?.getBoundingClientRect();
    return {
      hb,
      cut,
      atFileSize,
      vw: innerWidth,
      vh: innerHeight,
      top: b.top + dy + box.y0 * dh,
      bottom: b.top + dy + box.y1 * dh,
      left: b.left + dx + box.x0 * dw,
      right: b.left + dx + box.x1 * dw,
      text: t ? { top: t.top, bottom: t.bottom, left: t.left, right: t.right } : null,
    };
  });
}

for (let k = 0; k < CHUNKS; k++) {
  const mine = pieces.filter((_, i) => i % CHUNKS === k);
  test(`the jewel of the opening the same share of the screen from 1280 to 3840 px, whole, beside its words (${k + 1}/${CHUNKS})`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "computers only: the viewport is set here");
    test.setTimeout(20 * 60_000);
    const wrong: string[] = [];
    const table: string[] = [];
    for (const slug of mine) {
      const shares: (number | null)[] = [];
      const held: boolean[] = [];
      for (const size of SIZES) {
        const where = slug + " @" + size.width + "x" + size.height;
        await page.setViewportSize(size);
        const m = await visit(page, slug)
          .then(() => measure(page))
          .catch((e: Error) => {
            wrong.push(where + ": " + e.message.split("\n")[0]);
            return null;
          });
        if (!m) {
          shares.push(null);
          held.push(false);
          continue;
        }
        shares.push((m.bottom - m.top) / m.vh);
        held.push(m.atFileSize);
        // Whole: on the screen at the sides and at the bottom, its top under the menu (a chain cut by its photo hides its cut above).
        if (m.left < -2 || m.right > m.vw + 2 || m.bottom > m.vh + 2) wrong.push(where + ": cut by the screen " + JSON.stringify({ l: Math.round(m.left), r: Math.round(m.right), b: Math.round(m.bottom) }));
        else if (m.cut ? m.top > m.hb + 2 : m.top < m.hb - 2) wrong.push(where + ": under the menu (" + Math.round(m.top) + " < " + Math.round(m.hb) + ")");
        // Its words beside it, never over it.
        if (m.text && m.text.right > m.left + 2 && m.text.left < m.right - 2 && m.text.bottom > m.top + 2 && m.text.top < m.bottom - 2) wrong.push(where + ": its words over the jewel");
      }
      const ref = shares[REF];
      table.push(slug.padEnd(48) + shares.map((s) => (s === null ? "  –  " : (s * 100).toFixed(1).padStart(5))).join(" "));
      if (ref == null) continue;
      shares.forEach((s, i) => {
        if (s === null || i === REF) return;
        // (A photo held at the size of its file, never enlarged beyond its pixels: the size of its file rules, not the screen.)
        if (held[i] || held[REF]) return;
        if (Math.abs(s / ref - 1) > TOLERANCE) wrong.push(slug + " @" + SIZES[i]!.width + "x" + SIZES[i]!.height + ": " + (s * 100).toFixed(1) + " % of the height against " + (ref * 100).toFixed(1) + " % at 1440 × 900");
      });
    }
    console.log("share of the height (%)".padEnd(48) + SIZES.map((s) => String(s.width).padStart(5)).join(" ") + "\n" + table.join("\n"));
    expect(wrong, wrong.join("\n")).toEqual([]);
  });
}
