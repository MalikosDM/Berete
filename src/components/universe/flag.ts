/**
 * The flag of a room of Yoni that ripples in the wind (Bosnia and Herzegovina, evening of 13/12/2026): a small canvas laid over the
 * place of the flag in the image (its region "flag", scripts/universe-media.mjs) draws that part of the image again in narrow tiles,
 * each moved up or down a few pixels by a slow wave, with a faint light on the crests and a faint shadow in the hollows. Its edges
 * melt into the still image under it (a mask, src/styles/stage-1312.css). At most 30 images a second; it rests when the page is
 * hidden, when the room is out of sight, deep in the page. Never loaded when the visitor asks for less motion (Universe.tsx).
 */
export function startFlag(canvas: HTMLCanvasElement, img: HTMLImageElement): { stop: () => void } {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { stop: () => undefined };
  // (14/12/2026) The file the page shows, read as a plain image: with a srcset, naturalWidth gives the width of `sizes`, not the
  // pixels of the file, and drawImage reads the pixels of the file (the flag was drawn magnified). Read again when the page takes
  // another file (a window made larger).
  const file = new Image();
  file.decoding = "async";
  const follow = () => {
    const src = img.currentSrc || img.src;
    if (src && file.src !== src) file.src = src;
  };
  follow();
  const phone = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  const TILE_W = phone ? 10 : 8;
  const TILE_H = phone ? 36 : 30;
  let w = 0;
  let h = 0;
  let dpr = 1;
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.25);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let raf = 0;
  let running = false;
  let visible = document.visibilityState === "visible";
  let onScreen = true;
  let last = 0;
  const t0 = performance.now();

  const draw = (now: number) => {
    raf = 0;
    if (!running) return;
    raf = window.requestAnimationFrame(draw);
    if (now - last < 33) return;
    last = now;
    if (window.scrollY > window.innerHeight * 1.1) {
      // (Marked for the tests: nothing drawn deep in the page.)
      if (!("resting" in canvas.dataset)) canvas.dataset.resting = "";
      return;
    }
    if ("resting" in canvas.dataset) delete canvas.dataset.resting;
    follow();
    if (!img.complete || !file.complete || file.naturalWidth === 0 || w < 4 || h < 4) return;
    // Where the canvas is in the image (both move together with the scroll).
    const ir = img.getBoundingClientRect();
    const cr = canvas.getBoundingClientRect();
    if (ir.width <= 0 || ir.height <= 0) return;
    const kx = file.naturalWidth / ir.width;
    const ky = file.naturalHeight / ir.height;
    const ox = cr.left - ir.left;
    const oy = cr.top - ir.top;
    const t = (now - t0) / 1000;
    // A wave as long as half the flag, travelling slowly, a few pixels high (larger on a larger flag). (14/12/2026, his darker image
    // with its flag: very discreet, 1.2 to 2.4 pixels, slower, its light and its shadow fainter.)
    const amp = Math.max(1.2, Math.min(2.4, h * 0.0045));
    const lambda = Math.max(160, w * 0.55);
    ctx.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x += TILE_W) {
      const u = (x + TILE_W / 2) / w;
      const phase = ((x / lambda) * 2 - t * 0.24) * Math.PI * 2;
      const crest = Math.cos(phase);
      for (let y = 0; y < h; y += TILE_H) {
        const v = (y + TILE_H / 2) / h;
        // Still at the edges of the canvas (they meet the image under it).
        const win = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * Math.sin(Math.PI * Math.min(1, Math.max(0, v)));
        const dy = amp * win * (Math.sin(phase + v * 1.4) + 0.35 * Math.sin(phase * 1.7 + 1.3));
        const sx = (ox + x) * kx;
        const sy = (oy + y - dy) * ky;
        ctx.drawImage(file, sx, sy, TILE_W * kx, TILE_H * ky, x, y, TILE_W + 0.6, TILE_H + 0.6);
      }
      // The light on the crests, the shadow in the hollows: barely.
      const shade = crest * 0.025 * Math.sin(Math.PI * u);
      if (Math.abs(shade) > 0.004) {
        ctx.fillStyle = shade > 0 ? "rgba(255,255,255," + shade.toFixed(3) + ")" : "rgba(0,0,0," + (-shade * 1.4).toFixed(3) + ")";
        ctx.fillRect(x, 0, TILE_W + 0.6, h);
      }
    }
  };

  const start = () => {
    if (running || !visible || !onScreen) return;
    running = true;
    delete canvas.dataset.paused;
    raf = window.requestAnimationFrame(draw);
  };
  const pause = () => {
    running = false;
    canvas.dataset.paused = "";
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  };
  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    if (visible) start();
    else pause();
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = Boolean(entry?.isIntersecting);
    if (onScreen) start();
    else pause();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.dataset.running = "";
  start();
  return {
    stop: () => {
      pause();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      delete canvas.dataset.running;
      ctx.clearRect(0, 0, w, h);
    },
  };
}
