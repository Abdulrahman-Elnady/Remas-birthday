/* Lenis smooth wheel scrolling, desktop only. Touch phones keep native scrolling. */
(function () {
  if (!window.Lenis) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var lenis = new Lenis({ lerp: 0.11, allowNestedScroll: true });
  var R = window.REMA_GSAP;
  if (R) {
    lenis.on("scroll", R.ScrollTrigger.update);
    R.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  } else {
    requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
  }

  /* Pause while the lock screen or a popup has locked scrolling. */
  var html = document.documentElement, body = document.body, stopped = false;
  function sync() {
    var lock = body.classList.contains("locked") || html.style.overflow === "hidden" || body.style.overflow === "hidden";
    if (lock === stopped) return;
    stopped = lock;
    if (lock) lenis.stop(); else lenis.start();
  }
  var mo = new MutationObserver(sync);
  mo.observe(html, { attributes: true, attributeFilter: ["style"] });
  mo.observe(body, { attributes: true, attributeFilter: ["class", "style"] });
  sync();
  window.REMA_LENIS = lenis;
})();
