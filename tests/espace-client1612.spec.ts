import "dotenv/config";
import { expect, test, type BrowserContext, type Page } from "./fixtures";
import { admin, call, clientContext, type Admin } from "./support/atelier";
import { capturesDir } from "./support/captures";

// The client space of The Private Atelier, lighter (16/12/2026, after the captures of 15/12): read and handled at first sight.
// On every screen of the client (the door, the Salon, each tab of a commission, The Art of Setting, From the Atelier, the
// Inspiration Board, the security): nothing wider than the screen (360 to 2560 px), one full rose-gold button at most, nothing
// decorative behind a field; on the iPhone every bar on one line and the useful content in the first third of the screen. The
// card of the commission whole in the first screen of a computer (1280 × 800 and 1440 × 900). The 3D of the client: no
// background, no lighting to choose. The filters of From the Atelier: wrapped on a computer, one scrolling row on a phone,
// « Clear filters ». The macro of a technique whole in its frame. The admin's preview: the real space, read only.
// Computer (Chromium 1440 × 900 and 1280 × 800), Safari (WebKit 1280 × 800) and iPhone, silent. The demo client of the admin
// (its password lives only in this test, never written). Local or online:
//   ATELIER_E2E=1 BASE_URL=http://localhost:3002 npx playwright test tests/espace-client1612.spec.ts --workers=1
test.skip(!process.env.ATELIER_E2E, "needs the server (ATELIER_E2E=1)");
// One after the other (--workers=1): each test makes the demo client of the admin and deletes it.

const SHOTS = capturesDir("espace client", "tests 1612") + "/";
const isPhone = () => test.info().project.name.startsWith("iphone");
const tag = () => test.info().project.name;

type Demo = { email: string; password: string; projectId: string; piece: string };

/** page.goto, once more if the page before it was still writing its address (React Router marks its place in the history as the
 * page starts: on an iPhone online it can fall at the very moment of the next goto, « interrupted by another navigation »). */
async function go(page: Page, url: string) {
  try {
    await page.goto(url);
  } catch (e) {
    if (!String(e).includes("interrupted by another navigation")) throw e;
    await page.waitForLoadState("load");
    await page.goto(url);
  }
}

/** A click where a person's mouse lands: the middle of what is seen of the element (also inside the admin's scaled preview). */
async function clickSeen(page: Page, target: import("@playwright/test").Locator) {
  await target.scrollIntoViewIfNeeded();
  let b = await target.boundingBox();
  expect(b, "seen").not.toBeNull();
  // The bars of the admin stay at the top (on two lines in a narrow window): the target brought to the middle of the screen,
  // never under them.
  const vh = page.viewportSize()!.height;
  await page.evaluate((dy) => window.scrollBy(0, dy), b!.y + b!.height / 2 - vh / 2);
  await page.waitForTimeout(200);
  b = await target.boundingBox();
  await page.mouse.click(b!.x + b!.width / 2, b!.y + b!.height / 2);
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: SHOTS + name + "-" + tag() + ".jpg", type: "jpeg", quality: 70 });
}

/** The demo client signed in, in his own browser (no private access to the site: online he sees what a client sees). */
async function demoClient(a: Admin, browser: import("@playwright/test").Browser): Promise<{ demo: Demo; ctx: BrowserContext }> {
  const demo = await call<Demo>(a, "POST", "/api/admin/atelier/demo");
  const ctx = await clientContext(browser, isPhone());
  const r = await ctx.request.post("/api/vip/atelier/signin", { data: { email: demo.email, password: demo.password } });
  expect(((await r.json()) as { state: string }).state, "demo sign-in").toBe("ok");
  return { demo, ctx };
}

/** Everything measured on one screen of the client, in the page. */
type Audit = {
  wide: string[];
  filled: string[];
  behind: string[];
  lines: string[];
  useful: number | null;
};

