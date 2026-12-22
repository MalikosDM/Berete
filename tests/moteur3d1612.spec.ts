// The new 3D engine (16/12/2026): the site's viewer draws with it by default (src/viewer/tp/, canvas[data-berete-engine="new"]),
// the jewel is drawn (the canvas is not blank), nothing is asked of another site, no error; the light's turn is under
// « Advanced »; the drawing gets lighter by itself when the images come too slowly (data-quality-step); ?moteur=ancien
// shows the old engine; the admin's switch (3D → Moteur 3D) changes the engine of every viewer, and is put back.
// Needs the admin: ADMIN_PASSWORD, or ADMIN_TOKEN (a short session minted on the server) online. Uses the model
// ZN1059-BJ001(2), never changed. Pictures in ~/Site Yoni/05 Vérifications du site/Captures de Claude Code/<jour> - moteur 3D/.
import { mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { expect, test, type APIRequestContext, type Page } from "./fixtures";
import { capturesDir } from "./support/captures";

type Row = { id: string; name: string; status: string; links: { id: string; token: string }[] };

test.describe.configure({ mode: "serial" });
test.skip(!process.env.ADMIN_PASSWORD && !process.env.ADMIN_TOKEN, "needs the admin password or a minted session");

const OUT = capturesDir("moteur 3D");
mkdirSync(OUT, { recursive: true });

async function session(request: APIRequestContext): Promise<string> {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  const res = await request.post("/api/admin/login", { data: { password: process.env.ADMIN_PASSWORD } });
  expect(res.status(), "admin login").toBe(200);
  return ((await res.json()) as { token: string }).token;
}

const auth = (token: string) => ({ Authorization: "Bearer " + token });

async function theModel(request: APIRequestContext, token: string): Promise<Row> {
  const items = ((await (await request.get("/api/admin/models", { headers: auth(token) })).json()) as { items: Row[] }).items.filter((m) => m.status === "ready");
  const pick = items.find((m) => /ZN1059/i.test(m.name)) ?? items[0];
  expect(pick, "a model ready").toBeTruthy();
  return (await (await request.get("/api/admin/models/" + pick!.id, { headers: auth(token) })).json()) as Row;
}

async function newLink(request: APIRequestContext, token: string, row: Row): Promise<{ id: string; token: string }> {
  const before = new Set(row.links.map((l) => l.id));
  const res = await request.post("/api/admin/models/" + row.id + "/links", { headers: auth(token), data: { title: "Test moteur 3D", expiresAt: null, password: null } });
  expect(res.ok()).toBe(true);
  const after = ((await (await request.get("/api/admin/models/" + row.id, { headers: auth(token) })).json()) as Row).links;
  const made = after.find((l) => !before.has(l.id));
  expect(made).toBeTruthy();
  return made!;
}

/** Opens the client's link and waits for the jewel drawn (the views over it, the still image gone). */
async function open(page: Page, url: string) {
  await page.goto(url);
  await page.locator("[data-viewer-views]").first().waitFor({ timeout: 120_000 });
  await expect(page.locator("[data-viewer-loading]")).toHaveCount(0, { timeout: 15_000 });
}

/** How much the picture of the viewer varies (0: one flat colour): a jewel drawn on its background varies a lot. */
async function spread(page: Page): Promise<number> {
  const png = await page.locator("[data-viewer] canvas").first().screenshot();
  const { channels } = await sharp(png).stats();
  return Math.max(...channels.slice(0, 3).map((c) => c.stdev));
}

test("the new engine draws the jewel: nothing from another site, no error, the light's turn under Advanced", async ({ page, request, baseURL }, info) => {
  test.setTimeout(300_000);
  const token = await session(request);
  const row = await theModel(request, token);
  const engine = ((await (await request.get("/api/admin/engine3d", { headers: auth(token) })).json()) as { engine: string }).engine;
  test.skip(engine !== "new", "the admin's switch is on the old engine");
  const link = await newLink(request, token, row);
  const errors: string[] = [];
  const away: string[] = [];
  const home = new URL(baseURL!).host;
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !/favicon|Failed to load resource: the server responded with a status of 40[134]/.test(m.text())) errors.push(m.text());
  });
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (/^https?:$/.test(u.protocol) && u.host !== home) away.push(u.host + u.pathname);
  });
  try {
    const started = Date.now();
    await open(page, "/view/" + link.token);
    const loaded = Date.now() - started;
    await expect(page.locator('[data-viewer] canvas[data-berete-engine="new"]')).toHaveCount(1);
    // The engine measures itself once the jewel is ready: the step it keeps is written on its canvas.
    await expect(page.locator('[data-viewer] canvas[data-berete-engine="new"]')).toHaveAttribute("data-quality-step", /^[0-4]$/, { timeout: 20_000 });
    await page.waitForTimeout(2500);
    await page.locator("[data-viewer]").scrollIntoViewIfNeeded();
    expect(await spread(page), "the jewel drawn (not a flat canvas)").toBeGreaterThan(8);
    await page.screenshot({ path: path.join(OUT, "nouveau-" + info.project.name + ".png") });
    // The light's turn is no longer a first choice: it waits under « Advanced » (the panel of a computer).
    if (info.project.name !== "iphone") {
      const advanced = page.locator("[data-viewer-advanced]");
      await expect(advanced).toHaveCount(1);
      await expect(advanced.locator("input[type=range]")).toBeHidden();
      await advanced.locator("summary").click();
      await expect(advanced.locator("input[type=range]")).toBeVisible();
    }
    expect(away, "nothing asked of another site").toEqual([]);
    expect(errors, "no error").toEqual([]);
    test.info().annotations.push({ type: "loaded", description: loaded + " ms" });

    // The old engine on the same link, for comparing.
    await open(page, "/view/" + link.token + "?moteur=ancien");
    await expect(page.locator('[data-viewer] canvas[data-berete-engine="new"]')).toHaveCount(0);
    await expect(page.locator("[data-viewer] canvas")).toHaveCount(1);
    await page.waitForTimeout(2500);
    expect(await spread(page), "the old engine draws too").toBeGreaterThan(8);
    await page.screenshot({ path: path.join(OUT, "ancien-" + info.project.name + ".png") });
  } finally {
    await request.delete("/api/admin/links/" + link.id, { headers: auth(token) });
  }
});

