// The pass of 08/12/2026 (Malik): 1. the words at the foot of the museum of the home page more visible (the room darker under the
// plinths, a bigger title, a bigger line, a real button); 2. The Atelier as a real visit: the dark atelier full screen, five copper
// points on its objects, a zoom towards the object, then its chapter at its own address; back to the atelier by the inverse zoom.
// Run online with the test pass (ACCESS_TEST_TOKEN, BASE_URL=https://beretejewellers.com): only a check made online counts. Silent.
import scenes from "../src/data/scenes.generated.json" with { type: "json" };
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const KEYS = ["beyond-the-expected", "craftsmanship", "engineering", "art-of-setting", "making-of"] as const;
const NAMES = ["Beyond the Expected", "The Art of Craftsmanship", "Engineering the Extraordinary", "The Art of Setting", "Every Piece, Its Making-of"];
const COMPUTERS = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];
const IPAD = { width: 820, height: 1180 };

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
const settle = (page: Page, ms = 400) => page.evaluate((t) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, t)))), ms);

/** The words at the foot of the museum, the busts seen on the screen, the trunk of B (in the decor). */
async function caption(page: Page) {
  return page.evaluate((trunk) => {
    const box = (sel: string) => {
      const r = document.querySelector(sel)!.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height };
    };
    const css = (sel: string) => getComputedStyle(document.querySelector(sel)!);
    const busts = [...document.querySelectorAll("[data-musee-bust] img")]
      .map((e) => ({ slug: e.closest("[data-musee-bust]")!.getAttribute("data-musee-bust"), ...JSON.parse(JSON.stringify(e.getBoundingClientRect())) }))
      .filter((b) => b.right > 0 && b.left < innerWidth && b.bottom > 0 && b.top < innerHeight);
    // Is each bust in the light, above the veil of the room? The element at its middle is the bust itself.
    const lit = busts.map((b) => {
      const el = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, b.left + b.width / 2)), b.top + b.height * 0.45);
      return !!el?.closest("[data-musee-bust]");
    });
    const STAGE = { x: 0.27, y: 0.125, w: 0.46, h: 0.65 };
    const st = document.querySelector("[data-musee-stage]")!.getBoundingClientRect();
    const sy = (y: number) => st.top + ((y - STAGE.y) / STAGE.h) * st.height;
    const explore = document.querySelector("[data-home-explore]")!;
    return {
      vw: innerWidth,
      vh: innerHeight,
      tagline: box("[data-home-tagline]"),
      line: box("[data-home-opening-line]"),
      explore: box("[data-home-explore]"),
      words: {
        tagline: (document.querySelector("[data-home-tagline]") as HTMLElement).innerText,
        line: (document.querySelector("[data-home-opening-line]") as HTMLElement).innerText,
        explore: (explore as HTMLElement).innerText,
      },
      size: { tagline: parseFloat(css("[data-home-tagline]").fontSize), line: parseFloat(css("[data-home-opening-line]").fontSize), explore: parseFloat(css("[data-home-explore]").fontSize) },
      weight: Number(css("[data-home-tagline]").fontWeight),
      family: { tagline: css("[data-home-tagline]").fontFamily, line: css("[data-home-opening-line]").fontFamily },
      border: { width: parseFloat(css("[data-home-explore]").borderTopWidth), color: css("[data-home-explore]").borderTopColor },
      dim: !!document.querySelector("[data-musee-dim]") && css("[data-musee-dim]").backgroundImage.includes("gradient"),
      busts,
      lit,
      trunkBottom: document.querySelector("[data-musee-version='b']") ? sy(trunk.y) : null,
    };
  }, scenes.musee.trunk);
}

