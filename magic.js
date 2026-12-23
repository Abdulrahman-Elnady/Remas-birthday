/* Magic layer: stardust, tap sparks (ported from React Bits ClickSpark), shooting stars.
   One canvas, never touches the page's own elements. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fine = matchMedia("(pointer: fine)").matches;
  var cv = document.createElement("canvas"), x = cv.getContext("2d");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
  document.body.appendChild(cv);

  var W, H, DPR, bits = [], dust = [], last = 0, quiet = false;
  var COLORS = ["#F6DFA4", "#FFF4DA", "#D9C2F0", "#F3B9C8"];
  function pick() { return COLORS[Math.random() * COLORS.length | 0]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size(); addEventListener("resize", size);
  for (var i = 0, n = fine ? 45 : 18; i < n; i++)
    dust.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.2, 3.4), v: rnd(4, 14), p: rnd(0, 6.3), c: pick() });

  function star(px, py, r, c, a) {
    x.globalAlpha = a; x.fillStyle = c; x.beginPath();
    x.moveTo(px, py - r);
    x.quadraticCurveTo(px, py, px + r, py); x.quadraticCurveTo(px, py, px, py + r);
    x.quadraticCurveTo(px, py, px - r, py); x.quadraticCurveTo(px, py, px, py - r);
    x.fill();
  }
  function add(o) { if (bits.length < 220) bits.push(o); }
  function burst(px, py, n, speed) {
    for (var i = 0; i < n; i++) {
      var a = i / n * 6.283 + rnd(-.2, .2), s = speed * rnd(.5, 1.2);
      add({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 140, r: rnd(3, 8), c: pick(), t: 0, d: rnd(.6, 1.1) });
    }
  }
  function shoot() {
    var sx = rnd(W * .35, W), sy = rnd(H * .06, H * .3);
    for (var i = 0; i < 26; i++)
      add({ x: sx + i * 7, y: sy - i * 3.4, vx: -520, vy: 250, g: 0, r: 7 - i * .22, c: "#FFF4DA", t: 0, d: 1 - i * .02 });
  }
  function shower() {
    for (var i = 0; i < 90; i++)
      add({ x: rnd(0, W), y: rnd(-H * .5, 0), vx: rnd(-20, 20), vy: rnd(120, 300), g: 60, r: rnd(3, 9), c: pick(), t: 0, d: rnd(1.6, 3) });
    shoot();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min((now - last) / 1000, .05);
    if (!fine && dt < .03) return;           /* about 30fps on phones */
    last = now; x.clearRect(0, 0, W, H);
    if (!quiet) dust.forEach(function (d) {
      d.y -= d.v * dt; d.p += dt * 1.6; if (d.y < -5) { d.y = H + 5; d.x = rnd(0, W); }
      star(d.x + Math.sin(d.p * .5) * 8, d.y, d.r, d.c, .2 + .35 * (1 + Math.sin(d.p)) / 2);
    });
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i]; b.t += dt;
      if (b.t >= b.d) { bits.splice(i, 1); continue; }
      b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      star(b.x, b.y, b.r, b.c, 1 - b.t / b.d);
    }
  }
  requestAnimationFrame(frame);

  addEventListener("pointerdown", function (e) { burst(e.clientX, e.clientY, 9, 120); }, { passive: true });
  var lt = 0;
  if (fine) addEventListener("pointermove", function (e) {
    if (e.timeStamp - lt < 45) return; lt = e.timeStamp;
    add({ x: e.clientX + rnd(-6, 6), y: e.clientY + rnd(-6, 6), vx: rnd(-12, 12), vy: rnd(5, 30), g: 0, r: rnd(2, 5), c: pick(), t: 0, d: .7 });
  }, { passive: true });

  /* A star shower the first time the page unlocks. */
  var locked = document.body.classList.contains("locked");
  new MutationObserver(function () {
    var now = document.body.classList.contains("locked");
    if (locked && !now) shower();
    locked = now;
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* Each new chapter heading gets a sparkle and a shooting star. The ending is left as it is. */
  var seen = new WeakSet(), calm = {};
  var head = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      head.unobserve(e.target);
      var r = e.boundingClientRect;
      burst(r.left + r.width * .12, r.top + r.height / 2, 8, 70);
      burst(r.left + r.width * .88, r.top + r.height / 2, 8, 70);
      shoot();
    });
  }, { threshold: 1 });
  /* Stardust rests during the sunset (to keep it smooth) and the ending. */
  var rest = new IntersectionObserver(function (es) {
    es.forEach(function (e) { calm[e.target.id] = e.isIntersecting; });
    quiet = Object.keys(calm).some(function (k) { return calm[k]; });
  });
  function scan() {
    document.querySelectorAll("h2").forEach(function (h) {
      if (seen.has(h) || h.closest("#journey,#finale,#keepsake,[role=dialog]")) return;
      seen.add(h); head.observe(h);
    });
    ["journey", "finale", "keepsake"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !seen.has(el)) { seen.add(el); rest.observe(el); }
    });
  }
  var pend = 0;
  new MutationObserver(function () {
    if (!pend) pend = setTimeout(function () { pend = 0; scan(); }, 400);
  }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
