/* =====================================================================
   A JOURNEY FROM DAY TO MIDNIGHT
   One continuous, scroll-driven cinematic world for Remas's birthday site.

   The scene is pinned. A single master GSAP timeline (scrubbed by
   ScrollTrigger) is the only clock: sun, sky, clouds, moon, stars,
   light, landscape, typography and photographs all read the same
   progress value, so scrolling back up reverses everything exactly.

   Mounted by the site as <section id="journey"> through
   window.REMA_JOURNEY.mount(el). It uses the site's own gsap +
   ScrollTrigger instance (window.REMA_GSAP), so pin spacing stays in
   sync with every other chapter.
   ===================================================================== */
(function () {
  "use strict";

  var RAD = Math.PI / 180;
  var inst = null;

  /* ------------------------------------------------------------ math */
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(a, b, x) { return clamp((x - a) / (b - a), 0, 1); }
  function sstep(a, b, x) { var t = seg(a, b, x); return t * t * (3 - 2 * t); }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------ OKLab colour maths
     Colours are blended in OKLab so that blue -> gold -> violet never
     passes through a muddy grey. */
  function hex2rgb(h) {
    h = h.replace("#", "");
    var n = parseInt(h, 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function s2l(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function l2s(c) { c = clamp(c, 0, 1); return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
  function rgb2lab(c) {
    var r = s2l(c[0]), g = s2l(c[1]), b = s2l(c[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    ];
  }
  function lab2rgb(L, a, b) {
    var l = L + 0.3963377774 * a + 0.2158037573 * b;
    var m = L - 0.1055613458 * a - 0.0638541728 * b;
    var s = L - 0.0894841775 * a - 1.2914855480 * b;
    l = l * l * l; m = m * m * m; s = s * s * s;
    return [
      Math.round(l2s(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) * 255),
      Math.round(l2s(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) * 255),
      Math.round(l2s(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) * 255)
    ];
  }

  /* --------------------------------------------------- the time of day
     One palette per moment of the day, in order. The progress value of
     the master timeline (0..1) walks through them with a smooth cubic
     (Hermite) spline, so there is never a visible step. */
  var CN = ["s0", "s1", "s2", "s3", "s4", "glow", "far", "mid", "near", "riverT", "riverB", "cT", "cB", "mist", "rim", "sail"];
  var SN = ["ca", "ga", "rl", "rr", "vg", "mt"];
  var KEYS = [
    { p: 0.00, c: { s0: "#5B4A92", s1: "#8672B8", s2: "#B9A2D4", s3: "#E3C7DC", s4: "#F8E4E4", glow: "#FFE8CC", far: "#9C8CBC", mid: "#6A5E8C", near: "#3D3360", riverT: "#EBD6E4", riverB: "#8A7AB6", cT: "#FFF6F2", cB: "#E6CFE2", mist: "#F8E8EE", rim: "#FBE2CC", sail: "#FFFFFF" }, v: { ca: .95, ga: .30, rl: 0, rr: .10, vg: .16, mt: .30 } },
    { p: 0.17, c: { s0: "#5F4E98", s1: "#8D78BC", s2: "#BFA6D6", s3: "#E8C8D8", s4: "#FAE6E0", glow: "#FFE6C4", far: "#9F8EBC", mid: "#6C5E88", near: "#3F3460", riverT: "#EDD6E2", riverB: "#8E7EB8", cT: "#FFF6F0", cB: "#EAD0DE", mist: "#F9E6E8", rim: "#FBE0C4", sail: "#FFFAF2" }, v: { ca: .95, ga: .34, rl: 0, rr: .12, vg: .17, mt: .32 } },
    { p: 0.30, c: { s0: "#5A4C92", s1: "#8E7ABA", s2: "#C9A8CE", s3: "#EDC4C6", s4: "#FBE2C6", glow: "#F6D2A4", far: "#A692B4", mid: "#6E5E7E", near: "#3F3250", riverT: "#F2D8C8", riverB: "#8F80B4", cT: "#FFF2EA", cB: "#EFCFD2", mist: "#FAE4D4", rim: "#F6DCB4", sail: "#FFF6E8" }, v: { ca: .95, ga: .55, rl: 0, rr: .30, vg: .20, mt: .40 } },
    { p: 0.40, c: { s0: "#44609F", s1: "#7F83B5", s2: "#C0A8C8", s3: "#F0BE98", s4: "#F8D6A0", glow: "#EEBB84", far: "#A28CA0", mid: "#61594A", near: "#3A2F2A", riverT: "#F0C694", riverB: "#857FA8", cT: "#F6E2D2", cB: "#E8BAA4", mist: "#F3D4B0", rim: "#F2CE9C", sail: "#FFEBD8" }, v: { ca: .93, ga: .80, rl: .02, rr: .60, vg: .24, mt: .50 } },
    { p: 0.48, c: { s0: "#3A4A8C", s1: "#6B63A0", s2: "#A98BB8", s3: "#EBB48E", s4: "#F6CE94", glow: "#EAAA78", far: "#82698A", mid: "#4C3B48", near: "#2B2029", riverT: "#E6B08C", riverB: "#6A5F90", cT: "#EBC8C0", cB: "#EBA890", mist: "#EBB898", rim: "#EDB08C", sail: "#F8D6C8" }, v: { ca: .90, ga: 1, rl: .04, rr: .90, vg: .28, mt: .55 } },
    { p: 0.56, c: { s0: "#2A2F6A", s1: "#4E3E86", s2: "#7E5E9E", s3: "#D69A8E", s4: "#EFB08A", glow: "#DC8E80", far: "#5C3E66", mid: "#3A2844", near: "#211628", riverT: "#D28E94", riverB: "#473C78", cT: "#80588E", cB: "#D88C94", mist: "#DC9A94", rim: "#EAB09C", sail: "#E8BAC2" }, v: { ca: .88, ga: 1, rl: .08, rr: 1, vg: .33, mt: .55 } },
    { p: 0.64, c: { s0: "#171C56", s1: "#2F2A7A", s2: "#5E3F8E", s3: "#8A6098", s4: "#D69A92", glow: "#C27888", far: "#38295C", mid: "#251C46", near: "#140E2A", riverT: "#AE7690", riverB: "#2A2A64", cT: "#34265F", cB: "#A8648C", mist: "#BC7C8C", rim: "#D8A8B8", sail: "#6E4470" }, v: { ca: .78, ga: .85, rl: .12, rr: .80, vg: .40, mt: .50 } },
    { p: 0.73, c: { s0: "#0A1040", s1: "#161C60", s2: "#2C2878", s3: "#5A3B84", s4: "#9C5580", glow: "#9E4A72", far: "#20255A", mid: "#151A44", near: "#0B0F2F", riverT: "#774977", riverB: "#1B2158", cT: "#1C2260", cB: "#69407F", mist: "#7B4C80", rim: "#A18AC8", sail: "#2A2C66" }, v: { ca: .62, ga: .50, rl: .30, rr: .45, vg: .46, mt: .42 } },
    { p: 0.83, c: { s0: "#0A0A2C", s1: "#15114A", s2: "#231A66", s3: "#35237A", s4: "#4D2F88", glow: "#5B3EA6", far: "#1C1A52", mid: "#120F3A", near: "#0A0820", riverT: "#3A2A78", riverB: "#0E0C34", cT: "#1E1A5A", cB: "#3C2C86", mist: "#2A2278", rim: "#C0A8FF", sail: "#1B1650" }, v: { ca: .50, ga: .20, rl: .55, rr: .20, vg: .50, mt: .32 } },
    { p: 1.00, c: { s0: "#06061C", s1: "#0C0A38", s2: "#16104C", s3: "#231760", s4: "#36226E", glow: "#4A33A0", far: "#17144A", mid: "#0E0B34", near: "#07061C", riverT: "#2A1F68", riverB: "#0A0828", cT: "#181450", cB: "#32267C", mist: "#221C6E", rim: "#CDB8FF", sail: "#140F3E" }, v: { ca: .46, ga: .16, rl: .60, rr: .20, vg: .55, mt: .30 } }
  ];
  var DIM = CN.length * 3 + SN.length;
  var KV = KEYS.map(function (k) {
    var a = [];
    CN.forEach(function (n) { var l = rgb2lab(hex2rgb(k.c[n])); a.push(l[0], l[1], l[2]); });
    SN.forEach(function (n) { a.push(k.v[n]); });
    return a;
  });
  var KT = KV.map(function (v, i) {
    var i0 = Math.max(0, i - 1), i1 = Math.min(KV.length - 1, i + 1);
    var d = (KEYS[i1].p - KEYS[i0].p) || 1;
    return v.map(function (_, j) { return (KV[i1][j] - KV[i0][j]) / d; });
  });
  function samplePalette(p, out) {
    var i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    var dx = KEYS[i + 1].p - KEYS[i].p, t = clamp((p - KEYS[i].p) / dx, 0, 1);
    var t2 = t * t, t3 = t2 * t;
    var h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    for (var j = 0; j < DIM; j++) {
      out[j] = h00 * KV[i][j] + h10 * dx * KT[i][j] + h01 * KV[i + 1][j] + h11 * dx * KT[i + 1][j];
    }
    return out;
  }
  function pc(vec, name) {                        /* palette colour -> [r,g,b] */
    var k = CN.indexOf(name) * 3;
    return lab2rgb(vec[k], vec[k + 1], vec[k + 2]);
  }
  function css(rgb, a) {
    return a == null ? "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")" : "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")";
  }
  function pv(vec, name) { return vec[CN.length * 3 + SN.indexOf(name)]; }

  /* the clock on the HUD: noon-ish light to midnight */
  var HOURS = [[0, 11.0], [0.46, 18.5], [0.64, 19.6], [0.83, 21.8], [1, 24.0]];
  function hourAt(p) {
    for (var i = 0; i < HOURS.length - 1; i++) {
      if (p <= HOURS[i + 1][0]) return lerp(HOURS[i][1], HOURS[i + 1][1], seg(HOURS[i][0], HOURS[i + 1][0], p));
    }
    return 24;
  }

  /* ----------------------------------------------------------- copy */
  var PHOTOS = []; /* photos live in the Memories chapter only */
  var PHASES = [
    [0.00, "Daylight", "نهار"], [0.30, "Golden hour", "ساعة الدهب"], [0.48, "Sunset", "الغروب"],
    [0.62, "Twilight", "الشفق"], [0.76, "Night", "ليل"], [0.97, "Midnight", "منتصف الليل"]
  ];

  /* ----------------------------------------------------- stylesheet */
  var CSS = [
    "#journey{position:relative;background:#050914;color:#fff;-webkit-text-size-adjust:100%}",
    "#journey *{box-sizing:border-box}",
    "#journey .jr-stage{position:relative;width:100%;height:100vh;height:100svh;min-height:540px;overflow:hidden;background:#050914;isolation:isolate;contain:layout paint;touch-action:pan-y}",
    "#journey .jr-world,#journey .jr-text{position:absolute;inset:0;pointer-events:none}",
    "#journey .jr-l{position:absolute;pointer-events:none;display:block}",
    "#journey canvas.jr-l{left:0;top:0}",
    "#journey .jr-sun{left:0;top:0;will-change:transform}",
    "#journey .jr-sun i{position:absolute;display:block;border-radius:50%}",
    "#journey .s-h1{inset:-240%;background:radial-gradient(circle,rgba(255,246,206,.95) 0%,rgba(255,228,148,.55) 8%,rgba(255,202,96,.24) 20%,rgba(255,182,72,.09) 38%,rgba(255,170,60,0) 62%);mix-blend-mode:screen}",
    "#journey .s-h2{inset:-240%;background:radial-gradient(circle,rgba(255,214,166,.92) 0%,rgba(244,168,140,.46) 12%,rgba(206,136,160,.2) 30%,rgba(150,110,180,.08) 48%,rgba(140,100,180,0) 66%);mix-blend-mode:screen;opacity:0}",
    "#journey .s-d{inset:0;background:radial-gradient(circle at 50% 50%,#FFFFFF 0%,#FFFBE8 32%,#FFF0AE 58%,#FFD35E 84%,#FFC23C 100%);box-shadow:0 0 28px 8px rgba(255,222,140,.75),0 0 90px 30px rgba(255,190,80,.35)}",
    "#journey .s-d2{inset:0;background:radial-gradient(circle at 50% 50%,#FFE6BC 0%,#F6BE8E 62%,#E89A88 100%);opacity:0}",
    "#journey .jr-glow{left:0;top:0;background:radial-gradient(ellipse 50% 100% at 50% 100%,var(--glc,#fff) 0%,rgba(255,255,255,0) 72%);mix-blend-mode:screen;will-change:transform,opacity}",
    "#journey .jr-rays{left:0;top:0;will-change:transform,opacity;mix-blend-mode:screen;-webkit-mask-image:radial-gradient(circle,#000 0%,rgba(0,0,0,.55) 30%,transparent 68%);mask-image:radial-gradient(circle,#000 0%,rgba(0,0,0,.55) 30%,transparent 68%)}",
    "#journey .jr-fl{left:0;top:0;border-radius:50%;mix-blend-mode:screen;will-change:transform,opacity}",
    "#journey .jr-streak{left:0;top:0;height:3px;background:linear-gradient(90deg,transparent,rgba(255,236,190,.85) 50%,transparent);mix-blend-mode:screen;will-change:transform,opacity}",
    "#journey .jr-moon{left:0;top:0;will-change:transform,opacity}",
    "#journey .jr-moon i,#journey .jr-moon canvas{position:absolute;display:block;border-radius:50%}",
    "#journey .m-halo{inset:-300%;background:radial-gradient(circle,rgba(250,238,255,.6) 0%,rgba(214,186,255,.24) 12%,rgba(160,128,235,.1) 30%,rgba(120,96,220,0) 60%);mix-blend-mode:screen}",
    "#journey .m-ring{inset:-430%;background:radial-gradient(circle,rgba(0,0,0,0) 57%,rgba(238,212,255,.10) 60%,rgba(238,212,255,.04) 65%,rgba(0,0,0,0) 72%);mix-blend-mode:screen}",
    "#journey .m-disc{inset:0;width:100%;height:100%;filter:drop-shadow(0 0 14px rgba(252,236,255,.55)) drop-shadow(0 0 46px rgba(196,164,255,.38))}",
    "#journey .m-warm{inset:-6%;background:radial-gradient(circle,rgba(255,206,164,.85) 0%,rgba(246,168,150,.62) 62%,rgba(236,140,160,0) 72%);mix-blend-mode:normal}",
    "#journey .jr-cloud{left:0;top:0;will-change:transform,opacity;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}",
    "#journey .jr-svg{display:block;overflow:visible}",
    "#journey .jr-river{left:0;width:100%}",
    "#journey .jr-mist{left:0;width:100%;will-change:opacity}",
    "#journey .jr-boat{left:0;top:0;will-change:transform}",
    "#journey .jr-vig{inset:0;background:radial-gradient(ellipse 120% 100% at 50% 46%,rgba(0,0,0,0) 52%,rgba(3,6,20,.62) 100%);will-change:opacity}",
    "#journey .jr-leak{inset:0;background:radial-gradient(ellipse 70% 60% at 100% 14%,rgba(255,160,70,.5),rgba(255,120,60,0) 70%),radial-gradient(ellipse 60% 50% at 0% 100%,rgba(255,110,70,.3),rgba(255,110,70,0) 70%);mix-blend-mode:screen;opacity:0;will-change:opacity}",
    "#journey .jr-hud{left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px 0;text-align:center;font-family:'Cormorant Garamond',Georgia,serif;color:#fff;text-shadow:0 1px 14px rgba(46,28,84,.55);z-index:7;display:flex;flex-direction:column;align-items:center;gap:2px}",
    "#journey .jr-time{font-size:clamp(1.15rem,3.6vw,1.5rem);font-weight:500;letter-spacing:.14em;font-variant-numeric:lining-nums tabular-nums;opacity:.92}",
    "#journey .jr-phase{font-size:.72rem;letter-spacing:.42em;text-transform:uppercase;opacity:.72}",
    "#journey .jr-hint{left:0;right:0;bottom:0;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 22px);text-align:center;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-size:1.05rem;color:#fff;text-shadow:0 1px 3px rgba(46,28,84,.5),0 1px 14px rgba(46,28,84,.7);z-index:7;will-change:opacity}",
    "#journey .jr-hint b{display:block;width:1px;height:34px;margin:8px auto 0;background:linear-gradient(#fff,rgba(255,255,255,0));transform-origin:50% 0;animation:jr-drip 2.2s ease-in-out infinite}",
    "@media (max-width:719px){#journey .m-ring{display:none}}",
    "@keyframes jr-drip{0%{transform:scaleY(0);opacity:0}30%{opacity:1}100%{transform:scaleY(1);opacity:0}}",
    /* ---- typography ---- */
    "#journey .jr-tx{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 6vw;will-change:transform,opacity}",
    "#journey .jr-tx>*{max-width:min(94vw,64rem)}",
    "#journey .jr-tx{isolation:isolate}",
    "#journey .jr-tx>.jr-sub,#journey .jr-tx>.jr-fine{padding:.7rem 1.4rem;background:radial-gradient(closest-side,rgba(36,18,66,.82),rgba(36,18,66,.62) 60%,rgba(36,18,66,0));color:#fff}",
    "#journey .jr-tx:before{content:'';position:absolute;left:-10%;right:-10%;top:16%;bottom:16%;z-index:-1;background:radial-gradient(closest-side,rgba(44,24,76,.66),rgba(44,24,76,.46) 55%,rgba(44,24,76,0))}",
    "#journey .jr-en{display:block}#journey .jr-ar{display:none}",
    "#journey .ln{display:block;overflow:hidden;padding:.08em .12em .26em;margin-bottom:-.16em}",
    "#journey .ln>span{display:block;will-change:transform}",
    "#journey .jr-ar .ln{padding-top:.34em}",
    "#journey .jr-ar,#journey .jr-ar *{letter-spacing:0!important;text-transform:none!important}",
    "#journey .jr-k{margin:0 0 1.1rem;font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:clamp(.74rem,1.9vw,.95rem);letter-spacing:.44em;text-transform:uppercase;color:#fff;text-shadow:0 1px 16px rgba(46,28,84,.5)}",
    "#journey .jr-ar .jr-k,#journey .jr-ar.jr-k{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-size:clamp(1rem,2.6vw,1.2rem)}",
    "#journey .jr-hb{font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(1.6rem,5.4vw,3.1rem);letter-spacing:.05em;color:#fff;text-shadow:0 1px 4px rgba(50,30,90,.4),0 2px 28px rgba(50,30,90,.6)}",
    "#journey .jr-ar .jr-hb{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-style:normal;font-weight:700;font-size:clamp(1.7rem,5.6vw,3.2rem);line-height:1.5}",
    "#journey .jr-nm{font-family:'Pinyon Script','Lora',cursive;font-size:clamp(4.8rem,21vw,10.8rem);line-height:1.02;color:#fff;text-shadow:0 2px 6px rgba(50,30,90,.35),0 6px 50px rgba(56,34,100,.55),0 0 30px rgba(255,205,110,.3)}",
    "#journey .jr-ar .jr-nm{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-weight:700;font-size:clamp(3.8rem,16vw,8.4rem);line-height:1.5}",
    "#journey .jr-sub{margin:1.1rem 0 0;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(1.15rem,3.4vw,1.65rem);line-height:1.4;color:rgba(255,255,255,.95);text-shadow:0 1px 3px rgba(46,28,84,.45),0 1px 18px rgba(46,28,84,.65)}",
    "#journey .jr-ar.jr-sub,#journey .jr-sub .jr-ar{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-style:normal;font-size:clamp(1.15rem,3.4vw,1.6rem);line-height:1.8}",
    "#journey .jr-big{margin:0;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(2rem,6.6vw,4.3rem);line-height:1.16;color:#FFF4EA;text-shadow:0 2px 30px rgba(40,10,60,.55)}",
    "#journey .jr-ar .jr-big,#journey .jr-big .jr-ar{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-style:normal;font-weight:700;font-size:clamp(2rem,6.6vw,4rem);line-height:1.5}",
    "#journey .jr-big.night{color:#EEF3FF;text-shadow:0 2px 34px rgba(140,100,230,.55)}",
    "#journey .jr-dr{font-family:'Pinyon Script','Lora',cursive;font-size:clamp(4.4rem,19vw,9.6rem);line-height:1.04;color:#F8E7B8;text-shadow:0 0 38px rgba(255,214,130,.5),0 2px 12px rgba(0,0,0,.4)}",
    "#journey .jr-ar .jr-dr{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-weight:700;font-size:clamp(3.4rem,14vw,7.4rem);line-height:1.5}",
    "#journey .jr-fine{margin:1.3rem 0 0;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(1.05rem,3vw,1.4rem);line-height:1.5;color:rgba(238,243,255,.9);text-shadow:0 1px 18px rgba(0,0,0,.5)}",
    "#journey .jr-ar .jr-fine,#journey .jr-fine .jr-ar{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-style:normal;font-size:clamp(1.05rem,3vw,1.4rem);line-height:1.8}",
    "#journey .jr-gl{margin:0;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(1.5rem,4.6vw,2.6rem);line-height:1.3;color:#fff;text-shadow:0 2px 26px rgba(40,50,90,.5)}",
    "#journey .jr-ar .jr-gl,#journey .jr-gl .jr-ar{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-style:normal;font-weight:700;font-size:clamp(1.5rem,4.6vw,2.5rem);line-height:1.6}",
    /* ---- memories ---- */
    "#journey .jr-mem{left:0;top:0;margin:0;will-change:transform,opacity;pointer-events:none;position:absolute}",
    "#journey .jr-ph{position:relative;overflow:hidden;border-radius:3px;box-shadow:0 30px 70px -18px rgba(20,10,40,.6),0 0 0 1px rgba(255,235,200,.55),0 0 60px 6px rgba(255,200,120,.22);background:#2a1f2c}",
    "#journey .jr-ph img{display:block;width:100%;height:100%;object-fit:cover;will-change:transform}",
    "#journey .jr-ph:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,190,110,.1) 0%,rgba(0,0,0,0) 40%,rgba(20,8,30,.72) 100%);pointer-events:none}",
    "#journey .jr-cap{position:absolute;left:0;right:0;bottom:0;padding:1.4rem .9rem .8rem;text-align:center;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(1rem,2.6vw,1.2rem);line-height:1.25;color:#FFF3E2;z-index:2;text-shadow:0 1px 10px rgba(0,0,0,.6)}",
    "#journey .jr-cap .ln{padding-bottom:.12em;margin:0}",
    "#journey .jr-cap .jr-ar{font-family:'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif;font-style:normal;font-size:1.1rem;line-height:1.7}",
    "#journey .jr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    /* ---- reduced motion: no pin, one calm night frame, text scrolls over it ---- */
    "#journey.jr-rm .jr-stage{height:auto;min-height:0;contain:none;overflow:visible}",
    "#journey.jr-rm .jr-world{position:sticky;top:0;height:100vh;height:100svh;inset:auto;overflow:hidden}",
    "#journey.jr-rm .jr-text{position:relative;inset:auto;margin-top:-100vh;margin-top:-100svh;padding:16vh 0 18vh;display:flex;flex-direction:column;gap:22vh;align-items:center}",
    "#journey.jr-rm .jr-tx,#journey.jr-rm .jr-mem{position:relative;left:auto;top:auto;inset:auto;transform:none!important;opacity:1!important;visibility:visible!important}",
    "#journey.jr-rm .jr-hud,#journey.jr-rm .jr-hint{display:none}",
    "#journey.jr-rm .ln>span{transform:none!important}"
  ].join("\n");

  function injectCSS() {
    if (document.getElementById("jr-css")) return;
    var s = document.createElement("style");
    s.id = "jr-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ============================================== procedural artwork */

  /* soft cumulus / stratus alpha masks (drawn once, reused) */
  function cloudMask(seed, flat) {
    var w = flat ? 640 : 512, h = flat ? 150 : 230;
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var x = cv.getContext("2d"), r = rng(seed), n = flat ? 24 : 21, i;
    for (i = 0; i < n; i++) {
      var t = i / (n - 1), bump = Math.sin(Math.PI * t);
      var px = w * (0.1 + 0.8 * t) + (r() - 0.5) * w * 0.04;
      var rad = flat ? h * 0.26 + bump * h * 0.12 * (0.6 + r() * 0.7) : h * 0.2 + bump * h * 0.3 * (0.6 + r() * 0.6);
      var py = flat ? h * 0.6 - bump * h * 0.06 * r() : h * 0.7 - bump * h * 0.26 * (0.5 + r() * 0.7);
      var g = x.createRadialGradient(px, py, rad * 0.04, px, py, rad);
      g.addColorStop(0, "rgba(255,255,255,.95)");
      g.addColorStop(0.55, "rgba(255,255,255,.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, 6.2832); x.fill();
    }
    x.globalCompositeOperation = "destination-in";
    var m = x.createLinearGradient(0, h * 0.52, 0, h * 0.86);
    m.addColorStop(0, "#fff"); m.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = m; x.fillRect(0, 0, w, h);
    return cv.toDataURL();
  }

  /* the moon: soft maria, craters, limb darkening */
  function drawMoon(cv) {
    var S = cv.width, R = S / 2, x = cv.getContext("2d"), r = rng(77), i;
    x.clearRect(0, 0, S, S);
    var g = x.createRadialGradient(R * 0.8, R * 0.74, R * 0.05, R, R, R);
    g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.5, "#FFFBF3"); g.addColorStop(0.85, "#F4EAEF"); g.addColorStop(1, "#E8DCEC");
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, 6.2832); x.fill();
    x.save(); x.beginPath(); x.arc(R, R, R, 0, 6.2832); x.clip();
    [[.40, .36, .24, .13], [.60, .30, .17, .11], [.66, .52, .21, .10], [.36, .60, .17, .10], [.52, .76, .13, .08], [.26, .44, .11, .11]].forEach(function (b) {
      var cx = b[0] * S, cy = b[1] * S, rr = b[2] * S, gg = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
      gg.addColorStop(0, "rgba(150,136,176," + b[3] + ")"); gg.addColorStop(0.6, "rgba(150,136,176," + b[3] * 0.45 + ")"); gg.addColorStop(1, "rgba(150,136,176,0)");
      x.fillStyle = gg; x.beginPath(); x.arc(cx, cy, rr, 0, 6.2832); x.fill();
    });
    for (i = 0; i < 26; i++) {
      var a = r() * 6.2832, d = Math.sqrt(r()) * R * 0.9, cx2 = R + Math.cos(a) * d, cy2 = R + Math.sin(a) * d, rr2 = 3 + Math.pow(r(), 2.4) * R * 0.075;
      var cg = x.createRadialGradient(cx2, cy2, rr2 * 0.2, cx2, cy2, rr2);
      cg.addColorStop(0, "rgba(140,126,168,.12)"); cg.addColorStop(0.85, "rgba(140,126,168,.05)"); cg.addColorStop(1, "rgba(140,126,168,0)");
      x.fillStyle = cg; x.beginPath(); x.arc(cx2, cy2, rr2, 0, 6.2832); x.fill();
      x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 1; x.beginPath(); x.arc(cx2 - 0.5, cy2 - 0.5, rr2 * 0.8, 3.7, 5.4); x.stroke();
    }
    var tm = x.createRadialGradient(R * 0.62, R * 0.58, R * 0.55, R * 0.62, R * 0.58, R * 1.5);
    tm.addColorStop(0, "rgba(70,48,120,0)"); tm.addColorStop(0.55, "rgba(70,48,120,.05)"); tm.addColorStop(1, "rgba(60,40,110,.26)");
    x.fillStyle = tm; x.fillRect(0, 0, S, S);
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = S * 0.012; x.beginPath(); x.arc(R, R, R * 0.975, 3.45, 4.95); x.stroke();
    x.restore();
    x.globalCompositeOperation = "destination-out";
    var fe = x.createRadialGradient(R, R, R * 0.93, R, R, R);
    fe.addColorStop(0, "rgba(0,0,0,0)"); fe.addColorStop(1, "rgba(0,0,0,.92)");
    x.fillStyle = fe; x.fillRect(0, 0, S, S);
    x.globalCompositeOperation = "source-over";
  }

  /* a faint Milky Way band, drawn once into a canvas */
  function drawMilkyWay(cv) {
    var w = cv.width, h = cv.height, x = cv.getContext("2d"), r = rng(5), i;
    x.clearRect(0, 0, w, h);
    x.save(); x.translate(w * 0.5, h * 0.36); x.rotate(-0.55);
    var L = Math.hypot(w, h);
    for (i = 0; i < 46; i++) {
      var t = (i / 45 - 0.5) * L * 0.95, off = (r() - 0.5) * h * 0.05, rad = h * (0.12 + r() * 0.12);
      var g = x.createRadialGradient(t, off, 0, t, off, rad);
      var a = 0.05 + 0.04 * Math.sin(i * 0.7) + r() * 0.03;
      g.addColorStop(0, "rgba(190,205,255," + a + ")"); g.addColorStop(0.5, "rgba(150,170,240," + a * 0.45 + ")"); g.addColorStop(1, "rgba(120,140,230,0)");
      x.fillStyle = g; x.beginPath(); x.arc(t, off, rad, 0, 6.2832); x.fill();
    }
    for (i = 0; i < 1500; i++) {
      var tt = (r() - 0.5) * L * 0.95, gg = (r() + r() + r() - 1.5) * h * 0.11;
      x.fillStyle = "rgba(235,240,255," + (0.15 + r() * 0.5) + ")";
      x.fillRect(tt, gg, 0.9 + r() * 0.8, 0.9 + r() * 0.8);
    }
    x.restore();
  }

  /* ---------------- landscape silhouettes (SVG path generators) ---- */
  function noise1(seed) {
    var r = rng(seed), p = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28];
    return function (x) {
      return 0.5 + 0.5 * (Math.sin(x * 3.1 + p[0]) * 0.42 + Math.sin(x * 7.3 + p[1]) * 0.3 + Math.sin(x * 13.7 + p[2]) * 0.18 + Math.sin(x * 29 + p[3]) * 0.1);
    };
  }
  function ridgePaths(w, h, f, step) {
    var top = "", x, first = true;
    for (x = 0; x <= w + 0.1; x += step) {
      var y = f(x / w) * h;
      top += (first ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " "; first = false;
    }
    return { top: top, fill: top + "L" + w + "," + h + " L0," + h + " Z" };
  }
  function fillPath(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }
  var RIM = '<defs><linearGradient id="jrRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--jr-rim);stop-opacity:var(--jr-rl)"/><stop offset="1" style="stop-color:var(--jr-rim);stop-opacity:var(--jr-rr)"/></linearGradient></defs>';

  function farSVG() {
    var n = noise1(11), n2 = noise1(23);
    var p = ridgePaths(1600, 200, function (x) {
      var rise = 1 - sstep(0, 0.66, x);
      return clamp(0.9 - 0.62 * rise * (0.55 + 0.6 * n(x * 2.2)) - 0.05 * n2(x * 6) - 0.015 * n(x * 22), 0.1, 0.95);
    }, 10);
    return '<svg class="jr-svg" viewBox="0 0 1600 200" preserveAspectRatio="none" width="100%" height="100%">' + RIM +
      fillPath("jr-f-far", p.fill) + '<path d="' + p.top + '" fill="none" stroke="url(#jrRim)" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>';
  }
  function palmGroup(x, y, h, lean, seed, thick, cls) {
    cls = cls || "near";
    var r = rng(seed), s = "";
    var tx = x + lean * h, ty = y - h, cx = x + lean * h * 0.15, cy = y - h * 0.55, i;
    var L = [], R = [], N = 14;
    for (i = 0; i <= N; i++) {
      var t = i / N, u = 1 - t;
      var px = u * u * x + 2 * u * t * cx + t * t * tx, py = u * u * y + 2 * u * t * cy + t * t * ty;
      var dx = 2 * u * (cx - x) + 2 * t * (tx - cx), dy = 2 * u * (cy - y) + 2 * t * (ty - cy), dl = Math.hypot(dx, dy) || 1;
      var wd = thick * (1 - 0.55 * t) * 0.5;
      L.push((px - dy / dl * wd).toFixed(1) + "," + (py + dx / dl * wd).toFixed(1));
      R.push((px + dy / dl * wd).toFixed(1) + "," + (py - dx / dl * wd).toFixed(1));
    }
    s += '<polygon class="jr-f-' + cls + '" points="' + L.join(" ") + " " + R.reverse().join(" ") + '"/>';
    var fr = 12, d = "", ld = "";
    for (i = 0; i < fr; i++) {
      var a = (-175 + (i / (fr - 1)) * 170 + (r() - 0.5) * 12) * RAD, len = h * (0.34 + r() * 0.16);
      var ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.62 + len * 0.5 * Math.pow(Math.abs(Math.cos(a)), 1.4);
      var qx = tx + Math.cos(a) * len * 0.55, qy = ty + Math.sin(a) * len * 0.8 - len * 0.1;
      d += "M" + tx.toFixed(1) + "," + ty.toFixed(1) + " Q" + qx.toFixed(1) + "," + qy.toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1) + " ";
      for (var k = 1; k <= 9; k++) {
        var tt = k / 10, uu = 1 - tt;
        var bx = uu * uu * tx + 2 * uu * tt * qx + tt * tt * ex, by = uu * uu * ty + 2 * uu * tt * qy + tt * tt * ey;
        var tgx = 2 * uu * (qx - tx) + 2 * tt * (ex - qx), tgy = 2 * uu * (qy - ty) + 2 * tt * (ey - qy), tl = Math.hypot(tgx, tgy) || 1;
        var nx = -tgy / tl, ny = tgx / tl, ll = len * 0.17 * (1 - tt * 0.55);
        ld += "M" + bx.toFixed(1) + "," + by.toFixed(1) + " L" + (bx + nx * ll + tgx / tl * ll * 0.5).toFixed(1) + "," + (by + ny * ll + ll * 0.5 + tgy / tl * ll * 0.5).toFixed(1) +
          " M" + bx.toFixed(1) + "," + by.toFixed(1) + " L" + (bx - nx * ll + tgx / tl * ll * 0.5).toFixed(1) + "," + (by - ny * ll + ll * 0.5 + tgy / tl * ll * 0.5).toFixed(1) + " ";
      }
    }
    s += '<path class="jr-s-' + cls + '" d="' + d + '" fill="none" stroke-width="' + (h * 0.028).toFixed(1) + '" stroke-linecap="round"/>';
    s += '<path class="jr-s-' + cls + '" d="' + ld + '" fill="none" stroke-width="' + Math.max(1.1, h * 0.012).toFixed(1) + '" stroke-linecap="round"/>';
    s += '<circle class="jr-f-' + cls + '" cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="' + (h * 0.03).toFixed(1) + '"/>';
    return s;
  }

  /* elegant replacements: olive branches (like the site's line art), cypress trees, a pair of swans */
  function branchGroup(x, y, h, lean, seed, thick, cls) {
    cls = cls || "near";
    var r = rng(seed), s = "", i;
    var tx = x + lean * h, ty = y - h, cx = x + lean * h * 0.05 + (lean >= 0 ? -1 : 1) * h * 0.12, cy = y - h * 0.5;
    var L = [], R = [], N = 16, th = Math.max(2.2, thick * 0.34);
    function at(t) {
      var u = 1 - t;
      return { x: u * u * x + 2 * u * t * cx + t * t * tx, y: u * u * y + 2 * u * t * cy + t * t * ty,
               dx: 2 * u * (cx - x) + 2 * t * (tx - cx), dy: 2 * u * (cy - y) + 2 * t * (ty - cy) };
    }
    for (i = 0; i <= N; i++) {
      var t = i / N, q = at(t), dl = Math.hypot(q.dx, q.dy) || 1, wd = th * (1 - 0.8 * t) * 0.5;
      L.push((q.x - q.dy / dl * wd).toFixed(1) + "," + (q.y + q.dx / dl * wd).toFixed(1));
      R.push((q.x + q.dy / dl * wd).toFixed(1) + "," + (q.y - q.dx / dl * wd).toFixed(1));
    }
    s += '<polygon class="jr-f-' + cls + '" points="' + L.join(" ") + " " + R.reverse().join(" ") + '"/>';
    var leaves = "", nL = Math.round(h / 11), side = 1;
    function leaf(px, py, ang, len) {
      var ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len, mx = (px + ex) / 2, my = (py + ey) / 2;
      var nx = -Math.sin(ang) * len * 0.2, ny = Math.cos(ang) * len * 0.2;
      return "M" + px.toFixed(1) + "," + py.toFixed(1) + " Q" + (mx + nx).toFixed(1) + "," + (my + ny).toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1) +
             " Q" + (mx - nx).toFixed(1) + "," + (my - ny).toFixed(1) + " " + px.toFixed(1) + "," + py.toFixed(1) + "Z ";
    }
    for (i = 0; i < nL; i++) {
      var tt = 0.2 + 0.8 * (i / nL), p = at(tt), base = Math.atan2(p.dy, p.dx);
      var ll = h * (0.085 - 0.045 * tt) * (0.85 + r() * 0.3);
      leaves += leaf(p.x, p.y, base + side * (0.75 + r() * 0.25) + 0.15, ll);
      if (i % 3 === 0) leaves += leaf(p.x, p.y, base - side * (0.8 + r() * 0.3), ll * 0.85);
      side = -side;
    }
    var pt = at(1);
    leaves += leaf(pt.x, pt.y, Math.atan2(pt.dy, pt.dx), h * 0.06);
    s += '<path class="jr-f-' + cls + '" d="' + leaves + '"/>';
    return s;
  }
  function cypress(x, base, h, w, cls) {
    return '<path class="jr-f-' + cls + '" d="M' + (x - w).toFixed(1) + ',' + base + ' C' + (x - w * 1.25).toFixed(1) + ',' + (base - h * 0.55).toFixed(1) + ' ' + (x - w * 0.5).toFixed(1) + ',' + (base - h * 0.9).toFixed(1) + ' ' + x.toFixed(1) + ',' + (base - h).toFixed(1) +
      ' C' + (x + w * 0.5).toFixed(1) + ',' + (base - h * 0.9).toFixed(1) + ' ' + (x + w * 1.25).toFixed(1) + ',' + (base - h * 0.55).toFixed(1) + ' ' + (x + w).toFixed(1) + ',' + base + ' Z"/>';
  }
  function swanPath() {
    return "M18 80 C32 106 60 130 110 130 C150 130 176 124 188 108 C198 98 200 84 195 70 C190 56 187 44 192 34 C196 28 202 27 206 28 L225 34 L207 22 C200 12 190 14 188 25 C184 36 176 44 176 60 C176 76 180 86 164 90 C140 80 118 72 94 80 C70 88 44 92 18 80 Z";
  }
  function swansSVG() {
    var P = swanPath();
    return '<svg class="jr-svg" viewBox="0 0 240 150" width="100%" height="100%" style="overflow:visible"><defs>' +
      '<radialGradient id="jrSwHalo"><stop offset="0" style="stop-color:var(--jr-rim);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--jr-rim);stop-opacity:0"/></radialGradient>' +
      '<linearGradient id="jrSwG1" gradientUnits="userSpaceOnUse" x1="0" y1="141" x2="0" y2="236"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="jrSwG2" gradientUnits="userSpaceOnUse" x1="0" y1="109" x2="0" y2="176"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="jrSwM1" maskUnits="userSpaceOnUse" x="-120" y="141" width="460" height="110"><rect x="-120" y="141" width="460" height="110" fill="url(#jrSwG1)"/></mask>' +
      '<mask id="jrSwM2" maskUnits="userSpaceOnUse" x="-120" y="109" width="460" height="80"><rect x="-120" y="109" width="460" height="80" fill="url(#jrSwG2)"/></mask></defs>' +
      '<ellipse cx="126" cy="96" rx="150" ry="72" fill="url(#jrSwHalo)" class="jr-halo"/>' +
      '<g mask="url(#jrSwM2)"><g transform="translate(-44,181.6) scale(.56,-.56)"><path class="jr-f-sail" d="' + P + '" opacity=".55"/></g></g>' +
      '<g mask="url(#jrSwM1)"><g transform="translate(18,270) scale(1,-1)"><path class="jr-f-sail" d="' + P + '" opacity=".6"/></g></g>' +
      '<ellipse class="jr-rip" cx="116" cy="142" rx="70" ry="5"/><ellipse class="jr-rip jr-rip2" cx="116" cy="142" rx="70" ry="5"/>' +
      '<ellipse class="jr-rip" cx="38" cy="112" rx="40" ry="3.2" style="animation-delay:-1.6s"/>' +
      '<g transform="translate(-44,36) scale(.56)"><path class="jr-f-sail" d="' + P + '" opacity=".9"/></g>' +
      '<g transform="translate(18,10)"><path class="jr-f-sail" d="' + P + '"/></g></svg>';
  }
  function midSVG() {          /* far bank: a low tree line with tiny palms */
    var n = noise1(31), r = rng(9), w = 1600, h = 90, i;
    var p = ridgePaths(w, h, function (x) { return clamp(0.74 - 0.2 * n(x * 9) - 0.1 * n(x * 31) * (0.4 + x), 0.2, 0.95); }, 8);
    var palms = "";
    for (i = 0; i < 12; i++) {
      var px = 90 + r() * 1420, base = h * 0.8;
      palms += cypress(px, base, 34 + r() * 34, 3.4 + r() * 2.4, "mid");
    }
    return '<svg class="jr-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" width="100%" height="100%">' + RIM +
      fillPath("jr-f-mid", p.fill) + '<path d="' + p.top + '" fill="none" stroke="url(#jrRim)" stroke-width="1" vector-effect="non-scaling-stroke"/>' + palms + '</svg>';
  }
  function bankSVG(side) {     /* near bank with palms, reeds - left and right framing */
    var w = 620, h = 440, n = noise1(side ? 41 : 17), r = rng(side ? 4 : 8), i;
    var top = function (x) { return clamp(0.5 + 0.5 * sstep(0.0, 0.95, x) - 0.06 * n(x * 8) , 0.3, 1.02); };
    var p = ridgePaths(w, h, top, 8);
    var s = "";
    var pl = side ? [[0.58, 0.05, -0.14, 190, 8], [0.78, 0.1, -0.2, 250, 10], [0.92, 0.0, 0.16, 300, 12]] : [[0.2, 0.0, 0.18, 300, 12], [0.07, 0.0, -0.2, 235, 10], [0.4, 0.3, 0.1, 170, 8]];
    pl.forEach(function (q, idx) {
      var px = q[0] * w, py = top(q[0]) * h + 6;
      s += branchGroup(px, py, q[3] * 1.05, q[2] * 1.5, 300 + idx + (side ? 9 : 0), q[4]);
    });
    var reeds = "";
    for (i = 0; i < 30; i++) {
      var rx = r() * w, ry = top(rx / w) * h + 4, rh = 30 + r() * 70, bend = (r() - 0.5) * 38;
      reeds += "M" + rx.toFixed(1) + "," + ry.toFixed(1) + " Q" + (rx + bend * 0.3).toFixed(1) + "," + (ry - rh * 0.6).toFixed(1) + " " + (rx + bend).toFixed(1) + "," + (ry - rh).toFixed(1) + " ";
    }
    return '<svg class="jr-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMax meet" width="100%" height="100%">' + RIM +
      fillPath("jr-f-near", p.fill) + '<path d="' + p.top + '" fill="none" stroke="url(#jrRim)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>' +
      '<path class="jr-s-near" d="' + reeds + '" fill="none" stroke-width="1.6" stroke-linecap="round"/>' + s + '</svg>';
  }
  function grassSVG() {
    var r = rng(61), d = "", i, w = 1600, h = 70;
    for (i = 0; i < 190; i++) {
      var x = r() * w, bh = 10 + r() * 28, bend = (r() - 0.5) * 18;
      d += "M" + (x - 2).toFixed(1) + "," + h + " Q" + (x + bend * 0.4).toFixed(1) + "," + (h - bh * 0.6).toFixed(1) + " " + (x + bend).toFixed(1) + "," + (h - bh).toFixed(1) + " L" + (x + 2).toFixed(1) + "," + h + " Z ";
    }
    return '<svg class="jr-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" width="100%" height="100%"><path class="jr-f-near" d="' + d + 'M0,' + h + ' L' + w + ',' + h + ' L' + w + ',' + (h - 6) + ' L0,' + (h - 6) + ' Z"/></svg>';
  }
  function boatSVG() {
    return '<svg class="jr-svg" viewBox="0 0 240 170" width="100%" height="100%">' +
      '<path class="jr-f-sail" d="M112 6 Q132 78 234 116 L106 122 Z"/>' +
      '<path class="jr-f-sail" d="M100 38 Q82 84 40 120 L98 120 Z" opacity=".92"/>' +
      '<path class="jr-f-hull" d="M6 126 Q56 152 118 152 Q186 152 238 116 L214 126 Q140 140 40 132 Z"/>' +
      '<path class="jr-s-hull" d="M110 4 L106 134" stroke-width="2.4" fill="none"/>' +
      '</svg>';
  }

  /* make the stage markup (no photos / text yet) */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function lines(arr) { return arr.map(function (t) { return '<span class="ln"><span>' + esc(t) + "</span></span>"; }).join(""); }
  function bi(en, ar, cls) {
    return '<span class="jr-en' + (cls ? " " + cls : "") + '">' + en + '</span><span class="jr-ar' + (cls ? " " + cls : "") + '" dir="rtl" lang="ar">' + ar + "</span>";
  }


  CSS += [
    "#journey .jr-f-far{fill:var(--jr-far)}#journey .jr-f-mid{fill:var(--jr-mid)}#journey .jr-s-mid{stroke:var(--jr-mid)}",
    "#journey .jr-f-near,#journey .jr-f-hull{fill:var(--jr-near)}#journey .jr-s-near,#journey .jr-s-hull{stroke:var(--jr-near)}",
    "#journey .jr-f-sail{fill:var(--jr-sail)}",
    "#journey .jr-rip{fill:none;stroke:var(--jr-sail);stroke-width:.9;opacity:0;transform-box:fill-box;transform-origin:center;animation:jr-rip 5.2s ease-out infinite}#journey .jr-rip2{animation-delay:-2.6s}",
    "@keyframes jr-rip{0%{transform:scale(.45);opacity:0}15%{opacity:.5}100%{transform:scale(1.5);opacity:0}}",
    "@media (prefers-reduced-motion:reduce){#journey .jr-rip{animation:none}}",
    "#journey.jr-rm .jr-mem{margin-left:auto;margin-right:auto}"
  ].join("\n");

  CSS += [
    "#journey .m-glint{position:absolute;left:-2%;top:-2%;width:34%;height:34%;opacity:0;pointer-events:none;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,252,246,.95) 50%,rgba(255,255,255,0)) 50% 50%/100% 1.5px no-repeat,linear-gradient(180deg,rgba(255,255,255,0),rgba(255,252,246,.95) 50%,rgba(255,255,255,0)) 50% 50%/1.5px 100% no-repeat;animation:jr-glint 5.4s ease-in-out infinite}",
    "@keyframes jr-glint{0%,55%,100%{opacity:0;transform:scale(.6) rotate(0deg)}72%{opacity:.95;transform:scale(1) rotate(12deg)}88%{opacity:0;transform:scale(.7) rotate(24deg)}}",
    "@media (prefers-reduced-motion:reduce){#journey .m-glint{animation:none;opacity:.5}}"
  ].join("\n");

  /* ----------------------------------------------------- the markup */
  function markup() {
    var m = [];
    m.push('<div class="jr-stage"><div class="jr-world" aria-hidden="true">');
    m.push('<canvas class="jr-l" data-r="sky" width="4" height="256" style="width:100%;height:100%"></canvas>');
    m.push('<canvas class="jr-l" data-r="mw" style="width:100%;height:100%;opacity:0"></canvas>');
    m.push('<canvas class="jr-l" data-r="stars" style="width:100%;height:100%"></canvas>');
    m.push('<div class="jr-l jr-glow" data-r="glow"></div>');
    m.push('<div class="jr-l jr-rays" data-r="rays"></div>');
    m.push('<div class="jr-l jr-sun" data-r="sun"><i class="s-h1"></i><i class="s-h2"></i><i class="s-d"></i><i class="s-d2"></i></div>');
    m.push('<div class="jr-l" data-r="clouds" style="inset:0"></div>');
    m.push('<div class="jr-l jr-moon" data-r="moon"><i class="m-ring"></i><i class="m-halo"></i><canvas class="m-disc" width="320" height="320"></canvas><i class="m-warm"></i><i class="m-glint"></i></div>');
    m.push('<div class="jr-l" data-r="far"></div>');
    m.push('<div class="jr-l jr-river" data-r="river"><canvas class="jr-l" data-r="water"></canvas></div>');
    m.push('<div class="jr-l jr-mist" data-r="mist"></div>');
    m.push('<div class="jr-l" data-r="mid"></div>');
    m.push('<div class="jr-l jr-boat" data-r="boat"></div>');
    m.push('<div class="jr-l" data-r="nearL"></div><div class="jr-l" data-r="nearR"></div><div class="jr-l" data-r="grass"></div>');
    m.push('<canvas class="jr-l" data-r="fx" style="width:100%;height:100%"></canvas>');
    m.push('<div class="jr-l jr-leak" data-r="leak"></div>');
    m.push('<div class="jr-l jr-streak" data-r="streak"></div>');
    m.push('<div class="jr-l" data-r="flares" style="inset:0"></div>');
    m.push('<div class="jr-l jr-vig" data-r="vig"></div>');
    m.push('</div>');

    m.push('<div class="jr-text">');
    m.push('<div class="jr-tx" data-r="t1" style="padding-top:12vh">' +
      '<p class="jr-k" data-r="k1" style="margin-bottom:.9rem">' + bi("A little celebration", "احتفال صغير", "jr-k") + "</p>" +
      '<h2 style="margin:0;font-weight:400"><span class="jr-en"><span class="ln"><span class="jr-hb">Happy Birthday</span></span><span class="ln"><span class="jr-nm">Remas</span></span></span>' +
      '<span class="jr-ar" dir="rtl" lang="ar"><span class="ln"><span class="jr-hb">كل سنة وإنتي طيبة</span></span><span class="ln"><span class="jr-nm">يا ريماس</span></span></span></h2>' +
      '<p class="jr-sub" data-r="sub1">' + bi("Another year older, and still our Remas.", "سنة كمان، ولسه إنتي ريماس بتاعتنا.") + "</p></div>");
    m.push('<div class="jr-tx" data-r="gl" style="padding-top:6vh"><p class="jr-gl">' +
      bi('<span class="ln"><span>Some days are for cake,</span></span><span class="ln"><span>family and silly jokes.</span></span>',
        '<span class="ln"><span>فيه أيام للتورتة</span></span><span class="ln"><span>والعيلة والضحك.</span></span>') + "</p></div>");
    PHOTOS.forEach(function (ph, i) {
      m.push('<figure class="jr-mem" data-r="m' + i + '"><div class="jr-ph"><img src="' + ph.src + '" alt="" decoding="async" draggable="false"><figcaption class="jr-cap">' +
        bi('<span class="ln"><span>' + esc(ph.en) + "</span></span>", '<span class="ln"><span>' + esc(ph.ar) + "</span></span>") + "</figcaption></div></figure>");
    });
    m.push('<div class="jr-tx" data-r="t3" style="padding-bottom:6vh"><h3 class="jr-big" style="margin:0;font-weight:500">' +
      bi(lines(["Every day eventually", "becomes night,"]), lines(["كل يوم في الآخر", "بيبقى ليل،"])) + "</h3></div>");
    m.push('<div class="jr-tx" data-r="t4" style="padding-bottom:10vh"><h3 class="jr-big night" style="margin:0;font-weight:500">' +
      bi(lines(["but good family makes", "every day a little", "brighter."]), lines(["بس العيلة الحلوة", "بتخلّي كل يوم", "أحلى شوية."])) + "</h3></div>");
    m.push('<div class="jr-tx" data-r="t5" style="padding-top:10vh">' +
      '<p class="jr-k" data-r="k5" style="color:#EEF3FF">' + bi("Happy Birthday", "كل سنة وإنتي طيبة", "jr-k") + "</p>" +
      '<h2 style="margin:0;font-weight:400"><span class="jr-en"><span class="ln"><span class="jr-dr">Remas</span></span></span>' +
      '<span class="jr-ar" dir="rtl" lang="ar"><span class="ln"><span class="jr-dr">ريماس</span></span></span></h2>' +
      '<p class="jr-fine" data-r="fine5">' + bi("Wishing you a year of joy, laughter and good grades.", "بتمنّالك سنة كلها فرحة وضحك ودرجات حلوة.") + "</p></div>");
    m.push("</div>");
    m.push('<div class="jr-l jr-hud" data-r="hud" aria-hidden="true"><div class="jr-time" data-r="time"></div><div class="jr-phase" data-r="phase"></div></div>');
    m.push('<div class="jr-l jr-hint" data-r="hint" aria-hidden="true"><span class="jr-en">Scroll, and let time pass</span><span class="jr-ar" dir="rtl" lang="ar">انزلي… وسيبي الوقت يعدّي</span><b></b></div>');
    m.push('<div class="jr-sr"><span class="jr-en">Happy Birthday, Remas. Every day eventually becomes night, but some people make every moment feel like sunshine. Happy Birthday, Dr. Remas.</span><span class="jr-ar" dir="rtl" lang="ar">كل سنة وإنتي طيبة يا ريماس. كل يوم في الآخر بيبقى ليل، بس فيه ناس بتخلّي كل لحظة زي ضوء الشمس.</span></div>');
    m.push("</div>");
    return m.join("");
  }

  function sprite(r, g, b) {
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",1)");
    gr.addColorStop(0.25, "rgba(" + r + "," + g + "," + b + ",.55)");
    gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return c;
  }
  function raysGradient(seed) {
    var r = rng(seed), a = 0, st = [];
    while (true) {
      var w = 0.6 + r() * 3.4, gap = 3 + r() * 13, al = (0.12 + r() * 0.4).toFixed(2);
      if (a + w + gap > 352) break;
      st.push("rgba(255,244,214,0) " + a.toFixed(1) + "deg", "rgba(255,244,214," + al + ") " + (a + w * 0.5).toFixed(1) + "deg", "rgba(255,244,214,0) " + (a + w).toFixed(1) + "deg");
      a += w + gap;
    }
    return "conic-gradient(from 0deg," + st.join(",") + ",rgba(255,244,214,0) 360deg)";
  }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function arDigits(s) { return s.replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }

  /* ================================================================ mount */
  function mount(section) {
    if (inst) unmount();
    var R = window.REMA_GSAP;
    if (!R || !R.gsap || !R.ScrollTrigger) { if (window.console) console.warn("[journey] gsap / ScrollTrigger not available"); return; }
    var G = R.gsap, ST = R.ScrollTrigger;
    injectCSS();
    var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    section.classList.toggle("jr-rm", reduce);
    section.setAttribute("aria-label", "A journey from day to midnight");
    section.innerHTML = markup();

    function q(n) { return section.querySelector('[data-r="' + n + '"]'); }
    var stage = section.querySelector(".jr-stage"), world = section.querySelector(".jr-world");
    var E = {};
    ["sky", "mw", "stars", "glow", "rays", "sun", "moon", "clouds", "far", "river", "water", "mist", "mid", "boat", "nearL", "nearR", "grass", "fx", "leak", "streak", "flares", "vig",
      "t1", "k1", "sub1", "gl", "t3", "t4", "t5", "k5", "fine5", "hud", "time", "phase", "hint"].forEach(function (n) { E[n] = q(n); });
    E.mem = PHOTOS.map(function (_, i) { return q("m" + i); });
    var sunH1 = E.sun.querySelector(".s-h1"), sunH2 = E.sun.querySelector(".s-h2"), sunD2 = E.sun.querySelector(".s-d2");
    var moonHalo = E.moon.querySelector(".m-halo"), moonWarm = E.moon.querySelector(".m-warm");

    /* static artwork, generated once */
    drawMoon(E.moon.querySelector(".m-disc"));
    E.far.innerHTML = farSVG(); E.mid.innerHTML = midSVG(); E.boat.innerHTML = "";
    E.nearL.innerHTML = bankSVG(0); E.nearR.innerHTML = bankSVG(1); E.nearR.firstChild.style.transform = "scaleX(-1)"; E.grass.innerHTML = grassSVG();
    E.rays.style.backgroundImage = raysGradient(3);

    var S = {
      W: 0, H: 0, hy: 0, rx: 0, ry: 0, D: 0, Dm: 0, mobile: window.innerWidth < 720, dpr: 1,
      p: 0, vec: new Array(DIM), sx: 0, sy: 0, mx: 0, my: 0, moonVis: 0, dark: 0, fw: 0, active: false, fc: 0, acc: 0,
      starsOn: false, fxOn: false, fwTimer: 0.5, bursts: [], ss: null, lastPaint: -1, lastTime: "", lastPhase: -1, lastLang: "",
      lightSun: 0, lightMoon: 0, sunCol: "#FFE2A0", dustAmt: 0, flyAmt: 0, boatX: 0
    };
    var sctx = E.stars.getContext("2d"), fctx = E.fx.getContext("2d"), wctx = E.water.getContext("2d"), skyctx = E.sky.getContext("2d");
    var glowSpr = sprite(255, 255, 255), sprWarm = sprite(255, 232, 190), sprGold = sprite(255, 226, 150), sprBlue = sprite(190, 212, 255);

    /* stars */
    var nStars = S.mobile ? 950 : 2300, sr = rng(2024), stars = [[], [], []], i;
    for (i = 0; i < nStars; i++) {
      var b = Math.pow(sr(), 5), ct = sr();
      stars[ct < 0.15 ? 1 : ct < 0.22 ? 2 : 0].push({
        x: sr(), y: sr(), r: 0.42 + b * 1.5 + sr() * 0.3, th: clamp(0.85 * Math.pow(1 - b, 2.2) * (0.35 + 0.65 * sr()) + 0.1 * sr(), 0, 0.98),
        sp: 1.2 + sr() * 2.8, ph: sr() * 6.28, amp: sr() < 0.18 ? 0.5 : 0.22
      });
    }
    /* dust + fireflies */
    var motes = [], mr = rng(808), nd = S.mobile ? 30 : 56, nf = S.mobile ? 14 : 26;
    for (i = 0; i < nd + nf; i++) {
      var fly = i >= nd;
      motes.push({ x: mr(), y: fly ? 0.62 + mr() * 0.38 : mr(), vy: fly ? 3 + mr() * 7 : 5 + mr() * 12, sp: 0.4 + mr() * 1.1, ph: mr() * 6.28, r: fly ? 1.8 + mr() * 1.8 : 1.4 + mr() * 2.6, a: 0.45 + mr() * 0.55, fly: fly, c: mr() < 0.55 ? 0 : 1 });
    }
    /* sunset magic: a little flock of glowing wish-hearts floats up over the water */
    function heartSprite(r, g, b) {   /* (name kept) now a soft little star */
      var n = 64, cv = document.createElement("canvas"); cv.width = cv.height = n; var x = cv.getContext("2d");
      var gl = x.createRadialGradient(n / 2, n / 2, 2, n / 2, n / 2, n / 2);
      gl.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",.5)"); gl.addColorStop(0.5, "rgba(" + r + "," + g + "," + b + ",.12)"); gl.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
      x.fillStyle = gl; x.fillRect(0, 0, n, n);
      x.save(); x.translate(n / 2, n / 2); x.beginPath();
      for (var q = 0; q < 10; q++) { var rad = q % 2 ? 9 : 21, an = -1.5708 + q * 0.62832; x.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); }
      x.closePath(); x.lineJoin = "round"; x.lineWidth = 2.6;
      var hg = x.createLinearGradient(0, -21, 0, 16); hg.addColorStop(0, "rgba(255,250,238,.98)"); hg.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",.96)");
      x.fillStyle = hg; x.strokeStyle = "rgba(" + r + "," + g + "," + b + ",.95)"; x.stroke(); x.fill(); x.restore();
      return cv;
    }
    function sparkSprite() {
      var n = 48, cv = document.createElement("canvas"); cv.width = cv.height = n; var x = cv.getContext("2d");
      var gl = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gl.addColorStop(0, "rgba(255,248,236,.95)"); gl.addColorStop(0.18, "rgba(255,226,196,.35)"); gl.addColorStop(1, "rgba(255,200,190,0)");
      x.fillStyle = gl; x.fillRect(0, 0, n, n);
      x.strokeStyle = "rgba(255,250,240,.9)"; x.lineWidth = 1.2; x.beginPath();
      x.moveTo(n / 2, 3); x.lineTo(n / 2, n - 3); x.moveTo(3, n / 2); x.lineTo(n - 3, n / 2); x.stroke();
      return cv;
    }
    var sprHeartA = heartSprite(246, 200, 110), sprHeartB = heartSprite(196, 176, 248), sprHeartC = heartSprite(255, 232, 190), sprSpark = sparkSprite();
    function confSprite(col) {
      var cv = document.createElement("canvas"); cv.width = 24; cv.height = 40; var x = cv.getContext("2d");
      x.fillStyle = col; x.fillRect(2, 2, 20, 36);
      x.fillStyle = "rgba(255,255,255,.28)"; x.fillRect(2, 2, 20, 11);
      return cv;
    }
    var sprConf = ["#F4C25B", "#B49CEC", "#7FCFC2", "#F29A86", "#FFF3DC"].map(confSprite), petals = [], pr = rng(77), np = S.mobile ? 12 : 22;
    for (i = 0; i < np; i++) petals.push({ c: i % 5, x: pr() * 1.1 - 0.05, y: pr() * 1.1 - 0.1, vy: 16 + pr() * 16, vx: 6 + pr() * 12, sw: 12 + pr() * 22, sp: 0.6 + pr() * 1.0, ph: pr() * 6.28, sz: 12 + pr() * 9, rot: pr() * 6.28, vr: (pr() - 0.5) * 2.2 });
    function balloonSprite(col, hi) {
      var cv = document.createElement("canvas"); cv.width = 64; cv.height = 84; var x = cv.getContext("2d");
      var g = x.createRadialGradient(24, 26, 4, 32, 36, 34); g.addColorStop(0, hi); g.addColorStop(1, col);
      x.fillStyle = g; x.beginPath(); x.moveTo(32, 74); x.bezierCurveTo(6, 52, 2, 34, 10, 20); x.bezierCurveTo(18, 4, 46, 4, 54, 20); x.bezierCurveTo(62, 34, 58, 52, 32, 74); x.closePath(); x.fill();
      x.fillStyle = col; x.beginPath(); x.moveTo(32, 73); x.lineTo(26, 82); x.lineTo(38, 82); x.closePath(); x.fill();
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2.2; x.beginPath(); x.arc(30, 32, 20, 3.5, 4.4); x.stroke();
      return cv;
    }
    var sprBal = [["#A98BE0", "#E4D8FA"], ["#F2C66D", "#FFF0C8"], ["#7FCFC2", "#D8F4EE"], ["#F29A86", "#FFDCD2"], ["#C4B2F2", "#F2ECFF"]].map(function (c) { return balloonSprite(c[0], c[1]); });
    var balloons = [], br = rng(303), nb = S.mobile ? 5 : 8;
    for (i = 0; i < nb; i++) balloons.push({ c: i % 5, x: 0.08 + (i + br() * 0.6) / nb * 0.86, y: 0.35 + br() * 0.8, vy: 7 + br() * 7, sw: 8 + br() * 14, sp: 0.4 + br() * 0.5, ph: br() * 6.28, sz: 40 + br() * 22 });
    var hearts = [], hr = rng(1412), nh = S.mobile ? 9 : 16, ns = S.mobile ? 14 : 26;
    for (i = 0; i < nh; i++) hearts.push({ x: 0.08 + hr() * 0.84, y: 0.55 + hr() * 0.55, vy: 9 + hr() * 12, sw: 10 + hr() * 22, sp: 0.5 + hr() * 0.8, ph: hr() * 6.28, sz: 34 + hr() * 30, k: i % 3, rot: (hr() - 0.5) * 0.5 });
    var sparks = [];
    for (i = 0; i < ns; i++) sparks.push({ x: hr(), y: 0.08 + hr() * 0.62, sz: 8 + hr() * 14, sp: 0.8 + hr() * 1.6, ph: hr() * 6.28 });
    /* clouds */
    var masks = [cloudMask(5, false), cloudMask(12, false), cloudMask(31, false), cloudMask(8, true), cloudMask(21, true)];
    var CL = [
      { k: 0, m: 0, w: 0.34, y: 0.13, sp: 5, par: 0.25, x: 0.10 }, { k: 0, m: 1, w: 0.26, y: 0.27, sp: 7, par: 0.45, x: 0.55 },
      { k: 0, m: 2, w: 0.40, y: 0.34, sp: 3.5, par: 0.35, x: 0.80 }, { k: 1, m: 3, w: 0.62, y: 0.47, sp: 2.2, par: 0.20, x: 0.25 },
      { k: 0, m: 0, w: 0.22, y: 0.07, sp: 6, par: 0.50, x: 0.90 }, { k: 1, m: 4, w: 0.55, y: 0.535, sp: 3, par: 0.30, x: 0.70 },
      { k: 0, m: 1, w: 0.30, y: 0.19, sp: 4, par: 0.40, x: 0.35 }, { k: 1, m: 3, w: 0.50, y: 0.41, sp: 2.6, par: 0.22, x: 0.05 },
      { k: 0, m: 2, w: 0.20, y: 0.31, sp: 5.5, par: 0.55, x: 0.62 }
    ].slice(0, S.mobile ? 6 : 9);
    CL.forEach(function (c) {
      var el = document.createElement("div");
      el.className = "jr-l jr-cloud";
      el.style.webkitMaskImage = el.style.maskImage = "url(" + masks[c.m] + ")";
      E.clouds.appendChild(el); c.el = el; c.cx = 0; c.cw = 0;
    });
    /* flare ghosts */
    var FL = [[0.35, 0.07, "255,190,120", 0.2], [0.75, 0.04, "190,170,255", 0.16], [1.25, 0.12, "255,140,170", 0.1], [1.7, 0.05, "255,214,196", 0.14], [2.15, 0.09, "255,222,150", 0.1]].map(function (f) {
      var el = document.createElement("div"); el.className = "jr-l jr-fl";
      el.style.backgroundImage = "radial-gradient(circle,rgba(" + f[2] + ",.0) 40%,rgba(" + f[2] + ",.55) 62%,rgba(" + f[2] + ",0) 70%),radial-gradient(circle,rgba(" + f[2] + ",.25),rgba(" + f[2] + ",0) 70%)";
      E.flares.appendChild(el); return { el: el, k: f[0], s: f[1], a: f[3] };
    });

    /* ------------------------------------------------------- geometry */
    function box(el, l, t, w, h) { el.style.left = l + "px"; el.style.top = t + "px"; el.style.width = w + "px"; el.style.height = h + "px"; }
    function sizeCanvas(cv, ctx, w, h) {
      cv.width = Math.max(1, Math.round(w * S.dpr)); cv.height = Math.max(1, Math.round(h * S.dpr));
      cv.style.width = w + "px"; cv.style.height = h + "px";
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    }
    function measure() {
      var w = world.clientWidth || window.innerWidth, h = world.clientHeight || window.innerHeight;
      S.W = w; S.H = h; S.mobile = w < 720; S.dpr = Math.min(window.devicePixelRatio || 1, S.mobile ? 1.25 : 1.5);
      S.hy = Math.round(h * 0.635);
      S.rx = w * (S.mobile ? 0.36 : 0.34); S.ry = h * 0.5;
      S.D = Math.round(clamp(Math.min(w, h) * 0.2, 92, 230));
      S.Dm = Math.round(clamp(Math.min(w, h) * 0.17, 78, 190));
      S.phi0 = 108 * RAD; S.phi1 = Math.asin(-(S.D * 0.5 * 1.4 * 1.12) / S.ry);
      sizeCanvas(E.stars, sctx, w, h); sizeCanvas(E.fx, fctx, w, h);
      sizeCanvas(E.water, wctx, w, h - S.hy);
      E.mw.width = Math.round(w / 2); E.mw.height = Math.round(h / 2); drawMilkyWay(E.mw);
      box(E.sun, 0, 0, S.D, S.D); box(E.moon, 0, 0, S.Dm, S.Dm);
      var gw = w * 1.7, gh = h * 0.85; box(E.glow, 0, 0, gw, gh); S.gw = gw; S.gh = gh;
      var rs = Math.max(w, h) * 1.3; box(E.rays, 0, 0, rs, rs); S.rs = rs;
      /* phones: the giant masked light-rays and the faint moon ring are the biggest GPU layers; skip them there */
      E.rays.style.display = S.mobile ? "none" : ""; var mr = E.moon.querySelector(".m-ring"); if (mr) mr.style.display = S.mobile ? "none" : "";
      var fh = h * 0.155; box(E.far, 0, S.hy - fh + 1, w, fh + 2);
      box(E.river, 0, S.hy, w, h - S.hy);
      box(E.mist, 0, S.hy - h * 0.05, w, h * 0.12);
      var mh = h * 0.06; box(E.mid, 0, S.hy - mh + 1, w, mh + 1);
      var bw = clamp(w * 0.21, 110, 270); box(E.boat, 0, 0, bw, bw * 0.71); S.bw = bw;
      var lh = clamp(Math.min(h * 0.46, w * 0.7), 150, 460); box(E.nearL, -w * 0.03, h - lh, lh * 1.41, lh);
      var rh = clamp(Math.min(h * 0.38, w * 0.55), 120, 380); box(E.nearR, w - rh * 1.41 + w * 0.025, h - rh, rh * 1.41, rh);
      var gh2 = h * 0.06; box(E.grass, 0, h - gh2, w, gh2);
      E.streak.style.width = w * 0.8 + "px";
      FL.forEach(function (f) { var s = Math.min(w, h) * f.s * 2; f.size = s; f.el.style.width = f.el.style.height = s + "px"; });
      CL.forEach(function (c) {
        c.cw = c.w * w * (S.mobile ? 1.7 : 1); var ar = c.k ? 0.234 : 0.449;
        c.el.style.width = c.cw + "px"; c.el.style.height = c.cw * ar + "px"; c.ty = c.y * h;
      });
      /* memory cards */
      var cardW = [0.34, 0.34, 0.2, 0.2], mob = [0.6, 0.6, 0.44, 0.44], pos = S.mobile ? [[0.33, 0.5], [0.4, 0.52], [0.32, 0.5], [0.38, 0.48]] : [[0.2, 0.42], [0.46, 0.58], [0.2, 0.45], [0.45, 0.44]];
      var asp = [3 / 4, 3 / 4, 4 / 3, 4 / 3];   /* height / width (landscape photos 4:3, portraits 3:4) */
      asp = [0.75, 0.75, 1.33, 1.33];
      E.mem.forEach(function (el, k) {
        var wd = S.mobile ? w * mob[k] : Math.min(w * cardW[k], k < 2 ? 460 : 300);
        el.style.width = wd + "px";
        el.querySelector(".jr-ph").style.height = wd * asp[k] + "px";
        el.dataset.px = pos[k][0]; el.dataset.py = pos[k][1];
        if (!reduce) { el.style.left = (w * pos[k][0] - wd / 2) + "px"; el.style.top = (h * pos[k][1] - wd * asp[k] / 2) + "px"; }
      });
      S.rot = [-2.2, 2, -1.8, 2.4];
    }

    /* ----------------------------------------------------- the render
       Everything that depends on the time of day is computed here from
       a single number, p (0..1), which the master timeline owns. */
    function render(p) {
      S.p = p;
      var vec = samplePalette(p, S.vec), W = S.W, H = S.H, hy = S.hy, st = stage.style;
      var cFar = css(pc(vec, "far")), cMid = css(pc(vec, "mid")), cNear = css(pc(vec, "near")), cSail = css(pc(vec, "sail")), cRim = css(pc(vec, "rim"));
      st.setProperty("--jr-far", cFar); st.setProperty("--jr-mid", cMid); st.setProperty("--jr-near", cNear); st.setProperty("--jr-sail", cSail);
      st.setProperty("--jr-rim", cRim); st.setProperty("--jr-rl", clamp(pv(vec, "rl"), 0, 1).toFixed(3)); st.setProperty("--jr-rr", clamp(pv(vec, "rr"), 0, 1).toFixed(3));

      /* sky: a 1 x 256 canvas stretched over the stage, re-coloured every frame */
      var g = skyctx.createLinearGradient(0, 0, 0, 256), hz = S.hy / H;
      g.addColorStop(0, css(pc(vec, "s0"))); g.addColorStop(0.18 * hz / 0.635, css(pc(vec, "s1"))); g.addColorStop(0.38 * hz / 0.635, css(pc(vec, "s2")));
      g.addColorStop(0.54 * hz / 0.635, css(pc(vec, "s3"))); g.addColorStop(hz, css(pc(vec, "s4"))); g.addColorStop(1, css(pc(vec, "s4")));
      skyctx.fillStyle = g; skyctx.fillRect(0, 0, 4, 256);

      /* the sun travels one arc across the sky */
      var u = clamp(p / 0.64, 0, 1), phi = lerp(S.phi0, S.phi1, u);
      var sx = W * 0.5 + S.rx * Math.cos(phi), sy = hy - S.ry * Math.sin(phi);
      S.sx = sx; S.sy = sy;
      var sc = 1 + 0.4 * sstep(0.26, 0.5, p), red = sstep(0.3, 0.5, p), halo = 1 - sstep(0.55, 0.64, p);
      E.sun.style.transform = "translate3d(" + (sx - S.D / 2).toFixed(1) + "px," + (sy - S.D / 2).toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
      E.sun.style.visibility = p > 0.7 ? "hidden" : "visible";
      sunH1.style.opacity = ((1 - red) * halo).toFixed(3); sunH2.style.opacity = (red * halo).toFixed(3); sunD2.style.opacity = red.toFixed(3);
      S.lightSun = 1 - sstep(0.5, 0.62, p);
      S.sunCol = red > 0.5 ? "rgb(255," + Math.round(lerp(190, 120, (red - 0.5) * 2)) + ",70)" : "rgb(255,236," + Math.round(lerp(190, 160, red * 2)) + ")";

      /* horizon glow keeps the sunset place after the sun is gone */
      E.glow.style.setProperty("--glc", css(pc(vec, "glow")));
      E.glow.style.transform = "translate3d(" + (sx - S.gw / 2).toFixed(1) + "px," + (hy - S.gh).toFixed(1) + "px,0)";
      E.glow.style.opacity = clamp(pv(vec, "ga"), 0, 1).toFixed(3);

      /* sun rays + lens flare, strongest in full daylight */
      var rayA = (0.6 * (1 - sstep(0.34, 0.5, p)) + 0.45 * sstep(0.34, 0.5, p)) * (1 - sstep(0.5, 0.6, p));
      E.rays.style.opacity = rayA.toFixed(3);
      E.rays.style.transform = "translate3d(" + (sx - S.rs / 2).toFixed(1) + "px," + (sy - S.rs / 2).toFixed(1) + "px,0) rotate(" + (p * 70).toFixed(2) + "deg)";
      var flare = (1 - sstep(0.18, 0.46, p));
      var cxm = W / 2, cym = H / 2;
      FL.forEach(function (f) {
        var fx = sx + (cxm - sx) * f.k, fy = sy + (cym - sy) * f.k;
        f.el.style.transform = "translate3d(" + (fx - f.size / 2).toFixed(1) + "px," + (fy - f.size / 2).toFixed(1) + "px,0)";
        f.el.style.opacity = (flare * f.a * 2.2).toFixed(3);
      });
      E.streak.style.transform = "translate3d(" + (sx - W * 0.4).toFixed(1) + "px," + (sy - 1).toFixed(1) + "px,0)";
      E.streak.style.opacity = (flare * 0.5).toFixed(3);
      E.leak.style.opacity = (sstep(0.3, 0.46, p) * (1 - sstep(0.5, 0.62, p)) * 0.8).toFixed(3);

      /* the moon rises behind the far ridge only after the sun has gone */
      var mm = seg(0.62, 0.9, p), e = 1 - Math.pow(1 - mm, 3);
      var x0 = W * 0.13, xf = W * (S.mobile ? 0.3 : 0.27), y0 = H * 0.64, yf = H * (S.mobile ? 0.2 : 0.23);
      var mx = lerp(x0, xf, e), my = lerp(y0, yf, e), ms = lerp(1.22, 1, sstep(0.66, 0.88, p));
      S.mx = mx; S.my = my; S.moonVis = sstep(0.62, 0.7, p);
      E.moon.style.transform = "translate3d(" + (mx - S.Dm / 2).toFixed(1) + "px," + (my - S.Dm / 2).toFixed(1) + "px,0) scale(" + ms.toFixed(3) + ")";
      E.moon.style.opacity = sstep(0.6, 0.64, p).toFixed(3); E.moon.style.visibility = p < 0.6 ? "hidden" : "visible";
      moonWarm.style.opacity = (0.7 * (1 - sstep(0.66, 0.86, p))).toFixed(3);
      moonHalo.style.opacity = lerp(0.25, 1, sstep(0.66, 0.9, p)).toFixed(3);
      S.lightMoon = sstep(0.7, 0.86, p);

      /* stars, milky way, fireworks, motes */
      S.dark = sstep(0.58, 0.86, p); S.fw = sstep(0.9, 0.95, p);
      E.mw.style.opacity = (sstep(0.74, 0.92, p) * 0.9).toFixed(3);
      S.dustAmt = lerp(0.22, 0.5, sstep(0.2, 0.5, p)) * (1 + 0.5 * sstep(0.7, 0.9, p)); S.flyAmt = sstep(0.5, 0.78, p); S.magicAmt = seg(0.33, 0.45, p) * (1 - seg(0.62, 0.72, p)); S.petalAmt = seg(0.10, 0.22, p) * (1 - seg(0.55, 0.66, p)); S.balloonAmt = 1 - seg(0.40, 0.52, p);

      /* clouds, mist, vignette */
      var cT = css(pc(vec, "cT")), cB = css(pc(vec, "cB")), warm = pc(vec, "glow"), near = (0.15 + 0.7 * sstep(0.3, 0.5, p)) * (1 - sstep(0.56, 0.68, p)), ca = clamp(pv(vec, "ca"), 0, 1);
      var paint = Math.abs(p - S.lastPaint) > 0.0015 || S.lastPaint < 0;
      CL.forEach(function (c) {
        c.el.style.opacity = (ca * (c.k ? 0.85 : 1)).toFixed(3);
        if (paint) {
          var lx = clamp(50 + (sx - c.cx - c.cw / 2) / c.cw * 100, -40, 140);
          c.el.style.backgroundImage = "radial-gradient(ellipse 75% 85% at " + lx.toFixed(0) + "% 112%," + css(warm, near.toFixed(2)) + " 0%," + css(warm, 0) + " 100%),linear-gradient(180deg," + cT + " 0%," + cB + " 100%)";
        }
      });
      if (paint) {
        var mc = pc(vec, "mist"), mt = clamp(pv(vec, "mt"), 0, 1);
        E.mist.style.backgroundImage = "linear-gradient(0deg," + css(mc, mt.toFixed(2)) + " 0%," + css(mc, (mt * 0.45).toFixed(2)) + " 45%," + css(mc, 0) + " 100%)";
        E.river.style.backgroundImage = "linear-gradient(180deg," + css(pc(vec, "riverT")) + " 0%," + css(pc(vec, "riverB")) + " 100%)";
        S.lastPaint = p;
      }
      E.vig.style.opacity = clamp(pv(vec, "vg") * 1.5, 0, 1).toFixed(3);

      /* parallax: landscape layers drift at different depths */
      E.mid.style.transform = "translate3d(" + (-W * 0.012 * p).toFixed(1) + "px," + (H * 0.006 * p).toFixed(1) + "px,0) scale(1.03)";
      E.nearL.style.transform = "translate3d(" + (-W * 0.03 * p).toFixed(1) + "px," + (H * 0.035 * p).toFixed(1) + "px,0) scale(1.04)";
      E.nearR.style.transform = "translate3d(" + (-W * 0.05 * p).toFixed(1) + "px," + (H * 0.035 * p).toFixed(1) + "px,0) scale(1.04)";
      E.grass.style.transform = "translate3d(" + (-W * 0.02 * p).toFixed(1) + "px," + (H * 0.02 * p).toFixed(1) + "px,0) scale(1.03)";
      S.boatX = lerp(W * 0.3, W * 0.8, sstep(0, 0.62, p)) + (p - 0.62) * (p > 0.62 ? W * 0.18 : 0);

      /* HUD: the clock + phase */
      var ar = false, h = hourAt(p) % 24, hh = Math.floor(h), mi = Math.floor((h - hh) * 60);
      var h12 = hh % 12 === 0 ? 12 : hh % 12, ap = hh >= 12 ? (ar ? "م" : "PM") : (ar ? "ص" : "AM");
      var ts = h12 + ":" + pad2(mi) + " " + ap; if (ar) ts = arDigits(ts);
      if (ts !== S.lastTime) { E.time.textContent = ts; S.lastTime = ts; }
      var k = 0; for (var j = 0; j < PHASES.length; j++) if (p >= PHASES[j][0]) k = j;
      var key = k + (ar ? "a" : "e");
      if (key !== S.lastPhase) { E.phase.textContent = ar ? PHASES[k][2] : PHASES[k][1]; S.lastPhase = key; }
      E.hud.style.opacity = (1 - sstep(0.94, 0.985, p) * 0.6).toFixed(2);
      E.hint.style.opacity = (1 - sstep(0.0, 0.035, p)).toFixed(3);
    }

    /* ------------------------------------------------ per-frame canvases */
    function tickClouds(t) {
      var W = S.W, p = S.p, mob = S.mobile ? 0.7 : 1;
      CL.forEach(function (c) {
        var span = W + c.cw * 1.4, x = ((c.x * W + t * c.sp * mob - p * c.par * W * 0.35) % span + span) % span - c.cw * 0.7;
        c.cx = x;
        c.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + (c.ty).toFixed(1) + "px,0)";
      });
      var bob = Math.sin(t * 1.1) * 1.6, bx = S.boatX - S.bw / 2, by = S.hy + (S.H - S.hy) * 0.44 - S.bw * 0.71;
      E.boat.style.transform = "translate3d(" + bx.toFixed(1) + "px," + (by + bob).toFixed(1) + "px,0) rotate(" + (Math.sin(t * 0.9) * 0.25).toFixed(2) + "deg)";
    }
    function drawStars(t, dt) {
      var c = sctx, W = S.W, H = S.H, hy = S.hy, dark = S.dark, fw = S.fw;
      if (dark <= 0.001 && fw <= 0.001) { if (S.starsOn) { c.clearRect(0, 0, W, H); S.starsOn = false; S.bursts.length = 0; } return; }
      S.starsOn = true;
      c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H);
      var cols = ["#FFFFFF", "#CFE0FF", "#FFE6C4"], ci, n, s, vis, x, y, ext, a, tw, dx, dy, d2, rr = S.Dm * S.Dm * 10;
      for (ci = 0; ci < 3; ci++) {
        c.fillStyle = cols[ci];
        for (n = stars[ci], i = 0; i < n.length; i++) {
          s = n[i]; vis = (dark - s.th) / 0.14; if (vis <= 0) continue; if (vis > 1) vis = 1;
          x = s.x * W; y = s.y * hy;
          ext = 1 - sstep(0.7, 1, s.y) * 0.85; ext *= 1 - (1 - dark) * sstep(0.45, 0.95, s.y) * 0.9;
          tw = 0.78 + s.amp * Math.sin(t * s.sp + s.ph) - (s.amp * 0.5);
          a = vis * ext * tw;
          if (S.moonVis > 0.02) { dx = x - S.mx; dy = y - S.my; d2 = dx * dx + dy * dy; if (d2 < rr) a *= 1 - S.moonVis * 0.9 * (1 - d2 / rr); }
          if (a < 0.02) continue;
          c.globalAlpha = a > 1 ? 1 : a;
          if (s.r < 1.15) c.fillRect(x - s.r, y - s.r, s.r * 2, s.r * 2);
          else {
            c.beginPath(); c.arc(x, y, s.r, 0, 6.2832); c.fill();
            if (s.r > 1.4) { c.globalAlpha = a * 0.4; var gsz = s.r * 9; c.drawImage(glowSpr, x - gsz / 2, y - gsz / 2, gsz, gsz); }
          }
        }
      }
      /* an occasional shooting star, deep in the night only */
      if (dark > 0.95 && S.p < 0.975 && !S.ss && Math.random() < dt * 0.09) {
        var dir = Math.random() < 0.5 ? 1 : -1;
        S.ss = { x: W * (0.45 + Math.random() * 0.45), y: H * (0.08 + Math.random() * 0.2), vx: -dir * W * 0.5, vy: H * 0.2, life: 0 };
      }
      if (S.ss) {
        var o = S.ss; o.life += dt; o.x += o.vx * dt; o.y += o.vy * dt;
        var al = Math.sin(clamp(o.life / 0.9, 0, 1) * Math.PI);
        var gr = c.createLinearGradient(o.x, o.y, o.x - o.vx * 0.12, o.y - o.vy * 0.12);
        gr.addColorStop(0, "rgba(255,255,255," + (al * 0.9).toFixed(2) + ")"); gr.addColorStop(1, "rgba(255,255,255,0)");
        c.globalAlpha = 1; c.strokeStyle = gr; c.lineWidth = 1.4; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - o.vx * 0.12, o.y - o.vy * 0.12); c.stroke();
        if (o.life > 0.9) S.ss = null;
      }
      /* subtle fireworks: only in the final scene, fade with scroll */
      if (fw > 0.02) {
        S.fwTimer -= dt;
        if (S.fwTimer <= 0 && S.bursts.length < 3) {
          var pal = [["255,230,168", "255,201,138"], ["245,184,208", "255,226,180"], ["201,181,211", "191,212,255"], ["255,236,190", "255,255,255"]][Math.floor(Math.random() * 4)];
          var left = Math.random() < 0.5, bxp = left ? 0.1 + Math.random() * 0.25 : 0.65 + Math.random() * 0.25, cnt = S.mobile ? 28 : 44, sc = Math.min(1, W / 900) * 0.8 + 0.35, parts = [];
          for (i = 0; i < cnt; i++) { var ang = (i / cnt) * 6.2832 + Math.random() * 0.2, spd = (80 + Math.random() * 100) * sc; parts.push({ vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, x: 0, y: 0, c: i % 3 ? pal[0] : pal[1] }); }
          S.bursts.push({ x: W * bxp, y: H * (0.14 + Math.random() * 0.26), age: 0, life: 2.1, p: parts });
          S.fwTimer = 1.8 + Math.random() * 1.6;
        }
      } else S.bursts.length = 0;
      c.globalCompositeOperation = "lighter";
      for (i = S.bursts.length - 1; i >= 0; i--) {
        var bu = S.bursts[i]; bu.age += dt;
        if (bu.age > bu.life) { S.bursts.splice(i, 1); continue; }
        var k = bu.age / bu.life, fade = Math.pow(1 - k, 1.5) * clamp(fw * 1.6, 0, 1);
        if (bu.age < 0.14) { c.globalAlpha = (1 - bu.age / 0.14) * 0.35 * fw; c.drawImage(glowSpr, bu.x - 40, bu.y - 40, 80, 80); }
        for (var pi = 0; pi < bu.p.length; pi++) {
          var pt = bu.p[pi], ox = pt.x, oy = pt.y;
          pt.vx *= 1 - 1.7 * dt; pt.vy = pt.vy * (1 - 1.7 * dt) + 34 * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
          var flick = 0.7 + 0.3 * Math.sin(bu.age * 40 + pi);
          c.globalAlpha = fade * 0.6 * flick; c.strokeStyle = "rgb(" + pt.c + ")"; c.lineWidth = 1; c.beginPath(); c.moveTo(bu.x + ox, bu.y + oy); c.lineTo(bu.x + pt.x, bu.y + pt.y); c.stroke();
          c.globalAlpha = fade * flick; c.drawImage(glowSpr, bu.x + pt.x - 4, bu.y + pt.y - 4, 8, 8);
        }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    function drawWater(t) {
      var c = wctx, W = S.W, RH = S.H - S.hy, srcs = [];
      if (S.lightSun > 0.01) srcs.push({ x: S.sx, I: S.lightSun, col: S.sunCol, sp: 1 });
      if (S.lightMoon > 0.01) srcs.push({ x: S.mx, I: S.lightMoon * 0.8, col: "rgb(214,228,255)", sp: 0.8 });
      c.clearRect(0, 0, W, RH);
      if (!srcs.length) return;
      srcs.forEach(function (s, si) {
        var spread = W * 0.06 * s.sp, gr = c.createLinearGradient(s.x - spread, 0, s.x + spread, 0);
        gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, s.col); gr.addColorStop(1, "rgba(255,255,255,0)");
        c.globalAlpha = s.I * 0.22; c.fillStyle = gr; c.fillRect(s.x - spread, 0, spread * 2, RH * 0.9);
        c.fillStyle = s.col;
        for (var y = 2, ys = S.mobile ? 5 : 3, yk = ys / 3; y < RH; y += ys) {
          var tt = y / RH, sp2 = (0.012 + 0.07 * tt) * W * s.sp;
          var f = 0.5 + 0.5 * Math.sin(y * 0.9 + t * 2.2 + si * 3) * Math.sin(y * 0.37 - t * 1.3);
          var len = sp2 * (0.25 + f * 1.1), off = Math.sin(y * 0.21 + t * 0.7) * sp2 * 0.3;
          c.globalAlpha = clamp(s.I * (0.9 - 0.55 * tt) * (0.25 + f * 0.9), 0, 1);
          c.fillRect(s.x + off - len / 2, y, len, (1.4 + tt * 1.4) * yk);
        }
      });
      c.globalAlpha = 1;
    }
    function drawFx(t, dt) {
      var c = fctx, W = S.W, H = S.H, dust = S.dustAmt, fly = S.flyAmt;
      var mg = S.magicAmt || 0, pa = S.petalAmt || 0, ba = S.balloonAmt || 0;
      if (dust < 0.01 && fly < 0.01 && mg < 0.01 && pa < 0.01 && ba < 0.01) { if (S.fxOn) { c.clearRect(0, 0, W, H); S.fxOn = false; } return; }
      S.fxOn = true; c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
      var night = S.p > 0.72, k, m, x, y, a, sz, spr;
      for (k = 0; k < motes.length; k++) {
        m = motes[k];
        m.y -= m.vy * dt / H; if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); }
        x = m.x * W + Math.sin(t * m.sp + m.ph) * (m.fly ? 22 : 14); y = m.y * H;
        if (m.fly) { a = fly * m.a * Math.pow(Math.max(0, Math.sin(t * m.sp * 1.6 + m.ph)), 3); spr = m.c ? sprBlue : sprGold; }
        else { a = dust * m.a * (0.55 + 0.45 * Math.sin(t * m.sp + m.ph)); spr = night ? (m.c ? sprBlue : sprGold) : sprWarm; }
        if (a < 0.02) continue;
        sz = m.r * (m.fly ? 7 : 5); c.globalAlpha = clamp(a, 0, 1);
        c.drawImage(spr, x - sz / 2, y - sz / 2, sz, sz);
      }
      if (ba > 0.01) {
        for (k = 0; k < balloons.length; k++) {
          m = balloons[k];
          m.y -= m.vy * dt / H; if (m.y < -0.2) { m.y = 1.12; m.x = 0.08 + Math.random() * 0.84; }
          x = m.x * W + Math.sin(t * m.sp + m.ph) * m.sw; y = m.y * H;
          sz = m.sz; c.globalAlpha = clamp(ba * 0.92, 0, 1);
          c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + sz * 0.5);
          c.bezierCurveTo(x + 5, y + sz * 0.8, x - 7, y + sz * 1.0, x + 2, y + sz * 1.35); c.stroke();
          c.drawImage(sprBal[m.c], x - sz * 0.38, y - sz * 0.5, sz * 0.76, sz);
        }
      }
      if (pa > 0.01) {
        for (k = 0; k < petals.length; k++) {
          m = petals[k];
          m.y += m.vy * dt / H; m.x += m.vx * dt / W; m.rot += m.vr * dt;
          if (m.y > 1.06 || m.x > 1.08) { m.y = -0.08 - Math.random() * 0.1; m.x = -0.1 + Math.random() * 0.9; }
          x = m.x * W + Math.sin(t * m.sp + m.ph) * m.sw; y = m.y * H;
          sz = m.sz * (0.55 + 0.45 * Math.abs(Math.cos(t * m.sp * 1.3 + m.ph)));
          c.globalAlpha = clamp(pa * 0.9, 0, 1);
          c.save(); c.translate(x, y); c.rotate(m.rot); c.drawImage(sprConf[m.c], -m.sz * 0.32, -sz * 0.5, m.sz * 0.64, sz); c.restore();
        }
      }
      if (mg > 0.01) {
        var hs, hsz, hk; c.globalCompositeOperation = "lighter";
        for (k = 0; k < hearts.length; k++) {
          m = hearts[k];
          m.y -= m.vy * dt / H; if (m.y < -0.06) { m.y = 1.05; m.x = 0.08 + Math.random() * 0.84; }
          x = m.x * W + Math.sin(t * m.sp + m.ph) * m.sw; y = m.y * H;
          hk = m.k; hs = hk === 0 ? sprHeartA : (hk === 1 ? sprHeartB : sprHeartC);
          hsz = m.sz * (0.92 + 0.08 * Math.sin(t * 2.2 + m.ph));
          c.globalAlpha = clamp(mg * (0.85 + 0.15 * Math.sin(t * m.sp * 1.3 + m.ph)) * 1.15 * Math.min(1, (1.05 - m.y) * 3) * Math.min(1, (m.y + 0.06) * 6), 0, 1);
          c.save(); c.translate(x, y); c.rotate(Math.sin(t * m.sp + m.ph) * 0.25 + m.rot); c.drawImage(hs, -hsz / 2, -hsz / 2, hsz, hsz); c.restore();
        }
        for (k = 0; k < sparks.length; k++) {
          m = sparks[k];
          a = Math.pow(Math.max(0, Math.sin(t * m.sp + m.ph)), 4) * mg;
          if (a < 0.03) continue;
          sz = m.sz * (0.7 + 0.5 * a); c.globalAlpha = clamp(a, 0, 1);
          c.drawImage(sprSpark, m.x * W - sz / 2, m.y * H - sz / 2, sz, sz);
        }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    function tick(time, delta) {
      if (!S.active) return;
      var dt = Math.min(delta / 1000, 0.05); S.fc++; S.acc += dt;
      tickClouds(time);
      if (S.mobile && (S.fc & 1)) return;
      var d = S.acc; S.acc = 0;
      drawStars(time, d); drawWater(time); drawFx(time, d);
    }

    /* -------------------------------------------------- timeline setup */
    var ctx, intro, master = null, onRefreshInit, onRefresh, ro, resizeT;
    measure();
    if (reduce) {
      render(0.86);
      S.dark = 1; S.fw = 0; S.dustAmt = 0.4; S.flyAmt = 1; S.lightMoon = 1; S.lightSun = 0; S.moonVis = 1;
      CL.forEach(function (c, n) { c.cx = (n / CL.length) * S.W; c.el.style.transform = "translate3d(" + c.cx + "px," + c.ty + "px,0)"; });
      drawStars(0, 0); drawWater(0); drawFx(0, 0.0001);
      E.boat.style.transform = "translate3d(" + (S.boatX - S.bw / 2) + "px," + (S.hy + (S.H - S.hy) * 0.44 - S.bw * 0.71) + "px,0)";
    } else {
      ctx = G.context(function () {
        var tl = G.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage, start: "top top", pin: true, anticipatePin: 1, invalidateOnRefresh: true, id: "journey",
            end: function () { return "+=" + Math.round(stage.offsetHeight * (S.mobile ? 4.2 : 5)); },
            scrub: (window.matchMedia && matchMedia("(pointer:coarse)").matches) ? 0.5 : 0.9
          }
        });
        master = tl;
        var P = { v: 0 };
        tl.to(P, { v: 1, duration: 100, onUpdate: function () { render(P.v); } }, 0);

        /* ---- typography: every block is a pair of scrubbed tweens ---- */
        function block(el, inA, inB, outA, outB) {
          var ln = el.querySelectorAll(".ln>span");
          G.set(el, { autoAlpha: 0 });
          tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: (inB - inA) * 40 }, inA * 100);
          tl.fromTo(ln, { yPercent: 112 }, { yPercent: 0, duration: (inB - inA) * 100, ease: "power3.out", stagger: (inB - inA) * 20 }, inA * 100);
          tl.to(el, { autoAlpha: 0, yPercent: -7, duration: (outB - outA) * 100, ease: "power1.in" }, outA * 100);
        }
        /* opening: a time-based reveal when the scene arrives, scrubbed away as the sun moves */
        G.set(E.t1.querySelectorAll(".ln>span"), { yPercent: 112 }); G.set([E.k1, E.sub1], { autoAlpha: 0, y: 14 });
        intro = G.timeline({ paused: true })
          .to(E.k1, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, 0)
          .to(E.t1.querySelectorAll(".jr-hb"), { yPercent: 0, duration: 1.5, ease: "power3.out" }, 0.2)
          .to(E.t1.querySelectorAll(".jr-nm"), { yPercent: 0, duration: 1.9, ease: "power3.out" }, 0.5)
          .to(E.sub1, { autoAlpha: 1, y: 0, duration: 1.4, ease: "power2.out" }, 1.3);
        ST.create({ trigger: stage, start: "top 62%", onEnter: function () { intro.play(); }, onLeaveBack: function () { intro.reverse(); } });
        tl.to(E.t1, { autoAlpha: 0, yPercent: -8, duration: 6, ease: "power1.in" }, 8);
        block(E.gl, 0.16, 0.2, 0.27, 0.31);

        /* ---- memories: scroll-triggered reveals, drifting like light ---- */
        var win = [[0.25, 0.31, 0.38, 0.43], [0.33, 0.39, 0.45, 0.5], [0.4, 0.45, 0.51, 0.55], [0.47, 0.52, 0.57, 0.6]];
        E.mem.forEach(function (el, k) {
          var w = win[k], ph = el.querySelector(".jr-ph"), img = el.querySelector("img"), capln = el.querySelectorAll(".jr-cap .ln>span");
          G.set(el, { autoAlpha: 0 });
          tl.fromTo(el, { autoAlpha: 0, yPercent: 16, scale: 0.94, rotate: S.rot[k] * 1.8 }, { autoAlpha: 1, yPercent: 0, scale: 1, rotate: S.rot[k], duration: (w[1] - w[0]) * 100, ease: "power2.out" }, w[0] * 100);
          tl.fromTo(ph, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: (w[1] - w[0]) * 90, ease: "power3.out" }, w[0] * 100);
          tl.fromTo(img, { scale: 1.22 }, { scale: 1.03, duration: (w[3] - w[0]) * 100 }, w[0] * 100);
          tl.fromTo(capln, { yPercent: 115 }, { yPercent: 0, duration: (w[1] - w[0]) * 60, ease: "power3.out" }, (w[0] + (w[1] - w[0]) * 0.5) * 100);
          tl.to(el, { y: function () { return -S.H * 0.07; }, duration: (w[3] - w[1]) * 100 }, w[1] * 100);
          tl.to(el, { autoAlpha: 0, yPercent: -10, scale: 1.03, duration: (w[3] - w[2]) * 100, ease: "power1.in" }, w[2] * 100);
        });

        block(E.t3, 0.62, 0.68, 0.74, 0.785);
        block(E.t4, 0.77, 0.83, 0.875, 0.915);
        /* the final moment */
        var ln5 = E.t5.querySelectorAll(".jr-dr");
        G.set(E.t5, { autoAlpha: 0 }); G.set([E.k5, E.fine5], { autoAlpha: 0, y: 12 });
        tl.fromTo(E.t5, { autoAlpha: 0 }, { autoAlpha: 1, duration: 3 }, 88);
        tl.to(E.k5, { autoAlpha: 1, y: 0, duration: 4, ease: "power2.out" }, 88);
        tl.fromTo(ln5, { yPercent: 112 }, { yPercent: 0, duration: 6, ease: "power3.out" }, 89.5);
        tl.to(E.fine5, { autoAlpha: 1, y: 0, duration: 4, ease: "power2.out" }, 94);
      }, section);

      onRefreshInit = function () { measure(); render(S.p); };
      onRefresh = function () { if (master) render(master.progress()); };
      ST.addEventListener("refreshInit", onRefreshInit);
      ST.addEventListener("refresh", onRefresh);
      ST.create({ trigger: section, start: "top bottom", end: "bottom top", onToggle: function (self) { S.active = self.isActive; } });
      G.ticker.add(tick);
      render(0);
    }
    if (typeof ResizeObserver !== "undefined") {
      var lw = S.W, lh = S.H;
      ro = new ResizeObserver(function () {
        if (Math.abs(world.clientWidth - lw) > 1 || Math.abs(world.clientHeight - lh) > (S.mobile ? 120 : 1)) { lw = world.clientWidth; lh = world.clientHeight; measure(); render(S.p); if (reduce) { drawStars(0, 0); drawWater(0); drawFx(0, 0.0001); } }
      });
      ro.observe(world);
    }
    /* preload: decode the four photographs one at a time, early and calmly, so nothing decodes (or allocates) in one burst when the scene arrives.
       Runs shortly after load and again when the section is a few screens away. */
    var warmed = false, warmKill = false, warmT2 = 0;
    function warmPhotos() {
      if (warmed) return; warmed = true;
      var imgs = E.mem.map(function (el) { return el.querySelector("img"); }), k = 0;
      (function next() {
        if (warmKill || k >= imgs.length) return;
        var im = imgs[k++], go = function () { warmT2 = setTimeout(next, 180); };
        try { if (im && im.decode) im.decode().then(go, go); else go(); } catch (e) { go(); }
      })();
    }
    /* one cheap off-screen pass so the canvases, gradients and code paths are already warm on arrival */
    function primeScene() { try { render(S.p); drawWater(0); drawFx(0, 0.0001); } catch (e) {} }
    var warmT = setTimeout(warmPhotos, 4500);
    if (!reduce) ST.create({ trigger: section, start: "top bottom+=250%", once: true, onEnter: function () { warmPhotos(); primeScene(); } });

    inst = {
      section: section, S: S, tl: master,
      destroy: function () {
        clearTimeout(warmT); clearTimeout(warmT2); warmKill = true; clearTimeout(resizeT);
        if (ro) ro.disconnect();
        if (!reduce) { G.ticker.remove(tick); ST.removeEventListener("refreshInit", onRefreshInit); ST.removeEventListener("refresh", onRefresh); }
        if (intro) intro.kill();
        if (ctx) ctx.revert();
        section.innerHTML = ""; section.classList.remove("jr-rm");
      }
    };
  }

  function unmount() { if (inst) { var i = inst; inst = null; i.destroy(); } }

  window.REMA_JOURNEY = { mount: mount, unmount: unmount, version: "1.0", debug: function () { return inst; } };
})();