test("1. home page: the words at the foot of the museum, bigger, a real button, never over a bust (A and B, every size)", async ({ page }, info) => {
  test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
  const sizes = phone(info.project.name) ? [null] : [...COMPUTERS, IPAD];
  for (const size of sizes) {
    if (size) await page.setViewportSize(size);
    for (const version of ["a", "b"]) {
      await visit(page, "/?musee=" + version);
      await settle(page, 900);
      const c = await caption(page);
      const where = (size ? size.width + "×" + size.height : "iphone") + " " + version.toUpperCase();
      // The words of Yoni, unchanged.
      expect(c.words.tagline.toUpperCase(), where).toContain("THE ART OF INDIVIDUALITY");
      expect(c.words.line.replace(/\s+/g, " "), where).toContain("Where Diamond Heritage Meets Contemporary Culture");
      expect(c.words.explore.toUpperCase(), where).toContain("EXPLORE THE CREATIONS");
      // Bigger than before (13 px for the title, 14 px for the line on a computer on 07/12): the title of the opening, the line under it.
      expect(c.size.tagline, where + " title").toBeGreaterThanOrEqual(20);
      expect(c.size.line, where + " line").toBeGreaterThanOrEqual(17);
      expect(c.size.tagline, where).toBeGreaterThan(c.size.line);
      expect(c.weight, where + " a notch thicker").toBeGreaterThanOrEqual(500);
      // Still the two fonts of the site: the titles' font for both.
      expect(c.family.tagline).toMatch(/Cormorant/i);
      expect(c.family.line).toMatch(/Cormorant/i);
      // EXPLORE THE CREATIONS: a real button, with its fine outline, easy to touch.
      expect(c.border.width, where).toBeGreaterThanOrEqual(1);
      expect(c.explore.h, where).toBeGreaterThanOrEqual(44);
      expect(c.size.explore, where).toBeGreaterThanOrEqual(12);
      // The room darker under the plinths, the busts in the light (never under the veil).
      expect(c.dim, where).toBe(true);
      expect(c.lit.every(Boolean), where + " busts lit").toBe(true);
      // The words in the screen, never over a bust.
      expect(c.explore.bottom, where).toBeLessThanOrEqual(c.vh + 1);
      for (const w of [c.tagline, c.line, c.explore]) {
        for (const b of c.busts) {
          const apart = w.right <= b.left || w.left >= b.right || w.bottom <= b.top + 2 || w.top >= b.bottom - 2;
          expect(apart, where + " words over the bust " + b.slug).toBe(true);
        }
      }
      // B: the trunk on the floor above the words.
      if (c.trunkBottom !== null) expect(c.trunkBottom, where + " trunk").toBeLessThan(c.tagline.top);
    }
  }
});

/** The five points of the entry, where they are on the screen. */
const spots = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("[data-atelier-hero] [data-station]")].map((e) => {
      const r = e.getBoundingClientRect();
      return { key: e.getAttribute("data-station")!, x: r.left + r.width / 2, y: r.top + r.height / 2, shown: getComputedStyle(e).display !== "none" };
    }),
  );

test("2. The Atelier on a computer: the entry full screen, five copper points apart, their names below, the name on hover", async ({ page }, info) => {
  test.skip(phone(info.project.name), "computers");
  for (const size of COMPUTERS) {
    await page.setViewportSize(size);
    await visit(page, "/atelier");
    await settle(page, 600);
    const where = size.width + "×" + size.height;
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(/the atelier/i);
    await expect(page.locator("[data-atelier-words]")).toContainText("Where imagination meets mastery.");
    // Only the entry image at first: no image of a station asked yet.
    const asked = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => e.name.includes("/station-")).length);
    expect(asked, where + " only the entry image").toBe(0);
    // The image of the atelier fills the screen under the menu.
    const frame = (await page.locator("[data-atelier-frame]").boundingBox())!;
    expect(frame.width, where).toBeGreaterThanOrEqual(size.width - 1);
    expect(frame.y + frame.height, where).toBeGreaterThanOrEqual(size.height - 2);
    // Five points, in the image, apart from each other, never under the words or the names.
    const s = await spots(page);
    expect(s.map((x) => x.key)).toEqual([...KEYS]);
    const words = (await page.locator("[data-atelier-words]").boundingBox())!;
    const bar = (await page.locator("[data-atelier-stations]").boundingBox())!;
    for (const p of s) {
      expect(p.shown, where + " " + p.key).toBe(true);
      expect(p.x > 0 && p.x < size.width && p.y > frame.y && p.y < bar.y - 10, where + " " + p.key + " in the image").toBe(true);
      expect(p.y > words.y + words.height || p.x < words.x || p.x > words.x + words.width, where + " " + p.key + " under the words").toBe(true);
      for (const q of s) if (q !== p) expect(Math.hypot(p.x - q.x, p.y - q.y), where + " " + p.key + "/" + q.key).toBeGreaterThan(80);
    }
    // The names of the five, in their order, at the bottom of the screen, on the screen.
    const links = page.locator("[data-atelier-stations] [data-station-link]");
    await expect(links).toHaveCount(5);
    for (const [i, name] of NAMES.entries()) await expect(links.nth(i)).toContainText(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
    expect(bar.y + bar.height, where).toBeLessThanOrEqual(size.height + 1);
    // The name of a point on hover.
    const spot = page.locator("[data-atelier-hero] [data-station='craftsmanship']");
    await spot.hover();
    const label = spot.locator(".atelier-spot-label");
    await expect.poll(() => label.evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 3000 }).toBeGreaterThan(0.9);
    await expect(label).toContainText(/The Art of Craftsmanship/i);
    const l = (await label.boundingBox())!;
    expect(l.x >= 0 && l.x + l.width <= size.width, where + " label in the screen").toBe(true);
    await page.mouse.move(2, 2);
  }
});

