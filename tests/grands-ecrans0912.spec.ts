import sharp from "sharp";
import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { publicCatalogue } from "../src/data/relations";

// The large screens (09/12/2026, Malik: at 2560 and in 4K the site did not grow: pages 1 100 to 1 300 px wide in the middle of the
// screen, small texts and photos, the menu and the words of the openings tiny; in 4K the medallion of Eljero Elia was not drawn at
// all and the rooms of the home page and of the atelier showed lighter bands). Beyond 1 920 px the whole site grows with the
// screen, in proportion (about 1.5 times the computer of 1 440 px at 2 560, twice at 3 840), the same number of columns, the photos
// as sharp as the screen, the rooms from files as large as they are drawn, every jewel drawn in its opening. Below 1 920 px and on
// a phone nothing moves. Silent (fixtures).

const pieces = publicCatalogue(defaultCatalogue).pieces.map((p) => p.slug);
const PAGES = [
  "/",
  "/creations",
  "/about",
  "/process",
  "/atelier",
  "/atelier/craftsmanship",
  "/boxes",
  "/players",
  "/pieces/the-safi-link",
  "/pieces/eljero-elia-clover-medallion",
];

const rootSize = (page: Page) =>
  page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );

async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "load" });
  await page.locator("main").first().waitFor({ timeout: 60_000 });
  await page.waitForTimeout(600);
}

/** Every photo loaded on the page: the page walked from top to bottom, then back to the top. */
async function walk(page: Page) {
  const { h, H } = await page.evaluate(() => ({
    h: innerHeight,
    H: document.documentElement.scrollHeight,
  }));
  for (let y = 0; y < H; y += Math.round(h * 0.8)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(300);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
}

/** The photos drawn from a file narrower than they are on the screen (when a larger file exists). */
function blurry(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const dpr = window.devicePixelRatio || 1;
    for (const img of document.querySelectorAll("img")) {
      const src = img.currentSrc;
      if (
        !src ||
        !img.complete ||
        !img.naturalWidth ||
        img.closest("[data-lightbox]")
      )
        continue;
      if (!src.includes("/media/") || /\.svg(\?|$)/.test(src)) continue;
      const r = img.getBoundingClientRect();
      const cs = getComputedStyle(img);
      if (
        r.width < 4 ||
        r.height < 4 ||
        cs.visibility === "hidden" ||
        cs.display === "none"
      )
        continue;
      const holders = [
        img,
        ...(img.parentElement?.tagName === "PICTURE"
          ? [...img.parentElement.querySelectorAll("source")]
          : []),
      ];
      const cands = holders.flatMap((el) =>
        (el.getAttribute("srcset") ?? "")
          .split(",")
          .map((c) => c.trim().split(/\s+/))
          .filter((c) => c[0] && c[1]?.endsWith("w"))
          .map((c) => ({
            url: new URL(c[0]!, location.href).href,
            w: parseInt(c[1]!, 10),
          })),
      );
      if (!cands.length) continue;
      const chosen = cands.find((c) => c.url === src);
      const fileWidth = chosen ? chosen.w : img.naturalWidth;
      if (fileWidth >= Math.max(...cands.map((c) => c.w))) continue;
      const ratio = img.naturalWidth / img.naturalHeight;
      const drawn =
        cs.objectFit === "cover"
          ? Math.max(r.width, r.height * ratio)
          : cs.objectFit === "contain"
            ? Math.min(r.width, r.height * ratio)
            : r.width;
      if (fileWidth < drawn * dpr * 0.98)
        out.push(
          src.replace(location.origin, "") +
            ": file " +
            fileWidth +
            " px for " +
            Math.round(drawn * dpr) +
            " px",
        );
    }
    return out;
  });
}

