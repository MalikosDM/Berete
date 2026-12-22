import "dotenv/config";
import { expect, test, type BrowserContext, type Page } from "./fixtures";
import { admin, call, clientContext, readyModel, signedClient, type Admin } from "./support/atelier";
import { en } from "../src/i18n/atelier/en";
import { columnsOf, statusOf, stateOf } from "../src/lib/commission";
import type { Project } from "../src/lib/atelier";
import { capturesDir } from "./support/captures";

// The tests of this file share the demo client of the admin (each one makes it and deletes it): one after the other, never side by side.
test.describe.configure({ mode: "default" });

// The client space of The Private Atelier redone (18/12/2026): a commission read in one look. Its sentence (where the piece is,
// then what comes next) is the one the page computes from the commission; its ten steps; three columns « Done », « Next »,
// « We need from you » (the action and its button); the conversation in view on a computer, in a panel on a tablet, full screen
// on a phone, its field above the keyboard. Only one 3D on the page, and on a slow connection the sentence and the steps come
// before it. No frame of one pixel anywhere in the space. The Salon (his first name, the card of each commission, none = the
// invitation by WhatsApp), the empty Documents, the empty Inspiration Board (six real pieces of the house), the technique of a
// commission linked to its sheet, the note of the house on a step. Computer (Chromium 1440 × 900 and 1280 × 800), Safari
// (WebKit 1280 × 800), iPhone; silent. Local or online:
//   ATELIER_E2E=1 BASE_URL=http://localhost:3002 npx playwright test tests/espace-client1812.spec.ts --workers=1
test.skip(!process.env.ATELIER_E2E, "needs the server (ATELIER_E2E=1)");

const SHOTS = capturesDir("espace client", "tests 1812") + "/";
const isPhone = () => test.info().project.name.startsWith("iphone");
const tag = () => test.info().project.name;
const stamp = Date.now().toString(36);

type Demo = { email: string; password: string; projectId: string; piece: string };

/** page.goto, once more if the page before it was still writing its address (React Router marks its place in the history as the
 * page starts: online it can fall at the very moment of the next goto, « interrupted by another navigation »). */
async function go(page: Page, url: string) {
  try {
    await page.goto(url);
  } catch (e) {
    if (!/interrupted by another navigation|Frame load interrupted/.test(String(e))) throw e;
    await page.waitForLoadState("load");
    await page.goto(url);
  }
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: SHOTS + name + "-" + tag() + ".jpg", type: "jpeg", quality: 70 });
}

/** The demo client of the admin, signed in in his own browser (its password lives only here, never written). */
async function demoClient(a: Admin, browser: import("@playwright/test").Browser): Promise<{ demo: Demo; ctx: BrowserContext }> {
  const demo = await call<Demo>(a, "POST", "/api/admin/atelier/demo");
  const ctx = await clientContext(browser, isPhone());
  const r = await ctx.request.post("/api/vip/atelier/signin", { data: { email: demo.email, password: demo.password } });
  expect(((await r.json()) as { state: string }).state, "demo sign-in").toBe("ok");
  return { demo, ctx };
}

/** Wholly inside the first screen (on a phone, above the bar at its foot), without a scroll. */
async function inFirstScreen(page: Page, sel: string, what: string) {
  const box = await page.locator(sel).first().boundingBox();
  // On a phone, above the bar at its foot (its real top when it is drawn).
  const bar = isPhone() ? await page.locator("[data-tabs='bar']").first().boundingBox() : null;
  const vh = bar ? bar.y : page.viewportSize()!.height - (isPhone() ? 84 : 0);
  expect.soft(box, what + " drawn").not.toBeNull();
  if (!box) return;
  expect.soft(box.y, what + " under the top of the window").toBeGreaterThanOrEqual(0);
  expect.soft(Math.round(box.y + box.height), what + " inside the first screen (" + vh + ")").toBeLessThanOrEqual(vh + 1);
}

