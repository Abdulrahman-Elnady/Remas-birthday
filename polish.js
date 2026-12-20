/* v108 UX polish layer: pulse, stage focus, icon crossfade, masks, shared-element photo, Doherty prefetch */
(function () {
  "use strict";
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.22,1,.36,1)";
  function ok(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) {} }; }
  var INTER = 'button,[role=button],a[href]';

  /* 1. Pulse to confirm */
  function ring(el) {
    if (RM || !el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect();
    if (r.width < 8 || r.width > innerWidth * 0.9 || r.height > innerHeight * 0.5) return;
    var d = document.createElement("div");
    d.className = "fx-ring";
    d.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;border-radius:" + (getComputedStyle(el).borderRadius || "0");
    document.body.appendChild(d);
    var a = d.animate([{ transform: "scale(1)", opacity: 0.85 }, { transform: "scale(1.28)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" });
    a.onfinish = function () { d.remove(); };
  }
  document.addEventListener("click", ok(function (e) {
    var el = e.target.closest && e.target.closest(INTER);
    if (el && !el.disabled && !/^Key /.test(el.getAttribute("aria-label") || "")) ring(el);
  }), true);
  new MutationObserver(ok(function (ms) {
    ms.forEach(function (m) {
      var t = m.target, v = t.getAttribute(m.attributeName);
      if (v === "true" && m.oldValue !== "true" && m.attributeName !== "aria-current") ring(t);
    });
  })).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-checked", "aria-selected"], attributeOldValue: true });

  /* 2. Stage the focus: when one choice is pressed/focused, siblings recede */
  var staged = [];
  function unstage() { staged.forEach(function (n) { n.classList.remove("fx-dim"); }); staged = []; }
  function stage(t) {
    var it = t.closest && t.closest(INTER);
    if (!it || /^Key /.test(it.getAttribute("aria-label") || "")) return;
    var node = it;
    for (var up = 0; up < 3 && node && node.parentElement; up++) {
      var par = node.parentElement;
      if (par === document.body || par.id === "root" || /^(SECTION|MAIN)$/.test(par.tagName)) return;
      var sibs = [].filter.call(par.children, function (c) { return c.matches(INTER) || c.querySelector(INTER); });
      var small = sibs.every(function (c) { var r = c.getBoundingClientRect(); return r.width <= Math.max(220, innerWidth * 0.5) && r.height <= innerHeight * 0.3; });
      if (sibs.length >= 3 && sibs.length <= 12 && small) {
        unstage();
        sibs.forEach(function (c) { if (c !== node) { c.classList.add("fx-dim"); staged.push(c); } });
        return;
      }
      node = par;
    }
  }
  var unT;
  addEventListener("pointerdown", ok(function (e) { clearTimeout(unT); stage(e.target); }), true);
  ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function () { clearTimeout(unT); unT = setTimeout(unstage, 380); }, true); });
  addEventListener("focusin", ok(function (e) { if (e.target.matches && e.target.matches(":focus-visible")) stage(e.target); }));
  addEventListener("focusout", function () { unT = setTimeout(unstage, 120); });

  /* 3. Crossfade icons with blur */
  new MutationObserver(ok(function (ms) {
    if (RM) return;
    ms.forEach(function (m) {
      var host = m.target;
      if (!host.closest || !host.closest("button")) return;
      var gone = [].filter.call(m.removedNodes, function (n) { return n.nodeName && n.nodeName.toLowerCase() === "svg"; })[0];
      var now = [].filter.call(m.addedNodes, function (n) { return n.nodeName && n.nodeName.toLowerCase() === "svg"; })[0];
      if (!gone || !now) return;
      var hb = host.getBoundingClientRect(), nb = now.getBoundingClientRect();
      if (!hb.width || nb.width > 80) return;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      var g = gone.cloneNode(true);
      g.classList.add("fx-ghost");
      g.style.left = nb.left - hb.left + "px"; g.style.top = nb.top - hb.top + "px";
      g.style.width = nb.width + "px"; g.style.height = nb.height + "px";
      host.appendChild(g);
      var out = g.animate([{ opacity: 1, filter: "blur(0)", transform: "scale(1)" }, { opacity: 0, filter: "blur(5px)", transform: "scale(.6)" }], { duration: 240, easing: "ease-out" });
      out.onfinish = function () { g.remove(); };
      now.animate([{ opacity: 0, filter: "blur(5px)", transform: "scale(.6)" }, { opacity: 1, filter: "blur(0)", transform: "scale(1)" }], { duration: 280, easing: "ease-out" });
    });
  })).observe(document.documentElement, { subtree: true, childList: true });

  /* 7. Reveal with masks */
  var SKIP = ".door-art,.gal-stage,#journey,#sky,.f-stage,.bs-root,[role=dialog],.pick,nav";
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); } });
  }, { threshold: 0.2 }) : null;
  function mask(el, cls) {
    if (!io || RM || el.__fx) return;
    el.__fx = 1;
    var r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.9 && r.bottom > 0 && document.body.classList.contains("locked") === false && !el.closest("[data-fx-seen]")) { /* already on screen: still mask-reveal once */ }
    el.classList.add(cls); io.observe(el);
  }
  var scan = ok(function () {
    if (document.body.classList.contains("locked")) return;
    document.querySelectorAll("main h2, main h3, section h2, section h3").forEach(function (h) {
      if (h.closest(SKIP) || h.querySelector(".b-line") || h.closest(".b-head")) return;
      mask(h, "fx-mask");
    });
    document.querySelectorAll("section .hairline").forEach(function (h) { if (!h.closest(SKIP)) mask(h, "fx-mask-x"); });
    document.querySelectorAll("section img").forEach(function (im) {
      if (im.closest(SKIP) || im.closest(".polaroid") || im.closest("[class*=pola]") || im.closest("[class*=dev-]") || im.closest("[class*=door]")) return;
      var r = im.getBoundingClientRect();
      if (r.width > 120 && !im.closest("button")) mask(im, "fx-mask-img");
    });
  });
  var st; new MutationObserver(function () { clearTimeout(st); st = setTimeout(scan, 250); }).observe(document.documentElement, { subtree: true, childList: true });

  /* 8. Expand the same element: photo grows out of its polaroid and returns to it */
  var origin = null, thumb = null;
  function thumbs() { return [].slice.call(document.querySelectorAll(".polaroid")); }
  function thumbFor(fig) {
    var src = (fig.querySelector("img") || {}).src;
    return thumbs().filter(function (t) { var i = t.querySelector("img"); return i && i.src === src; })[0] || null;
  }
  function geo(fig, th) {
    var f = fig.getBoundingClientRect(), t = th.getBoundingClientRect();
    var s = Math.min(t.width / (fig.offsetWidth || f.width), 1.4);
    return { dx: (t.left + t.width / 2) - (innerWidth / 2), dy: (t.top + t.height / 2) - (innerHeight / 2), s: s };
  }
  function grow(fig) {
    if (RM) return;
    var th = thumbFor(fig); if (!th) return;
    thumb = th;
    var g = geo(fig, th);
    fig.animate([{ translate: g.dx + "px " + g.dy + "px", scale: g.s, opacity: 1 }, { translate: "0 0", scale: 1, opacity: 1 }], { duration: 560, easing: EASE });
    th.style.visibility = "hidden";
    var im = fig.querySelector("img");
    if (im && !im.complete) { fig.classList.add("fx-skel"); im.addEventListener("load", function () { fig.classList.remove("fx-skel"); }, { once: true }); }
  }
  function shrink() {
    var dlg = document.querySelector('[role=dialog][aria-label=Photograph]');
    var fig = dlg && dlg.querySelector("figure");
    if (!fig || RM) { if (thumb) thumb.style.visibility = ""; return; }
    var th = thumbFor(fig) || thumb; if (!th) return;
    var g = geo(fig, th);
    fig.animate([{ translate: "0 0", scale: 1, opacity: 1 }, { translate: g.dx + "px " + g.dy + "px", scale: g.s, opacity: 1 }], { duration: 420, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" });
    setTimeout(function () { thumbs().forEach(function (t) { t.style.visibility = ""; }); }, 430);
  }
  new MutationObserver(ok(function (ms) {
    ms.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType !== 1) return;
        var fig = n.matches && n.matches("figure") && n.closest('[aria-label=Photograph]') ? n : (n.querySelector && n.querySelector('[aria-label=Photograph] figure'));
        if (fig) grow(fig);
      });
      if (m.removedNodes.length && !document.querySelector('[aria-label=Photograph]')) thumbs().forEach(function (t) { t.style.visibility = ""; });
    });
  })).observe(document.documentElement, { subtree: true, childList: true });
  document.addEventListener("click", ok(function (e) {
    var dlg = e.target.closest && e.target.closest('[aria-label=Photograph]');
    if (!dlg) return;
    if (e.target.closest("figure") && !e.target.closest("figcaption")) return;
    if (e.target.closest('button[aria-label=Previous],button[aria-label=Next]')) return;
    shrink();
  }), true);
  addEventListener("keydown", ok(function (e) { if (e.key === "Escape") shrink(); }), true);

  /* 6. Doherty threshold: warm up media before it is needed */
  var warm = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var m = e.target; if (m.preload === "none") m.preload = "metadata"; warm.unobserve(m);
    });
  }, { rootMargin: "150% 0px" }) : null;
  var warmScan = ok(function () { if (warm) document.querySelectorAll("video[preload=none],audio[preload=none]").forEach(function (m) { if (!m.__w) { m.__w = 1; warm.observe(m); } }); });
  new MutationObserver(function () { clearTimeout(warmScan.t); warmScan.t = setTimeout(warmScan, 400); }).observe(document.documentElement, { subtree: true, childList: true });
  var SONGS = { "ramy sabry": "voices/ramy-sabry.mp3", "tamer ashour": "voices/tamer-ashour.mp3", "angham": "voices/angham.mp3" }, fetched = {};
  function prefetchSong(t) {
    var b = t.closest && t.closest("button"); if (!b) return;
    var txt = (b.textContent || "").toLowerCase();
    Object.keys(SONGS).forEach(function (k) {
      if (txt.indexOf(k) > -1 && !fetched[k]) { fetched[k] = 1; var a = new Audio(); a.preload = "auto"; a.src = SONGS[k]; }
    });
  }
  addEventListener("pointerdown", ok(function (e) { prefetchSong(e.target); }), true);
  addEventListener("pointerover", ok(function (e) { if (e.pointerType === "mouse") prefetchSong(e.target); }), true);
})();