test.describe("computers", () => {
  // Playwright reads the fixtures from an object pattern: none are needed here.
  // eslint-disable-next-line no-empty-pattern
  test.beforeEach(({}, info) =>
    test.skip(
      info.project.name !== "desktop",
      "computers only: the size of the window is set here",
    ),
  );

  test("the size of the text: 15 px up to 1 920 px, 1.5 times at 2 560, twice at 3 840, never more than the height of the window allows", async ({
    page,
  }) => {
    const cases: [number, number, number][] = [
      [1440, 900, 15],
      [1920, 1080, 15],
      [2560, 1440, 22.5],
      [3200, 1800, 26.25],
      [3840, 2160, 30],
      // A wide and low screen: a sixtieth of its height (as a computer of 1 440 × 900).
      [2560, 1080, 18],
    ];
    const wrong: string[] = [];
    for (const [width, height, want] of cases) {
      await page.setViewportSize({ width, height });
      await open(page, "/creations");
      const got = await rootSize(page);
      if (Math.abs(got - want) > 0.3)
        wrong.push(
          width + "×" + height + ": " + got + " px instead of " + want,
        );
    }
    expect(wrong, wrong.join("\n")).toEqual([]);
  });

  test("the pages grow in proportion: the same columns, a wider frame, a larger menu and larger words in the openings", async ({
    page,
  }) => {
    const measure = async (width: number, height: number) => {
      await page.setViewportSize({ width, height });
      await open(page, "/creations");
      const creations = await page.evaluate(() => {
        const grid = document.querySelector("[data-creations-grid]")!;
        const link = document.querySelector("[data-desktop-nav] a")!;
        return {
          columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
          grid: grid.getBoundingClientRect().width,
          card: grid.firstElementChild!.getBoundingClientRect().width,
          menu: parseFloat(getComputedStyle(link).fontSize),
          header: document.querySelector("header")!.getBoundingClientRect()
            .height,
        };
      });
      await open(page, "/pieces/the-safi-link");
      const words = await page.evaluate(() => {
        const t = document.querySelector("[data-piece-text]")!;
        const h = t.querySelector("h1") ?? t;
        return {
          title: parseFloat(getComputedStyle(h).fontSize),
          width: t.getBoundingClientRect().width,
        };
      });
      await open(page, "/process");
      const journey = await page.evaluate(
        () =>
          document
            .querySelector("[data-timeline-list]")!
            .getBoundingClientRect().width,
      );
      return { ...creations, ...words, journey };
    };
    const ref = await measure(1440, 900);
    const wrong: string[] = [];
    for (const [width, height, k] of [
      [2560, 1440, 1.5],
      [3840, 2160, 2],
    ] as const) {
      const m = await measure(width, height);
      if (m.columns !== ref.columns)
        wrong.push(
          width + ": " + m.columns + " columns instead of " + ref.columns,
        );
      // (12/12/2026, one grid for the whole site) The grids of the pages take the frame of the menu: as at 1 440, the same share of
      // the width of the screen (at 1 440 the frame is the screen less its margins); the menu and the words grow with the text.
      for (const key of ["grid", "card", "journey"] as const) {
        const r = m[key] / width / (ref[key] / 1440);
        if (Math.abs(r - 1) > 0.08)
          wrong.push(width + ": " + key + " " + ((m[key] / width) * 100).toFixed(1) + " % of the screen (at 1 440: " + ((ref[key] / 1440) * 100).toFixed(1) + " %)");
      }
      for (const key of [
        "menu",
        "header",
        "width",
      ] as const) {
        const r = m[key] / ref[key];
        if (Math.abs(r / k - 1) > 0.08)
          wrong.push(
            width +
              ": " +
              key +
              " " +
              r.toFixed(2) +
              " times its size at 1 440 (expected about " +
              k +
              ")",
          );
      }
      // The title of a piece grows too (its size follows the width of the window up to its largest).
      const t = m.title / ref.title;
      if (t < k * 0.9 || t > k * 1.25)
        wrong.push(
          width + ": title " + t.toFixed(2) + " times its size at 1 440",
        );
    }
    expect(wrong, wrong.join("\n")).toEqual([]);
  });

  test("nothing wider than the screen at 2 560 and 3 840", async ({ page }) => {
    test.setTimeout(10 * 60_000);
    const wrong: string[] = [];
    for (const [width, height] of [
      [2560, 1440],
      [3840, 2160],
    ]) {
      await page.setViewportSize({ width: width!, height: height! });
      for (const path of PAGES) {
        await open(page, path);
        const sw = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        if (sw > width! + 1)
          wrong.push(path + " @" + width + ": " + sw + " px wide");
      }
    }
    expect(wrong, wrong.join("\n")).toEqual([]);
  });

  test("the rooms of the home page and of the atelier: the room of the home page as large as drawn (09/12/2026), the large atelier only beyond 1 920 px", async ({
    page,
  }) => {
    const files = async (path: string, re: RegExp) => {
      await open(page, path);
      await page.waitForFunction(
        (s) =>
          [...document.querySelectorAll("img")].some((i) =>
            new RegExp(s).test(i.currentSrc),
          ),
        re.source,
        { timeout: 30_000 },
      );
      return page.evaluate(
        (s) =>
          [...document.querySelectorAll("img")]
            .map((i) => i.currentSrc)
            .find((c) => new RegExp(s).test(c))!
            .split("/")
            .pop()!,
        re.source,
      );
    };
    // (13/12/2026) The room of Yoni (scripts/salle-media.mjs): its files up to its whole image (5 504 px on a computer).
    const ROOM = /\/salle\/musee-wide-\d/;
    const ATELIER = /\/atelier\/atelier-(big-)?\d/;
    // The room of the home page (09/12/2026, « le décor est pixelisé »): one set of files up to the whole room (7 602 px), the
    // browser takes the one as wide as the room is drawn (its full width at most); never a « big- » file any more.
    const room = async () => {
      const name = await files("/", ROOM);
      const drawn = await page.locator("[data-musee-decor]").evaluate((i) => Math.round(i.getBoundingClientRect().width * devicePixelRatio));
      return { name, w: Number(/^musee-wide-(\d+)\./.exec(name)?.[1] ?? 0), drawn };
    };
    // From the smallest screen to the largest (a browser keeps a larger file it already has when the window narrows).
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const size of [
      { width: 1920, height: 1080 },
      { width: 2560, height: 1440 },
      { width: 3840, height: 2160 },
    ]) {
      await page.setViewportSize(size);
      const r = await room();
      expect(r.w, size.width + ": " + r.name + " for " + r.drawn + " px").toBeGreaterThanOrEqual(Math.min(5504, r.drawn * 0.9));
    }
    await page.setViewportSize({ width: 1920, height: 1080 });
    expect(await files("/atelier", ATELIER)).toMatch(/^atelier-3200\./);
    await page.setViewportSize({ width: 3840, height: 2160 });
    expect(await files("/atelier", ATELIER)).toMatch(/^atelier-big-4800\./);
  });

  test.describe("in 4K", () => {
    test.use({ viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 });

    test("every photo as sharp as the screen", async ({ page }) => {
      test.setTimeout(15 * 60_000);
      const wrong: string[] = [];
      for (const path of PAGES) {
        await open(page, path);
        await walk(page);
        for (const x of await blurry(page)) wrong.push(path + " " + x);
      }
      expect(wrong, wrong.join("\n")).toEqual([]);
    });

    // Every jewel drawn in its opening (Eljero Elia was not at all): the screen where it stands compared with its own image, where
    // that is opaque; the brightness of the two closely alike (a jewel not drawn leaves its universe there), in each quarter too.
    const CHUNKS = 3;
    for (let k = 0; k < CHUNKS; k++) {
      const mine = pieces.filter((_, i) => i % CHUNKS === k);
      test(`every jewel drawn in its opening (${k + 1}/${CHUNKS})`, async ({
        page,
      }) => {
        test.setTimeout(20 * 60_000);
        const wrong: string[] = [];
        const table: string[] = [];
        for (const slug of mine) {
          await page.goto("/pieces/" + slug, { waitUntil: "load" });
          await page.locator("[data-piece-cover]").waitFor({ timeout: 60_000 });
          await page
            .waitForFunction(
              () => !document.querySelector("[data-entering]"),
              null,
              { timeout: 15_000 },
            )
            .catch(() => undefined);
          await page.waitForTimeout(1500);
          // A jewel still arriving (its entry) is looked at again a moment later; one the screen never draws stays undrawn.
          for (let attempt = 0; attempt < 2; attempt++) {
            if (attempt) await page.waitForTimeout(3000);
            const r = await page.evaluate(async () => {
              const cover = document.querySelector("[data-piece-cover]")!;
              const imgs = [...cover.querySelectorAll("img")].filter((i) => {
                const b = i.getBoundingClientRect();
                return (
                  b.width > 40 &&
                  b.height > 40 &&
                  b.right > 0 &&
                  b.left < innerWidth &&
                  i.offsetParent !== null &&
                  !i.src.startsWith("data:") &&
                  !i.closest(".u-jewel, .u-jewel-halo")
                );
              });
              const area = (i: Element) =>
                i.getBoundingClientRect().width *
                i.getBoundingClientRect().height;
              const img = imgs.sort((a, b) => area(b) - area(a))[0];
              if (!img) return null;
              await img.decode().catch(() => undefined);
              const bx = img.getBoundingClientRect();
              let dx = 0,
                dy = 0,
                dw = bx.width,
                dh = bx.height;
              if (
                getComputedStyle(img).objectFit === "contain" &&
                img.naturalWidth
              ) {
                const s = Math.min(
                  bx.width / img.naturalWidth,
                  bx.height / img.naturalHeight,
                );
                dw = img.naturalWidth * s;
                dh = img.naturalHeight * s;
                const [px, py] =
                  getComputedStyle(img).objectPosition.split(" ");
                const at = (v: string | undefined, room: number) =>
                  !v
                    ? room / 2
                    : v.endsWith("%")
                      ? (room * parseFloat(v)) / 100
                      : parseFloat(v);
                dx = at(px, bx.width - dw);
                dy = at(py, bx.height - dh);
              }
              const x = Math.max(0, bx.left + dx),
                y = Math.max(0, bx.top + dy);
              const x1 = Math.min(innerWidth, bx.left + dx + dw),
                y1 = Math.min(innerHeight, bx.top + dy + dh);
              if (x1 - x < 40 || y1 - y < 40) return null;
              const N = 96,
                M = Math.max(1, Math.round((N * (y1 - y)) / (x1 - x)));
              const c = document.createElement("canvas");
              c.width = N;
              c.height = M;
              // The file itself: an image chosen from a srcset reports a natural size scaled by its density, drawImage reads its pixels.
              const file = new Image();
              file.src = img.currentSrc || img.src;
              await file.decode().catch(() => undefined);
              const f = file.naturalWidth / img.naturalWidth;
              const sx = ((x - (bx.left + dx)) / dw) * img.naturalWidth,
                sy = ((y - (bx.top + dy)) / dh) * img.naturalHeight;
              const sw = ((x1 - x) / dw) * img.naturalWidth,
                sh = ((y1 - y) / dh) * img.naturalHeight;
              c.getContext("2d")!.drawImage(
                file,
                sx * f,
                sy * f,
                sw * f,
                sh * f,
                0,
                0,
                N,
                M,
              );
              return {
                clip: { x, y, width: x1 - x, height: y1 - y },
                N,
                M,
                data: Array.from(
                  c.getContext("2d")!.getImageData(0, 0, N, M).data,
                ),
              };
            });
            if (!r) {
              if (attempt) wrong.push(slug + ": no jewel in the opening");
              continue;
            }
            const shot = await page.screenshot({ clip: r.clip });
            const raw = await sharp(shot)
              .resize(r.N, r.M, { fit: "fill" })
              .removeAlpha()
              .raw()
              .toBuffer();
            const lum = (a: ArrayLike<number>, i: number, n: number) =>
              0.299 * a[i * n]! + 0.587 * a[i * n + 1]! + 0.114 * a[i * n + 2]!;
            const corr = (part: (i: number) => boolean) => {
              const A: number[] = [],
                B: number[] = [];
              for (let i = 0; i < r.N * r.M; i++) {
                if (r.data[i * 4 + 3]! < 230 || !part(i)) continue;
                A.push(lum(r.data, i, 4));
                B.push(lum(raw, i, 3));
              }
              if (A.length < 40) return null;
              const ma = A.reduce((s, v) => s + v, 0) / A.length,
                mb = B.reduce((s, v) => s + v, 0) / B.length;
              let ab = 0,
                aa = 0,
                bb = 0;
              for (let i = 0; i < A.length; i++) {
                ab += (A[i]! - ma) * (B[i]! - mb);
                aa += (A[i]! - ma) ** 2;
                bb += (B[i]! - mb) ** 2;
              }
              return {
                c: ab / Math.sqrt(aa * bb || 1),
                light: mb / Math.max(1, ma),
                n: A.length,
              };
            };
            const all = corr(() => true);
            const quarters = [0, 1, 2, 3].map((q) =>
              corr(
                (i) =>
                  (i % r.N < r.N / 2 ? 0 : 1) +
                    (Math.floor(i / r.N) < r.M / 2 ? 0 : 2) ===
                  q,
              ),
            );
            const faults: string[] = [];
            if (!all) faults.push(slug + ": its image has no opaque part");
            else {
              if (all.c < 0.6 || all.light < 0.6)
                faults.push(
                  slug +
                    ": not drawn (likeness " +
                    all.c.toFixed(2) +
                    ", brightness " +
                    all.light.toFixed(2) +
                    ")",
                );
              quarters.forEach((q, i) => {
                if (q && q.n > all.n * 0.1 && (q.c < 0.35 || q.light < 0.5))
                  faults.push(
                    slug +
                      ": a quarter of it not drawn (" +
                      i +
                      ": likeness " +
                      q.c.toFixed(2) +
                      ", brightness " +
                      q.light.toFixed(2) +
                      ")",
                  );
              });
            }
            if (faults.length && !attempt) continue;
            table.push(
              slug.padEnd(46) +
                (all
                  ? all.c.toFixed(3) +
                    "  " +
                    quarters.map((q) => (q ? q.c.toFixed(2) : "  – ")).join(" ")
                  : "–") +
                (attempt ? "  (looked at again)" : ""),
            );
            if (faults.length) {
              wrong.push(...faults);
              await page.screenshot({
                path: test.info().outputPath(slug + ".jpg"),
                type: "jpeg",
                quality: 60,
              });
            }
            break;
          }
        }
        console.log(
          "likeness of the screen and of the jewel (whole, then its quarters)\n" +
            table.join("\n"),
        );
        expect(wrong, wrong.join("\n")).toEqual([]);
      });
    }
  });

  test.describe("a 4K screen at 150 % (2 560 points)", () => {
    test.use({
      viewport: { width: 2560, height: 1440 },
      deviceScaleFactor: 1.5,
    });

    test("every photo as sharp as the screen", async ({ page }) => {
      test.setTimeout(15 * 60_000);
      const wrong: string[] = [];
      for (const path of PAGES) {
        await open(page, path);
        await walk(page);
        for (const x of await blurry(page)) wrong.push(path + " " + x);
      }
      expect(wrong, wrong.join("\n")).toEqual([]);
    });
  });
});

test("a phone: nothing moves (16 px, the same frame, room files of 5 000 px at most, two columns of creations)", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "iphone", "the phone");
  await open(page, "/");
  expect(await rootSize(page)).toBe(16);
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--px")
        .trim(),
    ),
  ).toBe("1px");
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll("img")].some((i) =>
        /\/salle\/musee-/.test(i.currentSrc),
      ),
    null,
    { timeout: 30_000 },
  );
  // (09/12/2026) A phone never takes a room file wider than 5 000 px (its memory).
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll("img")].some((i) => {
        const m = /\/salle\/musee-\w+-(\d+)\./.exec(i.currentSrc);
        return m ? Number(m[1]) > 5000 : false;
      }),
    ),
  ).toBe(false);
  await open(page, "/creations");
  expect(
    await page.evaluate(
      () =>
        getComputedStyle(
          document.querySelector("[data-creations-grid]")!,
        ).gridTemplateColumns.split(" ").length,
    ),
  ).toBe(2);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