async function audit(page: Page, useful?: string): Promise<Audit> {
  return page.evaluate((usefulSel) => {
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      for (let e: Element | null = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.03) return false;
      }
      return true;
    };
    const name = (el: Element) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "[" + (Array.from(el.attributes).filter((x) => x.name.startsWith("data-")).map((x) => x.name).join(",") || String(el.className).slice(0, 50)) + "] " + (el.textContent ?? "").trim().slice(0, 40);

    // 1. Nothing wider than the screen.
    const w = document.documentElement.clientWidth;
    const wide: string[] = [];
    if (document.documentElement.scrollWidth > w + 1) {
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        let clipped = false;
        for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) if (getComputedStyle(up).overflowX !== "visible") clipped = true;
        if (!clipped && r.width > 0 && r.right > w + 1 && getComputedStyle(el).position !== "fixed") wide.push(name(el) + " → " + Math.round(r.right));
        if (wide.length > 5) break;
      }
      if (wide.length === 0) wide.push("scrollWidth " + document.documentElement.scrollWidth + " > " + w);
    }

    // 2. One full rose-gold button at most (an action: not a swatch, a tab or a step).
    const PALETTE = [
      [240, 199, 181],
      [232, 180, 160],
      [183, 110, 121],
      [168, 102, 90],
      [156, 91, 79],
      [132, 73, 63],
    ];
    const rose = (css: string) => {
      for (const m of css.matchAll(/rgba?\(([^)]+)\)/g)) {
        const p = m[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
        const [r = 0, g = 0, b = 0] = p;
        const a = p.length > 3 ? p[3]! : 1;
        if (a >= 0.5 && PALETTE.some(([R, G, B]) => Math.hypot(r - R!, g - G!, b - B!) < 48)) return true;
      }
      return false;
    };
    const filled: string[] = [];
    for (const el of document.querySelectorAll("a, button, label, [role=button]")) {
      if (el.closest("[role=radio], [role=tab], [role=switch], [data-empty]") || !visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 64 || r.height < 24) continue;
      const cs = getComputedStyle(el);
      if (rose(cs.backgroundImage) || rose(cs.backgroundColor)) filled.push(name(el));
    }

    // 3. Nothing decorative over or under a field (the monogram, an image, a drawing).
    const behind: string[] = [];
    const fields = Array.from(document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), textarea, select")).filter(visible);
    const decor = Array.from(document.querySelectorAll("#bj-intro, [data-door-mark], .mono, img, svg, canvas, video, [style*='mask-image']")).filter((d) => !d.closest("button, a, label, [data-viewer], [data-client-3d]") && visible(d));
    for (const f of fields) {
      const fr = f.getBoundingClientRect();
      for (const d of decor) {
        if (d.contains(f) || f.contains(d)) continue;
        const r = d.getBoundingClientRect();
        const x = Math.min(fr.right, r.right) - Math.max(fr.left, r.left);
        const y = Math.min(fr.bottom, r.bottom) - Math.max(fr.top, r.top);
        if (x > 2 && y > 2) behind.push(name(d) + " ⟂ " + name(f));
      }
    }

    // 4. The bars on one line: every item at the same height.
    const lines: string[] = [];
    for (const row of document.querySelectorAll("[data-space-nav], [data-space-header], [data-crumb-row], [data-breadcrumb], [data-tabs='bar'], [data-filter-row]")) {
      if (!visible(row)) continue;
      const items = Array.from(row.children).filter(visible);
      const tops = items.map((i) => Math.round(i.getBoundingClientRect().top + i.getBoundingClientRect().height / 2));
      if (tops.length > 1 && Math.max(...tops) - Math.min(...tops) > 4) lines.push(name(row) + " " + tops.join("/"));
    }

    // 5. Where the useful content begins.
    const u = usefulSel ? Array.from(document.querySelectorAll(usefulSel)).find(visible) : null;
    return { wide, filled, behind, lines, useful: u ? Math.round(u.getBoundingClientRect().top + window.scrollY) : null };
  }, useful ?? null);
}

/** The checks of one screen; `useful`: where its content begins (in the first third of an iPhone). */
async function check(page: Page, where: string, useful?: string) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const a = await audit(page, useful);
  expect.soft(a.wide, where + ": wider than the screen").toEqual([]);
  expect.soft(a.filled.length, where + ": full rose-gold buttons " + a.filled.join(" | ")).toBeLessThanOrEqual(1);
  expect.soft(a.behind, where + ": decoration on a field").toEqual([]);
  if (isPhone()) {
    expect.soft(a.lines, where + ": a bar on more than one line").toEqual([]);
    if (useful) {
      expect.soft(a.useful, where + ": " + useful).not.toBeNull();
      expect.soft(a.useful!, where + ": useful content at " + a.useful + " px").toBeLessThan(page.viewportSize()!.height / 3);
    }
    expect.soft(await underBubble(page), where + ": under the WhatsApp bubble").toEqual([]);
  }
}

