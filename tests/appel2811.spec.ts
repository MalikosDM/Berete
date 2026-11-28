import sharp from "sharp";
import { expect, test, type Page } from "./fixtures";
import scenes from "../src/data/scenes.generated.json" with { type: "json" };
import { MUSEE_DEFAULT } from "../src/data/musee";

// The call of 28/11/2026 with Yoni: the opening of the home page as a museum (the real Sirius trunk, six real busts with his
// pieces, each a link with its bubble), the new Atelier (the four craftsmen, the chapters in the magazine layout, the window of the
// making on the atelier), the pieces whole in their universe (never hanging from the top), the steps of creation back at the foot
// of each piece, the photo of the story of the Inter ring whole, the images of the first films never dark. Silent (fixtures).
const phone = (name: string) => name.startsWith("iphone");
const SIZES = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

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

type Box = { top: number; bottom: number; left: number; right: number };

test("1. the museum: the trunk and every bust whole under the menu, the room drawn first, each bust a link with its bubble", async ({ page }, info) => {
  test.setTimeout(4 * 60_000);
  const sizes = phone(info.project.name) ? [null] : SIZES;
  for (const size of sizes) {
    if (size) await page.setViewportSize(size);
    const t0 = Date.now();
    await visit(page, "/");
    // The room in under two seconds on this machine, then the busts.
    await page.locator("[data-musee-decor]").evaluate((i: HTMLImageElement) => (i.complete ? null : new Promise((r) => i.addEventListener("load", r, { once: true }))));
    expect(Date.now() - t0, "the room drawn in under 2 s").toBeLessThan(phone(info.project.name) ? 4000 : 2000);
    await expect(page.locator("[data-musee-bust][data-loaded]")).toHaveCount(6, { timeout: 15_000 });
    const m = await page.evaluate(() => {
      const r = (e: Element | null): Box | null => {
        if (!e) return null;
        const b = e.getBoundingClientRect();
        return { top: b.top, bottom: b.bottom, left: b.left, right: b.right };
      };
      const frame = document.querySelector("[data-home-photo-frame]")!;
      const stage = document.querySelector("[data-musee-stage]")!;
      return {
        header: document.querySelector("header")!.getBoundingClientRect().bottom,
        frame: r(frame)!,
        stage: r(stage)!,
        busts: [...document.querySelectorAll("[data-musee-bust]")].map((b) => ({ slug: b.getAttribute("data-musee-bust"), box: r(b.querySelector("img"))!, href: b.getAttribute("href") })),
        caption: r(document.querySelector("[data-home-tagline]"))!,
        vw: innerWidth,
        vh: innerHeight,
      };
    });
    const where = size ? size.width + "x" + size.height : "iphone";
    expect(m.busts.map((b) => b.slug), where).toEqual(MUSEE_DEFAULT);
    for (const b of m.busts) {
      expect(b.href, where + " " + b.slug).toContain("/pieces/" + b.slug);
      // Whole: never under the menu, never below the screen, inside the stage (a phone reaches the sides by a swipe).
      expect(b.box.top, where + " " + b.slug + " under the menu").toBeGreaterThanOrEqual(m.header - 1);
      expect(b.box.bottom, where + " " + b.slug).toBeLessThanOrEqual(m.vh + 1);
      expect(b.box.left, where + " " + b.slug).toBeGreaterThanOrEqual(m.stage.left - 1);
      expect(b.box.right, where + " " + b.slug).toBeLessThanOrEqual(m.stage.right + 1);
      if (size) {
        expect(b.box.left, where + " " + b.slug).toBeGreaterThanOrEqual(-1);
        expect(b.box.right, where + " " + b.slug).toBeLessThanOrEqual(m.vw + 1);
      }
    }
    // The trunk (in the room): its place in the stage, whole on the screen (a phone shows it in the middle at first).
    const tr = scenes.musee.trunk;
    const sx = (x: number) => m.stage.left + ((x - 0.22) / 0.56) * (m.stage.right - m.stage.left);
    const sy = (y: number) => m.stage.top + ((y - 0.17) / 0.63) * (m.stage.bottom - m.stage.top);
    const trunk = { left: sx(tr.x - tr.w / 2), right: sx(tr.x + tr.w / 2), top: sy(tr.y - tr.h * 1.15), bottom: sy(tr.y) };
    expect(trunk.top, where + " trunk under the menu").toBeGreaterThanOrEqual(m.header);
    expect(trunk.bottom, where).toBeLessThanOrEqual(m.vh);
    expect(trunk.left, where).toBeGreaterThanOrEqual(0);
    expect(trunk.right, where).toBeLessThanOrEqual(m.vw);
    // The signature on the floor, under the trunk.
    expect(m.caption.top, where + " the signature under the trunk").toBeGreaterThan(trunk.bottom);
    expect(m.caption.bottom, where).toBeLessThanOrEqual(m.vh);
    await page.screenshot({ path: info.outputPath("musee-" + where + ".jpg"), type: "jpeg", quality: 60 });
  }
  // A bubble on each bust (hover on a computer; a first touch on a phone), then its page.
  const busts = page.locator("[data-musee-bust]");
  for (let i = 0; i < 6; i++) {
    const bust = busts.nth(i);
    const slug = (await bust.getAttribute("data-musee-bust"))!;
    if (phone(info.project.name)) {
      await bust.scrollIntoViewIfNeeded();
      await bust.tap();
      await expect(page.locator("[data-musee-bubble='" + slug + "']")).toBeVisible();
      expect(new URL(page.url()).pathname).toBe("/");
    } else {
      await bust.hover();
      await expect(page.locator("[data-musee-bubble='" + slug + "']")).toBeVisible();
      await expect(page.locator("[data-musee-bubble='" + slug + "'] img")).toHaveJSProperty("complete", true);
    }
  }
  const last = busts.nth(5);
  const slug = (await last.getAttribute("data-musee-bust"))!;
  if (phone(info.project.name)) await page.locator("[data-musee-bubble='" + slug + "']").tap();
  else await last.click();
  await expect(page).toHaveURL(new RegExp("/pieces/" + slug));
});

