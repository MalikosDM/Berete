// The finishings of the returns of Yoni of 10/12/2026 (Malik, 11/12/2026). Meant to be run ONLINE (BASE_URL=https://beretejewellers.com,
// ACCESS_TEST_TOKEN): on a computer (Chromium 1440, then 1280, 1512, 1728, 1920, 2056, 2560 and the iPad in the test), on Safari
// (WebKit 1280, 1512, 1728) and on the iPhone:
// 1. the home page, The Safi Link: its photo p07 whole (never zoomed nor cropped), air all around it, inside the screen;
// 2. the home page: Losene Keita in his world (its opening of face, the KO of its universe, his words: name, line, « Created exclusively
//    for … »), full sections and sections on the logo in turn; Tulips on Tour kept off (one world only, Malik's choice to us);
// 3. the pages of the pieces, the block of words about 40 % larger on a computer (name, line, buttons), the same on every piece,
//    never over the piece nor out of the screen, no word of the name cut; phone and iPad unchanged;
// 4. Dragon Ball: the big blue sphere (since 11/12 only its lower part under the menu), the pendant whole above the foot of the
//    screen, the neon title;
// 5. VfB: its main view the whole height under the menu, whole;
// 6. The Bespoke Journey: its 6 images on one line, the same height, each whole in its shape, the titles aligned;
// 7. Signature Trunks: every « Open » filled.
// Silent (fixtures).
import { expect, test, type Page } from "./fixtures";

const phone = (name: string) => name.startsWith("iphone");
const safari = (name: string) => name === "safari";
const KEITA = "losene-keita-black-panther";
const DRAGON = "kevin-schade-dragon-ball-pendant";
const TULIPS = "tulips-on-tour-medallion";
const VFB = "vfb-stuttgart-dfb-pokal-2025";
const INTER = "campione-d-italia-2023-2024";
const SKP = "skp-the-butterfly-effect";
const JERSEY = "noah-okafor-jersey-pendant";
const SAMPLE = [KEITA, DRAGON, TULIPS, VFB, INTER, SKP, JERSEY];
const COMPUTERS: [number, number][] = [[1280, 800], [1440, 900], [1512, 982], [1728, 1117], [1920, 1080], [2056, 1290], [2560, 1440]];
const MACBOOKS: [number, number][] = [[1280, 800], [1512, 982], [1728, 1117]];
const IPADS: [number, number][] = [[810, 1080], [1080, 810]];
/** The sizes of the words before (measured online on 11/12/2026, ~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-11 - finitions/mesures): buttons 43 px high. */
const OLD_BUTTON = 43;

/** The windows of a project: the iPhone as it is, Safari on the MacBooks, Chrome on every computer and the iPad. */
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

/** Resizes the window (a computer) and lets the page settle. */
async function resize(page: Page, size: [number, number] | null) {
  if (!size) return;
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.waitForTimeout(700);
}

/** Brings the top of a section just under the menu, then waits for its images. */
async function toSection(page: Page, selector: string) {
  await page.locator(selector).first().evaluate((e) => {
    const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - header);
  });
  await page.waitForTimeout(900);
  await page.locator(selector).first().evaluate(async (e) => {
    await Promise.race([Promise.all([...e.querySelectorAll("img")].map((i) => i.decode().catch(() => undefined))), new Promise((r) => setTimeout(r, 8000))]);
  });
}

