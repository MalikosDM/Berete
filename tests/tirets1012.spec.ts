import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "./fixtures";

// No long dash « — » nor « – » anywhere the public reads (Yoni, 10/12/2026: « horrible »). Every page of the plan of the site
// (the 43 pieces, the home, The Atelier and its chapters, the 12 settings, The Creations and its categories, The Berete Circle,
// The House, The Bespoke Journey, the trunks, Press, Contact, the legal pages) in the 6 languages, plus the client access
// (/vip): every word of the page (hidden ones too: menus, « See more », captions), the descriptions of the images (alt),
// the titles and labels of the buttons, the title of the tab, the description and the tags of a shared link (Open Graph,
// Twitter), the data for Google (JSON-LD) and the messages already written in the WhatsApp links. Then the door of the site
// under construction, as the public sees it (no pass). The hyphen of the compound words (« one-of-one ») is not a dash.
// Meant to be run ONLINE (BASE_URL=https://beretejewellers.com, ACCESS_TEST_TOKEN); TIRETS=avant|apres names the report
// written in verification/tirets1012/ (the count found on each page).
const CHUNKS = 24;
const PHASE = process.env.TIRETS ?? "run";
const DASH = /[—–]/g;
const EXTRA = ["/vip", "/fr/vip", "/es/vip", "/de/vip", "/nl/vip", "/ar/vip"];

type Found = { page: string; count: number; samples: string[] };

async function pagesOf(page: Page): Promise<string[]> {
  const res = await page.request.get("/sitemap.xml");
  expect(res.status(), "the plan of the site").toBe(200);
  const xml = await res.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  return [...new Set([...paths, ...EXTRA])].sort();
}

async function dashesOn(page: Page, path: string): Promise<Found> {
  await page.goto(path, { waitUntil: "load", timeout: 90_000 });
  await page.waitForTimeout(500);
  // Down to the bottom, a screen at a time: the sections that appear on the way are read too.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.9);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 600));
  });
  const found = await page.evaluate((source) => {
    const dash = new RegExp(source, "g");
    let count = 0;
    const samples: string[] = [];
    const read = (where: string, text: string | null | undefined) => {
      if (!text) return;
      const n = (text.match(dash) ?? []).length;
      if (n === 0) return;
      count += n;
      if (samples.length < 12) samples.push(where + ": " + text.replace(/\s+/g, " ").trim().slice(0, 180));
    };
    // The words of the page, hidden ones included (never the code of the page: scripts and styles).
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement?.closest("script,style,noscript,template") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) read("text", n.nodeValue);
    for (const el of document.querySelectorAll("[alt],[title],[aria-label],[placeholder],[aria-description]")) {
      for (const a of ["alt", "title", "aria-label", "placeholder", "aria-description"]) read(a, el.getAttribute(a));
    }
    // What the text of the page draws by itself (« content » of a ::before or ::after).
    for (const el of document.querySelectorAll("body *")) {
      for (const pseudo of ["::before", "::after"]) {
        const c = getComputedStyle(el, pseudo).content;
        if (c && c !== "none" && c !== "normal") read("css " + pseudo, c);
      }
    }
    read("tab", document.title);
    for (const m of document.querySelectorAll("meta[content]")) read("meta " + (m.getAttribute("name") ?? m.getAttribute("property") ?? ""), m.getAttribute("content"));
    for (const s of document.querySelectorAll('script[type="application/ld+json"]')) read("json-ld", s.textContent);
    // The messages already written in the links (WhatsApp, e-mail).
    for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href*="wa.me"],a[href^="mailto:"]')) {
      try {
        const url = new URL(a.href);
        read("message", [url.searchParams.get("text"), url.searchParams.get("subject"), url.searchParams.get("body")].filter(Boolean).join(" | "));
      } catch {
        /* not a link to read */
      }
    }
    return { count, samples };
  }, DASH.source);
  return { page: path, ...found };
}

function report(name: string, found: Found[]) {
  const dir = "verification/tirets1012";
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/" + PHASE + "-" + name + ".json", JSON.stringify(found, null, 1) + "\n");
}

test.describe("No long dash anywhere", () => {
  test.describe.configure({ mode: "parallel" });
  for (let chunk = 0; chunk < CHUNKS; chunk++) {
    test("pages, part " + (chunk + 1) + " of " + CHUNKS, async ({ page }, info) => {
      test.setTimeout(30 * 60_000);
      const all = await pagesOf(page);
      const mine = all.filter((_, i) => i % CHUNKS === chunk);
      const found: Found[] = [];
      for (const path of mine) found.push(await dashesOn(page, path));
      report(info.project.name + "-" + String(chunk + 1).padStart(2, "0"), found);
      const left = found.filter((f) => f.count > 0);
      expect(left.map((f) => f.page + " (" + f.count + "): " + f.samples.join(" ¦ ")), "pages with a long dash").toEqual([]);
    });
  }

  test("the door of the site under construction, as the public sees it", async ({ request }, info) => {
    test.skip(info.project.name !== "desktop", "one look is enough: the same words on every screen");
    const found: Found[] = [];
    for (const path of ["/", "/fr", "/pieces/the-safi-link", "/robots.txt"]) {
      // The request of a test carries no pass (tests/fixtures.ts): the door, as any visitor gets it.
      const res = await request.get(path, { headers: { "accept-language": path === "/fr" ? "fr-FR,fr" : "en-GB,en" } });
      const html = (await res.text()).replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "");
      const n = (html.match(DASH) ?? []).length;
      const samples = [...html.matchAll(/.{0,60}[—–].{0,60}/g)].slice(0, 6).map((m) => m[0]);
      found.push({ page: "door " + path, count: n, samples });
    }
    report("door", found);
    expect(found.filter((f) => f.count > 0), "the door").toEqual([]);
  });
});