test("3. The visit on a computer: a click zooms towards the object in less than a second, then its chapter; arrows; back with the inverse zoom", async ({ page }, info) => {
  test.skip(phone(info.project.name), "computers");
  await visit(page, "/atelier");
  await settle(page, 600);
  const world = page.locator("[data-atelier-entry-room]");
  const t0 = Date.now();
  await page.locator("[data-atelier-hero] [data-station='engineering']").click();
  await page.waitForTimeout(250);
  const zoom = await world.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
  expect(zoom, "the image grows towards the loupe").toBeGreaterThan(1.05);
  await page.waitForURL(/\/atelier\/engineering$/, { timeout: 3000 });
  expect(Date.now() - t0, "the zoom under a second").toBeLessThan(1300);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(/Engineering the Extraordinary/i);
  await expect(page.locator("[data-engineering]")).toHaveCount(1);
  await expect(page.locator("[data-chapter-count]")).toHaveText(/03\s*\/\s*05/);
  // The arrows: the chapter before and after.
  await page.locator("[data-chapter-next]").click();
  await page.waitForURL(/\/atelier\/art-of-setting$/);
  await expect(page.locator("[data-setting-card]")).toHaveCount(12);
  await page.locator("[data-chapter-prev]").click();
  await page.waitForURL(/\/atelier\/engineering$/);
  // The button back to the atelier is always in view, down the chapter too.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.6));
  await settle(page);
  const back = page.locator("[data-atelier-back]");
  const b = (await back.boundingBox())!;
  expect(b.y >= 0 && b.y + b.height <= page.viewportSize()!.height, "back in view").toBe(true);
  await back.click();
  await page.waitForURL(/\/atelier$/);
  // The inverse zoom: the entry starts grown towards the loupe, then comes back to the whole room.
  await page.waitForTimeout(120);
  const out = await page.locator("[data-atelier-entry-room]").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
  expect(out, "the entry starts from the station").toBeGreaterThan(1.05);
  await expect.poll(() => page.locator("[data-atelier-entry-room]").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a), { timeout: 3000 }).toBeLessThan(1.01);
  await expect(page.locator("[data-atelier-hero] [data-station]").first()).toBeVisible();
});