/** Every frame of one pixel seen in the space (a border of 0.5 to 1.5 px, visible): the house draws none. */
async function thinFrames(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const alpha = (c: string) => {
      const m = /rgba?\(([^)]+)\)/.exec(c);
      if (!m) return 0;
      const p = m[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
      return p.length > 3 ? p[3]! : 1;
    };
    for (const el of document.querySelectorAll("[data-space-shell] *, [data-space-portal] *")) {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 16) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      let hidden = false;
      for (let e: Element | null = el; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.05) hidden = true;
      if (hidden) continue;
      // An underline of a word (a link, a tab) is a line, not a frame: only sides that close a shape count (two or more).
      const sides = (["Top", "Right", "Bottom", "Left"] as const).filter((s) => {
        const w = parseFloat(cs.getPropertyValue("border-" + s.toLowerCase() + "-width"));
        return w >= 0.5 && w <= 1.5 && cs.getPropertyValue("border-" + s.toLowerCase() + "-style") !== "none" && alpha(cs.getPropertyValue("border-" + s.toLowerCase() + "-color")) > 0.06;
      });
      if (sides.length >= 2) out.push(el.tagName.toLowerCase() + "[" + Array.from(el.attributes).filter((x) => x.name.startsWith("data-")).map((x) => x.name).join(",") + "] " + String(el.className).slice(0, 60));
      if (out.length > 8) break;
    }
    return out;
  });
}