test("2. the Atelier: four craftsmen, four different pieces, a new four on the next visit, his bench then the making on the atelier", async ({ page }, info) => {
  test.setTimeout(3 * 60_000);
  await visit(page, "/atelier");
  const artisans = page.locator("[data-artisan]");
  await expect(artisans).toHaveCount(4);
  const first = await artisans.evaluateAll((l) => l.map((a) => a.getAttribute("data-artisan-piece")));
  expect(new Set(first).size).toBe(4);
  // No more full screen chapters, no more black and white: four still photos in their colours, beside their words.
  await expect(page.locator("[data-atelier-chapter]")).toHaveCount(4);
  await expect(page.locator("[data-atelier-chapter] video")).toHaveCount(0);
  expect(await page.locator("[data-atelier-chapters] .sticky, [data-atelier-chapter].sticky").count()).toBe(0);
  const still = page.locator("[data-chapter-still]").first();
  await still.scrollIntoViewIfNeeded();
  await expect.poll(() => still.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  // (Its slow fade in, then the photo.)
  await page.waitForTimeout(2000);
  const buf = await still.screenshot();
  const { data } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let sat = 0;
  for (let i = 0; i < data.length; i += 3) sat += Math.max(data[i]!, data[i + 1]!, data[i + 2]!) - Math.min(data[i]!, data[i + 1]!, data[i + 2]!);
  expect(sat / (data.length / 3), "the chapters in colour, never black and white").toBeGreaterThan(12);
  // The Art of Setting waits for Yoni's list: not shown.
  await expect(page.locator("[data-art-of-setting]")).toHaveCount(0);
  // The next visit: never the same four.
  await visit(page, "/atelier");
  const second = await artisans.evaluateAll((l) => l.map((a) => a.getAttribute("data-artisan-piece")));
  expect([...second].sort().join(","), "a new four").not.toBe([...first].sort().join(","));
  // A craftsman: his bench, then the window of the making with the film of his piece, on the atelier.
  await page.evaluate(() => scrollTo(0, 0));
  const one = artisans.nth(phone(info.project.name) ? 0 : 2);
  const piece = (await one.getAttribute("data-artisan-piece"))!;
  await one.click();
  const room = page.locator(".atelier-room");
  await expect(room).toBeVisible({ timeout: 8000 });
  const title = (await one.getAttribute("aria-label"))!.replace(/^Enter the making of /, "").replace(/, on the bench of this craftsman$/, "");
  expect(piece.length).toBeGreaterThan(0);
  await expect(room).toContainText(title);
  await expect(room.locator("img[data-atelier-scene='atelier']")).toHaveCount(1);
  await expect(room.locator("video").first()).toHaveJSProperty("muted", true);
  await page.screenshot({ path: info.outputPath("atelier-room.jpg"), type: "jpeg", quality: 60 });
  await page.keyboard.press("Escape");
  await expect(room).toHaveCount(0);
  // From the page of a piece: that piece on one of the four, in the light, and its making opens at once.
  await visit(page, "/atelier?piece=vfb-stuttgart-dfb-pokal-2025");
  await expect(page.locator("[data-artisan-piece='vfb-stuttgart-dfb-pokal-2025']")).toHaveCount(1);
  await expect(page.locator(".atelier-room")).toBeVisible({ timeout: 8000 });
  const others = await artisans.evaluateAll((l) => l.map((a) => a.getAttribute("data-artisan-piece")));
  expect(new Set(others).size).toBe(4);
});

test("3. every piece whole in its universe, under the menu, never hanging from the top; the Genki Dama under its whole sphere", async ({ page }, info) => {
  test.setTimeout(14 * 60_000);
  // (The request of the page: behind the door of the site it carries its access.)
  const cat = await (await page.request.get("/api/catalogue")).json();
  const slugs: string[] = cat.pieces.filter((p: { published?: boolean }) => p.published !== false).map((p: { slug: string }) => p.slug);
  const sizes = phone(info.project.name) ? [null] : SIZES.slice(0, 3);
  const wrong: string[] = [];
  for (const size of sizes) {
    if (size) await page.setViewportSize(size);
    for (const slug of slugs) {
      await visit(page, "/pieces/" + slug);
      await page.waitForTimeout(400);
      const m = await page.evaluate(() => {
        const header = document.querySelector("header")!.getBoundingClientRect().bottom;
        const seen = (i: HTMLImageElement) => {
          const r = i.getBoundingClientRect();
          // (The view shown: its middle on the screen; a phone has the next views beside it, a swipe away.)
          return r.width > 60 && (r.left + r.right) / 2 > 0 && (r.left + r.right) / 2 < innerWidth && !i.closest(".u-jewel, .u-jewel-halo") && i.currentSrc && !i.currentSrc.startsWith("data:");
        };
        const imgs = [...document.querySelectorAll<HTMLImageElement>("[data-piece-cover] img")].filter(seen);
        const img = imgs.sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0];
        if (!img) return null;
        const r = img.getBoundingClientRect();
        let { top, bottom, left, right } = r;
        if (getComputedStyle(img).objectFit === "contain" && img.naturalWidth) {
          const k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
          const w = img.naturalWidth * k;
          const h = img.naturalHeight * k;
          left = r.left + (r.width - w) / 2;
          top = r.top + (r.height - h) / 2;
          right = left + w;
          bottom = top + h;
        }
        return { header, top, bottom, left, right, vw: innerWidth, vh: innerHeight, cut: !!document.querySelector("[data-cut-top], [data-showcase-cut]") };
      });
      const where = (size ? size.width : "iphone") + " " + slug;
      if (!m) continue;
      if (m.cut) wrong.push(where + ": a piece still drawn from the top of the screen");
      if (m.top < m.header - 1) wrong.push(where + ": its top under the menu (" + Math.round(m.top) + " < " + Math.round(m.header) + ")");
      if (m.bottom > m.vh + 1) wrong.push(where + ": its bottom below the screen");
      if (m.left < -1 || m.right > m.vw + 1) wrong.push(where + ": cut at a side");
    }
  }
  expect(wrong, wrong.join("\n")).toEqual([]);
  // The Genki Dama: its sphere whole under the menu, above the piece.
  await visit(page, "/pieces/kevin-schade-dragon-ball-pendant");
  const g = await page.evaluate(() => {
    const u = document.querySelector<HTMLElement>(".universe")!;
    const glow = document.querySelector(".u-genki-core")!.getBoundingClientRect();
    const piece = [...document.querySelectorAll<HTMLImageElement>("[data-piece-cover] img")].find((i) => i.getBoundingClientRect().width > 60 && i.getBoundingClientRect().right > 0)!.getBoundingClientRect();
    return { crown: u.hasAttribute("data-crown"), header: document.querySelector("header")!.getBoundingClientRect().bottom, sphereTop: glow.top, sphereBottom: glow.bottom, pieceTop: piece.top };
  });
  expect(g.crown).toBe(true);
  expect(g.sphereTop, "the sphere under the menu").toBeGreaterThanOrEqual(g.header - 2);
  expect(g.sphereBottom, "the sphere above the piece").toBeLessThan(g.pieceTop + (g.sphereBottom - g.sphereTop) * 0.5);
  await page.screenshot({ path: info.outputPath("genki-dama.jpg"), type: "jpeg", quality: 60 });
});

