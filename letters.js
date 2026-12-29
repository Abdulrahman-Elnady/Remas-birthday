/* Her portrait, born from the letters of her name. Full-bleed, no frame. */
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches, IW = 600, IH = 1040;
  var OUT = [423,17,589,51,720,172,789,358,794,586,851,729,863,915,794,1001,880,1101,880,1487,-40,1487,-40,1015,34,944,-17,801,40,664,51,429,143,177,274,57];
  var sec = document.createElement("section");
  sec.setAttribute("aria-label", "Her portrait, written in the letters of her name");
  sec.style.cssText = "position:relative;height:100svh;min-height:560px;overflow:hidden;cursor:pointer;background:linear-gradient(#2E2434 0,#120c1a 16%,#0b0712 50%,#120c1a 82%,#2E2434 100%)";
  sec.innerHTML = '<canvas style="position:absolute;inset:0;width:100%;height:100%;-webkit-mask-image:linear-gradient(transparent,#000 12%,#000 80%,transparent);mask-image:linear-gradient(transparent,#000 12%,#000 80%,transparent)"></canvas><div style="position:absolute;left:0;right:0;bottom:5%;text-align:center;pointer-events:none;text-shadow:0 0 18px rgba(246,223,164,.6)"><div style="font:400 64px/1.1 \'Pinyon Script\',cursive;color:#F6DFA4">Remas</div><div style="font:italic 17px \'Cormorant Garamond\',Georgia,serif;color:#e4d3f5">written in your name</div></div>';
  var cv = sec.firstChild, x = cv.getContext("2d"), W, H, S, OX, OY, photo, P, sprites = {}, motes = [], t0 = 0, raf, seen = false;

  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function glyph(r, g, b, ch) {
    var key = (r >> 5) + "," + (g >> 5) + "," + (b >> 5) + ch;
    if (sprites[key]) return sprites[key];
    var c = canvas(24, 24), y = c.getContext("2d");
    y.font = "700 21px Georgia,serif"; y.textAlign = "center"; y.textBaseline = "middle";
    y.fillStyle = "rgb(" + Math.min(255, r + 35) + "," + Math.min(255, g + 30) + "," + Math.min(255, b + 40) + ")";
    y.shadowColor = y.fillStyle; y.shadowBlur = 4; y.fillText(ch, 12, 13);
    return (sprites[key] = c);
  }
  function build(img) {
    /* soft-edged cut-out: a tiny mask scaled up feathers the outline (works on iPhone) */
    var m = canvas(50, 87), mx = m.getContext("2d");
    mx.beginPath();
    for (var i = 0; i < OUT.length; i += 2) {
      var px = OUT[i], py = OUT[i + 1];
      if (py < 1400) { var dx = px - 450, dy = py - 600, n = Math.hypot(dx, dy) || 1; px -= dx / n * 24; py -= dy / n * 24; }
      mx.lineTo(px * 50 / 840, py * 87 / 1456);
    }
    mx.fill();
    photo = canvas(996, 1726); var p = photo.getContext("2d"); p.scale(996 / IW, 1726 / IH);
    var mid = canvas(150, 261); mid.getContext("2d").drawImage(m, 0, 0, 150, 261);
    p.imageSmoothingQuality = "high"; p.drawImage(mid, 0, 0, IW, IH);
    p.globalCompositeOperation = "source-in"; p.drawImage(img, 0, 0, IW, IH);
    p.globalCompositeOperation = "destination-in";
    var g = p.createLinearGradient(0, IH * .6, 0, IH * .97);
    g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    p.fillStyle = g; p.fillRect(0, 0, IW, IH);
    p.save(); p.translate(IW * .49, IH * .4); p.scale(IW * .5, IH * .5);
    var v = p.createRadialGradient(0, 0, .5, 0, 0, 1.04);
    v.addColorStop(0, "#000"); v.addColorStop(.55, "rgba(0,0,0,.75)"); v.addColorStop(.96, "rgba(0,0,0,0)");
    p.fillStyle = v; p.fillRect(-3, -3, 6, 6); p.restore();
    var sm = canvas(IW, IH).getContext("2d"); sm.drawImage(photo, 0, 0, IW, IH);
    var d = sm.getImageData(0, 0, IW, IH).data; P = [];
    for (var y = 5; y < IH; y += 10) for (var xx = 5; xx < IW; xx += 9) {
      var k = (y * IW + xx) * 4; if (d[k + 3] < 25) continue;
      P.push({ x: xx + rnd(-1.5, 1.5), y: y + rnd(-1.5, 1.5), a: rnd(0, 6.3), r: rnd(120, 620), d: rnd(0, .3) + y / IH * .25,
        al: d[k + 3] / 255, s: glyph(d[k], d[k + 1], d[k + 2], "REMAS"[P.length % 5]) });
    }
    motes = [];
    for (i = 0; i < 70; i++) motes.push({ x: Math.random(), y: Math.random(), r: rnd(1, 3.5), v: rnd(.008, .03), p: rnd(0, 6.3), ch: i % 4 ? "" : "REMAS"[i % 5] });
  }
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    S = Math.min(H * .86 / IH, W * .96 / IW); OX = (W - IW * S) / 2; OY = H * .06;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = now;
    var t = still ? 20 : (now - t0) / 1000, sh = ease((t - 3.6) / 2.6), i;
    x.clearRect(0, 0, W, H);
    var fx = OX + IW * S * .48, fy = OY + IH * S * .364;
    var halo = x.createRadialGradient(fx, fy, 10, fx, fy, IH * S * .55);
    halo.addColorStop(0, "rgba(232,196,230," + (.34 * sh + .08) + ")"); halo.addColorStop(.5, "rgba(150,110,190,.13)"); halo.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = halo; x.fillRect(0, 0, W, H);
    var zk = still ? 0 : ease((t - 6) / 9), z = 1 + .8 * zk + .012 * Math.sin(t * .7);
    x.save(); x.translate((W / 2 - fx) * zk, (H * .44 - fy) * zk); x.translate(fx, fy); x.scale(z, z); x.translate(-fx, -fy); x.translate(OX, OY); x.scale(S, S);
    x.globalAlpha = sh * .96; x.imageSmoothingQuality = "high"; x.drawImage(photo, 0, 0, IW, IH);
    var sweep = ((t - 4) % 6) / 2.5 * (IW + IH) - 100;
    for (i = 0; i < P.length; i++) {
      var q = P[i], e = ease((t - q.d * 2.4) / 2.6), s = 1 - e, a = q.a + s * 4 + t * .3;
      var glint = t > 5 ? Math.max(0, 1 - Math.abs(q.x + q.y - sweep) / 90) : 0;
      var al = q.al * (e * (1 - .82 * sh) + glint * .7);
      if (al < .03) continue;
      var sz = 13 + s * 4 + glint * 5;
      x.globalAlpha = Math.min(1, al);
      x.drawImage(q.s, q.x + Math.cos(a) * q.r * s - sz / 2, q.y + Math.sin(a) * q.r * s - sz / 2, sz, sz);
    }
    x.restore();
    x.fillStyle = x.strokeStyle = "#FBE7B5"; x.font = "14px Georgia,serif";
    for (i = 0; i < motes.length; i++) {
      var o = motes[i], my = ((o.y - t * o.v) % 1 + 1) % 1 * H, px = o.x * W + Math.sin(t * .5 + o.p) * 14;
      x.globalAlpha = .15 + .6 * Math.pow(.5 + .5 * Math.sin(t * 1.7 + o.p * 3), 3);
      if (o.ch) { x.fillText(o.ch, px, my); continue; }
      var r = o.r * 1.8;
      x.beginPath(); x.moveTo(px, my - r);
      x.quadraticCurveTo(px, my, px + r, my); x.quadraticCurveTo(px, my, px, my + r);
      x.quadraticCurveTo(px, my, px - r, my); x.quadraticCurveTo(px, my, px, my - r); x.fill();
    }
    x.globalAlpha = 1;
    if (still) cancelAnimationFrame(raf);
  }
  var placed = false;
  function place() {
    var slot = document.getElementById("letters-slot");
    if (!slot) return;
    if (sec.parentNode !== slot) slot.appendChild(sec);
    if (placed) return;
    placed = true;
    var img = new Image();
    img.onload = function () {
      build(img); size();
      addEventListener("resize", size);
      new IntersectionObserver(function (es) {
        cancelAnimationFrame(raf);
        if (es[0].intersectionRatio > .05) {
          if (es[0].intersectionRatio >= .4) seen = true;
          if (seen) raf = requestAnimationFrame(frame);
        } else { seen = false; t0 = 0; }
      }, { threshold: [0, .1, .4, .7] }).observe(sec);
      sec.addEventListener("click", function () { t0 = 0; });
      if (window.REMA_GSAP) window.REMA_GSAP.ScrollTrigger.refresh();
    };
    img.src = "./study/remas-new-portrait.webp";
  }
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  place();
})();
