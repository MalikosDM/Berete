// The busts of the home page never move with the mouse (Malik, 08/12/2026: they slid on their plinths when the mouse moved, which
// makes no sense for an object standing there). Each bust stays exactly on its plinth, wherever the mouse is: versions A and B,
// computer (1440, 2560), iPad, iPhone. The bubble on hover, the link of each bust and the two touches on a phone are unchanged.
// Run online with the test pass (ACCESS_TEST_TOKEN, BASE_URL=https://beretejewellers.com): only a check made online counts.
// SHOTS_DIR=<folder> writes the captures with the mouse at the far left then the far right (a small ring marks where it is). Silent.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const SIZES = [
  { name: "1440", width: 1440, height: 900 },
  { name: "2560", width: 2560, height: 1440 },
  { name: "ipad", width: 820, height: 1180 },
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

/** Where each bust is, in the room (its box less the box of the decor) and on the screen. */
const places = (page: Page) =>
  page.evaluate(() => {
    const d = document.querySelector("[data-musee-decor]")!.getBoundingClientRect();
    return [...document.querySelectorAll("[data-musee-bust]")].map((b) => {
      const r = b.getBoundingClientRect();
      return { slug: b.getAttribute("data-musee-bust")!, x: r.left, y: r.top, w: r.width, h: r.height, rx: r.left - d.left, ry: r.top - d.top };
    });
  });

const settle = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 400)))));

/** The mouse at one side of the opening, a small ring where it is (for the captures only). */
async function mouseAt(page: Page, side: "gauche" | "droite") {
  const f = (await page.locator("[data-home-photo-frame]").boundingBox())!;
  const vw = page.viewportSize()!.width;
  const x = side === "gauche" ? 2 : vw - 3;
  const y = f.y + f.height / 2;
  await page.mouse.move(x, y, { steps: 8 });
  await page.evaluate(
    ([x, y]) => {
      let m = document.getElementById("bj-test-mouse");
      if (!m) {
        m = document.createElement("div");
        m.id = "bj-test-mouse";
        m.style.cssText = "position:fixed;z-index:99999;width:26px;height:26px;margin:-13px 0 0 -13px;border:3px solid #e8b4a0;border-radius:50%;pointer-events:none";
        document.body.appendChild(m);
      }
      m.style.left = x + "px";
      m.style.top = y + "px";
    },
    [x, y],
  );
  await settle(page);
}

for (const version of ["a", "b"] as const) {
  test(`version ${version.toUpperCase()}: the busts stay on their plinths wherever the mouse is (1440, 2560, iPad)`, async ({ page }, info) => {
    test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
    test.skip(phone(info.project.name), "computer and iPad (a mouse)");
    test.setTimeout(120_000);
    const dir = process.env.SHOTS_DIR;
    if (dir) mkdirSync(dir, { recursive: true });
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height });
      await visit(page, "/?musee=" + version);
      await expect(page.locator("[data-home-musee]")).toHaveAttribute("data-musee-version", version);
      await expect(page.locator("[data-musee-bust][data-loaded]")).toHaveCount(version === "a" ? 7 : 6, { timeout: 20_000 });
      // No depth left in the page: neither the room nor a bust is translated.
      const moved = await page.evaluate(() =>
        [...document.querySelectorAll("[data-musee-world], [data-musee-bust]")].map((e) => getComputedStyle(e).translate).filter((t) => t && t !== "none" && t !== "0px"),
      );
      expect(moved, size.name).toEqual([]);
      await mouseAt(page, "gauche");
      const left = await places(page);
      if (dir) await page.screenshot({ path: `${dir}/${version}-${size.name}-souris-gauche.jpg`, type: "jpeg", quality: 82 });
      await mouseAt(page, "droite");
      const right = await places(page);
      if (dir) await page.screenshot({ path: `${dir}/${version}-${size.name}-souris-droite.jpg`, type: "jpeg", quality: 82 });
      expect(right.map((b) => b.slug)).toEqual(left.map((b) => b.slug));
      for (let i = 0; i < left.length; i++) {
        const a = left[i];
        const b = right[i];
        const gap = Math.max(Math.abs(a.rx - b.rx), Math.abs(a.ry - b.ry), Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h));
        expect.soft(gap, `${size.name} ${a.slug}: écart entre souris à gauche et à droite`).toBeLessThan(0.5);
      }
      // The bubble on hover and the link of each bust, as before.
      if (size.name !== "ipad") {
        const bust = page.locator("[data-musee-bust]").first();
        const slug = (await bust.getAttribute("data-musee-bust"))!;
        await expect(bust).toHaveAttribute("href", new RegExp("/pieces/" + slug + "$"));
        const before = await bust.boundingBox();
        await bust.hover();
        await expect(page.locator(`[data-musee-bubble='${slug}']`)).toBeVisible();
        const after = await bust.boundingBox();
        expect.soft(Math.abs(after!.x - before!.x) + Math.abs(after!.y - before!.y)).toBeLessThan(0.5);
      }
    }
  });
}

test("iPhone: a first touch opens the bubble, a second the piece; the busts never move", async ({ page }, info) => {
  test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
  test.skip(!phone(info.project.name), "iPhone");
  for (const version of ["a", "b"] as const) {
    await visit(page, "/?musee=" + version);
    await expect(page.locator("[data-musee-bust][data-loaded]")).toHaveCount(version === "a" ? 7 : 6, { timeout: 20_000 });
    const before = await places(page);
    const target = version === "a" ? page.locator("[data-musee-centre]") : page.locator("[data-musee-bust]").first();
    await target.scrollIntoViewIfNeeded();
    const start = await places(page);
    const slug = (await target.getAttribute("data-musee-bust"))!;
    await target.tap();
    await expect(page.locator(`[data-musee-bubble='${slug}']`)).toBeVisible();
    const tapped = await places(page);
    for (let i = 0; i < start.length; i++) {
      expect(Math.abs(start[i].rx - tapped[i].rx) + Math.abs(start[i].ry - tapped[i].ry), start[i].slug).toBeLessThan(0.5);
      expect(Math.abs(before[i].rx - tapped[i].rx) + Math.abs(before[i].ry - tapped[i].ry), before[i].slug).toBeLessThan(0.5);
    }
    if (version === "a") {
      await page.locator(`[data-musee-bubble='${slug}']`).tap();
      await expect(page).toHaveURL(new RegExp("/pieces/" + slug + "$"));
    }
  }
});
