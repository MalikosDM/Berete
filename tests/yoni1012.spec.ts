// The returns of Yoni of 10/12/2026 (two video calls, the screens he shared read frame by frame) and his brief for Losene Keita
// (« Y copie 29 »). Meant to be run ONLINE (BASE_URL=https://beretejewellers.com, ACCESS_TEST_TOKEN), on a computer (Chromium
// 1440, then 1280, 1512, 1728, 1920, 2560 in the test), on Safari (WebKit 1280, 1512, 1728) and on the iPhone:
// 1. the buttons of action filled (rose gold), WhatsApp outlined in rose gold everywhere since 11/12/2026 (green tried for a day:
//    the icon at the top right, the bar of the phone, never green);
//    the menu: The Berete Circle between The Bespoke Journey and The House;
// 2. the home page in its new order (the museum, the house, the Butterfly in its world, The Safi Link on its front photo p07, the
//    Genki Dama in its world, the creations, the two rings side by side, Press, The House), The Mechanism gone (to The Atelier);
// 3. The Atelier: five doors (an image, a title), in and out in one gesture; 01 the sphere that turns, 02 the top that lifts off
//    (VfB, Inter), The Mechanism, the making-of of the jersey of Noah Okafor;
// 4. the pages of the pieces: the block of words, « Back to All Creations » (top and end), only the arrow to the next piece,
//    « Watch the Making-of » at the end only (its film closes on the piece), photos whole (never cropped), Composition compact;
//    the text the same size on every MacBook;
// 5. Dragon Ball in its first world (title in blue neon), Tulips and Losene Keita from the front, VfB sharp, Inter without the
//    photos in white gloves, Michy Batshuayi only p48 and p41, the film of the handover of Keita (on a click, with its sound);
// 6. the trunks: the Dragon Ball Trunk whole, those that do not open added after the others (never a name of ours);
// 7. The Bespoke Journey: a great title, the place of its film (its 6 steps meanwhile), its words in a FAQ, Begin Your Creation.
// Silent (fixtures).
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const safari = (name: string) => name === "safari";
/** WhatsApp, no fill and its words in rose gold (Yoni, 11/12/2026: « le vert ici, ça fait tache »). */
const WA_FILL = "rgba(0, 0, 0, 0)";
// Champagne rose gold since 16/12/2026 (--champagne of src/index.css, #D9B89C).
const WA_INK = "rgb(217, 184, 156)";
const KEITA = "losene-keita-black-panther";
const DRAGON = "kevin-schade-dragon-ball-pendant";
const TULIPS = "tulips-on-tour-medallion";
const VFB = "vfb-stuttgart-dfb-pokal-2025";
const INTER = "campione-d-italia-2023-2024";
const SKP = "skp-the-butterfly-effect";
const JERSEY = "noah-okafor-jersey-pendant";
const SAMPLE = [KEITA, DRAGON, TULIPS, VFB, INTER, SKP, JERSEY];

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

/** Every image of the page asked for: the page scrolled to its foot, then back to the top. */
async function loadAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(window.innerHeight * 0.6)) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    // At most 10 s for the last images (a lazy image never asked for would wait forever).
    await Promise.race([Promise.all([...document.images].filter((i) => !i.complete).map((i) => i.decode().catch(() => undefined))), new Promise((r) => setTimeout(r, 10_000))]);
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}

/** Is a button filled: a colour or a gradient behind its words (never the old thin outline on the black). */
async function filled(page: Page, selector: string): Promise<{ n: number; empty: string[] }> {
  return page.evaluate((sel) => {
    const els = [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.getClientRects().length > 0);
    const empty = els
      .filter((e) => {
        const s = getComputedStyle(e);
        const color = s.backgroundColor;
        const clear = color === "transparent" || /rgba\(.*,\s*0\)$/.test(color);
        return clear && !s.backgroundImage.includes("gradient");
      })
      .map((e) => (e.textContent ?? "").trim().slice(0, 40));
    return { n: els.length, empty };
  }, selector);
}

