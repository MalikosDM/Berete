import "dotenv/config";
import { expect, test, type BrowserContext, type Page } from "./fixtures";
import { admin, call, clientContext, type Admin } from "./support/atelier";
import { en } from "../src/i18n/atelier/en";
import { capturesDir } from "./support/captures";

// The tests of this file share the demo client of the admin (each one makes it and deletes it): one after the other, never side by side.
test.describe.configure({ mode: "default" });

// The client space in direction B (19/12/2026, chosen by Malik from the mock-ups ~/Site Yoni/04 Maquettes et visuels/03 Espace client/2026-12-19 - 3 directions (A, B, C)/
// direction-B/): on a commission the piece large in its panel (at least 60 % of the width of its zone), its settings behind one
// button « Customise »; the step, its name, its sentence and what remains to pay on one line under it; « We need from you » with
// one button; the ways to Design, Quotation & payment, the journal, Documents and History. One amount that remains, the same
// everywhere (the card of the quotation says « Amount after the design fee »). The conversation without the lines of events
// (they are in History); short, it rests at the foot near its field (no empty space above it); long, it scrolls inside, its field
// always in view. On a phone, the field « Write to Berete… » on the page opens the conversation full screen, the step recalled at
// its top. The Salon: « Welcome back », the latest message and its field beside the card of the commission. Computer (Chromium
// and WebKit), iPhone; silent. Local or online:
//   ATELIER_E2E=1 BASE_URL=http://localhost:3002 npx playwright test tests/espace-client1912.spec.ts --workers=1
test.skip(!process.env.ATELIER_E2E, "needs the server (ATELIER_E2E=1)");

const SHOTS = capturesDir("espace client", "tests 1912") + "/";
const isPhone = () => test.info().project.name.startsWith("iphone");
const tag = () => test.info().project.name;

type Demo = { email: string; password: string; projectId: string };

/** page.goto, once more if the page before it was still writing its address (« interrupted by another navigation »). */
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
async function inFirstScreen(page: Page, sel: string, what: string, overBar = isPhone()) {
  const box = await page.locator(sel).first().boundingBox();
  // On a phone, above the bar at its foot (its real top when it is drawn).
  const bar = overBar ? await page.locator("[data-tabs='bar']").first().boundingBox().catch(() => null) : null;
  const vh = bar ? bar.y : page.viewportSize()!.height;
  expect.soft(box, what + " drawn").not.toBeNull();
  if (!box) return;
  expect.soft(box.y, what + " under the top of the window").toBeGreaterThanOrEqual(0);
  expect.soft(Math.round(box.y + box.height), what + " inside the first screen (" + vh + ")").toBeLessThanOrEqual(vh + 1);
}

/** The share of the width of its zone the jewel takes (data-jewel-rect: left, top, right, bottom in the canvas's points). */
async function jewelShare(page: Page, scope: string): Promise<number> {
  return page.evaluate((s) => {
    const c = document.querySelector(s + " canvas[data-jewel-rect]");
    if (!c) return 0;
    const [l, , r] = (c.getAttribute("data-jewel-rect") || "").split(",").map(Number);
    return (r! - l!) / c.getBoundingClientRect().width;
  }, scope);
}

