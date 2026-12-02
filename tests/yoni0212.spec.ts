import { expect, test, type Page } from "./fixtures";
import { defaultCatalogue } from "../src/data/catalogue";
import { resolveAtelier } from "../src/data/atelier";
import { completeMakingOf } from "../src/data/making";
import { MUSEE_DEFAULT } from "../src/data/musee";
import scenes from "../src/data/scenes.generated.json" with { type: "json" };
import { publicCatalogue } from "../src/data/relations";
import {
  SAFE_LINK_CTA,
  SAFE_LINK_DETAILS,
  SAFE_LINK_HERO,
  SAFE_LINK_HOME,
  SAFE_LINK_LANGUAGE,
  SAFE_LINK_MOTION,
  SAFE_LINK_SPECS,
  SAFE_LINK_STORY,
} from "../src/data/safeLink";
import { withLinkName } from "../src/lib/linkName";
import { watch } from "./helpers";

// The pass of 2/12/2026: Yoni's notes of 29/11 and his brief « The Safe Link » (.local/yoni-0212/). The museum of the home page in
// two versions (A: the Safi Link on the central plinth; B: the room all black, the Sirius trunk on the floor), the dark atelier at
// the top of The Atelier (no craftsmen to click) and behind every film, « Watch the Making Of » in the opening of every piece that
// has its film, the page of the signature chain in the order of the brief, word for word, its block on the home page. Silent.
const cat = publicCatalogue(defaultCatalogue);
const phone = (name: string) => name.startsWith("iphone");
const SAFE = "/pieces/the-safi-link";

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

/** The text of an element as read (its spaces gathered). */
const said = (s: string) => s.replace(/\s+/g, " ").trim();