/** Nothing wider than the screen. */
async function wider(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

test.describe("Retours de Yoni du 10/12", () => {
  test("1. boutons pleins, WhatsApp en contour or rose, ordre du menu", async ({ page }, info) => {
    await open(page, "/");
    const begin = await filled(page, "a[href$='/contact'].btn-primary, [data-home-explore]");
    expect(begin.n, "Begin Your Creation / Explore the Creations").toBeGreaterThan(0);
    expect(begin.empty, "boutons pleins").toEqual([]);
    if (phone(info.project.name)) {
      // The bar of the phone (it comes once the opening is passed): Begin Your Creation filled, WhatsApp outlined.
      await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
      await page.waitForTimeout(800);
      const barBegin = await filled(page, "[data-mobile-bar] a.btn-primary");
      expect(barBegin.n, "Begin Your Creation dans la barre du bas").toBe(1);
      expect(barBegin.empty).toEqual([]);
      const bar = page.locator("[data-wa-button]").first();
      await expect(bar).toBeVisible();
      expect(await bar.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(WA_FILL);
      expect(await bar.evaluate((e) => getComputedStyle(e).color)).toBe(WA_INK);
    } else {
      const wa = page.locator("[data-wa-header]").first();
      await expect(wa).toBeVisible();
      expect(await wa.evaluate((e) => getComputedStyle(e).backgroundColor), "WhatsApp en haut à droite").toBe(WA_FILL);
      expect(await wa.evaluate((e) => getComputedStyle(e).color), "WhatsApp en haut à droite").toBe(WA_INK);
      // The menu: The Atelier, Signature Trunks, The Bespoke Journey, The Berete Circle, The House, Press.
      const order = await page.evaluate(() => {
        const want = ["/atelier", "/boxes", "/process", "/players", "/about", "/press"];
        const links = [...document.querySelectorAll<HTMLAnchorElement>("header a[href]")].filter((a) => a.getClientRects().length > 0);
        const seen: string[] = [];
        for (const a of links) {
          const p = new URL(a.href).pathname.replace(/^\/(fr|es|de|nl|ar)(?=\/)/, "");
          if (want.includes(p) && !seen.includes(p)) seen.push(p);
        }
        return seen;
      });
      expect(order).toEqual(["/atelier", "/boxes", "/process", "/players", "/about", "/press"]);
    }
    // The cards of the creations: « Enter the World » filled. (14/12/2026, Yoni, his gallery « The Creations »: the whole card is the link,
    // a small « ENTER THE WORLD › » under its name, no big button: tests/yoni1412.spec.ts.) The filled buttons on the cards of the home page.
    await open(page, "/");
    const cards = await filled(page, ".card-enter");
    expect(cards.n, "cartes des créations").toBeGreaterThan(5);
    expect(cards.empty).toEqual([]);
    // Every link to WhatsApp drawn as a button: outlined in rose gold, no fill.
    const was = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href^='https://wa.me/']:is(.btn-primary,.btn-secondary,[data-wa-button])")]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => getComputedStyle(e).backgroundColor + " " + getComputedStyle(e).color),
    );
    for (const w of was) expect(w).toBe(WA_FILL + " " + WA_INK);
  });

  test("2. accueil : ordre des sections, The Safi Link de face, plus de Mechanism", async ({ page }, info) => {
    await open(page, "/");
    const order = await page.evaluate(() => {
      // (11/12/2026) Losene Keita in his world after The Creations, then Press, then the two rings (full and on the logo in turn).
      const ids = ["[data-home-musee]", "#home-next", "#home-butterfly", "#home-safe-link", "#home-genki", "[data-home-selection]", "#home-keita", "[data-home-press]", "[data-home-champions]", "#home-house"];
      const els = ids.map((s) => document.querySelector(s));
      const missing = ids.filter((_, i) => !els[i]);
      let sorted = true;
      for (let i = 1; i < els.length; i++) {
        const a = els[i - 1];
        const b = els[i];
        if (a && b && !(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)) sorted = false;
      }
      return { missing, sorted };
    });
    expect(order.missing, "sections de l'accueil").toEqual([]);
    expect(order.sorted, "dans l'ordre de Yoni").toBe(true);
    await expect(page.locator("[data-home-innovation]"), "The Mechanism est passé dans l'Atelier").toHaveCount(0);
    // p07, the chain from the front: its photo of the site, or its copy on the deep black of the house (extra « front » = photo 07
    // of folder 16, scripts/extra-media.mjs).
    expect(await page.locator("[data-home-safe-link-photo]").getAttribute("data-home-safe-link-photo")).toMatch(/\/the-safi-link\/(p07[.]|front[.])|\/bust-the-safi-link-|\/safi\/bust-cut-/);
    // The two worlds in their decor, the piece on one side, then on the other.
    await expect(page.locator("#home-butterfly [data-home-world-decor]")).toHaveCount(1);
    await expect(page.locator("#home-genki [data-home-world-decor]")).toHaveCount(1);
    // The two rings still side by side on a computer.
    const rings = page.locator("[data-home-champions] [data-home-world]");
    expect(await rings.count()).toBe(2);
    if (!phone(info.project.name)) {
      const [a, b] = [await rings.nth(0).boundingBox(), await rings.nth(1).boundingBox()];
      expect(a && b && Math.abs(a.y - b.y) < 4 && b.x > a.x, "côte à côte").toBe(true);
    }
    // The busts whole on their pillars: nothing wider than the screen.
    expect(await wider(page)).toBeLessThanOrEqual(1);
  });

  test("3. l'Atelier : cinq portes, on entre et on ressort, les mécanismes, le making-of d'Okafor", async ({ page }) => {
    await open(page, "/atelier");
    const doors = page.locator("[data-atelier-door]");
    await expect(doors).toHaveCount(5);
    for (let i = 0; i < 5; i++) {
      await expect(doors.nth(i)).toBeVisible();
      await expect(doors.nth(i).locator("img").first()).toBeVisible();
      expect(((await doors.nth(i).textContent()) ?? "").trim().length, "titre de la porte").toBeGreaterThan(3);
    }
    const first = await doors.first().getAttribute("href");
    await doors.first().click();
    await expect(page).toHaveURL(new RegExp((first ?? "/atelier/").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
    const back = page.locator("[data-atelier-back]");
    await expect(back).toBeVisible();
    await back.click();
    await expect(page).toHaveURL(/\/atelier$/);
    await expect(page.locator("[data-atelier-door]").first()).toBeVisible();
    // Engineering the Extraordinary (its chapter): 01 the sphere that turns (title in the style of its world), 02 the top that lifts off.
    await open(page, "/atelier/engineering");
    await expect(page.locator("[data-mechanism='sphere'] [data-sphere-loop]")).toHaveCount(1);
    await expect(page.locator("[data-mechanism='sphere'] [data-mech-title][data-u-title]")).toHaveCount(1);
    expect(await page.locator("[data-mechanism='lift'] [data-lift-photo]").count()).toBeGreaterThanOrEqual(2);
    await expect(page.locator("[data-atelier-mechanism]")).toHaveCount(1);
    await open(page, "/atelier/making-of");
    await expect(page.locator(`[data-atelier-film='${JERSEY}']`)).toHaveCount(1);
    expect(await wider(page)).toBeLessThanOrEqual(1);
  });

  test("4. pages des pièces : retour aux créations, flèche suivante seule, making-of en bas, boutons pleins", async ({ page }, info) => {
    test.setTimeout(240_000);
    for (const slug of SAMPLE) {
      await open(page, "/pieces/" + slug);
      await expect(page.locator("[data-piece-intro]"), slug).toBeVisible();
      await expect(page.locator("[data-back-creations='top']"), slug).toHaveCount(1);
      await expect(page.locator("[data-back-creations='end']"), slug).toHaveCount(1);
      await expect(page.locator("[data-piece-nav-link='next']"), slug).toHaveCount(1);
      await expect(page.locator("[data-piece-nav-link='prev']"), slug).toHaveCount(0);
      await expect(page.locator("[data-piece-section='opening'] [data-watch-making]"), slug).toHaveCount(0);
      const intro = await filled(page, "[data-piece-intro] a.btn-primary, [data-piece-intro] .btn-primary");
      expect(intro.empty, slug).toEqual([]);
      expect(await wider(page), slug).toBeLessThanOrEqual(1);
    }
    // « Watch the Making-of » at the end of the page: its film opens there and closes back on the piece.
    await open(page, "/pieces/" + JERSEY);
    const watch = page.locator("[data-watch-making]");
    await expect(watch).toHaveCount(1);
    await watch.scrollIntoViewIfNeeded();
    await watch.click();
    const room = page.locator("[data-atelier-room]");
    await expect(room).toBeVisible();
    expect(await room.locator("video").first().getAttribute("src").catch(() => null) ?? (await room.innerHTML())).toContain("okafor-making-of");
    await page.keyboard.press("Escape");
    await expect(room).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp("/pieces/" + JERSEY));
    if (!phone(info.project.name)) await expect(page.locator("[data-back-creations='top']")).toHaveCount(1);
  });

  test("4b. photos entières (jamais recadrées), Composition compacte, texte fixe sur MacBook", async ({ page }, info) => {
    test.setTimeout(240_000);
    for (const slug of [KEITA, SKP, INTER]) {
      await open(page, "/pieces/" + slug);
      await loadAll(page);
      const off = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLImageElement>(".ratio-frame img, [data-detail-frame] img")]
          .filter((i) => i.complete && i.naturalWidth > 0 && i.getClientRects().length > 0 && getComputedStyle(i).objectFit === "cover")
          .map((i) => {
            const r = i.getBoundingClientRect();
            const box = r.width / r.height;
            const own = i.naturalWidth / i.naturalHeight;
            return { src: i.currentSrc.split("/").slice(-2).join("/"), gap: Math.abs(box - own) / own };
          })
          .filter((x) => x.gap > 0.03),
      );
      expect(off, slug + " : photos recadrées").toEqual([]);
    }
    if (phone(info.project.name)) return;
    // The MacBooks of Yoni (1512 × 982 and 1728 × 1117), and 2056 × 1329 (a MacBook Pro 16 at its largest): the text of the site
    // at 15 px, as on any computer of 1 440 px, never grown; the Composition of the Butterfly inside its frame.
    for (const [w, h] of [
      [1512, 982],
      [1728, 1117],
      [2056, 1329],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await open(page, "/pieces/" + SKP);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), w + " px").toBe("15px");
      const band = page.locator("[data-composition-band]").first();
      if ((await band.count()) > 0) {
        await band.scrollIntoViewIfNeeded();
        const r = await band.boundingBox();
        expect(r && r.x >= -1 && r.x + r.width <= w + 1, "Composition dans l'écran à " + w).toBe(true);
      }
      expect(await wider(page), w + " px").toBeLessThanOrEqual(1);
    }
    if (!safari(info.project.name)) {
      for (const w of [1280, 1920, 2560]) {
        await page.setViewportSize({ width: w, height: Math.round(w * 0.5625) });
        await open(page, "/");
        expect(await wider(page), "accueil " + w).toBeLessThanOrEqual(1);
        await open(page, "/pieces/" + KEITA);
        expect(await wider(page), "Keita " + w).toBeLessThanOrEqual(1);
      }
    }
  });

  test("5. univers et pièces : Dragon Ball, Tulips, VfB, Inter, Michy, Keita", async ({ page }) => {
    test.setTimeout(240_000);
    const html = async () => page.evaluate(() => document.body.innerHTML);
    // Dragon Ball: (13/12/2026 au soir) the room of Yoni « genki-yoni », the title in blue neon.
    await open(page, "/pieces/" + DRAGON);
    expect(await html()).toContain("genki-yoni");
    await expect(page.locator("[data-u-neon]").first()).toBeVisible();
    // Tulips from the front, Keita from the front (his own cutout), VfB sharp (the photo of the page Press).
    await open(page, "/pieces/" + TULIPS);
    expect(await html()).toMatch(/cutouts\/tulips-on-tour-medallion\/p22-/);
    await open(page, "/pieces/" + VFB);
    expect(await html()).toMatch(/cutouts\/vfb-stuttgart-dfb-pokal-2025\/p13-\d+\.a95803b744/);
    // Inter: never the photos in white gloves.
    await open(page, "/pieces/" + INTER);
    await loadAll(page);
    expect(await html()).not.toMatch(new RegExp(INTER + "/p(64|65|66|69)[.]"));
    // Michy Batshuayi: only p48 and p41, on SKP and on his page.
    await open(page, "/pieces/" + SKP);
    await loadAll(page);
    const made = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLImageElement>("[data-piece-section='created-for'] img, [data-piece-section='circle'] img")]
        .map((i) => i.currentSrc || i.getAttribute("src") || "")
        .filter((s) => /hd\/michy-batshuayi/.test(s))
        .map((s) => s.match(/\/(p\d+)[.]/)?.[1]),
    );
    expect(made.length).toBeGreaterThan(0);
    for (const p of made) expect(["p48", "p41"]).toContain(p);
    await open(page, "/players/michy-batshuayi");
    await expect(page.locator("[data-player-photos] img")).toHaveCount(2);
    await page.locator("[data-player-photos]").scrollIntoViewIfNeeded();
    await expect
      .poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>("[data-player-photos] img")].map((i) => i.currentSrc.match(/\/(p\d+)[.]/)?.[1] ?? "").sort().join(",")))
      .toBe("p41,p48");
    // Losene Keita: his cutout from the front, the film of the handover (on a click, with its sound), the order of « Y copie 29 ».
    await open(page, "/pieces/" + KEITA);
    expect(await html()).toMatch(/cutouts\/losene-keita-black-panther\/p10-\d+\.66404b6622/);
    const film = page.locator("[data-handover-film]");
    await expect(film).toHaveCount(1);
    expect(await film.innerHTML()).toContain("keita-handover");
    const autoplay = await film.locator("video").evaluateAll((v) => v.some((x) => (x as HTMLVideoElement).autoplay));
    expect(autoplay, "lecture au clic seulement").toBe(false);
    const sections = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-piece-section]")].map((s) => s.dataset.pieceSection));
    const at = (s: string) => sections.indexOf(s);
    expect(at("opening")).toBe(0);
    for (const [a, b] of [
      ["angles", "composition"],
      ["composition", "details"],
      ["details", "circle"],
      ["circle", "celebration"],
    ] as const) {
      expect(at(a), a).toBeGreaterThanOrEqual(0);
      expect(at(a) < at(b), a + " avant " + b).toBe(true);
    }
  });

  test("6. Signature Trunks : la malle Dragon Ball entière, les écrins qui ne s'ouvrent pas, aucun nom inventé", async ({ page }) => {
    await open(page, "/boxes");
    expect(await page.evaluate(() => document.body.innerHTML)).toContain("dragon-ball-trunk/closed-");
    expect(await page.evaluate(() => document.body.innerHTML)).toContain(".5032371e4f.");
    const still = page.locator("[data-still-trunks] [data-box-still]");
    expect(await still.count()).toBeGreaterThanOrEqual(5);
    // The trunks that open first, then those that do not.
    const after = await page.evaluate(() => {
      const opening = [...document.querySelectorAll("[data-box]:not([data-box-still])")].pop();
      const first = document.querySelector("[data-box-still]");
      return !!opening && !!first && !!(opening.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(after).toBe(true);
    // The portrait trunk keeps no visible name of ours.
    const portrait = page.locator("[data-box='portrait-trunk'] h3");
    if ((await portrait.count()) > 0) expect(await portrait.evaluate((e) => e.classList.contains("sr-only"))).toBe(true);
    expect(await wider(page)).toBeLessThanOrEqual(1);
  });

  test("7. The Bespoke Journey : grand titre, zone du film, FAQ dépliable, Begin plein", async ({ page }) => {
    await open(page, "/process");
    await expect(page.locator("h1").first()).toBeVisible();
    const zone = page.locator("[data-journey-zone]");
    await expect(zone).toHaveCount(1);
    if ((await zone.getAttribute("data-journey-zone")) === "steps") await expect(page.locator("[data-timeline-step]")).toHaveCount(6);
    const faq = page.locator("[data-journey-faq] details");
    expect(await faq.count()).toBeGreaterThanOrEqual(5);
    const q = faq.first();
    expect(await q.evaluate((d) => (d as HTMLDetailsElement).open)).toBe(false);
    await q.locator("summary").click();
    expect(await q.evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true);
    const end = await filled(page, "main a[href$='/contact'].btn-primary");
    expect(end.n).toBeGreaterThan(0);
    expect(end.empty).toEqual([]);
    await open(page, "/process#private-atelier");
    await expect.poll(() => page.locator("#private-atelier").evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true);
    expect(await wider(page)).toBeLessThanOrEqual(1);
  });
});
