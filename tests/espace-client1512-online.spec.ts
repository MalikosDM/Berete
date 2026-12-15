import { expect, test } from "./fixtures";
import { silence } from "./fixtures";

// The client space on the live site, without any account (15/12/2026): what a stranger sees and gets, without the private
// pass of the site either. The one door of the clients (CLIENT ACCESS) on every page of the space, never a page of the site
// nor its catalogue; every answer of the API of the space closed (401); an unknown old link and an unknown invitation lead to
// nothing; the Private Atelier in The Bespoke Journey and « Client Access » on the site (with the test pass).
//   ACCESS_TEST_TOKEN="$(cat .local/scripts/.testpass)" BASE_URL=https://beretejewellers.com \
//   npx playwright test tests/espace-client1512-online.spec.ts --workers=1 --project=desktop --project=safari --project=iphone

const SPACE = ["/vip", "/vip/art-of-setting", "/vip/art-of-setting/phantom-setting", "/vip/from-the-atelier", "/vip/from-the-atelier/kevin-schade-dragon-ball-pendant", "/vip/inspiration", "/vip/security", "/fr/vip/art-of-setting"];

test("a stranger: the door of the clients on every page of the space, nothing of it behind", async ({ browser, baseURL }) => {
  test.setTimeout(3 * 60_000);
  const phone = test.info().project.name.startsWith("iphone");
  // A new device, without the private pass of the site.
  const ctx = await browser.newContext({ baseURL, ...(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : {}) });
  await silence(ctx);
  const page = await ctx.newPage();
  for (const path of SPACE) {
    const r = await page.goto(path);
    expect(r?.status(), path).toBe(200);
    // The door of the clients (server/door.ts, mode vip) or the sign-in of the space: an e-mail and a password, never content.
    const door = page.locator("body[data-door='vip'], [data-atelier-signin], [data-vip-login], [data-atelier-login]").first();
    await expect(door, path).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("input[type=password]").first(), path).toBeVisible();
    await expect(page.locator("[data-salon], [data-space-gallery], [data-space-settings], [data-space-inspiration], [data-gallery-piece]"), path).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), path + " sideways").toBe(true);
  }
  // A commission without a session: the sign-in, never the commission.
  for (const tab of ["", "/design", "/quotation", "/documents"]) {
    await page.goto("/vip/project/cm0000000000000000000000" + tab);
    await expect(page.locator("[data-client-project]")).toHaveCount(0);
  }
  // An old link or an invitation nobody has: nothing (the page of the site under construction, or the door).
  await page.goto("/vip/" + "x".repeat(32));
  await expect(page.locator("[data-salon], [data-client-project]")).toHaveCount(0);
  await page.goto("/vip/invite/" + "y".repeat(43));
  await expect(page.locator("[data-atelier-invite] input[name=password]")).toHaveCount(0);
  await ctx.close();
});

test("a stranger: every answer of the API of the space is closed", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL });
  const r = ctx.request;
  for (const path of ["/api/vip/atelier/me", "/api/vip/atelier/salon", "/api/vip/atelier/notifications", "/api/vip/atelier/catalogue", "/api/vip/atelier/inspiration", "/api/vip/atelier/projects/cm0000000000000000000000"]) {
    const res = await r.get(path);
    if (path.endsWith("/me")) expect(((await res.json()) as { state: string }).state, path).toBe("out");
    else expect(res.status(), path).toBe(401);
  }
  for (const [path, data] of [
    ["/api/vip/atelier/inspiration", { kind: "setting", ref: "halo-setting" }],
    ["/api/vip/atelier/inspiration/explore", { setting: "halo-setting", projectId: null }],
    ["/api/vip/atelier/inspiration/send", { projectId: null, note: "" }],
    ["/api/vip/atelier/notifications/read", {}],
  ] as const)
    expect((await r.post(path, { data })).status(), path).toBe(401);
  // An old link nobody has: « missing », never a client.
  const legacy = (await (await r.post("/api/vip/atelier/legacy", { data: { token: "z".repeat(32) } })).json()) as { state: string };
  expect(["missing", "wait"]).toContain(legacy.state);
  // The admin: nothing without its session.
  for (const path of ["/api/admin/atelier/inspirations", "/api/admin/atelier/demo"]) expect((await r.get(path)).status(), path).toBe(401);
  await ctx.close();
});

test("the site: The Private Atelier in The Bespoke Journey, « Beyond the Creation », « Client Access »", async ({ page }) => {
  test.skip(!process.env.ACCESS_TEST_TOKEN, "needs the test pass of the site");
  await page.goto("/process#private-atelier");
  await expect(page.locator("[data-faq='private-atelier'] summary")).toContainText(/The Private Atelier/i);
  await expect(page.locator("[data-private-atelier-lead]")).toHaveText("Your vision. Your creation. Every step of the journey.");
  await expect(page.locator("[data-private-step='payment']")).toHaveCount(0);
  await page.goto("/");
  await expect(page.locator("[data-home-beyond]")).toBeVisible();
  if (!test.info().project.name.startsWith("iphone")) await expect(page.locator("[data-client-access]")).toBeVisible();
  else await expect(page.locator("footer [data-vip-link]")).toBeVisible();
});
