// The video messages of Yoni of 11/12/2026 in the morning (Malik, 12/12/2026). Meant to be run ONLINE
// (BASE_URL=https://beretejewellers.com, ACCESS_TEST_TOKEN): on a computer (Chromium 1440, then 1280, 1512, 1728, 1920, 2560 and the
// iPad in the test; Windows at 125 % and 150 % for The Creations), on Safari (WebKit 1280, 1440, 1512, 1728) and on the iPhone:
// 1. Genki Dama: the sphere only by its lower part (its top above the menu, out of the screen), the pendant much larger, from the
//    bottom of the sphere to the foot of the screen, whole, a little air under it;
// 2. WhatsApp never green: outlined in rose gold (word and icon in rose gold), as high as the filled button next to it; the round
//    icon of the menu and the bar of the phone the same;
// 3. The Creations: no thin rose-gold line under the pointer on one card only, the buttons of a row on one line;
// 4. the home page: the decor of every world (Butterfly, Genki Dama, Keita, the two rings) and the photo of The Safi Link really
//    DRAWN as soon as their section arrives, scrolling like a visitor, empty cache (hidden, the screen changes: it was there);
// 5. Signature Trunks: the Signature Trunk opens again (its first opening), the octagon of Noah Okafor shows its trunk;
// 6. the home page: the Safi Link of the middle lower (air under the menu), every bust lower on its column, every lamp seen over its
//    bust, a spot on each bust;
// 7. a video playing never shows its waiting image behind it (the thin light line on an edge);
// 8. The Atelier on a MacBook 13" in Safari: the five doors whole, the same size.
// Silent (fixtures).
import sharp from "sharp";
import universes from "../src/data/universes.generated.json" with { type: "json" };
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const safari = (name: string) => name === "safari";
const DRAGON = "kevin-schade-dragon-ball-pendant";
const KEITA = "losene-keita-black-panther";
const OCTAGON = "noah-okafor-octagon-pendant";
const COMPUTERS: [number, number][] = [[1280, 800], [1440, 900], [1512, 982], [1728, 1117], [1920, 1080], [2560, 1440]];
const MACBOOKS: [number, number][] = [[1280, 800], [1440, 900], [1512, 982], [1728, 1117]];
const IPADS: [number, number][] = [[810, 1080], [1080, 810]];
const GREEN = "rgb(37, 211, 102)";
// Champagne rose gold since 16/12/2026 (--champagne of src/index.css, #D9B89C).
const ROSE = "rgb(217, 184, 156)";

function windows(name: string, withIpad = true): ([number, number] | null)[] {
  if (phone(name)) return [null];
  if (safari(name)) return MACBOOKS;
  return withIpad ? [...COMPUTERS, ...IPADS] : COMPUTERS;
}

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("bj-intro-seen", "1");
    } catch {
      /* nothing */
    }
  });
  await page.goto(path, { waitUntil: "load", timeout: 90_000 });
  await expect(page.locator("[data-preloader]")).toHaveCount(0, { timeout: 15_000 });
}

async function resize(page: Page, size: [number, number] | null) {
  if (!size) return;
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.waitForTimeout(800);
}

const headerBottom = (page: Page) => page.evaluate(() => document.querySelector("header")!.getBoundingClientRect().bottom);