test("4. the steps of creation at the foot of each piece, then the way to The Atelier with its craftsman", async ({ page }, info) => {
  await visit(page, "/pieces/noah-okafor-octagon-pendant");
  const section = page.locator("[data-enter-atelier]");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator("[data-making] [data-making-step]").first()).toBeVisible();
  expect(await section.locator("[data-making-step]").count()).toBeGreaterThanOrEqual(3);
  await expect(section.locator("[data-making-step='sketch']")).toHaveCount(1);
  // The steps before the way to The Atelier, its craftsman beside it.
  const order = await section.evaluate((s) => {
    const steps = s.querySelector("[data-making]")!.getBoundingClientRect().top;
    const link = s.querySelector("[data-enter-atelier-link]")!.getBoundingClientRect().top;
    return { steps, link };
  });
  expect(order.steps).toBeLessThan(order.link);
  await expect(section.locator("[data-enter-atelier-link] [data-atelier-artisan]")).toBeVisible();
  await expect(section.locator("[data-enter-atelier-link]")).toHaveAttribute("href", /\/atelier\?piece=noah-okafor-octagon-pendant/);
  // A photo of a step opens full screen (the magnifying glass lives there).
  await section.locator("[data-making-open]").first().click();
  await expect(page.locator("[role='dialog']").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await page.screenshot({ path: info.outputPath("steps.jpg"), type: "jpeg", quality: 60 });
});