test("1. the museum: A (the Safi Link on the central plinth, highlighted) and B (the trunk on the floor of the black room), every bust a link, whole", async ({ page }, info) => {
  const problems = watch(page);
  for (const version of ["a", "b"] as const) {
    await visit(page, "/?musee=" + version);
    const section = page.locator("[data-home-musee]");
    await expect(section).toHaveAttribute("data-musee-version", version);
    await expect(page.locator("[data-musee-decor]")).toHaveAttribute("src", new RegExp("/media/pages/musee/decor-" + version + "-"));
    await expect(page.locator("[data-musee-bust][data-loaded]")).toHaveCount(version === "a" ? 7 : 6, { timeout: 15_000 });
    const centre = page.locator("[data-musee-centre]");
    if (version === "a") {
      await expect(centre).toHaveAttribute("data-musee-bust", "the-safi-link");
      await expect(centre).toHaveAttribute("href", /\/pieces\/the-safi-link$/);
    } else await expect(centre).toHaveCount(0);
    const m = await page.evaluate(() => ({
      header: document.querySelector("header")!.getBoundingClientRect().bottom,
      vw: innerWidth,
      vh: innerHeight,
      busts: [...document.querySelectorAll("[data-musee-bust]")].map((b) => {
        const r = b.querySelector("img")!.getBoundingClientRect();
        return { slug: b.getAttribute("data-musee-bust")!, href: b.getAttribute("href")!, centre: b.hasAttribute("data-musee-centre"), top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width };
      }),
    }));
    expect(m.busts.filter((b) => !b.centre).map((b) => b.slug)).toEqual(MUSEE_DEFAULT);
    for (const b of m.busts) {
      expect(b.href, b.slug).toMatch(new RegExp("/pieces/" + b.slug + "$"));
      expect(b.top, version + " " + b.slug + " under the menu").toBeGreaterThanOrEqual(m.header - 1);
      expect(b.bottom, version + " " + b.slug).toBeLessThanOrEqual(m.vh + 1);
    }
    // On a computer every bust on the screen; on a phone the central one at least (the others by a swipe), whole.
    const seen = phone(info.project.name) ? m.busts.filter((b) => (b.left + b.right) / 2 > 0 && (b.left + b.right) / 2 < m.vw) : m.busts;
    expect(seen.length, version + " busts on the screen").toBeGreaterThanOrEqual(2);
    for (const b of seen) {
      expect(b.left, version + " " + b.slug).toBeGreaterThanOrEqual(-1);
      expect(b.right, version + " " + b.slug).toBeLessThanOrEqual(m.vw + 1);
    }
    // Version A: the Safi Link the largest bust of the room, in the middle of the screen at first.
    if (version === "a") {
      const c = m.busts.find((b) => b.centre)!;
      for (const b of m.busts.filter((x) => !x.centre)) expect(c.w, b.slug).toBeGreaterThan(b.w);
      expect(Math.abs((c.left + c.right) / 2 - m.vw / 2)).toBeLessThan(m.vw * 0.08);
    }
    // Version B: the trunk on the floor of the room at the size of a real case there (2/12/2026: smaller, in the perspective),
    // never over a bust nor over the signature, on a computer and on a phone.
    if (version === "b") {
      const t = await page.evaluate((tr) => {
        const STAGE = { x: 0.27, y: 0.125, w: 0.46, h: 0.65 };
        const st = document.querySelector("[data-musee-stage]")!.getBoundingClientRect();
        const sx = (x: number) => st.left + ((x - STAGE.x) / STAGE.w) * st.width;
        const sy = (y: number) => st.top + ((y - STAGE.y) / STAGE.h) * st.height;
        const caption = document.querySelector("[data-home-tagline]")!.getBoundingClientRect();
        return { left: sx(tr.x - tr.w / 2), right: sx(tr.x + tr.w / 2), top: sy(tr.y - tr.h), bottom: sy(tr.y), caption: caption.top };
      }, scenes.musee.trunk);
      expect(t.bottom, "the trunk above the signature").toBeLessThan(t.caption - 12);
      for (const b of m.busts) {
        const apart = t.right < b.left || t.left > b.right || t.bottom < b.top || t.top > b.bottom;
        expect(apart, "the trunk over the bust " + b.slug).toBe(true);
      }
      const front = Math.max(...m.busts.map((b) => b.w));
      expect(t.right - t.left, "the trunk at the size of a real case").toBeLessThan(front * 2.6);
    }
    await page.screenshot({ path: info.outputPath("musee-" + version + ".jpg"), type: "jpeg", quality: 60 });
  }
  // The central bust opens its bubble too (a first touch on a phone), then its page.
  await visit(page, "/?musee=a");
  const centre = page.locator("[data-musee-centre]");
  if (phone(info.project.name)) {
    await centre.tap();
    await expect(page.locator("[data-musee-bubble='the-safi-link']")).toBeVisible();
    await page.locator("[data-musee-bubble='the-safi-link']").tap();
  } else {
    await centre.hover();
    await expect(page.locator("[data-musee-bubble='the-safi-link']")).toBeVisible();
    await centre.click();
  }
  await expect(page).toHaveURL(/\/pieces\/the-safi-link$/);
  expect(problems.errors).toEqual([]);
});

test("2. The Atelier: the dark atelier at the top, nothing to click in it; a making-of plays over it, blurred, never on a flat ground", async ({ page }, info) => {
  const problems = watch(page);
  await visit(page, "/atelier");
  const hero = page.locator("[data-atelier-hero]");
  await expect(hero.locator("[data-atelier-decor]")).toHaveJSProperty("complete", true);
  expect(await hero.locator("[data-atelier-decor]").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("[data-artisan]")).toHaveCount(0);
  await expect(hero.locator("a, button")).toHaveCount(0);
  const box = (await hero.locator("[data-atelier-decor]").boundingBox())!;
  expect(box.height).toBeGreaterThan(phone(info.project.name) ? 300 : 450);
  // The rest of the page as it was.
  await expect(page.locator("[data-engineering]")).toHaveCount(1);
  // A making-of opened from its piece: over the dark atelier, blurred.
  await visit(page, "/atelier?piece=vfb-stuttgart-dfb-pokal-2025");
  const room = page.locator("[data-atelier-room]");
  await expect(room).toBeVisible();
  const ground = await room.evaluate((el) => {
    const img = [...el.querySelectorAll("img")].find((i) => /\/media\/pages\/atelier\/atelier-room/.test(i.currentSrc || i.src));
    return img ? { src: img.currentSrc || img.src, blur: getComputedStyle(img).filter, w: img.getBoundingClientRect().width } : null;
  });
  expect(ground, "the dark atelier behind the film").not.toBeNull();
  expect(ground!.blur).toContain("blur");
  expect(ground!.w).toBeGreaterThan(300);
  await page.screenshot({ path: info.outputPath("film-sur-atelier.jpg"), type: "jpeg", quality: 60 });
  expect(problems.errors).toEqual([]);
});