// (13/12/2026 au soir: the Genki Dama in the room of Yoni, « genki-yoni »: tests/soir1312.spec.ts.)
test.skip("1. Genki Dama: only the lower part of the sphere under the menu, the pendant large and whole", async ({ page }, info) => {
  test.setTimeout(240_000);
  await open(page, "/pieces/" + DRAGON);
  const backdrop = (universes as { backdrops: Record<string, { core: number[]; mobileCore: number[] }> }).backdrops["genkidama-origine"]!;
  for (const size of windows(info.project.name)) {
    await resize(page, size);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);
    const at = info.project.name + " " + (size ? size.join("x") : "phone");
    const m = await page.evaluate(() => {
      const u = document.querySelector<HTMLElement>(".universe")!;
      const cs = getComputedStyle(u);
      const imgs = [...document.querySelectorAll<HTMLImageElement>("[data-piece-cover] img")].filter((i) => i.getClientRects().length && i.getBoundingClientRect().height > 80);
      const j = imgs.map((i) => i.getBoundingClientRect()).sort((a, b) => b.height - a.height)[0]!;
      return {
        top: u.getBoundingClientRect().top,
        w: parseFloat(cs.getPropertyValue("--u-img-w")),
        t: parseFloat(cs.getPropertyValue("--u-img-t")),
        ratio: parseFloat(cs.getPropertyValue("--u-img-ratio")),
        tall: u.getAttribute("data-anchored") === "tall",
        st: u.hasAttribute("data-sphere-top"),
        jewel: { top: j.top, bottom: j.bottom },
        vh: innerHeight,
      };
    });
    const header = await headerBottom(page);
    expect(m.st, at + ": placed under the sphere").toBe(true);
    const core = m.tall ? backdrop.mobileCore : backdrop.core;
    const cy = m.top + m.t + core[1]! * (m.w / m.ratio);
    const r = core[2]! * m.w;
    // The top of the sphere above the menu (out of the screen), its lower part seen under it.
    expect(cy - r, at + ": the top of the sphere hidden above the menu").toBeLessThan(header);
    expect(cy + r, at + ": the lower part of the sphere seen").toBeGreaterThan(header + 0.05 * (m.vh - header));
    expect(cy, at + ": only its lower part").toBeLessThan(header + 0.2 * (m.vh - header));
    // The pendant whole, under the menu, a little air under it, and large.
    expect(m.jewel.top, at + ": the pendant under the menu").toBeGreaterThanOrEqual(header - 1);
    expect(m.jewel.bottom, at + ": the pendant whole, air under it").toBeLessThanOrEqual(m.vh - 4);
    expect((m.jewel.bottom - m.jewel.top) / (m.vh - header), at + ": the pendant large").toBeGreaterThan(m.tall ? 0.55 : 0.75);
  }
});

test("2. WhatsApp: no green, outlined in rose gold, as high as the filled button next to it", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const path of ["/", "/pieces/" + KEITA]) {
    await open(page, path);
    await page.waitForTimeout(800);
    // Never green anywhere: every link to WhatsApp, its icon, its fill.
    const green = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href^='https://wa.me/'], a[href^='https://wa.me/'] *, [data-wa-header], [data-wa-header] *, [data-wa-button], [data-wa-button] *")]
        .filter((e) => /37, 211, 102/.test([getComputedStyle(e).backgroundColor, getComputedStyle(e).backgroundImage, getComputedStyle(e).color, getComputedStyle(e).borderTopColor, getComputedStyle(e).fill].join(" ")))
        .map((e) => e.outerHTML.slice(0, 80)),
    );
    expect(green, info.project.name + " " + path + ": never green").toEqual([]);
    // The buttons (the round icon of the menu, the bar of the phone): outlined in rose gold, word and icon in rose gold.
    const buttons = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href^='https://wa.me/']:is(.btn-primary, .btn-secondary), [data-wa-header], [data-wa-button]")]
        .filter((a) => a.getClientRects().length && a.getBoundingClientRect().width > 0)
        .map((a) => {
          const cs = getComputedStyle(a);
          const svg = a.querySelector("svg");
          // Any colour (oklab of a Tailwind colour with its opacity) read back as red, green, blue.
          const rgb = (c: string) => {
            const x = document.createElement("canvas").getContext("2d")!;
            x.fillStyle = c;
            x.fillRect(0, 0, 1, 1);
            return [...x.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(", ");
          };
          return { html: a.outerHTML.slice(0, 80), bg: cs.backgroundColor, color: cs.color, icon: svg ? getComputedStyle(svg).color : cs.color, border: rgb(cs.borderTopColor) + " " + cs.borderTopWidth, shadow: cs.boxShadow };
        }),
    );
    expect(buttons.length, path + ": WhatsApp buttons on the page").toBeGreaterThan(0);
    for (const a of buttons) {
      const at = info.project.name + " " + path + " " + a.html;
      expect(a.bg, at + ": never filled").toBe("rgba(0, 0, 0, 0)");
      expect(a.color, at + ": its word in rose gold").toBe(ROSE);
      expect(a.icon, at + ": its icon in rose gold").toBe(ROSE);
      expect((/^21[5-9], 18[2-6], 15[4-8]/.test(a.border) && !a.border.endsWith(" 0px")) || /217, 184, 156/.test(a.shadow), at + ": outlined in rose gold").toBe(true);
    }
  }
  // Next to « Begin Your Creation » (the opening of a piece): the same height; Begin Your Creation filled.
  const pair = await page.evaluate(() => {
    const wa = [...document.querySelectorAll<HTMLElement>("[data-piece-intro] a[href^='https://wa.me/']")].find((a) => a.getClientRects().length);
    const begin = [...document.querySelectorAll<HTMLElement>("[data-piece-intro] .btn-primary")].find((a) => a.getClientRects().length && !a.matches("a[href^='https://wa.me/']"));
    return wa && begin ? { wa: wa.getBoundingClientRect().height, begin: begin.getBoundingClientRect().height, beginBg: getComputedStyle(begin).backgroundImage } : null;
  });
  expect(pair, "WhatsApp next to Begin Your Creation").not.toBeNull();
  expect(Math.abs(pair!.wa - pair!.begin), "the same height").toBeLessThanOrEqual(1);
  expect(pair!.beginBg, "Begin Your Creation stays filled").toContain("gradient");
});

