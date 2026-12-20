/* La bague dessinée par le moteur 3D de Berete (72 vues, une tous les 5 degrés) : tourne sous le doigt, se pose sur une vue nette.
   Chaque vue est un carré identique : la sphère qui entoure la bague (quel que soit l'angle) au centre, 8 % de marge autour.
   HULL : le contour de toutes les vues réunies (la place que la bague prend, à n'importe quel angle), en parts du carré.
   Aperçu en ligne : la vue de départ d'abord, puis le petit tour d'arrivée, puis les autres vues quand la page est chargée. */
(function () {
  var V = window.BERETE_RING_VIEWS || {};   // écrit par la construction : { dir, size, avif, webp, hull, box }
  var avif = null;
  function canAvif(done) {
    if (avif !== null) return done(avif);
    var i = new Image();
    i.onload = function () { avif = i.width > 0; done(avif); };
    i.onerror = function () { avif = false; done(avif); };
    i.src = V.probe;   // une image AVIF de 2 × 2 pixels, faite par la construction
  }

  window.BereteRing = function (canvases, opt) {
    canvases = [].concat(canvases); opt = opt || {};
    var N = 72, STEP = 5, imgs = [], rest = opt.rest || 205, base = null, ext = ".webp";
    var a = rest + (opt.from || 0), target = rest, drag = null, off = 0, raf = 0, ready = !opt.from, started = false;
    function wrap(i) { return ((i % N) + N) % N; }
    function src(i) { return base + "r_" + String(wrap(i) * STEP).padStart(3, "0") + ext; }
    // une file : trois vues en route au plus, dans l'ordre voulu ; une vue que le geste demande passe devant
    var queue = [], busy = 0;
    function fetchNow(i) {
      var m = imgs[i] = new Image(); m.decoding = "async"; busy++;
      m.onload = m.onerror = function () { busy--; kick(); pump(); };
      m.src = src(i); return m;
    }
    function pump() { while (busy < 3 && queue.length) { var i = queue.shift(); if (!imgs[i]) fetchNow(i); } }
    function want(list) { list.forEach(function (i) { i = wrap(i); if (!imgs[i] && queue.indexOf(i) < 0) queue.push(i); }); pump(); }
    function img(i) { i = wrap(i); return imgs[i] || fetchNow(i); }
    function loaded(i) { var m = imgs[wrap(i)]; return m && m.complete && m.naturalWidth > 0; }
    function draw() {
      var f = a / STEP, i = Math.floor(f + 1e-6), t = f - i; t = Math.min(1, Math.max(0, (t - 0.3) / 0.4)); var A = img(i), B = img(i + 1);
      if (t < 0.02) { B = A; t = 0; } if (t > 0.98) { A = B; t = 0; }
      if (!A.complete || !A.naturalWidth) return false;
      var both = t > 0 && B.complete && B.naturalWidth;
      canvases.forEach(function (c) {
        var x = c.getContext("2d"), W = A.naturalWidth, H = A.naturalHeight;
        if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
        x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
        if (!both) { x.drawImage(A, 0, 0, W, H); return; }
        // fondu entre deux vues voisines : A × (1 − t) + B × t, la bague entière des deux côtés (rien n'est découpé)
        x.globalAlpha = 1 - t; x.drawImage(A, 0, 0, W, H);
        x.globalCompositeOperation = "lighter"; x.globalAlpha = t; x.drawImage(B, 0, 0, W, H);
        x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      });
      return true;
    }
    var last = 0;
    function loop(now) {
      raf = 0;
      if (!base) return;
      if (!ready) { draw(); return; }
      var dt = Math.min(100, now - (last || now - 16)); last = now; var d = target + off - a; a += d * (1 - Math.pow(0.91, dt / 16.7));
      var still = Math.abs(d) < 0.4; if (still) last = 0; if (still) a = target + off; draw(); if (!still || drag) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    var el = opt.handle || canvases[0]; el.style.cursor = "grab"; el.style.touchAction = "pan-y";
    var back = 0;
    el.addEventListener("pointerdown", function (e) { clearTimeout(back); if (!ready) { ready = true; a = target; } drag = { x: e.clientX, o: off }; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
    el.addEventListener("pointermove", function (e) { if (!drag) return; off = drag.o - (e.clientX - drag.x) * 0.35; kick(); });
    function up() { if (!drag) return; drag = null; el.style.cursor = "grab"; off = Math.round(off / STEP) * STEP; kick(); clearTimeout(back); back = setTimeout(function () { off = 0; kick(); }, 1600); }   // elle revient se poser de face
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    // D'abord la vue où la bague arrive, puis les vues de son petit tour d'arrivée : il part quand elles sont là (au plus 2,5 s d'attente).
    function start() {
      if (started) return; started = true;
      var r0 = Math.round(rest / STEP), s0 = Math.round((rest + (opt.from || 0)) / STEP), path = [];
      for (var k = s0; k !== r0; k += s0 < r0 ? 1 : -1) path.push(k); path.push(r0);
      // la vue d'arrivée seule, puis la vue de face, puis le petit tour, ses voisines, et toutes les autres de la plus proche à la plus loin
      img(s0);
      var order = [r0].concat(path);
      for (var j = 1; j <= N / 2; j++) order.push(r0 + j, r0 - j);
      var first = setInterval(function () { if (loaded(s0)) { clearInterval(first); want(order); } }, 40);
      setTimeout(function () { clearInterval(first); want(order); }, 1500);   // la vue d'arrivée tarde : les autres partent quand même
      function go() { if (ready) return; ready = true; kick(); }
      (function wait() { if (path.every(loaded)) go(); else if (!ready) setTimeout(wait, 60); })();
      setTimeout(go, 2500);
      kick();
    }
    // la plus petite série qui donne au moins deux pixels d'image par point (trois sur iPhone) à la taille où la bague est montrée
    canAvif(function (ok) {
      var need = canvases[0].getBoundingClientRect().width * Math.max(2, window.devicePixelRatio || 1), size = V.webp;
      if (ok) { var L = [].concat(V.avif).map(Number).sort(function (x, y) { return x - y; }); size = L[L.length - 1]; for (var k = 0; k < L.length; k++) if (L[k] >= need) { size = L[k]; break; } }
      base = V.dir + size + "/"; ext = ok ? ".avif" : ".webp"; canvases[0].dataset.views = size + ext; start();
    });
    return { to: function (d) { off = d; kick(); } };
  };

  /* La plus grande place pour la bague (toutes ses vues réunies) dans une zone : un rectangle [x0, y0, x1, y1], un disque
     { x, y, r } en plus si elle doit y tenir, une taille de carré au plus (maxS) ; parmi les places de cette taille, celle qui est
     la plus près du point voulu (prefer). Rend le centre du carré et son côté. */
  window.BereteRing.fit = function (o) {
    var H = V.hull, R = o.rect, C = o.circle, maxS = o.maxS || 1e9;
    function sAt(px, py) {
      var s = maxS;
      for (var n = 0; n < H.length; n++) {
        var du = H[n][0] - 0.5, dv = H[n][1] - 0.5;
        if (du < 0) s = Math.min(s, (px - R[0]) / -du); else if (du > 0) s = Math.min(s, (R[2] - px) / du);
        if (dv < 0) s = Math.min(s, (py - R[1]) / -dv); else if (dv > 0) s = Math.min(s, (R[3] - py) / dv);
        if (C) {
          var p = px - C.x, q = py - C.y, A = du * du + dv * dv, B = p * du + q * dv, K = p * p + q * q - C.r * C.r;
          if (K > 0) return 0;
          s = Math.min(s, (-B + Math.sqrt(B * B - A * K)) / A);
        }
      }
      return Math.max(0, s);
    }
    var best = { x: (R[0] + R[2]) / 2, y: (R[1] + R[3]) / 2, s: 0 }, gx = (R[2] - R[0]) / 40, gy = (R[3] - R[1]) / 40;
    for (var i = 0; i <= 40; i++) for (var j = 0; j <= 40; j++) {
      var x = R[0] + i * gx, y = R[1] + j * gy, s = sAt(x, y); if (s > best.s) best = { x: x, y: y, s: s };
    }
    for (var round = 0; round < 6; round++) {
      gx /= 3; gy /= 3; var c = best;
      for (var i2 = -4; i2 <= 4; i2++) for (var j2 = -4; j2 <= 4; j2++) {
        var x2 = c.x + i2 * gx, y2 = c.y + j2 * gy, s2 = sAt(x2, y2); if (s2 > best.s) best = { x: x2, y: y2, s: s2 };
      }
    }
    if (!o.prefer) return best;
    // la même taille (à 0,5 % près), au plus près du point voulu
    var P = o.prefer, goal = best.s * 0.995, near = null, dist = function (x, y) { return Math.hypot(x - P.x, y - P.y); };
    gx = (R[2] - R[0]) / 60; gy = (R[3] - R[1]) / 60;
    for (var a1 = 0; a1 <= 60; a1++) for (var b1 = 0; b1 <= 60; b1++) {
      var x3 = R[0] + a1 * gx, y3 = R[1] + b1 * gy; if (sAt(x3, y3) >= goal && (!near || dist(x3, y3) < near.d)) near = { x: x3, y: y3, d: dist(x3, y3) };
    }
    for (var round2 = 0; near && round2 < 6; round2++) {
      gx /= 3; gy /= 3; var c2 = near;
      for (var a2 = -4; a2 <= 4; a2++) for (var b2 = -4; b2 <= 4; b2++) {
        var x4 = c2.x + a2 * gx, y4 = c2.y + b2 * gy; if (sAt(x4, y4) >= goal && dist(x4, y4) < near.d) near = { x: x4, y: y4, d: dist(x4, y4) };
      }
    }
    return near ? { x: near.x, y: near.y, s: sAt(near.x, near.y) } : best;
  };
  window.BereteRing.views = V;
})();
