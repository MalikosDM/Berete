// The alignment of a page, measured in the page itself (12/12/2026, Yoni: « tout aligné, tout au carré »). A plain function expression,
// read as text and evaluated in the browser by tests/alignment1212.spec.ts and .local/scripts/alignment-probe.mjs:
//   page.evaluate("(" + source + ")(" + JSON.stringify(options) + ")")
// It returns { problems: string[], counts } ; each problem is « kind: what, where ». Kinds:
//   scroll   the page scrolls sideways (or is wider than the screen);
//   cut      a word, a button, a photo cut by the edge of the screen (an element clipped by its own frame on the screen is not cut:
//            a photo zoomed in its frame, a row that slides sideways inside the screen);
//   pair     two buttons side by side not the same height, or not aligned at the top and at the bottom;
//   type     the buttons of one kind (filled rose gold, deep rose gold, WhatsApp, « Enter the World » of the cards) not all the same height;
//   card     a row of cards (each one a photo and a title) whose cards, photos, titles or buttons do not stand on the same lines;
//   edge     in a section, a title, a text, a photo or a button that starts a few pixels off the left edge of its section title
//            (the right edge in Arabic): almost aligned, so not aligned.
(function alignmentAudit(options) {
  const opts = Object.assign({ tolerance: 1, near: 24 }, options || {});
  const doc = document.documentElement;
  const cw = doc.clientWidth;
  const rtl = getComputedStyle(doc).direction === "rtl";
  const problems = [];
  const seen = new Set();
  const report = (kind, text) => {
    const line = kind + ": " + text;
    if (!seen.has(line)) {
      seen.add(line);
      problems.push(line);
    }
  };
  const box = (e) => e.getBoundingClientRect();
  const px = (n) => Math.round(n);
  const tol = opts.tolerance;

  // A short name for an element: its tag, its data-* names, its first class, the start of its words.
  const name = (e) => {
    const data = [...e.attributes].filter((a) => a.name.startsWith("data-")).map((a) => "[" + a.name + (a.value && a.value.length < 32 ? "=" + a.value : "") + "]").slice(0, 2).join("");
    const cls = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : "";
    const words = (e.innerText || e.getAttribute("alt") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    const section = e.closest("[data-piece-section],section[id],section[aria-labelledby],[data-home-full],[id]");
    const where = section && section !== e ? " in " + (section.getAttribute("data-piece-section") ? "[data-piece-section=" + section.getAttribute("data-piece-section") + "]" : section.id ? "#" + section.id : section.tagName.toLowerCase()) : "";
    return e.tagName.toLowerCase() + data + cls + (words ? " « " + words + " »" : "") + where;
  };

  // Shown: neither the element nor one of its parents is hidden, transparent, inert or for screen readers only.
  const hiddenMemo = new Map();
  const hidden = (e) => {
    if (!e || e === doc || e === document.body) return false;
    if (hiddenMemo.has(e)) return hiddenMemo.get(e);
    const cs = getComputedStyle(e);
    let h =
      cs.display === "none" ||
      cs.visibility === "hidden" ||
      cs.visibility === "collapse" ||
      parseFloat(cs.opacity) < 0.05 ||
      e.getAttribute("aria-hidden") === "true" ||
      e.hasAttribute("inert") ||
      e.hidden ||
      (cs.position === "absolute" && /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(cs.clip)) ||
      e.tagName === "DIALOG" && !e.open;
    if (!h) h = hidden(e.parentElement);
    hiddenMemo.set(e, h);
    return h;
  };
  const shown = (e) => {
    if (hidden(e)) return false;
    const b = box(e);
    return b.width > 2 && b.height > 2;
  };

  // 1. The page never scrolls sideways.
  const sw = Math.max(doc.scrollWidth, document.body.scrollWidth);
  if (sw > cw + tol) report("scroll", "the page is " + sw + " px wide on a screen of " + cw + " px");
  const x0 = window.scrollX;
  window.scrollTo(x0 + 200, window.scrollY);
  if (window.scrollX !== x0) report("scroll", "the page slides sideways by " + px(window.scrollX - x0) + " px");
  window.scrollTo(x0, window.scrollY);

  // 2. Nothing cut by the edge of the screen. The part of an element that shows: its box, inside the boxes of the parents that clip it.
  const clipMemo = new Map();
  const clipOf = (e) => {
    const parent = e.parentElement;
    if (!parent || parent === document.body || parent === doc) return [-Infinity, Infinity];
    if (clipMemo.has(parent)) return clipMemo.get(parent);
    const above = clipOf(parent);
    let res = above;
    if (getComputedStyle(parent).overflowX !== "visible") {
      const b = box(parent);
      res = [Math.max(above[0], b.left), Math.min(above[1], b.right)];
    }
    clipMemo.set(parent, res);
    return res;
  };
  const CUT = "h1,h2,h3,h4,h5,h6,p,li,a,button,img,video,blockquote,figcaption,label,input,select,textarea,dt,dd,[data-cta]";
  for (const e of document.querySelectorAll(CUT)) {
    if (!shown(e)) continue;
    const b = box(e);
    if (b.left >= -tol && b.right <= cw + tol) continue;
    const [cl, cr] = clipOf(e);
    const left = Math.max(b.left, cl);
    const right = Math.min(b.right, cr);
    if (right - left < 2) continue; // entirely hidden by its frame (a slide out of view)
    if (left < -tol || right > cw + tol) report("cut", name(e) + " from " + px(left) + " to " + px(right) + " px, the screen " + cw + " px");
  }

  // 3. Buttons.
  const BUTTONS = ".btn-primary,.btn-secondary,.btn-whatsapp,.card-enter,[data-cta]";
  const buttons = [...document.querySelectorAll(BUTTONS)].filter((e) => shown(e) && box(e).height >= 24);
  // The buttons of the opening of a piece and of the home page are larger (11/12/2026, Yoni: the words of the opening 40 % larger;
  // 10/12: « EXPLORE THE CREATIONS » that nobody misses): one kind of their own. The bar fixed at the foot of a phone (WhatsApp and
  // Begin Your Creation, 52 px for the thumb) too.
  const kind = (e) => {
    const base = e.matches(".card-enter") ? "card-enter" : e.matches(".btn-primary") ? "btn-primary" : e.matches(".btn-secondary") ? "btn-secondary" : e.matches(".btn-whatsapp") ? "btn-whatsapp" : null;
    if (!base) return null;
    if (e.closest("[data-mobile-bar]")) return "phone bar " + base;
    return e.closest("[data-piece-intro],[data-opening-ctas]") ? "opening " + base : base;
  };
  // Two buttons side by side (their heights overlap, a gap of less than 160 px between them, the same block around them): the same
  // height, the same top, the same bottom.
  const near = (a, b) => {
    for (let p = a.parentElement, n = 0; p && n < 6; p = p.parentElement, n++) if (p.contains(b)) return true;
    return false;
  };
  for (let i = 0; i < buttons.length; i++) {
    for (let j = i + 1; j < buttons.length; j++) {
      const a = buttons[i], b = buttons[j];
      if (a.contains(b) || b.contains(a)) continue;
      const A = box(a), B = box(b);
      const overlap = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      const gap = Math.max(A.left, B.left) - Math.min(A.right, B.right);
      if (overlap <= 0 || gap < 0 || gap > 160 || !near(a, b)) continue;
      if (Math.abs(A.top - B.top) > tol || Math.abs(A.bottom - B.bottom) > tol)
        report("pair", name(a) + " (" + px(A.top) + "→" + px(A.bottom) + ") and " + name(b) + " (" + px(B.top) + "→" + px(B.bottom) + ")");
    }
  }
  // One kind, one height (a few pixels of a second line in a longer language counted: never).
  const byKind = new Map();
  for (const e of buttons) {
    const k = kind(e);
    if (!k) continue;
    if (!byKind.has(k)) byKind.set(k, []);
    byKind.get(k).push(e);
  }
  for (const [k, list] of byKind) {
    const heights = [...new Set(list.map((e) => px(box(e).height)))].sort((x, y) => x - y);
    if (heights.length > 1 && heights.at(-1) - heights[0] > tol) {
      const odd = list.filter((e) => px(box(e).height) !== heights[0]).slice(0, 3).map(name).join(" ; ");
      report("type", k + " buttons " + heights.join(" / ") + " px high: " + odd);
    }
  }

  // 4. Rows of cards: in a grid or a row, the children that stand side by side, each one with a photo and a title: the same height,
  // their photos the same top and the same height, their titles the same top, their buttons the same top and bottom.
  const TITLE = "h2,h3,h4,[data-card-title],[data-piece-name],[data-card-name]";
  // The frame of a card's photo first (the jewel inside a frame has its own size), else its photo.
  const MEDIA = "[data-card-media],[data-thumb-frame],.atelier-door-frame,.ratio-frame,img,video,canvas";
  const first = (e, sel) => [...e.querySelectorAll(sel)].find((x) => shown(x) && box(x).height > 20 && box(x).width > 20) || null;
  const firstText = (e, sel) => [...e.querySelectorAll(sel)].find((x) => shown(x)) || null;
  const lastButton = (e) => [...e.querySelectorAll(BUTTONS)].filter((x) => shown(x)).at(-1) || (e.matches(BUTTONS) ? e : null);
  const inCard = new Set();
  let rows = 0;
  for (const c of document.querySelectorAll("*")) {
    const d = getComputedStyle(c).display;
    if (!d.includes("grid") && !d.includes("flex")) continue;
    const kids = [...c.children].filter(shown);
    if (kids.length < 2) continue;
    const sorted = kids.map((k) => [k, box(k)]).sort((x, y) => x[1].top - y[1].top);
    const groups = [];
    for (const [k, b] of sorted) {
      const g = groups.find((g) => Math.abs(g.top - b.top) <= 2);
      if (g) g.kids.push(k);
      else groups.push({ top: b.top, kids: [k] });
    }
    for (const g of groups) {
      if (g.kids.length < 2) continue;
      const cards = g.kids.map((k) => ({ k, media: first(k, MEDIA), title: firstText(k, TITLE), button: lastButton(k) }));
      if (!cards.every((x) => x.media && x.title)) continue;
      rows++;
      for (const x of cards) inCard.add(x.k);
      const where = name(c);
      const same = (what, values) => {
        const v = values.map(px);
        if (Math.max(...v) - Math.min(...v) > tol) report("card", what + " " + v.join(" / ") + " in the row of " + where);
      };
      same("heights of the cards", cards.map((x) => box(x.k).height));
      same("tops of the photos", cards.map((x) => box(x.media).top));
      same("heights of the photos", cards.map((x) => box(x.media).height));
      same("tops of the titles", cards.map((x) => box(x.title).top));
      if (cards.every((x) => x.button && x.button !== x.k)) {
        same("tops of the buttons", cards.map((x) => box(x.button).top));
        same("bottoms of the buttons", cards.map((x) => box(x.button).bottom));
      }
    }
  }

  // 5. One left edge in a section (the right edge in Arabic): its title, its texts, its photos and its buttons start on the edge of
  // its title, or clearly elsewhere (another column); never a few pixels off it.
  const TEXT = /^(H[1-6]|P|UL|OL|DL|BLOCKQUOTE)$/;
  const insideCard = (e) => {
    for (let p = e; p; p = p.parentElement) if (inCard.has(p)) return true;
    return false;
  };
  const edgeOf = (e, text) => {
    const b = box(e);
    const cs = getComputedStyle(e);
    // A block that shows its own edge (a rule on its side, a background, a quote): its box; a text: where its words start.
    const framed = parseFloat(rtl ? cs.borderRightWidth : cs.borderLeftWidth) > 0 || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") || cs.backgroundImage !== "none" || e.tagName === "BLOCKQUOTE";
    if (!text || framed) return rtl ? b.right : b.left;
    return rtl ? b.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth) : b.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
  };
  // Centred on purpose: its words centred, or the element (or a block around it, up to its section) in the middle of its parent.
  const centred = (e, s) => {
    if (getComputedStyle(e).textAlign === "center" && TEXT.test(e.tagName)) return true;
    for (let x = e; x && x !== s && x.parentElement; x = x.parentElement) {
      const pb = box(x.parentElement), b = box(x);
      const l = b.left - pb.left, r = pb.right - b.right;
      if (l > 8 && Math.abs(l - r) <= 2) return true;
    }
    return false;
  };
  // A panel: a block inside the section that shows its own edges (a rule, a frame, a background): its words and photos stand inside
  // it, on its own margins; the panel itself is measured.
  const framedBox = (e) => {
    const cs = getComputedStyle(e);
    return parseFloat(cs.borderLeftWidth) > 0 || parseFloat(cs.borderRightWidth) > 0 || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") || cs.backgroundImage !== "none";
  };
  const panelOf = (e, s) => {
    let found = null;
    for (let x = e.parentElement; x && x !== s; x = x.parentElement) if (framedBox(x) && box(x).width < box(s).width - 2) found = x;
    return found;
  };
  const ITEMS = "h1,h2,h3,h4,p,ul,ol,dl,blockquote,img,video,.btn-primary,.btn-secondary,.btn-whatsapp,[data-cta]";
  let sections = 0;
  for (const s of document.querySelectorAll("section, [data-piece-section]")) {
    if (!shown(s)) continue;
    const own = (e) => e.parentElement && e.parentElement.closest("section, [data-piece-section]") === s;
    const title = [...s.querySelectorAll("h1,h2")].find((h) => shown(h) && own(h) && !insideCard(h) && !h.closest("nav,header,footer,dialog"));
    if (!title || centred(title, s)) continue;
    sections++;
    const ref = edgeOf(title, true);
    const done = new Set();
    for (const item of s.querySelectorAll(ITEMS)) {
      if (item === title || !shown(item) || !own(item) || insideCard(item) || item.closest("nav,header,footer,dialog,figcaption,[data-edge-free]") || (item.parentElement && item.parentElement.closest("blockquote"))) continue;
      const around = panelOf(item, s);
      const panel = around && !around.contains(title) ? around : null;
      const e = panel || item;
      if (done.has(e)) continue;
      done.add(e);
      const cs = getComputedStyle(e);
      if (cs.position === "absolute" || cs.position === "fixed" || centred(e, s)) continue;
      const text = !panel && TEXT.test(e.tagName);
      const d = Math.abs(edgeOf(e, text) - ref);
      if (d > 1.5 && d <= opts.near) report("edge", name(e) + " starts " + px(d) + " px off the edge of « " + (title.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40) + " »");
    }
  }

  return { problems, counts: { buttons: buttons.length, rows, sections, width: cw, rtl } };
})
