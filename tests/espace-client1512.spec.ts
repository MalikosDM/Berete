import "dotenv/config";
import { expect, test, type Page } from "./fixtures";
import { admin, call, clientContext, lastMail, linkIn, signedClient, TINY_JPEG, type Admin } from "./support/atelier";
import { capturesDir } from "./support/captures";

// The client space of The Private Atelier (15/12/2026; since 18/12 a commission on one page: its sentence, its ten steps, three
// columns and the conversation in one look, the older addresses of the tabs leading to their place), the bell, the 3D limited to the
// metals and stones Berete allows, a marker on the 3D seen and answered by the admin, two versions turning together and
// a slider between them, The Art of Setting (« I'd love this for my piece » in the thread), From the Atelier and its
// filters, the Inspiration Board (a note, sent to a commission, seen by the admin), an older space moved into a commission
// once and its old link leading to the access, a second client who sees nothing of the first, the demo client.
// Computer (Chromium), Safari (WebKit) and iPhone, silent. Local, against the built site:
//   ATELIER_E2E=1 BASE_URL=http://localhost:3002 npx playwright test tests/espace-client1512.spec.ts --workers=1
test.skip(!process.env.ATELIER_E2E, "needs the local server (ATELIER_E2E=1)");
test.describe.configure({ mode: "serial" });

const SHOTS = capturesDir("espace client", "tests 1512") + "/";
const stamp = Date.now().toString(36);
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const isPhone = () => test.info().project.name.startsWith("iphone");
const tag = () => test.info().project.name;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: SHOTS + name + "-" + tag() + ".jpg", type: "jpeg", quality: 70 });
}

/** The lightest ready model of the admin (a ring with two stones when there is one): the 3D tests stay quick. */
/** page.goto, once more if the page before it was still writing its address (React Router marks its place in the history as the
 * page starts; WebKit can then say « interrupted by another navigation » or « Frame load interrupted »). */
async function go(page: Page, url: string) {
  try {
    await page.goto(url);
  } catch (e) {
    if (!/interrupted by another navigation|Frame load interrupted/.test(String(e))) throw e;
    await page.waitForLoadState("load");
    await page.goto(url);
  }
}

async function lightModel(a: Admin): Promise<string> {
  const m = await call<{ items?: { id: string; name: string; status: string }[] } | { id: string; name: string; status: string }[]>(a, "GET", "/api/admin/models");
  const ready = (Array.isArray(m) ? m : (m.items ?? [])).filter((x) => x.status === "ready");
  expect(ready.length).toBeGreaterThanOrEqual(1);
  return (ready.find((x) => /ZR0982/i.test(x.name)) ?? ready[0]!).id;
}

async function project(a: Admin, clientId: string, title: string, extra: Record<string, unknown> = {}): Promise<string> {
  const p = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects", { clientId, title, designFeeCents: 100000, designFeePaidAt: "2026-11-20", designFeeMethod: "Bank transfer" });
  if (Object.keys(extra).length) await call(a, "PUT", "/api/admin/atelier/projects/" + p.id, extra);
  return p.id;
}

async function publish(a: Admin, projectId: string, modelId: string, changes: string): Promise<string> {
  const v = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects/" + projectId + "/versions", { modelId, changes });
  await call(a, "POST", "/api/admin/atelier/projects/" + projectId + "/versions/" + v.id + "/publish");
  return v.id;
}

/** Nothing wider than the screen (360 to 2560 px): the page never scrolls sideways; the culprits named when it does. */
async function noOverflow(page: Page, where: string) {
  const out = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const wide = document.documentElement.scrollWidth > w + 1;
    const culprits: string[] = [];
    if (wide)
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        let clipped = false;
        for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) if (getComputedStyle(up).overflowX !== "visible") clipped = true;
        if (!clipped && r.width > 0 && r.right > w + 1 && getComputedStyle(el).position !== "fixed") culprits.push(el.tagName + "." + String(el.className).slice(0, 60) + " " + Math.round(r.right));
        if (culprits.length > 6) break;
      }
    return { wide, culprits };
  });
  expect(out.wide, where + ": " + out.culprits.join(" | ")).toBe(false);
}

/** In the first screen (and, on a phone, above the bar at its foot): wholly inside the window, without a scroll. */
async function inFirstScreen(page: Page, sel: string, what: string) {
  const box = await page.locator(sel).first().boundingBox();
  const vh = page.viewportSize()!.height - (isPhone() ? 80 : 0);
  expect(box, what + " drawn").not.toBeNull();
  expect(box!.y, what + " under the top of the window").toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height, what + " inside the first screen").toBeLessThanOrEqual(vh + 1);
}

type AdminProject = {
  project: {
    requests: { id: string; comment: string; point: { x: number; y: number; z: number } | null }[];
    thread: { type: string; author?: string; body?: string; files?: { url: string }[] }[];
  };
};