test("3. The Creations: no line under the pointer on one card, the buttons of a row on one line", async ({ page, browser }, info) => {
  test.setTimeout(180_000);
  const lines = async (p: Page) =>
    p.evaluate(() => [...document.querySelectorAll("[data-card] *")].filter((e) => {
      const cs = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return cs.position === "absolute" && r.height > 0 && r.height <= 2 && r.width > 0 && cs.backgroundImage !== "none";
    }).length);
  const check = async (p: Page, at: string) => {
    await p.locator("[data-card]").first().waitFor({ timeout: 30_000 });
    expect(await lines(p), at + ": no thin line on a card").toBe(0);
    if (!phone(info.project.name)) {
      await p.locator("[data-card]").nth(1).hover();
      await p.waitForTimeout(800);
      expect(await lines(p), at + ": none under the pointer either").toBe(0);
    }
    const rows = await p.evaluate(() => {
      const cards = [...document.querySelectorAll<HTMLElement>("[data-card]")].slice(0, 8);
      const byRow = new Map<number, number[]>();
      for (const c of cards) {
        const top = Math.round(c.getBoundingClientRect().top);
        const b = c.querySelector(".card-enter")?.getBoundingClientRect().top;
        if (b != null) byRow.set(top, [...(byRow.get(top) ?? []), b]);
      }
      return [...byRow.values()];
    });
    for (const row of rows) expect(Math.max(...row) - Math.min(...row), at + ": the buttons of a row on one line").toBeLessThanOrEqual(1);
  };
  await open(page, "/creations");
  for (const size of windows(info.project.name, false)) {
    await resize(page, size);
    await check(page, info.project.name + " " + (size ? size.join("x") : "phone"));
  }
  // Windows at 125 % and 150 % (a PC 1920 × 1080 at its usual zoom).
  if (info.project.name === "desktop") {
    for (const scale of [1.25, 1.5]) {
      const ctx = await browser.newContext({ viewport: { width: Math.round(1920 / scale), height: Math.round(1080 / scale) }, deviceScaleFactor: scale });
      if (process.env.ACCESS_TEST_TOKEN) await ctx.addCookies([{ name: "bj_test", value: process.env.ACCESS_TEST_TOKEN, url: new URL("/", info.project.use.baseURL ?? process.env.BASE_URL).href, httpOnly: true, secure: true, sameSite: "Lax" }]);
      const p = await ctx.newPage();
      await open(p, "/creations");
      await check(p, "Windows 1920 at " + scale * 100 + " %");
      await ctx.close();
    }
  }
});

