/* La bague dessinée par le moteur 3D de Berete (72 vues, une tous les 5 degrés) : tourne sous le doigt, se pose sur une vue nette.
   Aperçu en ligne : la vue de départ d'abord, puis le petit tour d'arrivée, puis les autres vues quand la page est chargée. */
window.BereteRing = function (canvases, opt) {
  canvases = [].concat(canvases); opt = opt || {};
  var N = 72, STEP = 5, base = opt.dir || "commun/media/ring/", imgs = [], rest = opt.rest || 205;
  var a = rest + (opt.from || 0), target = rest, drag = null, off = 0, raf = 0, ready = !opt.from;
  function wrap(i) { return ((i % N) + N) % N; }
  function src(i) { return base + "r_" + String(wrap(i) * STEP).padStart(3, "0") + ".webp"; }
  function img(i) { i = wrap(i); if (!imgs[i]) { imgs[i] = new Image(); imgs[i].decoding = "async"; imgs[i].onload = kick; imgs[i].src = src(i); } return imgs[i]; }
  function loaded(i) { var m = imgs[wrap(i)]; return m && m.complete && m.naturalWidth > 0; }
  function draw() {
    var f = a / STEP, i = Math.floor(f + 1e-6), t = f - i, u = t; t = Math.min(1, Math.max(0, (u - 0.3) / 0.4)); var A = img(i), B = img(i + 1);
    if (t < 0.02) { B = A; t = 0; } if (t > 0.98) { A = B; t = 0; }
    if (!A.complete || !A.naturalWidth) return false;
    canvases.forEach(function (c) {
      var x = c.getContext("2d"); var K = opt.crop || [0, 0, 1, 1], W = A.naturalWidth, H = A.naturalHeight, cw = Math.round((K[2] - K[0]) * W), ch = Math.round((K[3] - K[1]) * H), dx = -K[0] * W, dy = -K[1] * H; if (c.width !== cw) { c.width = cw; c.height = ch; }
      x.clearRect(0, 0, c.width, c.height); x.globalAlpha = 1; x.drawImage(A, dx, dy);
      if (t > 0 && B.complete && B.naturalWidth) { x.globalCompositeOperation = "source-atop"; x.globalAlpha = t; x.drawImage(B, dx, dy); x.globalCompositeOperation = "source-over"; }
    });
    return true;
  }
  var last = 0;
  function loop(now) {
    raf = 0;
    if (!ready) { draw(); return; }
    var dt = Math.min(100, now - (last || now - 16)); last = now; var d = target + off - a; a += d * (1 - Math.pow(0.91, dt / 16.7));
    var still = Math.abs(d) < 0.4; if (still) last = 0; if (still) a = target + off; draw(); if (!still || drag) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  var el = opt.handle || canvases[0]; el.style.cursor = "grab"; el.style.touchAction = "pan-y";
  el.addEventListener("pointerdown", function (e) { clearTimeout(back); if (!ready) { ready = true; a = target; } drag = { x: e.clientX, o: off }; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
  el.addEventListener("pointermove", function (e) { if (!drag) return; off = drag.o - (e.clientX - drag.x) * 0.35; kick(); });
  var back = 0;
  function up() { drag = null; el.style.cursor = "grab"; off = Math.round(off / STEP) * STEP; kick(); clearTimeout(back); back = setTimeout(function () { off = 0; kick(); }, 1600); }   // elle revient se poser de face
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  // D'abord la vue où la bague arrive, puis les vues de son petit tour d'arrivée : il part quand elles sont là (au plus 2,5 s d'attente).
  var r0 = Math.round(rest / STEP), s0 = Math.round((rest + (opt.from || 0)) / STEP), path = [];
  img(s0);
  for (var k = s0; k !== r0; k += s0 < r0 ? 1 : -1) path.push(k); path.push(r0);
  path.forEach(img);
  function go() { if (ready) return; ready = true; kick(); }
  (function wait() { if (path.every(loaded)) go(); else if (!ready) setTimeout(wait, 60); })();
  setTimeout(go, 2500);
  for (var j = -6; j <= 6; j++) img(r0 + j);
  function rest_() { for (var q = 0; q < N; q++) img(q); }
  if (document.readyState === "complete") setTimeout(rest_, 600); else addEventListener("load", function () { setTimeout(rest_, 600); });
  kick(); return { to: function (d) { off = d; kick(); } };
};