test("a commission on one page: its sentence, its steps, the three columns and the conversation in one look; the older addresses, the bell, the draft kept", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const email = "tabs-" + stamp + "-" + tag() + "@example.com";
  const { id: clientId, ctx } = await signedClient(a, browser, isPhone(), "Camille Tabs " + stamp, email, "Atelier-" + stamp + "-Secure9");
  try {
    const model = await lightModel(a);
    const projectId = await project(a, clientId, "Tabs Pendant " + stamp);
    await publish(a, projectId, model, "First design.");
    const c = await ctx.newPage();

    // The Salon: his first name, the card of his commission, its sentence, the one action waiting for him.
    await c.goto("/vip");
    await expect(c.locator("[data-salon-welcome]")).toContainText("Camille");
    const card = c.locator("[data-salon-card='" + projectId + "']");
    await expect(card).toBeVisible();
    await expect(card.locator(isPhone() ? "[data-salon-step]" : "[data-commission-status]")).not.toBeEmpty();
    await expect(card.locator("[data-salon-next='approve']")).toBeVisible();
    await expect(card.locator("[data-commission-steps] [data-step]")).toHaveCount(10);
    await noOverflow(c, "salon");
    await shot(c, "01-salon");

    // The bell: the new version; its notice leads to the commission (its design) and is read.
    const bell = c.locator("[data-bell]").first();
    await expect(bell).toHaveAttribute("data-bell-count", /[1-9]/);
    await bell.click();
    const notice = c.locator("[data-bell-panel] [data-notice='version']").first();
    await expect(notice).toHaveAttribute("data-notice-read", "false");
    await notice.click();
    await c.waitForURL(new RegExp("/vip/project/" + projectId + "/design$"));
    await expect(c.locator("[data-client-project][data-tab='design']")).toBeVisible();
    await expect(c.locator("[data-bell]").first()).toHaveAttribute("data-bell-count", "0");

    // One page: in the first screen, where the piece is (its sentence, the step in progress), what is done, what comes next,
    // what is expected of him with its button, and the field to write to Berete (a computer; elsewhere its button).
    await c.goto("/vip/project/" + projectId);
    await expect(c.locator("[data-commission-status]")).not.toBeEmpty();
    await expect(c.locator("[data-commission-steps] [data-step]")).toHaveCount(10);
    // Nothing done yet: the design comes first.
    await expect(c.locator("[data-commission-steps] [data-state='done']")).toHaveCount(0);
    await expect(c.locator("[data-commission-need][data-has='true'] [data-needed-action='approve']")).toBeVisible();
    await c.waitForTimeout(600);
    await inFirstScreen(c, "[data-commission-status]", "the sentence");
    await inFirstScreen(c, "[data-commission-steps]", "the ten steps");
    if (!isPhone()) {
      await inFirstScreen(c, "[data-commission-need]", "what is expected of him");
      await inFirstScreen(c, "[data-needed-action]", "the action expected");
      await inFirstScreen(c, "[data-chat-dock] [data-composer-body]", "the field of the message");
      // WhatsApp in the head of the conversation; no floating bubble on this page.
      await expect(c.locator("[data-chat-dock] [data-conversation-whatsapp]")).toBeVisible();
      await expect(c.locator("[data-whatsapp-float]")).toHaveCount(0);
    } else {
      // A phone: the bar at its foot, Piece, Progress, Messages, More, each large enough for a finger.
      const bar = c.locator("[data-tabs='bar']");
      await expect(bar).toBeVisible();
      const box = (await bar.boundingBox())!;
      expect(Math.abs(box.y + box.height - c.viewportSize()!.height)).toBeLessThan(40);
      for (const b of await bar.locator("[data-bar]").all()) expect((await b.boundingBox())!.width).toBeGreaterThanOrEqual(44);
    }
    // The approval asked for, from its column: the confirmation naming the version (cancelled here).
    await c.locator("[data-needed-action='approve']").click();
    await expect(c.locator("[data-confirm='approve-design']")).toBeVisible();
    await c.keyboard.press("Escape");
    await expect(c.locator("[data-confirm]")).toHaveCount(0);
    // The only 3D the page loads with it: the jewel (the markers and the comparison come when he asks).
    await expect(c.locator("[data-stage] canvas").first()).toBeAttached({ timeout: 90_000 });
    expect(await c.locator("[data-client-project] canvas").count(), "one 3D").toBe(1);
    await noOverflow(c, "commission");
    await shot(c, "02-commande");

    // The older addresses of the tabs lead to their place; a reload keeps it.
    await c.goto("/vip/project/" + projectId + "/making");
    await expect(c.locator("#journal")).toBeInViewport({ timeout: 10_000 });
    await c.reload();
    await expect(c.locator("#journal")).toBeInViewport({ timeout: 10_000 });
    await c.goto("/vip/project/" + projectId + "/documents");
    await expect(c.locator("[data-documents-empty]")).toBeInViewport({ timeout: 10_000 });

    // A message of the house: its count (in the head of the conversation, on the bar of a phone, on the tablet's button);
    // seen, it is read and the count goes.
    await call(a, "POST", "/api/admin/atelier/projects/" + projectId + "/messages", { body: "Welcome to your atelier.", files: [] });
    await c.goto("/vip/project/" + projectId);
    const openChat = async () => {
      if (isPhone()) await c.locator("[data-bar='messages']").click();
      else if (await c.locator("[data-conversation-open]:visible").count()) await c.locator("[data-conversation-open]:visible").first().click();
    };
    if (isPhone()) await expect(c.locator("[data-bar-badge='1']")).toBeAttached();
    else await expect(c.locator("[data-unread-count='1']")).toBeVisible();
    await openChat();
    await expect(c.locator("[data-message][data-author='house']")).toHaveCount(1);
    await expect.poll(async () => (await call<{ project: { thread: { type: string; author?: string; readAt?: string | null }[] } }>(a, "GET", "/api/admin/atelier/projects/" + projectId)).project.thread.some((m) => m.type === "message" && m.author === "house" && m.readAt), { timeout: 15_000 }).toBe(true);
    await shot(c, "03-messages");

    // A draft kept when he leaves the page, then sent; the house reads it: « seen ».
    await c.locator("[data-composer-body]:visible").fill("A first idea for the bail.");
    await go(c, "/vip");
    // The Salon drawn (its address written by the router) before going on: never two navigations at once.
    await expect(c.locator("[data-salon-welcome]")).toBeVisible({ timeout: 20_000 });
    await go(c, "/vip/project/" + projectId + "/messages");
    await expect(c.locator("[data-composer-body]:visible")).toHaveValue("A first idea for the bail.");
    await expect(c.locator("[data-draft-kept]:visible")).toBeVisible();
    await c.locator("[data-composer] [data-send]:visible").click();
    await expect(c.locator("[data-message][data-author='client']")).toHaveCount(1);
    await expect(c.locator("[data-composer-body]:visible")).toHaveValue("");
    await call(a, "POST", "/api/admin/atelier/projects/" + projectId + "/read");
    await c.goto("/vip/project/" + projectId + "/messages");
    await expect(c.locator("[data-message][data-author='client'] [data-message-seen]")).toBeVisible();
    await noOverflow(c, "messages");

    // A document published by the house (a draft never shows), by its signed address; its notice leads to Documents.
    const draft = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects/" + projectId + "/documents", { kind: "other", title: "Draft note", name: "draft.pdf", mime: "application/pdf", data: PDF.toString("base64") });
    const care = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects/" + projectId + "/documents", { kind: "care", title: "Care guide", name: "care.pdf", mime: "application/pdf", data: PDF.toString("base64") });
    await call(a, "POST", "/api/admin/atelier/projects/" + projectId + "/documents/" + care.id + "/publish");
    void draft;
    await go(c, "/vip");
    await c.locator("[data-bell]").first().click();
    await c.locator("[data-bell-panel] [data-notice='document']").first().click();
    await c.waitForURL(/\/documents$/);
    await expect(c.locator("[data-document='care']")).toHaveCount(1);
    await expect(c.locator("[data-document='other']")).toHaveCount(0);
    const href = await c.locator("[data-document='care'] [data-document-open]").getAttribute("href");
    expect((await (await ctx.request.get(href!)).body()).subarray(0, 4).toString()).toBe("%PDF");
    await noOverflow(c, "documents");
    await shot(c, "04-documents");
    // No e-mail says anything of the content: only a link.
    expect((await lastMail(a, email, "notice")).text).toMatch(/https?:\/\//);
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/clients/" + clientId).catch(() => undefined);
  }
});