/**
 * The share of the pixels of the given elements (as seen on the screen) that change when they are hidden: drawn, their part of the
 * screen changes (a decor not drawn leaves the black of the page: nothing changes).
 */
async function drawn(page: Page, hide: string, root: string) {
  const area = await page.evaluate(([h, r]) => {
    const rs = [...document.querySelectorAll(r + " " + h)].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0);
    if (!rs.length) return null;
    const x = Math.max(0, Math.min(...rs.map((b) => b.left)));
    const y = Math.max(0, Math.min(...rs.map((b) => b.top)));
    const right = Math.min(innerWidth, Math.max(...rs.map((b) => b.right)));
    const bottom = Math.min(innerHeight, Math.max(...rs.map((b) => b.bottom)));
    return right - x > 20 && bottom - y > 20 ? { x: Math.ceil(x), y: Math.ceil(y), width: Math.floor(right - x) - 1, height: Math.floor(bottom - y) - 1 } : null;
  }, [hide, root]);
  if (!area) return 0;
  const before = await page.screenshot({ clip: area });
  await page.evaluate(([h, r]) => document.querySelectorAll<HTMLElement>(r + " " + h).forEach((e) => e.style.setProperty("visibility", "hidden", "important")), [hide, root]);
  await page.waitForTimeout(150);
  const after = await page.screenshot({ clip: area });
  await page.evaluate(([h, r]) => document.querySelectorAll<HTMLElement>(r + " " + h).forEach((e) => e.style.removeProperty("visibility")), [hide, root]);
  const [a, b] = await Promise.all([sharp(before).removeAlpha().raw().toBuffer(), sharp(after).removeAlpha().raw().toBuffer()]);
  let changed = 0;
  for (let i = 0; i < a.length; i += 3) if (Math.max(Math.abs(a[i]! - b[i]!), Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!)) > 10) changed++;
  return changed / (a.length / 3);
}

// One test per window: each a new visit (a new browser context: empty cache, as in a private window).
for (const size of [null, [1440, 900], [1920, 1080], [1280, 800]] as ([number, number] | null)[]) {
  test("4. the home page: every decor and The Safi Link drawn as soon as their section arrives, " + (size ? size.join("x") : "as it is"), async ({ page }, info) => {
    test.setTimeout(180_000);
    test.skip(phone(info.project.name) && size !== null, "the phone as it is");
    test.skip(safari(info.project.name) && size !== null && size[0] > 1440, "a MacBook");
    test.skip(info.project.name === "desktop" && size?.[0] === 1280, "Safari's MacBook 13\"");
    await resize(page, size);
    await open(page, "/");
    await page.waitForTimeout(1500);
    const targets = await page.evaluate(() => [
      ...[...document.querySelectorAll("[data-home-world]")].map((w) => ({ root: "[data-home-world='" + w.getAttribute("data-home-world") + "']", hide: "[data-home-world-decor]" })),
      ...(document.querySelector("#home-safe-link") ? [{ root: "#home-safe-link", hide: "img" }] : []),
    ]);
    expect(targets.length, "the worlds of the home page").toBeGreaterThanOrEqual(4);
    const vh = page.viewportSize()!.height;
    const vw = page.viewportSize()!.width;
    if (!phone(info.project.name)) await page.mouse.move(vw / 2, vh / 2);
    for (const t of targets) {
      const at = info.project.name + " " + (size ? size.join("x") : "as it is") + " " + t.root;
      // Scrolled to like a visitor: small steps until the middle of its section is in the middle of the screen.
      for (let i = 0; i < 200; i++) {
        const mid = await page.locator(t.root).evaluate((e) => {
          const r = e.getBoundingClientRect();
          return r.top + Math.min(r.height, innerHeight) / 2;
        });
        if (Math.abs(mid - vh / 2) < 60) break;
        const step = Math.max(-240, Math.min(240, mid - vh / 2));
        if (phone(info.project.name)) await page.evaluate((s) => window.scrollBy(0, s), step);
        else await page.mouse.wheel(0, step);
        await page.waitForTimeout(120);
      }
      // Drawn within a second and a half of arriving (the time of a glance): a part of it changes when hidden (measured on 12/12:
      // 0.14 to 0.47 drawn, 0 when black).
      let last = 0;
      try {
        await expect.poll(async () => (last = await drawn(page, t.hide, t.root)), { message: at + ": its decor drawn", timeout: 1_500, intervals: [300, 400, 500] }).toBeGreaterThan(0.05);
      } catch (e) {
        const state = await page.evaluate(([r, h]) => [...document.querySelectorAll(r + " " + h)].map((el) => {
          const b = el.getBoundingClientRect();
          const img = el as HTMLImageElement;
          return { tag: el.tagName, complete: img.complete, src: (img.currentSrc || "").split("/").pop(), box: [b.left, b.top, b.width, b.height].map(Math.round), vis: getComputedStyle(el).visibility, op: getComputedStyle(el).opacity, y: Math.round(scrollY) };
        }), [t.hide, t.root]);
        console.log(at, "NOT drawn", last.toFixed(3), JSON.stringify(state));
        await page.screenshot({ path: info.outputPath("not-drawn.jpg"), type: "jpeg", quality: 60 });
        throw e;
      }
      console.log(at, "drawn", last.toFixed(3));
    }
  });
}