test("the admin's switch: the old engine for every viewer, then the new one again", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "one device changes the switch");
  test.setTimeout(300_000);
  const token = await session(request);
  const before = ((await (await request.get("/api/admin/engine3d", { headers: auth(token) })).json()) as { engine: "new" | "old" }).engine;
  const row = await theModel(request, token);
  const link = await newLink(request, token, row);
  try {
    expect((await request.put("/api/admin/engine3d", { headers: auth(token), data: { engine: "nope" } })).status()).toBe(400);
    expect((await request.put("/api/admin/engine3d", { headers: auth(token), data: { engine: "old" } })).ok()).toBe(true);
    await open(page, "/view/" + link.token);
    await expect(page.locator('[data-viewer] canvas[data-berete-engine="new"]')).toHaveCount(0);
    expect((await request.put("/api/admin/engine3d", { headers: auth(token), data: { engine: "new" } })).ok()).toBe(true);
    await open(page, "/view/" + link.token);
    await expect(page.locator('[data-viewer] canvas[data-berete-engine="new"]')).toHaveCount(1);
    // Without a session, the switch is closed.
    expect((await request.get("/api/admin/engine3d")).status()).toBe(401);
  } finally {
    await request.put("/api/admin/engine3d", { headers: auth(token), data: { engine: before } });
    await request.delete("/api/admin/links/" + link.id, { headers: auth(token) });
  }
});