test("the 3D: only the allowed metals and stones, a marker seen and answered by the house, two versions turning together", async ({ browser, request }) => {
  test.setTimeout(5 * 60_000);
  const a = await admin(request);
  const email = "design-" + stamp + "-" + tag() + "@example.com";
  const { id: clientId, ctx } = await signedClient(a, browser, isPhone(), "Design Client " + stamp, email, "Atelier-" + stamp + "-Secure9");
  try {
    const model = await lightModel(a);
    const projectId = await project(a, clientId, "Design Ring " + stamp, { allowedMetals: ["white-gold", "rose-gold"], allowedStones: ["white", "black"] });
    await publish(a, projectId, model, "First design.");
    await publish(a, projectId, model, "A thinner shank.");
    const c = await ctx.newPage();
    await c.goto("/vip/project/" + projectId + "/design?debug3d");
    const main = c.locator("[data-stage] [data-viewer]").first();
    // Its choices behind « Customise » (direction B, 19/12/2026): closed at first, the jewel alone.
    await expect(c.locator("[data-customise-open]")).toHaveAttribute("aria-expanded", "false", { timeout: 90_000 });
    await expect(main.locator("[data-metal-layer]")).toHaveCount(0);
    await c.locator("[data-customise-open]").click();

    // The metals Berete allows, nothing else (at the foot of the jewel since 16/12/2026); the stones in the colours allowed.
    const metals = main.locator("[data-metal-layer] [data-metal]");
    await expect(metals.first()).toBeVisible({ timeout: 90_000 });
    expect([...new Set(await metals.evaluateAll((els) => els.map((e) => e.getAttribute("data-metal"))))].sort()).toEqual(["rose-gold", "white-gold"]);
    // Nothing else to choose: no background, no lighting, no panel (the background and the lighting are those Berete set).
    await expect(main.locator("[data-viewer-panel], [data-background], [data-ambiance], [data-try-on], [data-views-tour]")).toHaveCount(0);
    const stones = main.locator("[data-configurator-group='berete-stones'] [data-config-option]");
    expect((await stones.evaluateAll((els) => els.map((e) => e.getAttribute("data-config-option")))).sort()).toEqual(["gem/diamond", "gem/diamond-black"]);
    await stones.filter({ has: c.locator("xpath=self::*[@data-config-option='gem/diamond-black']") }).first().click();
    await expect(main.locator("[data-config-option='gem/diamond-black']")).toHaveAttribute("aria-checked", "true");
    await metals.filter({ has: c.locator("xpath=self::*[@data-metal='white-gold']") }).first().click();
    await expect(main.locator("[data-metal-layer] [data-metal='white-gold']").first()).toHaveAttribute("aria-checked", "true");
    // The timeline, newest last; « What changed » of each version.
    await expect(c.locator("[data-version-timeline] [data-version]")).toHaveCount(2);
    await c.locator("[data-version-timeline] [data-version='2']").click();
    await expect(c.locator("[data-version-changes]")).toContainText("A thinner shank.");
    await noOverflow(c, "design 3D");
    await shot(c, "05-design");

    // Approve only the latest: on v1, the button is replaced by a line.
    await c.locator("[data-version-timeline] [data-version='1']").click();
    await expect(c.locator("[data-approve-design]")).toHaveCount(0);
    await expect(c.locator("[data-approve-latest-only]")).toBeVisible();
    await c.locator("[data-version-timeline] [data-version='2']").click();
    await expect(c.locator("[data-approve-design]")).toBeVisible();

    // A marker on the 3D with a comment.
    await c.locator("[data-place-point]").click();
    const picker = c.locator("[data-pick-point] [data-detail-3d='admin']");
    await expect(picker).toHaveAttribute("data-detail-3d-status", "ready", { timeout: 90_000 });
    await picker.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await c.waitForTimeout(400);
    const box = (await picker.boundingBox())!;
    const spots = await c.evaluate((b) => {
      const api = (window as unknown as { __berete3d?: { pick: (x: number, y: number) => number[] | null } }).__berete3d;
      const out: [number, number][] = [];
      if (!api) return out;
      for (let y = 0.2; y < 0.85; y += 0.04) for (let x = 0.2; x < 0.85; x += 0.04) if (api.pick(b.x + b.width * x, b.y + b.height * y)) out.push([x, y]);
      return out;
    }, box);
    expect(spots.length, "points of the jewel under the cursor").toBeGreaterThan(0);
    const [sx, sy] = spots[Math.floor(spots.length / 2)]!;
    await c.mouse.click(box.x + box.width * sx, box.y + box.height * sy);
    await expect(c.locator("[data-remove-point]")).toBeVisible();
    await c.locator("[data-change-request] textarea[name=comment]").fill("Could the shank be a little thinner here?");
    await c.locator("[data-change-send]").click();
    let seen: AdminProject["project"]["requests"] = [];
    await expect.poll(async () => (seen = (await call<AdminProject>(a, "GET", "/api/admin/atelier/projects/" + projectId)).project.requests).length).toBe(1);
    expect(seen[0]!.point, "the marker reaches the admin").not.toBeNull();
    expect(Number.isFinite(seen[0]!.point!.x)).toBe(true);
    // The house answers; the marker and the answer stay in view.
    await call(a, "PUT", "/api/admin/atelier/projects/" + projectId + "/requests/" + seen[0]!.id, { reply: "Yes, we thin it by a few tenths in v3." });
    await c.goto("/vip/project/" + projectId + "/design");
    await expect(c.locator("[data-request]")).toHaveCount(1);
    await expect(c.locator("[data-request] [data-request-marker='1']")).toBeVisible();
    // Its marker on the 3D, when he asks to see it.
    await c.locator("[data-request-marks-open]").click();
    await expect(c.locator("[data-request-marks] [data-detail-3d]")).toBeAttached({ timeout: 90_000 });
    await expect(c.locator("[data-request] [data-request-reply]")).toContainText("we thin it");
    await shot(c, "06-marqueur-repondu");

    // Compare (behind « Customise »): the two turn together (the one touched leads), then one over the other with a slider.
    const custom = c.locator("[data-customise-open]");
    if ((await custom.getAttribute("aria-expanded")) !== "true") await custom.click();
    await c.locator("[data-compare]").first().click();
    const panes = c.locator("[data-compare-pane]");
    await expect(panes).toHaveCount(2);
    // Both jewels loaded (online a phone takes longer: its canvas is there well before the jewel turns under a finger).
    for (const p of await panes.all()) await expect(p.locator("[data-viewer-loading='ready']")).toBeAttached({ timeout: 90_000 });
    const frame = c.locator("[data-compare-frame]");
    await expect(frame).toHaveAttribute("data-view-a", /\d/, { timeout: 90_000 });
    const before = await frame.getAttribute("data-view-a");
    // In the middle of the screen (on a phone, the bar of the tabs covers the foot of it).
    await panes.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
    await c.waitForTimeout(400);
    const pb = (await panes.first().boundingBox())!;
    await c.mouse.move(pb.x + pb.width * 0.5, pb.y + pb.height * 0.5);
    await c.mouse.down();
    for (let i = 1; i <= 8; i++) await c.mouse.move(pb.x + pb.width * (0.5 - i * 0.03), pb.y + pb.height * 0.5, { steps: 2 });
    await c.mouse.up();
    await expect.poll(async () => (await frame.getAttribute("data-view-a")) !== before, { timeout: 15_000 }).toBe(true);
    await expect.poll(async () => (await frame.getAttribute("data-view-a")) === (await frame.getAttribute("data-view-b")), { timeout: 15_000 }).toBe(true);
    await noOverflow(c, "compare");
    await shot(c, "07-comparer");
    await c.locator("[data-compare-mode-choice='slider']").click();
    const slider = c.locator("[data-compare-slider]");
    await expect(c.locator("[data-before-after]")).toBeVisible();
    const v0 = Number(await slider.inputValue());
    await slider.focus();
    for (let i = 0; i < 5; i++) await c.keyboard.press("ArrowLeft");
    expect(Number(await slider.inputValue())).toBeLessThan(v0);
    await expect(c.locator("[data-compare-before]")).toHaveAttribute("style", /inset/);
    await noOverflow(c, "before after");
    await shot(c, "08-avant-apres");
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/clients/" + clientId).catch(() => undefined);
  }
});

