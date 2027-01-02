/* Her portrait, born from the letters of her name. The scene itself lives in letter-portrait.html. */
(function () {
  var sec = document.createElement("section");
  sec.setAttribute("aria-label", "Her portrait, written in the letters of her name");
  sec.style.cssText = "position:relative;height:100svh;min-height:560px;overflow:hidden;cursor:pointer;background:linear-gradient(#2E2434,#030305 12%,#030305 88%,#2E2434)";
  var frame = null, html = null, placed = false;
  function load() {
    return html || (html = fetch("./letter-portrait.html").then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (s) { return s.replace('<html lang="en">', '<html lang="en" class="embed">'); })
      .catch(function (e) { html = null; throw e; }));
  }
  function stop() { if (frame) { frame.remove(); frame = null; } }
  function play() {
    stop();
    var f = frame = document.createElement("iframe");
    f.title = "A portrait of Remas made from the letters of her name";
    f.tabIndex = -1;
    var fade = "linear-gradient(transparent,#000 9%,#000 91%,transparent)";
    f.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;background:#030305;-webkit-mask-image:" + fade + ";mask-image:" + fade;
    load().then(function (s) { if (frame === f) { f.srcdoc = s; sec.appendChild(f); } }).catch(function () { if (frame === f) frame = null; });
  }
  function place() {
    var slot = document.getElementById("letters-slot");
    if (!slot) return;
    if (sec.parentNode !== slot) slot.appendChild(sec);
    if (placed) return;
    placed = true;
    new IntersectionObserver(function (es) {
      var r = es[es.length - 1].intersectionRatio;
      if (r >= .08 && !frame) play();
      else if (r === 0) stop();
    }, { threshold: [0, .08] }).observe(sec);
    load().catch(function () {});   /* fetch the scene and photo early, so nothing waits when she arrives */
    new Image().src = "./study/remas-letters.jpg";
    sec.addEventListener("click", play);
    if (window.REMA_GSAP) window.REMA_GSAP.ScrollTrigger.refresh();
  }
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  place();
})();