test("4. Each chapter at its own address: its words and images, one title, no film that starts by itself with sound", async ({ page }) => {
  for (const [i, key] of KEYS.entries()) {
    // The page exists for the browser and for Google (title of the chapter).
    // (Through the page: its pass of the site under construction goes with it.)
    const res = await page.request.get("/atelier/" + key);
    expect(res.status(), key).toBe(200);
    const title = /<title[^>]*>([^<]*)<\/title>/.exec(await res.text())?.[1] ?? "";
    expect(title.toLowerCase(), key).toContain(NAMES[i]!.split(",")[0]!.toLowerCase());
    await visit(page, "/atelier/" + key);
    await settle(page, 1500);
    await expect(page.locator("h1"), key).toHaveCount(1);
    await expect(page.locator("[data-atelier-band] img"), key).toHaveCount(1);
    await expect(page.locator("[data-atelier-back]"), key).toBeVisible();
    const videos = await page.evaluate(() => [...document.querySelectorAll("video")].map((v) => ({ paused: v.paused, muted: v.muted })));
    for (const v of videos) expect(v.paused || v.muted, key + " a film with sound by itself").toBe(true);
  }
  // The words of each chapter, as before.
  await visit(page, "/atelier/beyond-the-expected");
  await expect(page.locator("[data-philosophy]")).toContainText("No vision too bold. No detail without purpose.");
  await expect(page.locator("[data-philosophy]")).toContainText("Berete works with teams of specialised artisans");
  await expect(page.locator("[data-philosophy-signature]")).toContainText("We don't begin with what has been done. We begin with what could be.");
  await visit(page, "/atelier/craftsmanship");
  for (const s of ["The Birth of Form", "Precision in Every Detail", "The Pursuit of Brilliance", "The Final Refinement"]) await expect(page.locator("body")).toContainText(s);
  await visit(page, "/atelier/engineering");
  await expect(page.locator("body")).toContainText("Some pieces turn, open or reveal what they hide");
  await visit(page, "/atelier/making-of");
  expect(await page.locator("[data-atelier-films] li[data-atelier-film]").count()).toBeGreaterThan(5);
  // A film opened: muted, ENTER THE WORLD to its piece, nothing that follows by itself.
  await page.locator("[data-atelier-films] li[data-atelier-film] button").first().click();
  const room = page.locator("[data-atelier-room]");
  await expect(room).toHaveCount(1, { timeout: 10_000 });
  await expect(room.locator("a[href*='/pieces/']").first(), "ENTER THE WORLD").toBeAttached();
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused && !v.muted).length), "a film with sound").toBe(0);
  await page.keyboard.press("Escape");
  // A wrong chapter: the entry.
  await visit(page, "/atelier/nothing-here");
  await expect(page).toHaveURL(/\/atelier\/nothing-here$|\/atelier$/);
});

test("5. The links that existed keep working: old anchors, WATCH THE MAKING OF, a setting from a piece, the menu", async ({ page }, info) => {
  // The old anchors of the long page: their chapter.
  for (const [hash, key] of [["#philosophy", "beyond-the-expected"], ["#atelier-steps", "craftsmanship"], ["#mechanisms", "engineering"], ["#art-of-setting", "art-of-setting"], ["#atelier-making-of", "making-of"]]) {
    await visit(page, "/atelier" + hash);
    await page.waitForURL(new RegExp("/atelier/" + key + "$"), { timeout: 8000 });
  }
  // A link sent before: /atelier?piece=…, by the server then by the page.
  await visit(page, "/atelier?piece=noah-okafor-oka-pendant");
  await page.waitForURL(/\/atelier\/making-of\?piece=noah-okafor-oka-pendant$/, { timeout: 8000 });
  await visit(page, "/fr/atelier?piece=noah-okafor-oka-pendant");
  await page.waitForURL(/\/fr\/atelier\/making-of\?piece=noah-okafor-oka-pendant$/, { timeout: 8000 });
  // WATCH THE MAKING OF from a piece: the making-of of this piece, its film muted, its steps in the chapter.
  await visit(page, "/pieces/noah-okafor-oka-pendant");
  const watch = page.locator("[data-watch-making]:visible").first();
  await expect(watch).toHaveAttribute("href", /\/atelier\/making-of\?piece=noah-okafor-oka-pendant$/);
  await watch.click();
  await page.waitForURL(/\/atelier\/making-of\?piece=noah-okafor-oka-pendant$/);
  await expect(page.locator("[data-atelier-room]")).toHaveCount(1, { timeout: 10_000 });
  await page.waitForTimeout(1500);
  const sound = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused && !v.muted).length);
  expect(sound, "never a film starting with sound").toBe(0);
  await expect(page.locator("[data-atelier-piece='noah-okafor-oka-pendant']").first()).toBeAttached();
  // DISCOVER THE MAKING OF (SKP) and the jersey (steps only) lead to the same chapter.
  await visit(page, "/pieces/skp-the-butterfly-effect");
  await expect(page.locator("[data-watch-making]").first()).toHaveAttribute("href", /\/atelier\/making-of\?piece=skp-the-butterfly-effect$/);
  // A setting named on a piece: its page, under The Art of Setting.
  const link = page.locator("[data-setting-link]").first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForURL(/\/atelier\/art-of-setting\/[a-z-]+$/);
  await expect(page.locator("[data-setting-page]")).toHaveCount(1);
  await expect(page.locator("[data-all-settings]")).toHaveAttribute("href", /\/atelier\/art-of-setting$/);
  // The menu: THE ATELIER, one entry.
  if (!phone(info.project.name)) {
    await visit(page, "/atelier/craftsmanship");
    const entries = await page.locator("header a:visible").evaluateAll((as) => as.filter((a) => /^the atelier$/i.test((a.textContent ?? "").trim())).map((a) => a.getAttribute("href")));
    expect(entries).toEqual(["/atelier"]);
  }
});