test("The Art of Setting, From the Atelier and the Inspiration Board: saved, noted, sent, seen by the house", async ({ browser, request }) => {
  test.setTimeout(4 * 60_000);
  const a = await admin(request);
  const features0 = (await call<{ settings: { features: Record<string, boolean> } }>(a, "GET", "/api/admin/atelier/settings")).settings.features;
  await call(a, "PUT", "/api/admin/atelier/settings", { features: { inspiration: true } });
  const email = "inspiration-" + stamp + "-" + tag() + "@example.com";
  const { id: clientId, ctx } = await signedClient(a, browser, isPhone(), "Inspiration Client " + stamp, email, "Atelier-" + stamp + "-Secure9");
  try {
    const projectId = await project(a, clientId, "Inspiration Pendant " + stamp);
    const c = await ctx.newPage();

    // The twelve techniques, their official names; « I'd love this for my piece » posts in the thread with the macro.
    await c.goto("/vip/art-of-setting");
    await expect(c.locator("[data-setting-card]")).toHaveCount(12);
    await noOverflow(c, "art of setting");
    await shot(c, "09-art-of-setting");
    await c.goto("/vip/art-of-setting/phantom-setting");
    await expect(c.locator("[data-setting-name]")).toHaveText(/Phantom Setting/i);
    await expect(c.locator("[data-setting-macro] img")).toBeVisible();
    await c.locator("[data-love-open]").click();
    await c.locator("[data-love-choose] [data-love-project='" + projectId + "']").click();
    await expect(c.locator("[data-love-done='posted']")).toBeVisible();
    await noOverflow(c, "setting");
    await shot(c, "10-setting-love");
    const thread = (await call<AdminProject>(a, "GET", "/api/admin/atelier/projects/" + projectId)).project.thread;
    const asked = thread.find((m) => m.type === "message" && m.body === "The client would like to explore the Phantom Setting for this piece.");
    expect(asked, "the message in the thread").toBeTruthy();
    expect(asked!.files?.length ?? 0, "with the macro").toBe(1);

    // From the Atelier: published pieces only, its filters in the address; an unpublished piece leads back to the gallery.
    await c.goto("/vip/from-the-atelier");
    const pieces = c.locator("[data-gallery-piece]");
    await expect(pieces.first()).toBeVisible();
    const all = await pieces.count();
    expect(all).toBeGreaterThan(10);
    await c.locator("[data-filter='type'] [data-filter-option]").nth(1).click();
    await expect(c).toHaveURL(/type=/);
    await expect.poll(() => pieces.count()).toBeLessThan(all);
    await noOverflow(c, "from the atelier");
    await shot(c, "11-from-the-atelier");
    await c.goto("/vip/from-the-atelier/jack-nameplate-pendant");
    await c.waitForURL(/\/vip\/from-the-atelier\/?(\?.*)?$/);
    await c.goto("/vip/from-the-atelier/kevin-schade-dragon-ball-pendant");
    await expect(c.locator("[data-space-piece] [data-piece-name]")).toBeVisible();
    await expect(c.locator("[data-piece-story]")).toBeVisible();
    const save = c.locator("[data-board-save='piece:kevin-schade-dragon-ball-pendant']").first();
    await save.click();
    await expect(save).toHaveAttribute("data-saved", "true");
    await noOverflow(c, "piece");
    await shot(c, "12-piece-room");

    // The Board: the technique and the piece, a note, sent to his commission.
    await c.goto("/vip/inspiration");
    await expect(c.locator("[data-board-item]")).toHaveCount(2);
    const piece = c.locator("[data-board-item='piece:kevin-schade-dragon-ball-pendant']");
    await piece.locator("[data-board-note]").fill("The energy of this one, softer.");
    await piece.locator("[data-board-note-save]").click();
    await expect(piece.locator("[data-board-note-saved]")).toBeVisible();
    await c.locator("[data-board-to]").selectOption(projectId);
    await c.locator("[data-board-message]").fill("For our next call.");
    await c.locator("[data-board-send-go]").click();
    await expect(c.locator("[data-board-sent-ok]")).toBeVisible();
    await noOverflow(c, "inspiration");
    await shot(c, "13-inspiration");
    const after = (await call<AdminProject>(a, "GET", "/api/admin/atelier/projects/" + projectId)).project.thread;
    const board = after.find((m) => m.type === "message" && (m.body ?? "").startsWith("The client shared their Inspiration Board"));
    expect(board?.body).toContain("Phantom Setting");
    expect(board?.body).toContain("The energy of this one, softer.");
    // The admin sees his Board and what he sent.
    const seen = await call<{ boards: { client: { id: string }; items: { kind: string; ref: string; note: string }[] }[]; sends: { client: { id: string }; project: { id: string } | null }[] }>(a, "GET", "/api/admin/atelier/inspirations");
    const his = seen.boards.find((b) => b.client.id === clientId);
    expect(his?.items.map((i) => i.kind + ":" + i.ref).sort()).toEqual(["piece:kevin-schade-dragon-ball-pendant", "setting:phantom-setting"]);
    expect(seen.sends.some((s) => s.client.id === clientId && s.project?.id === projectId)).toBe(true);
    // In his thread, both messages.
    await c.goto("/vip/project/" + projectId + "/messages");
    await expect(c.locator("[data-message][data-author='client']")).toHaveCount(2);
  } finally {
    await ctx.close();
    await call(a, "DELETE", "/api/admin/clients/" + clientId).catch(() => undefined);
    await call(a, "PUT", "/api/admin/atelier/settings", { features: { inspiration: features0.inspiration } }).catch(() => undefined);
  }
});