test("3. « Watch the Making Of » in the opening of every piece with its film, seen without scrolling, straight to its making-of", async ({ page }, info) => {
  test.setTimeout(6 * 60_000);
  const problems = watch(page);
  const withFilm = cat.pieces.filter((p) => p.published !== false && Boolean(resolveAtelier(p.slug, p.atelier) || completeMakingOf(p.slug, p.atelier)));
  expect(withFilm.length).toBeGreaterThan(5);
  for (const p of withFilm) {
    await visit(page, "/pieces/" + p.slug);
    const button = page.locator("[data-watch-making]:visible");
    await expect(button, p.slug).toHaveCount(1);
    await expect(button).toHaveAttribute("href", new RegExp("/atelier\\?piece=" + p.slug + "$"));
    const b = (await button.boundingBox())!;
    const vh = page.viewportSize()!.height;
    expect(b.y + b.height, p.slug + " seen without scrolling").toBeLessThanOrEqual(vh);
    expect(b.height, p.slug).toBeGreaterThanOrEqual(phone(info.project.name) ? 48 : 40);
    // Never hidden under the bar at the foot of a phone.
    if (phone(info.project.name)) {
      const bar = await page.evaluate(() => document.querySelector("[data-mobile-bar]")?.getBoundingClientRect().top ?? innerHeight);
      expect(b.y + b.height, p.slug + " above the bar").toBeLessThanOrEqual(bar);
    }
  }
  // Its way: the making-of opens at once in The Atelier.
  await page.locator("[data-watch-making]:visible").click();
  await expect(page).toHaveURL(/\/atelier\?piece=/);
  await expect(page.locator("[data-atelier-room]")).toBeVisible();
  // A piece without its film: no button (the Safi Link).
  await visit(page, SAFE);
  await expect(page.locator("[data-watch-making]")).toHaveCount(0);
  expect(problems.errors).toEqual([]);
});