/** A touch on a phone, from one place to another (WebKit has no Touch() to build one: an event with its touches written in). */
async function touchMove(page: Page, from: [number, number], to: [number, number]) {
  await page.evaluate(
    ([from, to]) => {
      const el = document.querySelector("[data-atelier-chapter-view]")!;
      const fire = (type: string, touches: { clientX: number; clientY: number }[], changed: { clientX: number; clientY: number }[]) => {
        const e = new Event(type, { bubbles: true });
        Object.defineProperty(e, "touches", { value: touches });
        Object.defineProperty(e, "changedTouches", { value: changed });
        el.dispatchEvent(e);
      };
      const a = { clientX: from[0], clientY: from[1] };
      fire("touchstart", [a], [a]);
      fire("touchend", [], [{ clientX: to[0], clientY: to[1] }]);
    },
    [from, to] as const,
  );
}
/** A swipe: a quick touch moving sideways. */
async function swipe(page: Page, dx: number) {
  const v = page.viewportSize()!;
  const y = Math.round(v.height * 0.6);
  const x0 = Math.round(v.width / 2 - dx / 2);
  await touchMove(page, [x0, y], [x0 + dx, y + 4]);
}

test("6. The Atelier on an iPhone and an iPad: the image on top, the five stations as big rows, a touch opens, a swipe goes to the next", async ({ page }, info) => {
  const sizes = phone(info.project.name) ? [null] : [IPAD];
  for (const size of sizes) {
    if (size) await page.setViewportSize(size);
    await visit(page, "/atelier");
    await settle(page, 600);
    const where = size ? "ipad" : "iphone";
    // No points on a touch screen: the rows.
    for (const p of await spots(page)) expect(p.shown, where + " " + p.key).toBe(false);
    const img = (await page.locator("[data-atelier-decor]").boundingBox())!;
    const rows = page.locator("[data-station-link]");
    await expect(rows).toHaveCount(5);
    for (let i = 0; i < 5; i++) {
      const r = (await rows.nth(i).boundingBox())!;
      expect(r.height, where + " row " + i).toBeGreaterThanOrEqual(48);
      expect(r.y, where).toBeGreaterThan(img.y);
      await expect(rows.nth(i).locator("[data-station-image]")).toHaveCount(1);
      await expect(rows.nth(i)).toContainText(new RegExp(NAMES[i]!.split(",")[0]!, "i"));
    }
    // The chapter bar on one line in English and in Dutch (the longest words).
    for (const lang of ["", "/nl"]) {
      await visit(page, lang + "/atelier/craftsmanship");
      const back = (await page.locator("[data-atelier-back]").boundingBox())!;
      expect(back.height, where + lang + " back on one line").toBeLessThanOrEqual(56);
      const nav = (await page.locator("[data-chapter-nav]").boundingBox())!;
      expect(nav.height, where + lang + " bar").toBeLessThanOrEqual(80);
    }
    await visit(page, "/atelier");
    await rows.nth(1).click();
    await page.waitForURL(/\/atelier\/craftsmanship$/);
    await settle(page, 600);
    await swipe(page, -160);
    await page.waitForURL(/\/atelier\/engineering$/, { timeout: 5000 });
    await settle(page, 600);
    await swipe(page, 160);
    await page.waitForURL(/\/atelier\/craftsmanship$/, { timeout: 5000 });
    // A movement up and down does not change the chapter.
    await touchMove(page, [200, 600], [150, 300]);
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/\/atelier\/craftsmanship$/);
    await page.locator("[data-atelier-back]").click();
    await page.waitForURL(/\/atelier$/);
    await expect(rows.first()).toBeVisible();
  }
});