test("5. Signature Trunks: the Signature Trunk opens again; the octagon of Noah Okafor shows its trunk", async ({ page }, info) => {
  test.setTimeout(120_000);
  await open(page, "/boxes");
  const card = page.locator("[data-box='signature-trunk']");
  await expect(card, info.project.name + ": the Signature Trunk among the trunks").toHaveCount(1);
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator("[data-trunk-open]")).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await card.locator("[data-trunk-open]").click().catch(() => {});
    if ((await card.locator("[data-trunk-state]").getAttribute("data-trunk-state")) !== "closed") break;
    await page.waitForTimeout(600);
  }
  await expect(card.locator("[data-trunk-video='opening']")).toHaveAttribute("src", /\/media\/trunks\/signature-trunk\/opening\.[0-9a-f]+\.mp4/);
  await expect(card.locator("[data-trunk-state]")).toHaveAttribute("data-trunk-state", "open", { timeout: 20_000 });
  await expect(card.locator("[data-trunk-image='open']")).toHaveAttribute("data-shown", "");
  await open(page, "/pieces/" + OCTAGON);
  await expect(page.locator("#piece-trunk"), "the octagon: its trunk").toHaveCount(1);
  const trunk = page.locator("section:has(#piece-trunk)").last();
  await trunk.scrollIntoViewIfNeeded();
  await expect(trunk.locator("img").first()).toBeVisible();
});