test("4. The Safe Link: its page in the order of the brief, Yoni's words exactly, its own world, its cards, its enquiry", async ({ page }, info) => {
  const problems = watch(page);
  await visit(page, SAFE);
  // The opening: the name, « Chapter I » discreet under it, then its subtitle; its own world (no roses); the chain whole.
  await expect(page.locator("[data-piece-opening] h1")).toHaveText(/The Safi Link/i);
  await expect(page.locator("[data-hero-chapter]")).toHaveText(SAFE_LINK_HERO.chapter);
  await expect(page.locator("[data-hero-tagline]")).toHaveText(SAFE_LINK_HERO.subtitle);
  await expect(page.locator(".universe")).toHaveAttribute("data-universe", "safe-link");
  await expect(page.locator("[data-backdrop='roses']")).toHaveCount(0);
  await expect(page.locator("[data-backdrop='safe-link']").first()).toBeAttached();
  // Its sections, in the order of the brief.
  const order = await page.locator("[data-piece-section]").evaluateAll((l) => l.map((s) => s.getAttribute("data-piece-section")));
  const want = ["opening", "angles", "composition", "details", "language", "motion"];
  const at = want.map((k) => order.indexOf(k));
  for (const [i, k] of want.entries()) expect(at[i], k).toBeGreaterThanOrEqual(0);
  expect([...at].sort((a, b) => a - b)).toEqual(at);
  const vision = order.findIndex((k) => k === "film" || k === "story");
  expect(vision).toBeGreaterThan(order.indexOf("opening"));
  expect(vision).toBeLessThan(order.indexOf("angles"));
  // The vision: its real photo on the left, the words on the right, every paragraph word for word.
  const visionSection = page.locator("[data-piece-section='film'], [data-piece-section='story']").first();
  await expect(visionSection.locator("[data-vision-photo]")).toBeVisible();
  const text = said(await visionSection.innerText());
  for (const p of SAFE_LINK_STORY) expect(text, p.slice(0, 40)).toContain(p);
  if (!phone(info.project.name)) {
    const photo = (await visionSection.locator("[data-vision-photo]").boundingBox())!;
    const words = (await visionSection.getByText(SAFE_LINK_STORY[1]!).boundingBox())!;
    expect(photo.x + photo.width).toBeLessThanOrEqual(words.x);
  }
  // Every Angle: four photos, then See More.
  await expect(page.locator("[data-piece-section='angles'] [data-angle]")).toHaveCount(4);
  await expect(page.locator("[data-piece-section='angles'] [data-angle-more]")).toBeVisible();
  // Composition: exactly the six lines of the brief, nothing else (no purity, no origin, no grade).
  const comp = said(await page.locator("[data-piece-section='composition']").innerText());
  for (const [label, value] of SAFE_LINK_SPECS) {
    expect(comp.toUpperCase()).toContain(label);
    expect(comp).toContain(value);
  }
  expect(comp).not.toMatch(/18K|14K|VVS|VS1|carat purity|origin|GIA|colou?r grade/i);
  // In the order of the brief, one regular grid (three by two on a computer, two by three on a phone), every line the same size.
  const cells = await page.locator("[data-composition-cell]").evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { label: e.querySelector("dt")!.textContent!.trim(), size: getComputedStyle(e.querySelector("dd")!).fontSize, top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width) };
    }),
  );
  expect(cells.map((c) => c.label.toUpperCase())).toEqual(SAFE_LINK_SPECS.map(([l]) => l));
  expect(new Set(cells.map((c) => c.size)).size, "one size for the six").toBe(1);
  const perRow = phone(info.project.name) ? 2 : 3;
  for (let i = 0; i < cells.length; i++) {
    expect(cells[i]!.top, cells[i]!.label + " on its row").toBe(cells[i - (i % perRow)]!.top);
    expect(cells[i]!.left, cells[i]!.label + " in its column").toBe(cells[i % perRow]!.left);
    expect(Math.abs(cells[i]!.w - cells[0]!.w)).toBeLessThanOrEqual(1);
  }
  // The Art of Detail: 01 to 04, each beside its photo; 03 the clasp.
  const details = page.locator("[data-piece-section='details']");
  for (const [title, words] of SAFE_LINK_DETAILS) {
    await expect(details.getByText(title, { exact: true })).toHaveCount(1);
    await expect(details.getByText(words, { exact: true })).toHaveCount(1);
  }
  await expect(details.locator("img[src*='/extra/the-safi-link/clasp.']")).toHaveCount(1);
  // The Language of Links: its words, three cards, the Flower and the Butterfly leading to their pages, the chain itself not a link.
  const lang = page.locator("[data-language-of-links]");
  await expect(lang.locator("h2")).toHaveText(SAFE_LINK_LANGUAGE.title);
  for (const p of SAFE_LINK_LANGUAGE.paragraphs) await expect(lang.getByText(p, { exact: true })).toHaveCount(1);
  await expect(lang.locator("[data-language-closing]")).toHaveText(SAFE_LINK_LANGUAGE.closing);
  await expect(lang.locator("[data-link-card]")).toHaveCount(3);
  await expect(lang.locator("[data-link-card='brt-flower-chain'] a")).toHaveAttribute("href", /\/pieces\/brt-flower-chain$/);
  await expect(lang.locator("[data-link-card='butterfly-chain'] a")).toHaveAttribute("href", /\/pieces\/butterfly-chain$/);
  await expect(lang.locator("[data-link-card='the-safi-link'] [aria-current='page']")).toHaveCount(1);
  await expect(lang.locator("[data-link-card='the-safi-link'] a")).toHaveCount(0);
  if (phone(info.project.name)) {
    // A row to slide on a phone.
    expect(await lang.locator("[data-link-cards]").evaluate((u) => getComputedStyle(u).overflowX)).toBe("auto");
  }
  // A Signature in Motion.
  const motion = page.locator("[data-signature-motion]");
  await expect(motion.locator("h2")).toHaveText(SAFE_LINK_MOTION.title);
  for (const p of SAFE_LINK_MOTION.paragraphs) await expect(motion.getByText(p, { exact: true })).toHaveCount(1);
  await expect(motion.locator("[data-motion-closing]")).toHaveText(SAFE_LINK_MOTION.closing);
  // The enquiry: its name in the button, the normal form of the house with the creation named; never a price or a payment.
  const end = page.locator("[data-piece-end]");
  await expect(end.getByText(SAFE_LINK_CTA.text, { exact: true })).toHaveCount(1);
  await expect(end.locator("[data-enquire]")).toHaveText(SAFE_LINK_CTA.label);
  await expect(end.locator("[data-enquire]")).toHaveAttribute("href", /\/contact\?piece=the-safi-link$/);
  await expect(page.locator("[data-want-piece]")).toHaveText(SAFE_LINK_CTA.label);
  const body = await page.locator("main").innerText();
  expect(body).not.toMatch(/[€$£]\s?\d|AED\s?\d|add to (cart|bag)|checkout|buy now/i);
  // Still worn with the jersey of Noah Okafor.
  await expect(page.locator('[data-worn-with="noah-okafor-jersey-pendant"]')).toBeVisible();
  // Never the same photo twice on its page.
  // (The opening holds a picture for computers and one for phones: only the one drawn counts.)
  const srcs = await page.locator("main img").evaluateAll((l) =>
    (l as HTMLImageElement[])
      .filter((i) => !(i.currentSrc || "").startsWith("data:") && i.getBoundingClientRect().width > 0 && !i.closest("[aria-hidden='true']"))
      .map((i) => new URL(i.currentSrc || i.src, location.href).pathname)
      .filter((s) => s.startsWith("/media/") && !s.includes("/universes/")),
  );
  const base = (s: string) => s.replace(/\.(w\d+|\d+w)?\.?/g, ".").replace(/\.[0-9a-f]{10}\./, ".");
  const seen = new Map<string, number>();
  for (const s of srcs) seen.set(base(s), (seen.get(base(s)) ?? 0) + 1);
  expect([...seen].filter(([, n]) => n > 1)).toEqual([]);
  // The enquiry form, the creation named.
  await end.locator("[data-enquire]").click();
  await expect(page).toHaveURL(/\/contact\?piece=the-safi-link/);
  expect(problems.errors).toEqual([]);
});

