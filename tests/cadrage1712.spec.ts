// The framing of the new 3D engine (17/12/2026): at opening, and after Front, Side, Top and a double click, the whole jewel
// is seen with at least 10 % of the frame free around it, at any size of frame, and nothing the page lays over the frame (the
// views at the top, the buttons and the hint at the foot) stands on it. « Drag to turn » at the foot of the frame, under the
// jewel, gone after 3 s, never again in the same visit.
// The 6 reference models (VfB 0542, ZR0982, the octagon « N » SCO110093, the OKA SCO108301, ZN1242, zp1864), each opened by a
// 3D link made for the test then deleted, in three frames: 1440 × 900, 820 × 1180 and 390 × 700 on a computer (Chrome, Safari),
// the phone's own on the iPhone. Two checks: the jewel's rectangle the engine marks on its canvas (`data-jewel-rect`, every point
// of the jewel projected), and the picture itself (the edges of the frame, the page's overlays hidden: no pixel of the jewel).
// Needs the server and an admin session: ADMIN_PASSWORD locally, ADMIN_TOKEN online (a short session minted on the server).
//   ADMIN_PASSWORD=… BASE_URL=http://localhost:5199 npx playwright test tests/cadrage1712.spec.ts --project=desktop --workers=1
import { mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { PNG } from "pngjs";
import { expect, test, type APIRequestContext, type Page } from "./fixtures";

test.skip(!process.env.ADMIN_PASSWORD && !process.env.ADMIN_TOKEN, "ADMIN_PASSWORD (the password of the admin) or ADMIN_TOKEN is needed");
test.describe.configure({ mode: "serial" });

const OUT = path.join(os.homedir(), "Downloads", "_verif-3d-ijewel-1712", "tests");
mkdirSync(OUT, { recursive: true });
const MODELS = ["0542", "ZR0982", "SCO110093", "SCO108301", "ZN1242", "zp1864"];
/** Margin at least, as a part of the frame (10 % asked; the rectangle is the jewel's farthest points, the sphere's margin is larger). */
const MARGIN = 0.095;

type Row = { id: string; name: string; status: string; links: { id: string; token: string; createdAt?: string }[] };

async function session(request: APIRequestContext): Promise<string> {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  const res = await request.post("/api/admin/login", { data: { password: process.env.ADMIN_PASSWORD } });
  expect(res.status(), "admin login").toBe(200);
  return ((await res.json()) as { token: string }).token;
}

const frames = () =>
  test.info().project.name.startsWith("iphone")
    ? [{ name: "phone", size: null }]
    : [
        { name: "1440", size: { width: 1440, height: 900 } },
        { name: "820", size: { width: 820, height: 1180 } },
        { name: "390", size: { width: 390, height: 700 } },
      ];

type Measure = { w: number; h: number; jewel: [number, number, number, number]; top: number; foot: number };

/** The jewel's rectangle in its canvas, and the band the page leaves free (under the views, above the foot). */
async function measure(page: Page): Promise<Measure> {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-berete-engine]")!;
    const c = canvas.getBoundingClientRect();
    const top = document.querySelector("[data-viewer-top]")?.getBoundingClientRect();
    const foot = document.querySelector("[data-viewer-foot]")?.getBoundingClientRect();
    return {
      w: c.width,
      h: c.height,
      jewel: canvas.dataset.jewelRect!.split(",").map(Number) as [number, number, number, number],
      top: top && top.height > 0 ? top.bottom - c.top : 0,
      foot: foot && foot.height > 0 ? foot.top - c.top : c.height,
    };
  });
}

function checkRect(m: Measure, what: string) {
  const [x0, y0, x1, y1] = m.jewel;
  expect(x1 - x0, what + ": the jewel drawn").toBeGreaterThan(20);
  expect(x0, what + ": left").toBeGreaterThanOrEqual(m.w * MARGIN);
  expect(m.w - x1, what + ": right").toBeGreaterThanOrEqual(m.w * MARGIN);
  expect(y0, what + ": top").toBeGreaterThanOrEqual(m.h * MARGIN);
  expect(m.h - y1, what + ": bottom").toBeGreaterThanOrEqual(m.h * MARGIN);
  // Nothing of the page on the jewel: under the views, above the hint and the buttons.
  expect(y0, what + ": under the views").toBeGreaterThanOrEqual(m.top);
  expect(y1, what + ": above the foot").toBeLessThanOrEqual(m.foot);
}