test("5. the story of the Inter ring: its photo whole, in its own proportions (three people and the case, no head cut)", async ({ page }) => {
  await visit(page, "/pieces/campione-d-italia-2023-2024");
  const photo = page.locator("[data-story-photo]");
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  const m = await photo.evaluate((b) => {
    const img = b.querySelector("img")!;
    const r = b.getBoundingClientRect();
    return { box: r.width / r.height, file: img.naturalWidth / img.naturalHeight };
  });
  expect(Math.abs(m.box - m.file), "the frame has the shape of the photo").toBeLessThan(0.01);
});

test("6. the image of the first film of every page: light, never black, never a trunk instead of the piece", async ({ page }) => {
  // (43 pages: an iPhone on the live site needs more time.)
  test.setTimeout(14 * 60_000);
  const request = page.request;
  const cat = await (await request.get("/api/catalogue")).json();
  const slugs: string[] = cat.pieces.filter((p: { published?: boolean }) => p.published !== false).map((p: { slug: string }) => p.slug);
  const dark: string[] = [];
  for (const slug of slugs) {
    await visit(page, "/pieces/" + slug);
    const poster = await page.locator("#piece-film video").first().getAttribute("poster").catch(() => null);
    if (!poster) continue;
    const res = await request.get(poster);
    const { data } = await sharp(await res.body()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    for (let i = 0; i < data.length; i += 3) sum += 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
    const lum = sum / (data.length / 3) / 255;
    if (lum < 0.15) dark.push(slug + " " + lum.toFixed(3) + " " + poster);
  }
  expect(dark, dark.join("\n")).toEqual([]);
});