test("5. The Safe Link in French and Arabic: its texts translated, the figures unchanged", async ({ page }) => {
  await visit(page, "/fr" + SAFE);
  await expect(page.locator("[data-hero-chapter]")).toHaveText("Chapitre I");
  await expect(page.locator("[data-hero-tagline]")).toHaveText("Un hommage personnel. La naissance d’une signature.");
  const comp = said(await page.locator("[data-piece-section='composition']").innerText());
  for (const [, value] of SAFE_LINK_SPECS.slice(1)) expect(comp).toContain(value);
  await expect(page.locator("[data-language-of-links] h2")).toHaveText("LE LANGAGE DES MAILLONS");
  await visit(page, "/ar" + SAFE);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("[data-hero-chapter]")).toHaveText("الفصل الأول");
});

test("6. its block on the home page, right after the house: its name, « The Birth of a Signature. », one powerful real photo, its way in", async ({ page }, info) => {
  const problems = watch(page);
  await visit(page, "/");
  const block = page.locator("[data-home-safe-link]");
  const after = await page.evaluate(() => document.querySelector("#home-next")?.nextElementSibling?.id);
  expect(after).toBe("home-safe-link");
  await block.scrollIntoViewIfNeeded();
  await expect(block.locator("h2")).toHaveText(/The Safi Link|The Safe Link/i);
  await expect(block.locator("[data-home-lead]")).toHaveText(SAFE_LINK_HOME.subtitle);
  await expect(block.locator("[data-home-safe-link-cta]")).toHaveText(new RegExp(SAFE_LINK_HOME.cta, "i"));
  await expect(block.locator("[data-home-safe-link-cta]")).toHaveAttribute("href", /\/pieces\/the-safi-link$/);
  const img = block.locator("[data-home-safe-link-photo] img");
  await expect(img).toHaveAttribute("src", /\/media\/extra\/the-safi-link\//);
  await img.evaluate((i: HTMLImageElement) => i.decode().catch(() => undefined));
  expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  const vp = page.viewportSize()!;
  const photo = (await block.locator("[data-home-safe-link-photo]").boundingBox())!;
  const words = (await block.locator("[data-home-safe-link-words]").boundingBox())!;
  if (!phone(info.project.name)) {
    // « One powerful photograph » (2/12/2026): its wide frame across the whole block, its words on its black, beside the jewel.
    expect(await img.evaluate((i: HTMLImageElement) => i.currentSrc)).toMatch(/\/media\/pages\/safe-link\/wide-(flower|clasp)\./);
    const wrap = (await block.locator(".wrap").first().boundingBox())!;
    expect(photo.width, "the photo across the block").toBeGreaterThan(wrap.width * 0.85);
    expect(words.x).toBeGreaterThanOrEqual(photo.x - 1);
    expect(words.y).toBeGreaterThanOrEqual(photo.y - 1);
    expect(words.y + words.height).toBeLessThanOrEqual(photo.y + photo.height + 1);
    expect(words.x + words.width, "its words on the black, left of the jewel").toBeLessThan(photo.x + photo.width * 0.45);
  } else {
    // On a phone: the photo upright across the screen, its words just under it.
    expect(photo.width).toBeGreaterThan(vp.width * 0.8);
    expect(words.y).toBeGreaterThanOrEqual(photo.y + photo.height - 1);
    expect(words.y - (photo.y + photo.height)).toBeLessThan(60);
  }
  // One screen at most on a computer.
  const h = (await block.boundingBox())!.height;
  if (!phone(info.project.name)) expect(h).toBeLessThanOrEqual(vp.height + 2);
  expect(problems.errors).toEqual([]);
});

test("7. its other names lead to its page; its name chosen in the admin changes every text, never the grandmother's name", async ({ request }) => {
  for (const path of ["/creations/the-safe-link", "/pieces/the-safe-link", "/fr/creations/the-safe-link"]) {
    // Online, behind the door of the site under construction: the short test pass (without it, every address answers « Coming soon »).
    const pass = process.env.ACCESS_TEST_TOKEN;
    const res = await request.get(path, { maxRedirects: 0, headers: pass ? { cookie: "bj_test=" + pass } : {} });
    expect(res.status(), path).toBe(301);
    expect(res.headers()["location"], path).toMatch(/\/pieces\/the-safi-link$/);
  }
  expect(withLinkName("ENQUIRE ABOUT THE SAFI LINK", "safe")).toBe("ENQUIRE ABOUT THE SAFE LINK");
  expect(withLinkName("The Safi Link will continue to evolve", "safe")).toBe("“The Safe Link„ will continue to evolve");
  expect(withLinkName("Suspended from BERETE's detachable Safi Link", "safe")).toBe("Suspended from BERETE's detachable Safe Link");
  expect(withLinkName("Named in honour of my late grandmother, Safi, the piece", "safe")).toBe("Named in honour of my late grandmother, Safi, the piece");
  expect(withLinkName("The Safi Link", "safi")).toBe("The Safi Link");
});

test("8. ?nom=safe shows its other name everywhere, for the whole visit, without changing the choice of the admin", async ({ page }) => {
  await visit(page, SAFE + "?nom=safe");
  await expect(page.locator("html")).toHaveAttribute("data-link-name", "safe");
  await expect(page.locator("h1")).toContainText("Safe Link");
  await expect(page.locator("[data-enquire]").first()).toContainText("ENQUIRE ABOUT THE SAFE LINK");
  const text = await page.locator("main").innerText();
  expect(text).not.toContain("Safi Link");
  expect(text.toUpperCase()).not.toContain("SAFI LINK");
  // The grandmother's name stays hers.
  expect(text).toContain("grandmother, Safi,");
  // Its card on The Creations, reached inside the site, keeps the same name.
  await visit(page, "/creations/chains?nom=safe");
  await expect(page.locator("[data-piece-card]").filter({ hasText: /Safe Link/ }).first()).toBeVisible();
  await expect(page.locator("[data-piece-card]").filter({ hasText: /Safi Link/ })).toHaveCount(0);
  // Without it, the name of the admin (« The Safi Link » until Yoni chooses).
  await visit(page, SAFE + "?nom=safi");
  await expect(page.locator("h1")).toContainText("Safi Link");
});