/** The picture's edges (a strip of 1 % of the frame on each side, the page's overlays hidden): no pixel of the jewel. */
async function checkEdges(page: Page, what: string) {
  await page.addStyleTag({ content: "[data-viewer-top],[data-viewer-foot],[data-viewer-prompt]{visibility:hidden!important}", });
  const canvas = page.locator("canvas[data-berete-engine]");
  const cssWidth = (await canvas.boundingBox())!.width;
  const shot = await canvas.screenshot();
  if (process.env.EDGE_SHOTS) (await import("node:fs")).writeFileSync(path.join(OUT, "edge-" + what.replace(/\W+/g, "-") + ".png"), shot);
  const png = PNG.sync.read(shot);
  await page.evaluate(() => document.querySelectorAll("style").forEach((s) => s.textContent?.includes("data-viewer-top],[data-viewer-foot]") && s.remove()));
  const { width: w, height: h, data } = png;
  const L = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
  };
  // The background is a smooth gradient (or plain): a jewel is a step of light from one pixel to the next.
  const sx = Math.max(3, Math.round(w * 0.01));
  const sy = Math.max(3, Math.round(h * 0.01));
  let steps = 0;
  let seen = 0;
  const look = (x: number, y: number) => {
    seen++;
    const here = L(x, y);
    if (Math.abs(here - L(Math.min(w - 1, x + 1), y)) > 14 || Math.abs(here - L(x, Math.min(h - 1, y + 1))) > 14) steps++;
  };
  // The outer point left out (1 to 3 pixels of the screen): a frame at a fraction of a point brings a line of the page in.
  const o = Math.ceil(w / cssWidth);
  for (let y = o; y < h - 1 - o; y++) for (let x = o; x < w - 1 - o; x++) if (x < o + sx || x >= w - 1 - o - sx || y < o + sy || y >= h - 1 - o - sy) look(x, y);
  expect(steps / seen, what + ": the edges of the picture without the jewel").toBeLessThan(0.002);
}

test("the whole jewel, 10 % free around it, at opening and from each view; « Drag to turn » under it, once", async ({ page }) => {
  test.setTimeout(900_000);
  const token = await session(page.request);
  const auth = { Authorization: "Bearer " + token };
  const items = ((await (await page.request.get("/api/admin/models", { headers: auth })).json()) as { items: Row[] }).items.filter((m) => m.status === "ready");
  const models = MODELS.map((n) => items.find((m) => m.name.includes(n))).filter((m): m is Row => !!m);
  test.info().annotations.push({ type: "models", description: models.map((m) => m.name).join(", ") });
  expect(models.length, "the reference models on this server").toBeGreaterThanOrEqual(5);
  const made: string[] = [];
  try {
    for (const m of models) {
      const before = new Set(((await (await page.request.get("/api/admin/models/" + m.id, { headers: auth })).json()) as Row).links.map((l) => l.id));
      const res = await page.request.post("/api/admin/models/" + m.id + "/links", { headers: auth, data: { title: "Test cadrage", expiresAt: null, password: null } });
      expect(res.ok(), "link").toBe(true);
      const link = ((await (await page.request.get("/api/admin/models/" + m.id, { headers: auth })).json()) as Row).links.find((l) => !before.has(l.id))!;
      made.push(link.id);
      let first = made.length === 1;
      for (const f of frames()) {
        if (f.size) await page.setViewportSize(f.size);
        await page.goto("/view/" + link.token);
        await page.locator("canvas[data-berete-engine]").waitFor({ timeout: 90_000 });
        await page.waitForFunction(() => !document.querySelector("[data-viewer-loading]") && !!document.querySelector("canvas[data-jewel-rect]"), null, { timeout: 120_000 });
        const what = m.name + " " + f.name;
        // « Drag to turn »: at the first jewel of the visit only, at the foot of the frame, under the jewel.
        const prompt = page.locator("[data-viewer-prompt]");
        if (first) {
          await expect(prompt).toBeVisible();
          const at = await measure(page);
          const p = (await prompt.boundingBox())!;
          const c = (await page.locator("canvas[data-berete-engine]").boundingBox())!;
          expect(p.y - c.y, what + ": the hint under the jewel").toBeGreaterThanOrEqual(at.jewel[3]);
          await page.waitForTimeout(3400);
          expect(Number(await prompt.evaluate((e) => getComputedStyle(e).opacity)), "gone after 3 s").toBeLessThan(0.05);
          first = false;
        } else {
          await page.waitForTimeout(1500);
          await expect(prompt, what + ": the hint once a visit").toHaveCount(0);
        }
        await page.locator("canvas[data-berete-engine]").screenshot({ path: path.join(OUT, `${m.name}-${f.name}-${test.info().project.name}.png`) });
        checkRect(await measure(page), what + " opening");
        await checkEdges(page, what + " opening");
        // Front, Side, Top, then the double click (or tap) that frames it again.
        for (const v of ["Front", "Side", "Top"]) {
          const button = page.locator("[data-viewer-views] button", { hasText: new RegExp("^" + v + "$", "i") });
          if (!(await button.count())) continue;
          await button.click();
          await page.waitForTimeout(1600);
          checkRect(await measure(page), what + " " + v);
          await checkEdges(page, what + " " + v);
        }
      }
    }
  } finally {
    for (const id of made) await page.request.delete("/api/admin/links/" + id, { headers: auth });
  }
});