/** Nothing wider than the screen. */
async function wider(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

test.describe("Finitions des retours de Yoni du 10/12", () => {
  test("1. The Safi Link sur l'accueil : la photo p07 entière, jamais zoomée ni recadrée, de l'air autour", async ({ page }, info) => {
    test.skip(true, "Ancienne section The Safi Link de l'accueil (photo p07) : remplacée le 13/12/2026 par la salle de Yoni, vérifiée par tests/musee1312.spec.ts.");
    test.setTimeout(240_000);
    await open(page, "/");
    for (const size of windows(info.project.name)) {
      await resize(page, size);
      await toSection(page, "#home-safe-link");
      const r = await page.evaluate(() => {
        const sec = document.querySelector("#home-safe-link")!;
        const img = sec.querySelector<HTMLImageElement>("[data-home-safe-link-photo] img")!;
        const b = img.getBoundingClientRect();
        const s = sec.getBoundingClientRect();
        const header = document.querySelector("header")!.getBoundingClientRect().bottom;
        const bar = [...document.querySelectorAll<HTMLElement>("[data-mobile-bar]")].find((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden");
        const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
        const fit = getComputedStyle(img).objectFit;
        return {
          src: img.currentSrc,
          ratio: b.width / b.height,
          natural: img.naturalWidth / Math.max(1, img.naturalHeight),
          fit,
          box: [b.left, b.top, b.right, b.bottom].map(Math.round),
          section: [s.left, s.top, s.right, s.bottom].map(Math.round),
          header: Math.round(header),
          bottom: Math.round(Math.min(window.innerHeight, barTop)),
          vw: window.innerWidth,
        };
      });
      const where = (size ? size.join("x") : info.project.name) + " " + JSON.stringify(r);
      expect(r.src, where).toMatch(/\/the-safi-link\/(p07|front)[.]/);
      // In its own shape: the frame of the photo has the proportions of the file (nothing cut, nothing stretched).
      expect(Math.abs(r.ratio / r.natural - 1), "proportions de la photo " + where).toBeLessThan(0.015);
      expect(["fill", "contain", "scale-down"].includes(r.fit) || Math.abs(r.ratio / r.natural - 1) < 0.015, where).toBe(true);
      // Whole in the screen, with air: never against the menu, the bar of the phone, an edge of the screen or of its section.
      expect(r.box[1], "air sous le menu " + where).toBeGreaterThanOrEqual(r.header + 8);
      expect(r.box[3], "air en bas " + where).toBeLessThanOrEqual(r.bottom - 8);
      expect(r.box[0], "air à gauche " + where).toBeGreaterThanOrEqual(8);
      expect(r.box[2], "air à droite " + where).toBeLessThanOrEqual(r.vw - 8);
      expect(r.box[3], "dans sa section " + where).toBeLessThanOrEqual(r.section[3] - 8);
      expect(await wider(page), where).toBeLessThanOrEqual(1);
    }
  });

  test("2. accueil : Losene Keita dans son univers, sections pleines et au logo en alternance", async ({ page }, info) => {
    test.setTimeout(240_000);
    await open(page, "/");
    const order = await page.evaluate(() => {
      const ids = ["[data-home-musee]", "#home-next", "#home-butterfly", "#home-safe-link", "#home-genki", "[data-home-selection]", "#home-keita", "[data-home-press]", "[data-home-champions]", "[data-home-beyond]", "#home-house"];
      const els = ids.map((s) => document.querySelector(s));
      const present = els.map((e, i) => ({ e, id: ids[i]! })).filter((x) => x.e);
      let sorted = true;
      for (let i = 1; i < present.length; i++) if (!(present[i - 1]!.e!.compareDocumentPosition(present[i]!.e!) & Node.DOCUMENT_POSITION_FOLLOWING)) sorted = false;
      const full = present.map((x) => x.e!.hasAttribute("data-home-full") || x.e!.hasAttribute("data-home-musee"));
      return { missing: ids.filter((_, i) => !els[i] && ids[i] !== "[data-home-beyond]"), sorted, ids: present.map((x) => x.id), full, beyond: Boolean(els[9]) };
    });
    expect(order.missing, "sections de l'accueil").toEqual([]);
    expect(order.sorted, "dans l'ordre").toBe(true);
    // Full, on the logo, full…: never two full sections one after the other (The Private Atelier « Beyond the Creation » shown).
    // (13/12/2026, Yoni) The Safi Link is now a full section too, in his room: the alternation is checked around it.
    if (order.beyond) for (let i = 1; i < order.full.length; i++) if (order.ids[i] !== "#home-safe-link" && order.ids[i - 1] !== "#home-safe-link") expect(order.full[i] !== order.full[i - 1], "alternance " + order.ids[i - 1] + " → " + order.ids[i]).toBe(true);
    // One world added: Keita; Tulips on Tour off (and still in The Creations).
    await expect(page.locator("#home-tulips")).toHaveCount(0);
    await expect(page.locator(`[data-home-selection] a[href$='/pieces/${TULIPS}']`).first()).toHaveCount(1);
    const keita = page.locator("#home-keita");
    await expect(keita).toHaveAttribute("data-home-full", "");
    await expect(keita.locator(`[data-home-world='${KEITA}']`)).toHaveCount(1);
    // Its words, those of its page only.
    await expect(keita.locator("h2")).toContainText("Losene Keita");
    await expect(keita.locator("h2")).toContainText("Black Panther");
    await expect(keita.locator("[data-home-lead]")).toHaveText("The strength of a champion. The love of a father.");
    await expect(keita.locator("[data-home-dedication]")).toHaveText("Created exclusively for Losene Keita");
    await expect(keita.locator(`[data-home-enter='${KEITA}']`)).toHaveAttribute("href", `/pieces/${KEITA}`);
    for (const size of windows(info.project.name)) {
      await resize(page, size);
      await toSection(page, "#home-keita");
      const r = await page.evaluate(() => {
        const sec = document.querySelector("#home-keita")!;
        const decor = sec.querySelector<HTMLImageElement>("[data-home-world-decor]")!;
        const jewel = sec.querySelector<HTMLImageElement>(".home-world-jewel")!;
        const j = jewel.getBoundingClientRect();
        const s = sec.getBoundingClientRect();
        return { decor: decor.currentSrc, jewel: jewel.currentSrc, loaded: jewel.complete && jewel.naturalWidth > 0, j: [j.left, j.top, j.right, j.bottom].map(Math.round), s: [s.left, s.top, s.right, s.bottom].map(Math.round), vw: window.innerWidth };
      });
      const where = (size ? size.join("x") : info.project.name) + " " + JSON.stringify(r);
      // The KO, the first image of its universe (the one its page opens on); its cut-out from the front (p10).
      expect(r.decor, where).toMatch(/\/media\/universes\/keita-ko-/);
      expect(r.jewel, where).toMatch(new RegExp(`/cutouts/${KEITA}/`));
      expect(r.loaded, where).toBe(true);
      // The piece whole in its section.
      expect(r.j[0], where).toBeGreaterThanOrEqual(r.s[0]);
      expect(r.j[2], where).toBeLessThanOrEqual(Math.min(r.s[2], r.vw));
      expect(r.j[1], where).toBeGreaterThanOrEqual(r.s[1] - 1);
      expect(r.j[3], where).toBeLessThanOrEqual(r.s[3] + 1);
    }
    expect(await wider(page)).toBeLessThanOrEqual(1);
  });

  test("3. pages des pièces : les mots de l'ouverture environ 40 % plus grands, pareils partout, jamais sur la pièce", async ({ page }, info) => {
    test.setTimeout(420_000);
    for (const size of windows(info.project.name)) {
      await resize(page, size);
      const buttons = new Map<string, number>();
      for (const slug of SAMPLE) {
        await open(page, "/pieces/" + slug);
        await page.waitForTimeout(600);
        const r = await page.evaluate(() => {
          const intro = document.querySelector<HTMLElement>("[data-piece-intro]")!;
          const h1 = intro.querySelector("h1")!;
          const ltr = document.documentElement.dir !== "rtl";
          let textLeft = 1e9;
          let textRight = -1;
          const tw = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
          for (let n = tw.nextNode(); n; n = tw.nextNode()) {
            if (!n.data.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const b of range.getClientRects()) if (b.width > 0) { textRight = Math.max(textRight, b.right); textLeft = Math.min(textLeft, b.left); }
          }
          for (const el of intro.querySelectorAll(".btn-primary, .btn-secondary")) { const b = el.getBoundingClientRect(); textRight = Math.max(textRight, b.right); textLeft = Math.min(textLeft, b.left); }
          // A word of the name drawn on two lines.
          const broken: string[] = [];
          const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const re = /\S+/g;
            let m;
            while ((m = re.exec(n.data))) {
              const range = document.createRange();
              range.setStart(n, m.index);
              range.setEnd(n, m.index + m[0].length);
              if (new Set([...range.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size > 1) broken.push(m[0]);
            }
          }
          // The jewel as drawn (object-fit: contain), every view of the opening.
          let jewelLeft = 1e9;
          let jewelRight = -1;
          for (const img of document.querySelectorAll<HTMLImageElement>("[data-piece-cover] img")) {
            const b = img.getBoundingClientRect();
            if (b.width < 2 || getComputedStyle(img).visibility === "hidden" || img.closest(".lg\\:hidden")) continue;
            const k = Math.min(b.width / (img.naturalWidth || b.width), b.height / (img.naturalHeight || b.height));
            const dw = (img.naturalWidth || b.width) * k;
            jewelLeft = Math.min(jewelLeft, b.left + (b.width - dw) / 2);
            jewelRight = Math.max(jewelRight, b.left + (b.width + dw) / 2);
          }
          const btn = intro.querySelector<HTMLElement>(".btn-primary")!.getBoundingClientRect();
          const row = intro.querySelector("[data-cta-row]")?.getBoundingClientRect();
          return { ltr, textLeft, textRight, jewelLeft, jewelRight, broken, button: Math.round(btn.height), buttonFont: parseFloat(getComputedStyle(intro.querySelector(".btn-primary")!).fontSize), fit: intro.style.getPropertyValue("--fit"), rowBottom: row ? Math.round(row.bottom) : 0, vh: window.innerHeight, vw: window.innerWidth };
        });
        const where = (size ? size.join("x") : info.project.name) + " " + slug + " " + JSON.stringify(r);
        if (r.vw >= 1024) {
          // Never over the piece (16 px apart at least), never out of the screen.
          if (r.ltr && r.jewelLeft < 1e9) expect(r.textRight, "mots sur la pièce " + where).toBeLessThanOrEqual(r.jewelLeft - 16);
          expect(r.rowBottom, "boutons dans l'écran " + where).toBeLessThanOrEqual(r.vh - 8);
          expect(r.broken, "mot du nom coupé " + where).toEqual([]);
        }
        if (r.vw >= 1200) {
          // About 40 % larger (buttons 43 → 61 px), the same on every piece (unless the block had to be made smaller to fit).
          if (!r.fit) {
            expect(r.button, "bouton plus haut " + where).toBeGreaterThanOrEqual(Math.round(OLD_BUTTON * 1.3));
            buttons.set(slug, r.button);
          }
        } else if (r.vw >= 1024) {
          // An iPad held sideways (the layout of a computer): unchanged (buttons 43 px, words 11.7 px, measured online before).
          expect(r.button, where).toBe(OLD_BUTTON);
          expect(Math.abs(r.buttonFont - 11.7), where).toBeLessThan(0.1);
        } else {
          // An iPad held upright and the phone: unchanged (buttons 48 px, words 16 px, measured online before).
          expect(r.button, where).toBe(48);
          expect(r.buttonFont, where).toBe(16);
        }
      }
      if (buttons.size > 1) expect(new Set(buttons.values()).size, "même taille sur chaque pièce " + JSON.stringify([...buttons])).toBe(1);
    }
  });

  test("4. Dragon Ball : la grande sphère entière sous le menu, le pendentif entier avec de l'air en bas, le titre néon", async ({ page }, info) => {
    test.skip(phone(info.project.name), "l'ouverture du téléphone est inchangée");
    test.setTimeout(240_000);
    await open(page, "/pieces/" + DRAGON);
    await expect(page.locator("[data-piece-intro] [data-u-title]")).toBeVisible();
    expect(await page.locator("[data-u-neon]").count(), "titre néon").toBeGreaterThan(0);
    for (const size of windows(info.project.name, false)) {
      await resize(page, size);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const header = document.querySelector("header")!.getBoundingClientRect().bottom;
        const core = document.querySelector(".u-genki-core")!.getBoundingClientRect();
        const img = [...document.querySelectorAll<HTMLImageElement>("[data-piece-cover] img")].find((i) => i.getBoundingClientRect().width > 2)!;
        const b = img.getBoundingClientRect();
        const k = Math.min(b.width / img.naturalWidth, b.height / img.naturalHeight);
        const dh = img.naturalHeight * k;
        const top = b.top + (b.height - dh) / 2;
        return { header: Math.round(header), core: [core.left, core.top, core.right, core.bottom].map(Math.round), jewelTop: Math.round(top), jewelBottom: Math.round(top + dh), drawn: Math.round(dh), vh: window.innerHeight, sphereTop: document.querySelector("[data-sphere-top]") !== null };
      });
      const where = size.join("x") + " " + JSON.stringify(r);
      expect(r.sphereTop, where).toBe(true);
      // (11/12/2026, Yoni: « c'était une erreur », Malik) The sphere only by its lower part: its top above the menu, out of the screen,
      // its lower part seen under it; a large one (at least a fifth of the height under the menu). (tests/yoni1112-videos.spec.ts)
      expect(r.core[1], "le haut de la sphère au-dessus du menu " + where).toBeLessThan(r.header);
      expect(r.core[3], "le bas de la sphère sous le menu " + where).toBeGreaterThan(r.header + (r.vh - r.header) * 0.05);
      expect(r.core[3] - r.core[1], "grande sphère " + where).toBeGreaterThanOrEqual((r.vh - r.header) * 0.2);
      // The pendant under the sphere, whole, with air at the bottom (its cut-out ends 4.7 % above the foot of its file).
      expect(r.jewelBottom - r.drawn * 0.047, "air sous le pendentif " + where).toBeLessThanOrEqual(r.vh - 16);
      expect(r.drawn, "pendentif grand " + where).toBeGreaterThanOrEqual((r.vh - r.header) * 0.6);
    }
  });

  test("5. VfB : la bague de l'ouverture sur toute la hauteur, entière", async ({ page }, info) => {
    test.skip(phone(info.project.name), "l'ouverture du téléphone est inchangée");
    test.setTimeout(240_000);
    await open(page, "/pieces/" + VFB);
    for (const size of windows(info.project.name, false)) {
      await resize(page, size);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const header = document.querySelector("header")!.getBoundingClientRect().bottom;
        const img = [...document.querySelectorAll<HTMLImageElement>("[data-piece-cover] [data-place='0'] img")].find((i) => i.getBoundingClientRect().width > 2)!;
        const b = img.getBoundingClientRect();
        const k = Math.min(b.width / img.naturalWidth, b.height / img.naturalHeight);
        const dh = img.naturalHeight * k;
        const top = b.top + (b.height - dh) / 2;
        return { src: img.currentSrc, header: Math.round(header), visTop: Math.round(top + dh * 0.047), visBottom: Math.round(top + dh * (1 - 0.046)), vh: window.innerHeight, full: document.querySelector("[data-cover-full]") !== null };
      });
      const where = size.join("x") + " " + JSON.stringify(r);
      expect(r.full, where).toBe(true);
      expect(r.src, where).toMatch(/p13/);
      // Whole: from under the menu to above the foot of the screen; large: at least 85 % of that height.
      expect(r.visTop, "sous le menu " + where).toBeGreaterThanOrEqual(r.header);
      expect(r.visBottom, "au-dessus du bas " + where).toBeLessThanOrEqual(r.vh);
      expect(r.visBottom - r.visTop, "grande " + where).toBeGreaterThanOrEqual((r.vh - r.header) * 0.85);
    }
  });

  test("6. The Bespoke Journey : les 6 images sur une ligne, même hauteur, entières, titres alignés", async ({ page }, info) => {
    test.setTimeout(240_000);
    await open(page, "/process");
    const zone = page.locator("[data-journey-zone]").first();
    if ((await zone.getAttribute("data-journey-zone")) === "film") test.skip(true, "le film de cette langue a pris la place des étapes");
    for (const size of windows(info.project.name)) {
      await resize(page, size);
      await toSection(page, "[data-timeline-list]");
      // On a phone the line slides sideways: slid to its end and back, so that every image is asked for.
      await page.locator("[data-timeline-list]").evaluate(async (list) => {
        for (let x = 0; x <= list.scrollWidth; x += Math.max(80, list.clientWidth / 2)) {
          list.scrollLeft = x;
          await new Promise((r) => setTimeout(r, 250));
        }
        await Promise.race([Promise.all([...list.querySelectorAll("img")].map((i) => i.decode().catch(() => undefined))), new Promise((r) => setTimeout(r, 8000))]);
        list.scrollLeft = 0;
        await new Promise((r) => setTimeout(r, 300));
      });
      const r = await page.evaluate(() => {
        const list = document.querySelector<HTMLElement>("[data-timeline-list]")!;
        const frames = [...list.querySelectorAll<HTMLElement>("[data-timeline-frame]")];
        const titles = [...list.querySelectorAll<HTMLElement>("[data-timeline-title]")];
        return {
          frames: frames.map((f) => {
            const b = f.getBoundingClientRect();
            const img = f.querySelector("img");
            const fit = img ? getComputedStyle(img).objectFit : "";
            const i = img?.getBoundingClientRect();
            return { top: Math.round(b.top), h: Math.round(b.height), w: Math.round(b.width), right: Math.round(b.right), ratio: b.width / b.height, natural: img ? img.naturalWidth / Math.max(1, img.naturalHeight) : 0, fit, inside: i ? i.left >= b.left - 1 && i.right <= b.right + 1 && i.top >= b.top - 1 && i.bottom <= b.bottom + 1 : false };
          }),
          titles: titles.map((t) => Math.round(t.getBoundingClientRect().top)),
          scrolls: list.scrollWidth > list.clientWidth + 2 && ["auto", "scroll"].includes(getComputedStyle(list).overflowX),
          vw: window.innerWidth,
        };
      });
      const where = (size ? size.join("x") : info.project.name) + " " + JSON.stringify(r);
      expect(r.frames.length, where).toBe(6);
      const hs = r.frames.map((f) => f.h);
      expect(Math.max(...hs) - Math.min(...hs), "même hauteur " + where).toBeLessThanOrEqual(2);
      for (const f of r.frames) {
        // Each photo whole in its shape: the frame has the proportions of its file, the image inside it.
        expect(Math.abs(f.ratio / f.natural - 1), "proportions " + where).toBeLessThan(0.03);
        expect(f.inside, "image entière " + where).toBe(true);
      }
      if (r.vw >= 1024) {
        const tops = r.frames.map((f) => f.top);
        expect(Math.max(...tops) - Math.min(...tops), "sur une ligne " + where).toBeLessThanOrEqual(2);
        expect(Math.max(...r.titles) - Math.min(...r.titles), "titres alignés " + where).toBeLessThanOrEqual(2);
        expect(Math.max(...r.frames.map((f) => f.right)), "dans l'écran " + where).toBeLessThanOrEqual(r.vw);
      } else {
        // A phone, an iPad held upright: one clean line that slides sideways.
        expect(r.scrolls, "défilement de côté " + where).toBe(true);
      }
      expect(await wider(page), where).toBeLessThanOrEqual(1);
    }
  });

  test("7. Signature Trunks : chaque « Open » est un bouton plein", async ({ page }) => {
    await open(page, "/boxes");
    const r = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".trunk-button")]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => {
          const s = getComputedStyle(e);
          return { text: (e.textContent ?? "").trim(), image: s.backgroundImage, color: s.backgroundColor };
        }),
    );
    expect(r.length, "boutons Open").toBeGreaterThan(5);
    for (const b of r) expect(b.image.includes("gradient") || !/rgba\(.*,\s*0\)$|transparent/.test(b.color), JSON.stringify(b)).toBe(true);
  });
});