test("an older space moves into a commission once, and its old link leads to the access, then to signing in", async ({ browser, request }) => {
  test.setTimeout(3 * 60_000);
  const a = await admin(request);
  const model = await lightModel(a);
  const email = "legacy-" + stamp + "-" + tag() + "@example.com";
  const old = await call<{ id: string; token: string }>(a, "POST", "/api/admin/clients", { name: "Legacy Client " + stamp, email, phone: "", modelIds: [model] });
  try {
    await call(a, "PUT", "/api/admin/clients/" + old.id + "/tracking", { stage: 4, estimatedAt: "2027-03-15" });
    await call(a, "POST", "/api/admin/clients/" + old.id + "/updates", { note: "The stones are being set (older space).", files: [] });
    // Twice: nothing doubled.
    await call(a, "POST", "/api/admin/atelier/legacy/migrate");
    await call(a, "POST", "/api/admin/atelier/legacy/migrate");
    const list = await call<{ items: { id: string; step: number }[] }>(a, "GET", "/api/admin/atelier/projects?clientId=" + old.id);
    expect(list.items).toHaveLength(1);
    expect(list.items[0]!.step).toBe(7);
    const moved = (await call<{ project: { versions: unknown[]; journal: unknown[] } }>(a, "GET", "/api/admin/atelier/projects/" + list.items[0]!.id)).project;
    expect(moved.versions).toHaveLength(1);
    expect(moved.journal).toHaveLength(1);

    // His old link: the creation of his access (never a dead page), then the Salon with his commission at its step.
    const ctx = await clientContext(browser, isPhone());
    const c = await ctx.newPage();
    await c.goto("/vip/" + old.token);
    await c.waitForURL(/\/vip\/invite\//);
    await expect(c.locator("[data-invite-moved]")).toBeVisible();
    await expect(c.locator("[data-invite-email]")).toHaveText(email);
    await shot(c, "14-ancien-lien");
    const password = "Legacy-" + stamp + "-Secure9";
    await c.locator("[data-atelier-invite] input[name=password]").fill(password);
    await c.locator("[data-atelier-invite] input[name=confirm]").fill(password);
    await c.locator("[data-atelier-invite] button[type=submit]").click();
    await c.locator("[data-invite-2fa] [data-2fa-choice='skip']").click();
    await c.waitForURL(/\/vip\/?$/);
    const card = c.locator("[data-salon-card='" + list.items[0]!.id + "']");
    await expect(card).toHaveAttribute("data-step", "7");
    await card.locator("[data-salon-open]").first().click();
    await expect(c.locator("[data-commission-steps] [data-step='7'][data-state='current']")).toBeAttached();
    await expect(c.locator("[data-commission-where] [data-delivery]")).toBeVisible();
    await expect(c.locator("[data-journal-entry]")).toHaveCount(1);
    await expect(c.locator("[data-version-timeline] [data-version]")).toHaveCount(1);
    // Signed out, the old link again: the sign-in page with a line (he has his access now).
    await c.locator("[data-signout]").first().click();
    await c.goto("/vip/" + old.token);
    await expect(c.locator("[data-legacy-signin]")).toBeVisible();
    await expect(c.locator("[data-legacy-signin] input[name=email]")).toBeVisible();
    await ctx.close();
  } finally {
    await call(a, "DELETE", "/api/admin/clients/" + old.id).catch(() => undefined);
  }
});

test("a second client sees nothing of the first", async ({ browser, request }) => {
  test.setTimeout(3 * 60_000);
  const a = await admin(request);
  const model = await lightModel(a);
  const first = await signedClient(a, browser, isPhone(), "First Client " + stamp, "first-" + stamp + "-" + tag() + "@example.com", "First-" + stamp + "-Secure9");
  const second = await signedClient(a, browser, isPhone(), "Second Client " + stamp, "second-" + stamp + "-" + tag() + "@example.com", "Second-" + stamp + "-Secure9");
  try {
    const projectId = await project(a, first.id, "Private Pendant " + stamp);
    await publish(a, projectId, model, "First design.");
    await call(a, "POST", "/api/admin/atelier/projects/" + projectId + "/messages", { body: "Your photos.", files: [{ name: "a.jpg", mime: "image/jpeg", data: TINY_JPEG.toString("base64") }] });
    const doc = await call<{ id: string }>(a, "POST", "/api/admin/atelier/projects/" + projectId + "/documents", { kind: "care", title: "Care guide", name: "care.pdf", mime: "application/pdf", data: PDF.toString("base64") });
    await call(a, "POST", "/api/admin/atelier/projects/" + projectId + "/documents/" + doc.id + "/publish");
    const saved = await first.ctx.request.post("/api/vip/atelier/inspiration", { data: { kind: "setting", ref: "halo-setting", note: "mine" } });
    const board = (await saved.json()) as { items?: { id: string }[] };
    const view = (await (await first.ctx.request.get("/api/vip/atelier/projects/" + projectId)).json()) as { project: { documents: { url: string }[]; thread: { files?: { url: string }[] }[] } };
    const urls = [...view.project.documents.map((d) => d.url), ...view.project.thread.flatMap((m) => (m.files ?? []).map((f) => f.url))];
    expect(urls.length).toBeGreaterThanOrEqual(2);
    for (const u of urls) expect((await first.ctx.request.get(u)).status(), "his own file").toBe(200);

    const r = second.ctx.request;
    expect((await r.get("/api/vip/atelier/projects/" + projectId)).status()).toBe(404);
    for (const u of urls) expect((await r.get(u)).status(), u).toBe(404);
    const salon = (await (await r.get("/api/vip/atelier/salon")).json()) as { cards: unknown[] };
    expect(salon.cards).toHaveLength(0);
    expect((await r.post("/api/vip/atelier/inspiration/explore", { data: { setting: "halo-setting", projectId } })).status()).toBe(404);
    expect((await r.post("/api/vip/atelier/projects/" + projectId + "/messages", { data: { body: "x" } })).status()).toBe(404);
    if (board.items?.length) {
      expect((await r.put("/api/vip/atelier/inspiration/" + board.items[0]!.id, { data: { note: "not yours" } })).status()).toBe(404);
      expect((await r.delete("/api/vip/atelier/inspiration/" + board.items[0]!.id)).status()).toBe(404);
      const his = (await (await r.get("/api/vip/atelier/inspiration")).json()) as { items: unknown[] };
      expect(his.items).toHaveLength(0);
    }
    const p2 = await second.ctx.newPage();
    for (const tab of ["", "/design", "/documents", "/messages"]) {
      await p2.goto("/vip/project/" + projectId + tab);
      await expect(p2.locator("[data-client-project-missing]")).toBeVisible();
      await expect(p2.locator("[data-client-project]")).toHaveCount(0);
    }
  } finally {
    await first.ctx.close();
    await second.ctx.close();
    await call(a, "DELETE", "/api/admin/clients/" + first.id).catch(() => undefined);
    await call(a, "DELETE", "/api/admin/clients/" + second.id).catch(() => undefined);
  }
});

test("the demo client: marked DEMO everywhere, no payment, no e-mail, deleted in one click", async ({ browser, request }) => {
  test.setTimeout(3 * 60_000);
  const a = await admin(request);
  // The password lives only in this test (never written, never printed).
  const demo = await call<{ email: string; password: string; projectId: string; piece: string }>(a, "POST", "/api/admin/atelier/demo");
  try {
    const ctx = await clientContext(browser, isPhone());
    const c = await ctx.newPage();
    await c.goto("/vip");
    // Online, a device without the private access of the site gets the door of the server (#signin), which reloads the
    // page once signed in; on the Mac, the sign-in of the space itself ([data-atelier-signin]).
    const form = c.locator("#signin, [data-atelier-signin]").first();
    await form.locator("input[name=email]").fill(demo.email);
    await form.locator("input[name=password]").fill(demo.password);
    await form.locator("button[type=submit]").click();
    await expect(c.locator("[data-demo-badge]:visible").first()).toBeVisible({ timeout: 20_000 });
    await expect(c.locator("[data-salon-card='" + demo.projectId + "']")).toBeVisible();
    await shot(c, "15-demo-salon");
    await expect(async () => {
      await c.goto("/vip/project/" + demo.projectId + "/design");
      await expect(c.locator("[data-client-project][data-demo='true']")).toBeVisible({ timeout: 8_000 });
    }).toPass({ timeout: 40_000 });
    await expect(c.locator("[data-version-timeline] [data-version]")).toHaveCount(2);
    await c.goto("/vip/project/" + demo.projectId + "/quotation");
    await expect(c.locator("[data-payment-demo]")).toBeVisible();
    await expect(c.locator("[data-money-summary]")).toBeVisible();
    for (const b of await c.locator("[data-pay-option]").all()) await expect(b).toHaveAttribute("aria-disabled", "true");
    await noOverflow(c, "quotation");
    await shot(c, "16-demo-paiement");
    await c.goto("/vip/project/" + demo.projectId + "/making");
    await expect(c.locator("[data-journal-entry]").first()).toBeVisible();
    await c.goto("/vip/project/" + demo.projectId + "/messages");
    await expect(c.locator("[data-message]").first()).toBeVisible();
    // Nothing sent to the demo address.
    const out = await call<{ items: { to: string }[] }>(a, "GET", "/api/admin/atelier/outbox");
    expect(out.items.filter((m) => m.to === demo.email)).toHaveLength(0);
    // Deleted in one click: the session closed, the commission gone.
    await call(a, "DELETE", "/api/admin/atelier/demo");
    expect(((await (await ctx.request.get("/api/vip/atelier/me")).json()) as { state: string }).state).toBe("out");
    expect((await call<{ exists: boolean }>(a, "GET", "/api/admin/atelier/demo")).exists).toBe(false);
    await ctx.close();
  } finally {
    await call(a, "DELETE", "/api/admin/atelier/demo").catch(() => undefined);
  }
});

test("the e-mails stay sober and the invitation of a new client still leads to his access", async ({ request }) => {
  const a = await admin(request);
  const email = "mail-" + stamp + "-" + tag() + "@example.com";
  const client = await call<{ id: string }>(a, "POST", "/api/admin/clients", { name: "Mail Client " + stamp, email, phone: "", modelIds: [] });
  try {
    const invited = await call<{ link: string }>(a, "POST", "/api/admin/atelier/clients/" + client.id + "/invite", {});
    const mail = await lastMail(a, email, "invite");
    expect(linkIn(mail.text)).toBe(linkIn(invited.link));
    expect(mail.text).not.toMatch(/[—–]/);
  } finally {
    await call(a, "DELETE", "/api/admin/clients/" + client.id).catch(() => undefined);
  }
});
