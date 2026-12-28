/* "Written in your name": the portrait assembles from the letters R E M A S, then draws in to the eyes. */
(function () {
  var W = 720, H = 1248, CELL = 6, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FONT = ["111101110101101", "111100110100111", "101111111101101", "010101111101101", "011100010001110"];
  /* outline of her in the portrait (840 x 1456 units), so the paper background stays dark */
  var OUT = [130,230,185,110,280,50,420,32,540,55,630,140,690,260,725,420,795,560,770,640,725,700,765,790,815,900,822,1000,840,900,840,1456,0,1456,0,880,20,830,110,775,175,700,185,640,135,520,125,380];
  var sec = document.createElement("section");
  sec.setAttribute("aria-label", "Her portrait, written in the letters of her name");
  sec.style.cssText = "background:#07050a;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 0;text-align:center";
  sec.innerHTML = '<div style="overflow:hidden;width:min(100%,46svh);aspect-ratio:720/1248;cursor:pointer;-webkit-mask-image:linear-gradient(#000 82%,transparent)"><canvas width="720" height="1248" style="width:100%;height:100%;display:block;transform-origin:43% 26%"></canvas></div><p style="margin:12px 0 0;color:#d9c2f0;font:italic 20px/1.4 \'Cormorant Garamond\',Georgia,serif">Written in your name</p>';
  var box = sec.firstChild, cv = box.firstChild, ctx = cv.getContext("2d"), P, out, pix, raf, t1;

  function build(img) {
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0, W, H);
    var d = x.getImageData(0, 0, W, H).data;
    var m = document.createElement("canvas"); m.width = W; m.height = H;
    var y = m.getContext("2d"); y.filter = "blur(5px)"; y.beginPath();
    for (var i = 0; i < OUT.length; i += 2) y.lineTo(OUT[i] * W / 840, OUT[i + 1] * H / 1456);
    y.fill();
    var a = y.getImageData(0, 0, W, H).data;
    P = [];
    for (var gy = 0; gy < H - CELL; gy += CELL) for (var gx = 0; gx < W - CELL; gx += CELL) {
      var k = ((gy + 3) * W + gx + 3) * 4, al = a[k + 3] / 255;
      if (al < .08) continue;
      var f = function (v) { return Math.min(255, v * 1.4 * al) | 0; };
      var ang = Math.random() * 6.283, rad = 80 + Math.random() * 420;
      P.push({ x: gx, y: gy, a: ang, r: rad, d: Math.random() * .35, g: FONT[P.length % 5],
        c: (255 << 24 | f(d[k + 2]) << 16 | f(d[k + 1]) << 8 | f(d[k])) >>> 0 });
    }
    out = ctx.createImageData(W, H); pix = new Uint32Array(out.data.buffer);
  }
  function draw(t) {
    pix.fill(0xff0a0507);
    for (var i = 0; i < P.length; i++) {
      var p = P[i], e = Math.max(0, Math.min(1, (t - p.d) / .65));
      e = e * e * (3 - 2 * e);
      var s = 1 - e, ang = p.a + s * 3 + t * 2;
      var X = (p.x + (360 + Math.cos(ang) * p.r - p.x) * s) | 0, Y = (p.y + (520 + Math.sin(ang) * p.r * .8 - p.y) * s) | 0;
      if (X < 0 || Y < 0 || X > W - 6 || Y > H - 6) continue;
      for (var b = 0; b < 15; b++) if (p.g[b] === "1") {
        var gx = X + (b % 3) * 2 - (b % 3 === 2 ? 0 : 0), gy = Y + (b / 3 | 0), o = gy * W + gx;
        pix[o] = p.c; pix[o + 1] = p.c;
      }
    }
    ctx.putImageData(out, 0, 0);
  }
  function play() {
    cancelAnimationFrame(raf); clearTimeout(t1);
    cv.style.transition = "none"; cv.style.transform = "scale(1)";
    if (still) return draw(1);
    var t0;
    raf = requestAnimationFrame(function step(now) {
      t0 = t0 || now;
      var t = Math.min(1, (now - t0) / 4500);
      draw(t);
      if (t < 1) raf = requestAnimationFrame(step);
      else t1 = setTimeout(function () { cv.style.transition = "transform 9s cubic-bezier(.45,0,.25,1)"; cv.style.transform = "scale(2.5)"; }, 1600);
    });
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
      build(img); draw(0);
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .6 }).observe(box);
      box.addEventListener("click", play);
      if (window.REMA_GSAP) window.REMA_GSAP.ScrollTrigger.refresh();
    };
    img.src = "./study/portrait.webp";
  }
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  place();
})();
