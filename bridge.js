/* The moment between her photo and the letter portrait: a lens opens on the photo and dives toward her eyes. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EYE = [0.485, 0.365], FACE = [0.485, 0.41], RATIO = 1726 / 996;
  var sec = document.createElement("section");
  sec.setAttribute("aria-label", "Look closer: the photo is about to zoom in");
  sec.style.cssText = "position:relative;height:" + (reduce ? "100svh" : "280svh") + ";background:#030305";
  sec.innerHTML =
    '<style>.lk{position:sticky;top:0;height:100svh;overflow:hidden;background:#030305}' +
    '.lk>*{position:absolute;pointer-events:none}.lk .bg{inset:0;background:radial-gradient(circle at 50% 46%,#4B3556,#241C2A 60%,#030305)}' +
    '.lk .lens{inset:0}.lk img{left:0;top:0;max-width:none;will-change:transform;transform-origin:0 0}' +
    '.lk .ring{left:50%;top:46%;border-radius:50%;border:1px solid #f3d9a4;box-shadow:0 0 28px 6px rgba(243,205,140,.35),inset 0 0 28px 4px rgba(243,205,140,.3)}' +
    '.lk canvas{inset:0;width:100%;height:100%}' +
    '.lk p{left:0;right:0;bottom:calc(9svh + env(safe-area-inset-bottom,0px));margin:0;padding:0 24px;text-align:center;color:#fbf1de;' +
    'font:italic 500 clamp(1.5rem,6vw,2.4rem)/1.25 "Cormorant Garamond",serif;text-shadow:0 0 18px #000,0 0 6px #000;opacity:0}</style>' +
    '<div class="lk"><div class="bg"></div><div class="lens"><img alt="" src="./study/remas-new-portrait.webp"></div>' +
    '<div class="ring"></div><canvas></canvas>' +
    '<p>Wait… don’t scroll past yet.</p><p>Lean in. Look closer.</p><p>Something is hiding in this photo…</p></div>';

  var box = sec.querySelector(".lk"), lens = sec.querySelector(".lens"), img = sec.querySelector("img"),
      ring = sec.querySelector(".ring"), cv = sec.querySelector("canvas"), g = cv.getContext("2d"),
      lines = sec.querySelectorAll("p");
  var W = 0, H = 0, cur = 0, raf = 0, last = 0, time = 0, dots = [];
  for (var i = 0; i < 80; i++) dots.push({ a: i * 2.39996, d: Math.random(), s: 0.7 + (i % 4) * 0.45 });

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  function target() {
    var r = sec.getBoundingClientRect(), run = r.height - box.clientHeight;
    return run > 0 ? clamp(-r.top / run) : 0.15;
  }
  function size() {
    W = box.clientWidth; H = box.clientHeight;
    var k = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0);
  }
  function draw(p) {
    var zoom = ease(0.15, 0.92, p), open = ease(0.4, 0.85, p);
    var r0 = Math.min(W, H) * 0.37, full = Math.hypot(W, H) * 0.62;
    var rad = r0 * (0.35 + 0.65 * ease(0, 0.18, p)) + (full - r0) * open;
    var s = 1 + 3.2 * zoom * zoom, w = r0 * 2.5;
    var fx = FACE[0] + (EYE[0] - FACE[0]) * zoom, fy = FACE[1] + (EYE[1] - FACE[1]) * zoom;
    img.style.width = w + "px";
    img.style.transform = "translate3d(" + (W / 2 - fx * w * s) + "px," + (H * 0.46 - fy * w * RATIO * s) + "px,0) scale(" + s + ")";
    lens.style.clipPath = lens.style.webkitClipPath = "circle(" + rad + "px at 50% 46%)";
    lens.style.opacity = ease(0, 0.08, p + 0.04) * (1 - ease(0.86, 0.99, p));
    ring.style.width = ring.style.height = rad * 2 + "px";
    ring.style.transform = "translate(-50%,-50%)";
    ring.style.opacity = 1 - ease(0.45, 0.7, p);
    sec.querySelector(".bg").style.opacity = 1 - ease(0.7, 0.95, p);
    [[0, 0.3], [0.32, 0.62], [0.64, 0.94]].forEach(function (x, i) {
      var o = ease(x[0] - 0.04, x[0] + 0.05, p) * (1 - ease(x[1] - 0.05, x[1], p));
      lines[i].style.opacity = o;
      lines[i].style.transform = "translateY(" + (1 - o) * 14 + "px)";
    });
    /* golden dust spiralling in toward the photo */
    g.clearRect(0, 0, W, H);
    var far = Math.hypot(W, H) * 0.55;
    g.fillStyle = "#ffdf9e";
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], t = (d.d + time * 0.06 + p * 1.6) % 1, dist = far * (1 - t) + 6, a = d.a + t * 2.2;
      g.globalAlpha = Math.sin(t * Math.PI) * 0.85 * (1 - ease(0.9, 1, p));
      g.beginPath(); g.arc(W / 2 + Math.cos(a) * dist, H * 0.46 + Math.sin(a) * dist, d.s, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;
  }
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now; time += dt;
    if (box.clientWidth !== W || box.clientHeight !== H) size();
    cur += (target() - cur) * (1 - Math.exp(-dt * 9));   /* smooths wheel and touch steps */
    draw(cur);
    raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(function (es) {
    var on = es[es.length - 1].isIntersecting;
    if (on && !raf) { size(); cur = target(); if (reduce) { draw(0.3); return; } last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(sec);
  window.REMA_BRIDGE = sec;
})();