test("6. the home page: the Safi Link lower, every lamp seen over its bust, a spot on each bust", async ({ page }, info) => {
  test.skip(true, "Ancienne salle du musée (avant le 13/12/2026) : remplacé par tests/musee1312.spec.ts (la salle de Yoni).");
  test.setTimeout(180_000);
  const sizes: ([number, number] | null)[] = phone(info.project.name) ? [null] : safari(info.project.name) ? [[1280, 800], [1440, 900]] : [[1440, 900], [1920, 1080], [2560, 1440], [810, 1080]];
  await open(page, "/");
  for (const size of sizes) {
    await resize(page, size);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator("[data-musee-bust][data-loaded]")).toHaveCount(7, { timeout: 20_000 });
    await page.waitForTimeout(500);
    const at = info.project.name + " " + (size ? size.join("x") : "phone");
    const m = await page.evaluate(() => {
      const frame = document.querySelector("[data-home-photo-frame]")!.getBoundingClientRect();
      const busts = [...document.querySelectorAll<HTMLElement>("[data-musee-bust]")].map((b) => ({ depth: Number(b.dataset.depth), r: b.querySelector("img")!.getBoundingClientRect(), spot: !!b.querySelector("[data-musee-spot]") }));
      const lamps = [...document.querySelectorAll<HTMLElement>("[data-musee-lamp]")].map((l) => ({ depth: Number(l.dataset.depth), r: l.getBoundingClientRect() }));
      const caption = document.querySelector("[data-home-tagline]")!.getBoundingClientRect();
      return { frame: { top: frame.top, bottom: frame.bottom, left: frame.left, right: frame.right }, busts: busts.map((b) => ({ depth: b.depth, top: b.r.top, bottom: b.r.bottom, left: b.r.left, right: b.r.right, spot: b.spot })), lamps: lamps.map((l) => ({ depth: l.depth, cx: l.r.left + l.r.width / 2, cy: l.r.top + l.r.height / 2 })), caption: caption.top };
    });
    const centre = m.busts.find((b) => b.depth === -1)!;
    // The Safi Link: air under the menu (no longer touching it), whole, above the words.
    expect((centre.top - m.frame.top) / (m.frame.bottom - m.frame.top), at + ": the Safi Link lower").toBeGreaterThan(0.1);
    expect(centre.bottom, at + ": above the words").toBeLessThan(m.caption);
    // Every bust with its spot; every lamp over its bust and never behind it.
    for (const b of m.busts) expect(b.spot, at + ": a spot on each bust").toBe(true);
    expect(m.lamps.length, at + ": the lamps").toBe(7);
    for (const l of m.lamps) {
      const under = m.busts.filter((b) => b.depth === l.depth).sort((a, b) => Math.abs((a.left + a.right) / 2 - l.cx) - Math.abs((b.left + b.right) / 2 - l.cx))[0]!;
      const seen = l.cy > m.frame.top && l.cx > m.frame.left && l.cx < m.frame.right;
      if (seen) expect(l.cy, at + ": lamp of depth " + l.depth + " over its bust, never hidden").toBeLessThan(under.top - 2);
    }
  }
});

test("7. a playing video never shows its waiting image behind it", async ({ page }, info) => {
  test.setTimeout(120_000);
  await open(page, "/pieces/" + KEITA);
  const video = page.locator("video").first();
  await video.scrollIntoViewIfNeeded();
  await video.evaluate(async (v: HTMLVideoElement) => {
    v.muted = true;
    v.volume = 0;
    await v.play().catch(() => {});
  });
  await expect(video, info.project.name + ": playing").toHaveAttribute("data-played", "", { timeout: 20_000 });
  expect(await video.evaluate((v) => getComputedStyle(v).backgroundImage), "no waiting image behind a playing video").toBe("none");
});

test("8. The Atelier on a MacBook 13\" (Safari): the five doors whole, the same size", async ({ page }, info) => {
  test.skip(phone(info.project.name), "a computer");
  await open(page, "/atelier");
  for (const size of [[1280, 800], [1440, 900]] as [number, number][]) {
    await resize(page, size);
    const doors = await page.locator("[data-atelier-door]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height })));
    expect(doors.length).toBe(5);
    for (const d of doors) {
      expect(d.l, size.join("x") + ": a door whole on the left").toBeGreaterThanOrEqual(0);
      expect(d.r, size.join("x") + ": a door whole on the right").toBeLessThanOrEqual(size[0]);
      expect(Math.abs(d.w - doors[0]!.w), "the same width").toBeLessThanOrEqual(1);
      expect(Math.abs(d.h - doors[0]!.h), "the same height").toBeLessThanOrEqual(1);
      expect(Math.abs(d.t - doors[0]!.t), "on one line").toBeLessThanOrEqual(1);
    }
  }
});