/**
 * The WhatsApp bubble of a phone never over a text, a button, a field, a picture or the 3D (16/12/2026), the page read from its
 * top to its end (a stop every half screen). What is seen of each thing: its box cut by the screen, by a parent that clips it,
 * and by the band of black at the foot where the bubble rests (data-wa-dock: solid from 15 % of its height). Returns what was
 * covered (« name @ scroll »), and ends back at the top of the page.
 */
async function underBubble(page: Page): Promise<string[]> {
  const found = await page.evaluate(async () => {
    const out: string[] = [];
    const bubble = document.querySelector<HTMLElement>("[data-whatsapp-float]");
    const shown = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      const cs = getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden";
    };
    if (!bubble || !shown(bubble)) return out;
    const name = (el: Element) => {
      const d = Array.from(el.attributes).find((x) => x.name.startsWith("data-"));
      const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32);
      return el.tagName.toLowerCase() + (d ? "[" + d.name + "]" : "") + (text ? " « " + text + " »" : "");
    };
    // The box of an element as seen: cut by every parent that clips (overflow other than visible).
    const seen = (el: Element, r: DOMRect | { left: number; top: number; right: number; bottom: number }) => {
      let { left, top, right, bottom } = r;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
          const q = p.getBoundingClientRect();
          left = Math.max(left, q.left);
          right = Math.min(right, q.right);
          top = Math.max(top, q.top);
          bottom = Math.min(bottom, q.bottom);
        }
        if (Number(cs.opacity) === 0) return null;
      }
      return { left, top, right, bottom };
    };
    const end = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const stops = new Set<number>([0, end]);
    for (let y = 0; y < end; y += Math.round(innerHeight / 2)) stops.add(y);
    for (const y of Array.from(stops).sort((a, b) => a - b).slice(0, 40)) {
      window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      await new Promise((r) => setTimeout(r, 120));
      const b = bubble.getBoundingClientRect();
      const dock = document.querySelector("[data-wa-dock]");
      let floor = innerHeight;
      if (dock && shown(dock)) {
        const d = dock.getBoundingClientRect();
        floor = d.top + d.height * 0.15;
      }
      const things: [Element, DOMRect][] = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const el = n.parentElement;
        if (!el || !(n.textContent ?? "").trim() || el.closest("[data-whatsapp-float], [data-wa-dock], script, style, noscript, [aria-hidden='true'], .sr-only")) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of Array.from(range.getClientRects())) things.push([el, r]);
      }
      for (const el of document.querySelectorAll("a, button, input, select, textarea, [role=button], img, canvas, video, [data-client-3d]")) {
        if (el.closest("[data-whatsapp-float], [aria-hidden='true']") || !shown(el)) continue;
        things.push([el, el.getBoundingClientRect()]);
      }
      for (const [el, r] of things) {
        const s = seen(el, r);
        if (!s) continue;
        const top = Math.max(s.top, 0), bottom = Math.min(s.bottom, floor);
        const left = Math.max(s.left, 0), right = Math.min(s.right, innerWidth);
        if (bottom - top < 1 || right - left < 1) continue;
        const x = Math.min(right, b.right) - Math.max(left, b.left);
        const yy = Math.min(bottom, b.bottom) - Math.max(top, b.top);
        if (x > 1 && yy > 1) out.push(name(el) + " @ " + Math.round(scrollY));
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return Array.from(new Set(out));
  });
  await page.waitForTimeout(300);
  return found;
}