test("a commission in one look: its sentence, its steps, what is expected, the conversation; one 3D; no frame of one pixel", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const { demo, ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    // A slow connection: the jewel's file held back 2.5 s; the sentence and the steps are drawn before it arrives.
    let held = 0;
    await c.route(/\.(glb|gltf)(\.gz)?(\?|$)|\/models\/[^/]+\/file/, async (route) => {
      held++;
      await new Promise((r) => setTimeout(r, 2500));
      await route.continue();
    });
    await go(c, "/vip/project/" + demo.projectId);
    await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
    await expect(c.locator("[data-commission-steps] [data-step]")).toHaveCount(10);
    const before = await c.locator("[data-stage] canvas[data-berete-engine]").count();
    if (held) expect(before, "the sentence and the steps before the 3D").toBe(0);

    // The sentence is the one computed from the commission (its words in English).
    const read = await ctx.request.get("/api/vip/atelier/projects/" + demo.projectId);
    const project = ((await read.json()) as { project: Project }).project;
    const state = stateOf(project);
    await expect(c.locator("[data-commission-status]")).toHaveText(statusOf(state, en.commission));
    // The step in progress, marked for a reader too.
    await expect(c.locator("[data-commission-steps] [aria-current='step']")).toHaveAttribute("data-step", String(project.step));
    // Direction B (19/12/2026): the name of the step and « 6 / 10 », what remains to pay (once), « We need from you » and its one
    // button; what is done goes to History (no event line in the conversation).
    await expect(c.locator("[data-step-name]")).toHaveText(en.making.steps[project.step]!);
    await expect(c.locator("[data-step-count]")).toContainText(String(project.step + 1));
    const need = c.locator("[data-commission-need]");
    await expect(need).toHaveAttribute("data-has", "true");
    await expect(need.locator("[data-needed-action='pay']")).toBeVisible();
    await expect(c.locator("[data-remaining]")).toHaveCount(1);
    expect(await c.locator("[data-history-event]").count()).toBeGreaterThan(0);

    // In one look, without a click or a scroll.
    await c.waitForTimeout(800);
    await inFirstScreen(c, "[data-commission-status]", "the sentence");
    await inFirstScreen(c, "[data-commission-steps] [aria-current='step']", "the step in progress");
    if (isPhone()) {
      // A phone: the 3D, the sentence, the steps, the action, then the field to write to Berete, all above the bar.
      await inFirstScreen(c, "[data-stage] [data-client-3d]", "the 3D");
      await inFirstScreen(c, "[data-needed-action]", "the button of the action");
      await inFirstScreen(c, "[data-chat-inline-field]", "the field to write to Berete");
      await expect(c.locator("[data-tabs='bar'] [data-bar]")).toHaveCount(4);
    } else if (c.viewportSize()!.height >= 880) {
      await inFirstScreen(c, "[data-step-name]", "the name of the step");
      await inFirstScreen(c, "[data-needed-action]", "the button of the action");
      await inFirstScreen(c, "[data-commission-links]", "the ways to the rest of the page");
    }
    if (!isPhone()) await inFirstScreen(c, "[data-chat-dock] [data-composer-body]", "the field of the message");
    await shot(c, "01-commande");

    // One 3D, once arrived.
    await expect(c.locator("[data-stage] canvas[data-berete-engine]")).toHaveCount(1, { timeout: 90_000 });
    expect(await c.locator("[data-client-project] canvas").count(), "one 3D on the page").toBe(1);
    // The 3D without a frame: no box behind the jewel.
    const frameBg = await c.locator("[data-stage] [data-viewer-frame]").first().evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(frameBg).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);

    // No frame of one pixel, from the top of the page to its end.
    const thin = new Set<string>();
    const height = await c.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 700) {
      await c.evaluate((top) => window.scrollTo(0, top), y);
      await c.waitForTimeout(150);
      for (const t of await thinFrames(c)) thin.add(t);
    }
    expect([...thin], "frames of one pixel").toEqual([]);
    for (const path of ["/vip", "/vip/from-the-atelier", "/vip/inspiration", "/vip/art-of-setting"]) {
      await go(c, path);
      await c.waitForTimeout(1200);
      expect(await thinFrames(c), path + ": frames of one pixel").toEqual([]);
    }
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("the conversation: in view on a computer, a panel on a tablet, full screen on a phone with its field above the keyboard", async ({ browser, request }) => {
  test.setTimeout(3 * 60_000);
  const a = await admin(request);
  const { demo, ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    await go(c, "/vip/project/" + demo.projectId);
    await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
    // No WhatsApp bubble over a commission: WhatsApp is in the head of its conversation.
    await expect(c.locator("[data-whatsapp-float]")).toHaveCount(0);
    if (isPhone()) {
      // The bar: Messages with its count; the conversation full screen, the field always above the keyboard.
      await c.locator("[data-bar='messages']").click();
      const screen = c.locator("[data-chat-screen]");
      await expect(screen).toBeVisible();
      await expect(screen.locator("[data-conversation-whatsapp]")).toBeVisible();
      await expect(screen.locator("[data-chat-reminder]")).toBeVisible();
      await expect(screen.locator("[data-quick-reply]").first()).toBeVisible();
      const field = screen.locator("[data-composer-body]");
      await field.click();
      await field.fill("Could we see the stones once set?");
      // The keyboard open (the visible part of the window shortened): the screen follows it, the field stays in view.
      const full = c.viewportSize()!;
      await c.setViewportSize({ width: full.width, height: 470 });
      await c.waitForTimeout(500);
      const fit = await c.evaluate(() => {
        const vv = window.visualViewport!;
        const s = document.querySelector("[data-chat-screen]")!.getBoundingClientRect();
        const f = document.querySelector("[data-chat-screen] [data-composer-body]")!.getBoundingClientRect();
        return { vv: vv.height, screenBottom: s.bottom, fieldBottom: f.bottom, fieldTop: f.top };
      });
      expect(fit.fieldTop).toBeGreaterThanOrEqual(0);
      expect(fit.fieldBottom, "the field above the keyboard").toBeLessThanOrEqual(fit.vv + 1);
      expect(Math.abs(fit.screenBottom - fit.vv), "the conversation as high as what is seen").toBeLessThanOrEqual(2);
      await shot(c, "02-messages-clavier");
      await c.setViewportSize(full);
      await c.locator("[data-conversation-close]").first().click();
      await expect(screen).toHaveCount(0);
      await expect(field).toHaveCount(0);
    } else {
      // A computer: in view, its field, WhatsApp, quick replies.
      const dock = c.locator("[data-chat-dock]");
      await expect(dock.locator("[data-composer-body]")).toBeVisible();
      await expect(dock.locator("[data-conversation-whatsapp]")).toBeVisible();
      await expect(dock.locator("[data-quick-reply]").first()).toBeVisible();
      // A tablet (820 and 1024 wide): a button with its count at the end of the title line; the panel slides from the side,
      // Escape closes it.
      for (const size of [{ width: 820, height: 1180 }, { width: 1024, height: 768 }]) {
        await c.setViewportSize(size);
        await c.evaluate(() => window.scrollTo(0, 0));
        await c.waitForTimeout(400);
        await expect(c.locator("[data-chat-dock]")).toHaveCount(0);
        const open = c.locator("[data-conversation-open]:visible").first();
        await expect(open).toBeVisible();
        await open.click();
        const panel = c.locator("[data-chat-panel][data-open='true']");
        await expect(panel).toBeVisible();
        await expect(panel.locator("[data-composer-body]")).toBeVisible();
        const box = (await panel.boundingBox())!;
        expect(Math.round(box.x + box.width), "the panel against the right side").toBeGreaterThanOrEqual(size.width - 2);
        await shot(c, "02-panneau-" + size.width);
        await c.keyboard.press("Escape");
        await expect(c.locator("[data-chat-panel][data-open='true']")).toHaveCount(0);
        // Its button follows the page once the title line has left the screen.
        await c.evaluate(() => window.scrollTo(0, 900));
        await c.waitForTimeout(500);
        await expect(c.locator("[data-conversation-open='float']")).toBeInViewport();
      }
    }
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("the Salon, the empty rooms, the technique of a commission and the note of the house on a step", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const email = "salon-" + stamp + "-" + tag() + "@example.com";
  const { id: clientId, ctx } = await signedClient(a, browser, isPhone(), "Ines Salon " + stamp, email, "Atelier-" + stamp + "-Secure9");
  try {
    const c = await ctx.newPage();
    // No commission yet: his first name, and an invitation to begin by WhatsApp.
    await go(c, "/vip");
    await expect(c.locator("[data-salon-welcome]")).toContainText("Ines");
    await expect(c.locator("[data-salon-begin]")).toBeVisible();
    expect(await c.locator("[data-salon-start]").getAttribute("href")).toMatch(/^https:\/\/wa\.me\/971585930211\?text=/);
    await shot(c, "03-salon-vide");

    // The Inspiration Board empty: six real pieces of the house to save, each leading to its page.
    await go(c, "/vip/inspiration");
    await expect(c.locator("[data-board-empty]")).toBeVisible({ timeout: 20_000 });
    const ideas = c.locator("[data-board-suggestion]");
    await expect(ideas).toHaveCount(6);
    for (const s of await ideas.all()) {
      await expect(s.locator("img").first()).toBeVisible();
      expect(await s.locator("a").first().getAttribute("href")).toMatch(/^\/vip\/from-the-atelier\/[a-z0-9-]+$/);
    }
    await shot(c, "04-inspiration-vide");

    // A commission: its card in the Salon (its sentence, its ten points, the action waiting for him).
    const model = await readyModel(a);
    const p = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects", { clientId, title: "Salon Ring " + stamp, designFeeCents: 100000, designFeePaidAt: "2026-11-20", designFeeMethod: "Bank transfer" });
    const v = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects/" + p.id + "/versions", { modelId: model, changes: "First design." });
    await call(a, "POST", "/api/admin/atelier/projects/" + p.id + "/versions/" + v.id + "/publish");
    await go(c, "/vip");
    const card = c.locator("[data-salon-card='" + p.id + "']");
    await expect(card).toBeVisible({ timeout: 20_000 });
    await expect(card.locator(isPhone() ? "[data-salon-step]" : "[data-commission-status]")).not.toBeEmpty();
    await expect(card.locator("[data-commission-steps] [data-step]")).toHaveCount(10);
    await expect(card.locator("[data-salon-next='approve'] [data-salon-action]")).toBeVisible();
    // One commission: beside the welcome and its message on a computer (direction B), the whole width on a phone.
    const wide = await card.evaluate((e) => e.getBoundingClientRect().width / document.documentElement.clientWidth);
    expect(wide).toBeGreaterThan(isPhone() ? 0.85 : 0.45);
    await expect(c.locator("[data-salon-doors] [data-salon-door]").first()).toBeVisible();
    await shot(c, "05-salon");

    // Documents: nothing yet, said calmly.
    await go(c, "/vip/project/" + p.id + "/documents");
    await expect(c.locator("[data-documents-empty]")).toBeInViewport({ timeout: 10_000 });

    // The note of the house on the next step: under the sentence of the step; its technique linked to its sheet.
    await go(c, "/vip/project/" + p.id);
    await expect(c.locator("[data-next-step]")).toHaveCount(0);
    const fresh = ((await (await ctx.request.get("/api/vip/atelier/projects/" + p.id)).json()) as { project: Project }).project;
    const nextStep = columnsOf(stateOf(fresh), en.commission, en.making.steps, { money: () => "", day: () => "" }).next!.step;
    await call(a, "PUT", "/api/admin/atelier/projects/" + p.id + "/steps/" + nextStep + "/note", { note: "Your stones will be held in a Claw Setting, by hand." });
    await go(c, "/vip/project/" + p.id);
    await expect(c.locator("[data-next-step='" + nextStep + "'] [data-next-text]")).toContainText("Claw Setting");
    const link = c.locator("[data-commission-setting]").first();
    await expect(link).toBeVisible();
    expect(await link.getAttribute("href")).toMatch(/^\/vip\/art-of-setting\/[a-z0-9-]+$/);
    await link.click();
    await expect(c.locator("[data-setting-macro]")).toBeVisible({ timeout: 20_000 });
    // Back to the sentence of the house once the note is removed.
    await call(a, "PUT", "/api/admin/atelier/projects/" + p.id + "/steps/" + nextStep + "/note", { note: "" });
    await go(c, "/vip/project/" + p.id);
    await expect(c.locator("[data-commission-status]")).toBeVisible();
    await expect(c.locator("[data-next-step]")).toHaveCount(0);
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/clients/" + clientId).catch(() => undefined);
  }
});