test("a commission: the piece large, « Customise », one amount that remains, History; no event in the conversation", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const { demo, ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    await go(c, "/vip/project/" + demo.projectId);
    await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
    await expect(c.locator("[data-stage] canvas[data-jewel-rect]")).toBeAttached({ timeout: 90_000 });

    // The bar of the space as a client sees it (online, without the pass of the site: its own bar), as in the mock-up B: the
    // monogram alone at the start, at the size of the site's; the name of the house in the middle of the bar from a tablet.
    const mark = c.locator("header [data-brand] img");
    await expect(mark, "the monogram alone").toHaveCount(1);
    const mb = (await mark.boundingBox())!;
    expect(mb.x, "the monogram at the left").toBeLessThan(isPhone() ? 40 : 80);
    expect(mb.height, "the monogram at the size of the site's").toBeGreaterThanOrEqual(40);
    if (!isPhone()) {
      const name = c.locator("header [data-wordmark]");
      await expect(name).toBeVisible();
      const nb = (await name.boundingBox())!;
      const vw = c.viewportSize()!.width;
      expect(Math.abs(nb.x + nb.width / 2 - vw / 2), "the name of the house in the middle of the bar").toBeLessThanOrEqual(4);
      expect(nb.x, "the name apart from the monogram").toBeGreaterThan(mb.x + mb.width + 40);
    }

    // The settings behind « Customise »: closed, the jewel alone, large (at least 60 % of the width of its zone).
    const open = c.locator("[data-customise-open]");
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(c.locator("[data-stage] [data-viewer-foot-row]")).toHaveCount(0);
    await expect.poll(() => jewelShare(c, "[data-stage]"), { timeout: 20_000, message: "the jewel at least 60 % of its zone" }).toBeGreaterThanOrEqual(0.6);
    expect(await c.locator("[data-client-project] canvas").count(), "one 3D on the page").toBe(1);
    // At rest the jewel is drawn at the pixels of the screen (an iPhone's three per point included), never fewer: its edges
    // smooth, never in steps; the same two seconds after a turn (the glide stops, the image builds again from zero).
    const sharp = () => c.evaluate(() => {
      const el = document.querySelector("[data-stage] canvas[data-jewel-rect]") as HTMLCanvasElement | null;
      if (!el || el.dataset.motion !== "still") return 0;
      const want = Math.max(1, Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(3.2e6 / Math.max(1, el.clientWidth * el.clientHeight))));
      return el.width / el.clientWidth / want;
    });
    await expect.poll(sharp, { timeout: 20_000, message: "at rest, the 3D at the pixels of the screen" }).toBeGreaterThanOrEqual(0.97);
    if (!isPhone()) {
      const cb = (await c.locator("[data-stage] canvas[data-jewel-rect]").boundingBox())!;
      await c.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
      await c.mouse.down();
      await c.mouse.move(cb.x + cb.width / 2 + 160, cb.y + cb.height / 2 + 20, { steps: 12 });
      await c.mouse.up();
      await c.waitForTimeout(2_000);
      expect(await sharp(), "two seconds after a turn, still and at the pixels of the screen").toBeGreaterThanOrEqual(0.97);
    }
    await shot(c, "01-commande");
    // Open: the views, the stones, the metals, « Save this view »; closed again: the jewel alone.
    await open.click();
    await expect(open).toHaveAttribute("aria-expanded", "true");
    await expect(c.locator("[data-stage] [data-viewer-foot-row]")).toBeVisible({ timeout: 30_000 });
    await expect(c.locator("[data-stage] [data-viewer-views] button")).toHaveCount(3);
    await expect(c.locator("[data-save-view]")).toBeVisible();
    const lines = await c.locator("[data-stage] [data-configurator-group]").evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      const t = (el.firstElementChild as HTMLElement).getBoundingClientRect();
      return { start: Math.round((el as HTMLElement).scrollLeft), left: r.left, right: r.right, titleLeft: t.width ? t.left : r.left, titleRight: t.width ? t.right : r.left, scrolls: el.scrollWidth > el.clientWidth + 1, more: (el as HTMLElement).dataset.more ?? "" };
    }));
    const vw = c.viewportSize()!.width;
    expect(lines.length, "the lines of choices").toBeGreaterThan(0);
    for (const r of lines) {
      expect(r.start, "the line of choices at its start").toBe(0);
      expect(r.left, "the line within the screen").toBeGreaterThanOrEqual(-1);
      expect(r.right, "the line within the screen").toBeLessThanOrEqual(vw + 1);
      expect(r.titleLeft, "its title whole at its start").toBeGreaterThanOrEqual(r.left - 1);
      expect(r.titleRight, "its title whole at its start").toBeLessThanOrEqual(r.right + 1);
      if (r.scrolls) expect(r.more, "a fade on the right shows it scrolls").toBe("right");
    }
    await shot(c, "02-personnaliser");
    await open.click();
    await expect(c.locator("[data-stage] [data-viewer-foot-row]")).toHaveCount(0);

    // The line of the step: « 6 / 10 Step », its name, its sentence; « We need from you » and its one button (the balance).
    const project = ((await (await ctx.request.get("/api/vip/atelier/projects/" + demo.projectId)).json()) as { project: { step: number } }).project;
    await expect(c.locator("[data-step-count]")).toContainText(String(project.step + 1));
    await expect(c.locator("[data-step-name]")).toHaveText(en.making.steps[project.step]!);
    await expect(c.locator("[data-commission-need] [data-needed-action='pay']")).toBeVisible();
    expect(await c.locator("[data-client-project] .btn-primary:visible").count(), "one full button on the page").toBe(1);
    if (!isPhone()) {
      // The ways to the rest of the page, History among them.
      for (const k of ["design", "payment", "journal", "documents", "history"]) await expect(c.locator("[data-commission-link='" + k + "']")).toBeVisible();
    }

    // One amount that remains, the same in the line of the step and in the summary of the payments; the quotation says « Amount
    // after the design fee », never a second « remaining ».
    const rail = (await c.locator("[data-remaining] bdi").first().textContent())?.trim();
    expect(rail, "an amount remains").toBeTruthy();
    await c.locator("#payment").scrollIntoViewIfNeeded();
    await expect(c.locator("[data-money-remaining]")).toHaveText(rail!);
    if (await c.locator("[data-quote-lines]").count()) {
      await expect(c.locator("[data-quote-after-fee]")).toBeVisible();
      await expect(c.locator("[data-quote-lines]")).not.toContainText(/remaining/i);
    }

    // History: what happened, newest first; the conversation holds the messages only.
    const rows = c.locator("#history [data-history-event]");
    expect(await rows.count()).toBeGreaterThan(0);
    await c.locator("#history").scrollIntoViewIfNeeded();
    await shot(c, "03-historique");
    if (isPhone()) {
      await c.locator("[data-bar='messages']").click();
      await expect(c.locator("[data-chat-screen]")).toBeVisible();
    } else if (!(await c.locator("[data-chat-dock]").count())) {
      await c.locator("[data-conversation-open]:visible").first().click();
    }
    const items = await c.locator("[data-conversation] [data-thread] > li").evaluateAll((els) => els.map((e) => (e.hasAttribute("data-message") ? "message" : e.hasAttribute("data-thread-day") ? "day" : e.hasAttribute("data-unread-divider") ? "new" : "other: " + e.textContent)));
    expect(items.filter((x) => x.startsWith("other")), "no line of event in the conversation").toEqual([]);
    expect(items.filter((x) => x === "message").length).toBeGreaterThan(0);

    // No long dash anywhere in what is read.
    await go(c, "/vip/project/" + demo.projectId);
    await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
    expect(await c.evaluate(() => /[—–]/.test(document.body.innerText)), "no long dash").toBe(false);
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("the conversation: short, it rests near its field; long, it scrolls inside; on a phone the field of the page opens it", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const { demo, ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    await go(c, "/vip/project/" + demo.projectId);
    await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
    if (isPhone()) {
      // The step, the action, then « Write to Berete… » on the page, above the bar.
      await inFirstScreen(c, "[data-needed-action]", "the button of the action");
      await inFirstScreen(c, "[data-chat-inline-field]", "the field to write to Berete");
      await c.locator("[data-chat-inline-field]").click();
      const screen = c.locator("[data-chat-screen]");
      await expect(screen).toBeVisible();
      // The step recalled at its top: its name and its ten segments.
      const reminder = screen.locator("[data-chat-reminder]");
      await expect(reminder).toBeVisible();
      const step = Number(await c.locator("[data-piece-panel] [data-commission-steps] [aria-current='step']").getAttribute("data-step"));
      await expect(reminder).toContainText(en.making.steps[step]!);
      await expect(reminder.locator("[data-step]")).toHaveCount(10);
      // The field ready to write, its send button the champagne of the screen (the action of the page is behind the conversation).
      await expect(screen.locator("[data-composer-body]")).toBeFocused();
      await expect(screen.locator("[data-send='champagne']")).toBeVisible();
      await inFirstScreen(c, "[data-chat-screen] [data-composer-body]", "the field", false);
      await shot(c, "04-messagerie");
    } else {
      // A computer: the dock beside the piece, as high as the column at its left down to « We need from you » (never higher than
      // the screen); a short thread rests at its foot, near its field.
      const dock = c.locator("[data-chat-dock]");
      await expect(dock).toBeVisible();
      await c.evaluate(() => window.scrollTo(0, 0));
      const m = await dock.evaluate((d) => {
        const main = document.querySelector("[data-commission-main]")!.getBoundingClientRect();
        const need = (document.querySelector("[data-commission-need]") ?? document.querySelector("[data-piece-panel]"))!.getBoundingClientRect();
        const r = d.getBoundingClientRect();
        const s = d.querySelector("[data-thread-scroll]")!.getBoundingClientRect();
        const items = d.querySelectorAll("[data-thread] > li");
        return { top: r.top - main.top, height: r.height, column: need.bottom - main.top, max: window.innerHeight - 100, foot: Math.round(s.bottom - items[items.length - 1]!.getBoundingClientRect().bottom) };
      });
      expect(Math.abs(m.top), "the dock at the top of the column").toBeLessThanOrEqual(3);
      expect(Math.abs(m.height - Math.min(m.column, m.max)), "the dock as high as the column down to « We need from you »").toBeLessThanOrEqual(3);
      expect(m.foot, "a short thread at the foot, near its field").toBeLessThanOrEqual(24);
      // In view down the page, beside the parts under the piece.
      await c.locator("#history").scrollIntoViewIfNeeded();
      await c.waitForTimeout(300);
      const seen = await dock.evaluate((d) => { const r = d.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, vh: window.innerHeight }; });
      expect(seen.top, "the dock in view down the page").toBeGreaterThanOrEqual(0);
      expect(seen.bottom, "the dock in view down the page").toBeLessThanOrEqual(seen.vh + 1);
      await c.evaluate(() => window.scrollTo(0, 0));
      // The send button quiet: the one champagne of the screen is the action of the page.
      await expect(dock.locator("[data-send='quiet']")).toBeVisible();
      await inFirstScreen(c, "[data-chat-dock] [data-composer-body]", "the field of the message");
      await shot(c, "04-conversation-courte");

      // A tablet (1024 × 768): the panel at the foot of the screen, its head right above a short thread (no empty space).
      const wide = c.viewportSize()!;
      await c.setViewportSize({ width: 1024, height: 768 });
      await go(c, "/vip/project/" + demo.projectId);
      await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
      await c.locator("[data-conversation-open]:visible").first().click();
      const panel = c.locator("[data-chat-panel]");
      await expect(panel).toBeVisible();
      await c.waitForTimeout(600);
      const t = await panel.evaluate((p) => {
        const r = p.getBoundingClientRect();
        const s = p.querySelector("[data-thread-scroll]")!.getBoundingClientRect();
        const first = p.querySelector("[data-thread] > li")!.getBoundingClientRect();
        return { bottom: r.bottom, vh: window.innerHeight, gap: Math.round(first.top - s.top) };
      });
      expect(Math.abs(t.bottom - t.vh), "the panel at the foot of the screen").toBeLessThanOrEqual(1);
      expect(t.gap, "no empty space above a short conversation").toBeLessThanOrEqual(40);
      await shot(c, "04-conversation-tablette");
      await c.setViewportSize(wide);
      await go(c, "/vip/project/" + demo.projectId);
      await expect(dock).toBeVisible({ timeout: 20_000 });

      // A long thread: it scrolls inside the panel, the head and the field still in view, the panel within the screen.
      for (let i = 1; i <= 16; i++) await call(a, "POST", "/api/admin/atelier/projects/" + demo.projectId + "/messages", { body: "DEMO · Message " + i + " of a long conversation." });
      await c.reload();
      await expect(dock.locator("[data-message]").last()).toContainText("Message 16", { timeout: 20_000 });
      const fit = await dock.evaluate((d) => {
        const s = d.querySelector("[data-thread-scroll]") as HTMLElement;
        return { scrolls: s.scrollHeight > s.clientHeight + 2, bottom: d.getBoundingClientRect().bottom, vh: window.innerHeight };
      });
      expect(fit.scrolls, "the long thread scrolls inside").toBe(true);
      expect(fit.bottom, "the panel within the screen").toBeLessThanOrEqual(fit.vh + 1);
      await inFirstScreen(c, "[data-chat-dock] [data-composer-body]", "the field of the message");
      await expect(dock.locator("[data-conversation-title]")).toBeInViewport();
      await shot(c, "05-conversation-longue");
    }
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("the Salon: « Welcome back », the latest message and its field, the card of the commission and its action", async ({ browser, request }) => {
  test.setTimeout(3 * 60_000);
  const a = await admin(request);
  const { demo, ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    await go(c, "/vip");
    await expect(c.locator("[data-salon-welcome]")).toBeVisible({ timeout: 20_000 });
    const card = c.locator("[data-salon-card='" + demo.projectId + "']");
    await expect(card).toBeVisible();
    await expect(card.locator("[data-commission-steps] [data-step]")).toHaveCount(10);
    await expect(card.locator("[data-salon-next] [data-salon-action]")).toBeVisible();
    // The latest message of the house and the field to answer it.
    const talk = c.locator("[data-salon-message='" + demo.projectId + "']");
    await expect(talk.locator("[data-salon-last]")).not.toBeEmpty();
    await expect(talk.locator("[data-composer-body]")).toBeVisible();
    await inFirstScreen(c, "[data-salon-welcome]", "the welcome", false);
    await inFirstScreen(c, "[data-salon-card] [data-salon-action]", "the action of the card", false);
    await inFirstScreen(c, "[data-salon-message] [data-composer-body]", "the field", false);
    if (!isPhone()) {
      // The four rooms: plain words of 16 px.
      const size = await c.locator("[data-space-nav] a").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
      expect(size).toBeGreaterThanOrEqual(16);
      await expect(talk.locator("[data-salon-reply]")).toBeVisible();
      await expect.poll(() => jewelShare(c, "[data-salon-visual]"), { timeout: 60_000 }).toBeGreaterThanOrEqual(0.6);
    }
    expect(await c.evaluate(() => /[—–]/.test(document.body.innerText)), "no long dash").toBe(false);
    await shot(c, "06-salon");
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});