test("the door: the monogram small above the title, SIGN IN grey until written, then full; « I have an access code »", async ({ browser }) => {
  test.setTimeout(90_000);
  const ctx = await clientContext(browser, isPhone());
  const page = await ctx.newPage();
  await go(page, "/vip");
  // Online a device without the private access gets the door of the server (#signin); on the Mac the door of the space.
  const form = page.locator("#signin, [data-atelier-signin]").first();
  await expect(form).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(900);
  const button = form.locator("button[type=submit]");
  await expect(button).toHaveAttribute("data-empty", "");
  const mark = page.locator(".mono, [data-door-mark]").first();
  const title = page.locator("h1").first();
  const mb = (await mark.boundingBox())!;
  const tb = (await title.boundingBox())!;
  expect(mb.y + mb.height, "the monogram above the title").toBeLessThanOrEqual(tb.y + 1);
  expect(mb.width, "a small monogram").toBeLessThanOrEqual(96);
  await check(page, "door", "#signin, [data-atelier-signin]");
  await shot(page, "01-porte-vide");
  await form.locator("input[name=email]").fill("client@example.com");
  await form.locator("input[name=password]").fill("not-the-password");
  await expect(button).not.toHaveAttribute("data-empty", "");
  const bg = await button.evaluate((b) => getComputedStyle(b).backgroundImage);
  expect(bg, "SIGN IN full rose gold").toMatch(/gradient/);
  await shot(page, "02-porte-remplie");
  // The access code of an older space: a small link that opens its field.
  const legacy = page.locator("#legacy, [data-legacy-open]").first();
  await expect(legacy).toBeVisible();
  await legacy.click();
  await expect(page.locator("#door input[name=code], [data-legacy-form] input").first()).toBeVisible();
  await check(page, "door, access code");
  await ctx.close();
});

test("the Salon and a commission: one thin line at the top, one line of rooms, a breadcrumb, the card whole in the first screen", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const { demo, ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    await go(c, "/vip");
    const card = c.locator("[data-salon-card='" + demo.projectId + "']");
    await expect(card).toBeVisible({ timeout: 20_000 });
    await expect(c.locator("[data-space-header]")).toBeVisible();
    // The site header is one thin line (56 px), the four rooms one line under it.
    const header = (await c.locator("[data-site-header]").first().boundingBox())!;
    expect(header.height).toBeLessThanOrEqual(60);
    // The four rooms on one line (direction B, 19/12/2026: none over the Salon of a phone, its doors lead to them).
    if (isPhone()) await expect(c.locator("[data-space-nav]")).toBeHidden();
    else expect((await c.locator("[data-space-nav]").boundingBox())!.height).toBeLessThanOrEqual(56);
    await check(c, "salon", "[data-atelier-projects] > *");
    if (!isPhone()) {
      // The card of the commission whole in the first screen: its 3D, its step, its gauge, its next step.
      for (const size of tag() === "safari" ? [{ width: 1280, height: 800 }] : [{ width: 1440, height: 900 }, { width: 1280, height: 800 }]) {
        await c.setViewportSize(size);
        await c.evaluate(() => window.scrollTo(0, 0));
        await c.waitForTimeout(500);
        const b = (await card.boundingBox())!;
        expect(b.y + b.height, "the card whole at " + size.width + " × " + size.height).toBeLessThanOrEqual(size.height);
        await shot(c, "03-salon-" + size.width);
      }
    } else await shot(c, "03-salon");

    // A commission on one page (18/12/2026), and each older address of a tab: a breadcrumb (The Salon › its name), « The Private
    // Atelier » not repeated, its name on two lines at most; no WhatsApp bubble on this page (WhatsApp is in the head of its
    // conversation, in view on a computer).
    for (const tab of ["", "/design", "/quotation", "/making", "/messages", "/documents"]) {
      await go(c, "/vip/project/" + demo.projectId + tab);
      await expect(c.locator("[data-client-project]")).toBeVisible({ timeout: 20_000 });
      await expect(c.locator("[data-commission-status]")).toBeVisible({ timeout: 20_000 });
      // A phone: /messages opens the conversation full screen; closed again for the checks of the page.
      if (isPhone() && tab === "/messages") {
        await expect(c.locator("[data-chat-screen] [data-conversation-whatsapp]")).toBeVisible();
        expect(await c.locator("[data-chat-screen] [data-conversation-whatsapp]").getAttribute("href")).toMatch(/^https:\/\/wa\.me\/971585930211\?text=/);
        await c.locator("[data-conversation-close]").first().click();
      }
      const crumb = c.locator("[data-breadcrumb]");
      await expect(crumb.locator("[data-back]")).toBeVisible();
      await expect(c.locator("[data-whatsapp-float]")).toHaveCount(0);
      if (!isPhone()) {
        const wa = c.locator("[data-chat-dock] [data-conversation-whatsapp]");
        await expect(wa).toBeVisible();
        expect(await wa.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/971585930211\?text=/);
      }
      await expect(c.locator("[data-client-project] .eyebrow").filter({ hasText: /private atelier/i })).toHaveCount(0);
      const h1 = (await c.locator("[data-project-title]").boundingBox())!;
      const lineHeight = await c.locator("[data-project-title]").evaluate((e) => parseFloat(getComputedStyle(e).lineHeight));
      expect(Math.round(h1.height / lineHeight), "the name on " + (isPhone() ? "two lines" : "one or two lines")).toBeLessThanOrEqual(2);
      await check(c, "commission " + (tab || "/overview"), "[data-stage]");
      await shot(c, "04-commande" + (tab.replace("/", "-") || "-overview"));
    }

    // The 3D of the client: the metals and stones allowed, Front / Side / Top; no background, no lighting, no corner of buttons.
    await go(c, "/vip/project/" + demo.projectId);
    const viewer = c.locator("[data-stage] [data-client-3d]");
    await expect(viewer).toBeVisible({ timeout: 20_000 });
    // Its choices behind « Customise » (direction B, 19/12/2026).
    await c.locator("[data-customise-open]").click();
    await expect(viewer.locator("[data-viewer-views] button").first()).toBeVisible({ timeout: 90_000 });
    expect(await viewer.locator("[data-viewer-views] button").count()).toBe(3);
    await expect(c.locator("[data-stage] :is([data-viewer-panel], [data-background], [data-ambiance], [data-try-on], [data-views-tour], [data-share], [data-zoom-in])")).toHaveCount(0);
    await expect(c.locator("[data-save-view]")).toBeVisible();
    // The choices (views, stones, metal) over the foot of the zone, the jewel framed above them (direction B: the zone grows by
    // their height when « Customise » is open). On an iPhone, the 3D brought under the header, its choices and « Save this view »
    // all above the bar at its foot.
    const geo = async () =>
      c.evaluate(() => {
        const r = (q: string) => document.querySelector(q)?.getBoundingClientRect() ?? null;
        const rect = document.querySelector("[data-stage] canvas[data-jewel-rect]")?.getAttribute("data-jewel-rect")?.split(",").map(Number) ?? null;
        return { canvas: r("[data-stage] canvas[data-berete-engine]"), row: r("[data-stage] [data-viewer-foot-row]"), zone: r("[data-stage] [data-client-3d]"), save: r("[data-save-view]"), tabs: r("nav.fixed.bottom-0"), rect };
      });
    let g = await geo();
    expect(g.row, "the choices drawn").not.toBeNull();
    // The jewel above its choices, once framed again for the open zone.
    await expect.poll(async () => { const x = await geo(); return x.rect && x.canvas && x.row ? Math.round(x.canvas.top + x.rect[3]! - x.row.top) : 99; }, { timeout: 15_000 }).toBeLessThanOrEqual(4);
    if (isPhone()) {
      await viewer.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 64));
      await c.waitForTimeout(600);
      g = await geo();
      expect(g.tabs, "the bar at the foot").not.toBeNull();
      expect(g.zone!.bottom, "the 3D and its choices above the bar").toBeLessThanOrEqual(g.tabs!.top + 1);
      expect(g.save!.bottom, "« Save this view » above the bar").toBeLessThanOrEqual(g.tabs!.top + 1);
      await shot(c, "05-design-3d-sous-l-en-tete");
    }
    await check(c, "design 3D", "[data-stage]");
    await shot(c, "05-design-3d");

    // Nothing wider than the screen, from 360 to 2560 px (computer only: one engine is enough for the widths).
    if (tag() === "desktop") {
      for (const path of ["/vip", "/vip/project/" + demo.projectId, "/vip/project/" + demo.projectId + "/quotation", "/vip/from-the-atelier", "/vip/art-of-setting"]) {
        await go(c, path);
        await c.waitForTimeout(1200);
        for (const width of [360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]) {
          await c.setViewportSize({ width, height: width < 768 ? 844 : 900 });
          await c.waitForTimeout(250);
          const wide = await c.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(wide, path + " at " + width + " px").toBeLessThanOrEqual(1);
        }
      }
    }
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("The Art of Setting, From the Atelier, the board, the security: one line of rooms, filters that wrap or scroll, the macro whole", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const { ctx } = await demoClient(a, browser);
  try {
    const c = await ctx.newPage();
    await go(c, "/vip/art-of-setting");
    await expect(c.locator("[data-space-settings]")).toBeVisible({ timeout: 20_000 });
    await check(c, "art of setting", "#space-settings-title");
    await shot(c, "06-art-of-setting");
    const first = c.locator("[data-space-settings] a[href*='/vip/art-of-setting/']").first();
    await first.click();
    const macro = c.locator("[data-setting-macro]");
    await expect(macro).toBeVisible({ timeout: 20_000 });
    await c.waitForTimeout(800);
    // The macro whole in its frame (its own proportions, « contain »), the magnifier inside the frame.
    const fit = await macro.evaluate((b) => {
      const img = b.querySelector("img");
      const zoom = b.querySelector("[data-setting-zoom]")!.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      return { contain: img ? getComputedStyle(img).objectFit : "none", inside: zoom.left >= r.left - 1 && zoom.right <= r.right + 1 && zoom.top >= r.top - 1 && zoom.bottom <= r.bottom + 1, left: r.left, right: r.right, vw: document.documentElement.clientWidth, top: r.top + scrollY, bottom: r.bottom + scrollY, vh: innerHeight };
    });
    expect(fit.contain).toBe("contain");
    expect(fit.inside, "the magnifier inside the frame").toBe(true);
    expect(fit.left, "the macro not cut at the left").toBeGreaterThanOrEqual(0);
    expect(fit.right).toBeLessThanOrEqual(fit.vw);
    if (!isPhone()) expect(fit.bottom, "the macro whole in the first screen of a computer").toBeLessThanOrEqual(fit.vh + 1);
    await check(c, "a technique", "[data-setting-macro]");
    await shot(c, "07-technique");

    await go(c, "/vip/from-the-atelier");
    await expect(c.locator("[data-space-gallery]")).toBeVisible({ timeout: 20_000 });
    await expect(c.locator("[data-gallery-piece]").first()).toBeVisible({ timeout: 20_000 });
    await expect(c.locator("[data-filter-clear]")).toHaveCount(0);
    const rows = c.locator("[data-filter-row]");
    // Every size (18/12/2026): each row of filters on one line that scrolls sideways, never wider than the page.
    for (const row of await rows.all()) {
      const tops = await row.evaluate((r) => Array.from(r.children).map((ch) => Math.round(ch.getBoundingClientRect().top)));
      expect(Math.max(...tops) - Math.min(...tops), "one line").toBeLessThanOrEqual(2);
    }
    // A filter chosen (the last of the techniques: the far end of its row): kept in view, « Clear filters » offered.
    const setting = c.locator("[data-filter='setting'] [data-filter-option]").last();
    await setting.click();
    await expect(c.locator("[data-filter-clear]")).toBeVisible();
    await c.waitForTimeout(400);
    const seen = await c.locator("[data-filter='setting'] [aria-checked='true']").evaluate((chip) => {
      const r = chip.getBoundingClientRect();
      const row = chip.parentElement!.getBoundingClientRect();
      return r.left >= row.left - 1 && r.right <= row.right + 1;
    });
    expect(seen, "the chosen filter in view").toBe(true);
    {
      // One row each, scrolling, with a fade on the side where there is more.
      const more = await rows.evaluateAll((all) => all.map((r) => (r.scrollWidth > r.clientWidth + 1 ? r.getAttribute("data-more") : "fits")));
      for (const m of more) expect(m === "fits" || m === "right" || m === "left" || m === "both", "fade " + m).toBe(true);
    }
    await check(c, "from the atelier, filtered", "#space-gallery-title");
    await shot(c, "08-from-the-atelier-filtre");
    await c.locator("[data-filter-clear]").click();
    await expect(c.locator("[data-filter-clear]")).toHaveCount(0);
    const piece = c.locator("[data-gallery-piece] a").first();
    await piece.click();
    await expect(c.locator("[data-piece-name]")).toBeVisible({ timeout: 20_000 });
    await check(c, "a piece of the atelier");
    await shot(c, "09-piece");

    await go(c, "/vip/inspiration");
    await c.waitForTimeout(1500);
    if (await c.locator("[data-space-inspiration]").count()) {
      await check(c, "inspiration board", "#space-inspiration-title");
      await shot(c, "10-inspiration");
    }
    await go(c, "/vip/security");
    await expect(c.locator("[data-space-security]")).toBeVisible({ timeout: 20_000 });
    await check(c, "security", "[data-space-security] h1");
    await shot(c, "11-securite");
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("the admin: tabs that wrap, and « Aperçu client » = the real space, read only, as on a computer or an iPhone", async ({ page, request }) => {
  test.skip(isPhone(), "the admin on a computer");
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const demo = await call<Demo>(a, "POST", "/api/admin/atelier/demo");
  try {
    await page.context().addInitScript(
      ([t, pid]) => {
        sessionStorage.setItem("bj-admin-token", t);
        sessionStorage.setItem("bj-admin-tab", "atelier");
        sessionStorage.setItem("bj-atelier-place", JSON.stringify({ nav: "clients", clientId: null, projectId: pid }));
      },
      [a.token, demo.projectId] as const,
    );
    await go(page, "/admin");
    // The main tabs and the parts of the project: never cut (they pass to the line on a computer).
    const tabsRow = page.locator("[data-admin-tabs]");
    await expect(tabsRow).toBeVisible({ timeout: 20_000 });
    expect(await tabsRow.evaluate((r) => r.scrollWidth - r.clientWidth)).toBeLessThanOrEqual(1);
    const jumps = page.locator("[data-project-jumps] > div");
    await expect(jumps).toBeVisible({ timeout: 20_000 });
    expect(await jumps.evaluate((r) => r.scrollWidth - r.clientWidth)).toBeLessThanOrEqual(1);
    await shot(page, "20-admin-onglets");

    await page.locator("[data-preview]").first().click();
    const view = page.locator("[data-preview-view]");
    await expect(view).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("[data-preview-banner]")).toContainText("Aperçu : vu par le client");
    const frame = page.frameLocator("[data-preview-frame] iframe");
    // The real space: the same commission on its one page, its sentence, its conversation, its 3D.
    await expect(frame.locator("[data-client-project='" + demo.projectId + "']")).toBeVisible({ timeout: 30_000 });
    await expect(frame.locator("[data-commission-status]")).toBeVisible();
    await view.scrollIntoViewIfNeeded();
    await shot(page, "21-apercu-ordinateur");
    // The preview is the real space drawn smaller (a scaled frame): a click lands where a person's mouse lands, at the middle
    // of what is seen (Playwright's own click inside a scaled frame misses).
    await expect(frame.locator("[data-client-3d]")).toBeVisible({ timeout: 30_000 });
    // Read only: approving (or leaving for WhatsApp) does nothing and says so; the server refuses a write of the preview too.
    const approve = frame.locator("[data-approve-design]");
    const gesture = (await approve.count()) ? approve : frame.locator("[data-conversation-whatsapp]").first();
    await clickSeen(page, gesture);
    await expect(frame.locator("[data-preview-said]")).toBeVisible();
    await expect(frame.locator("[data-confirm-yes]")).toHaveCount(0);
    expect(page.context().pages().length, "nothing opened from the preview").toBe(1);
    const token = await page.locator("[data-preview-frame] iframe").evaluate((f) => (f as HTMLIFrameElement).name.replace("bj-preview:", ""));
    const write = await page.request.post("/api/vip/atelier/projects/" + demo.projectId + "/read", { headers: { "X-Atelier-Preview": token } });
    expect(write.status(), "a write of the preview refused").toBe(403);
    const read = await page.request.get("/api/vip/atelier/projects/" + demo.projectId, { headers: { "X-Atelier-Preview": token } });
    expect(((await read.json()) as { state: string }).state).toBe("ok");
    const forged = await page.request.get("/api/vip/atelier/projects/" + demo.projectId, { headers: { "X-Atelier-Preview": token.slice(0, -3) + "abc" } });
    expect(forged.status(), "a forged token is nobody").toBe(401);
    await shot(page, "22-apercu-design");
    // As on an iPhone: the bar at the foot (Piece, Progress, Messages, More).
    await page.locator("[data-preview-device-choice='phone']").click();
    await expect(page.locator("[data-preview-frame='phone']")).toBeVisible();
    await expect(frame.locator("[data-tabs='bar']")).toBeVisible({ timeout: 30_000 });
    await page.locator("[data-preview-frame='phone']").scrollIntoViewIfNeeded();
    await shot(page, "23-apercu-iphone");
  } finally {
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});
