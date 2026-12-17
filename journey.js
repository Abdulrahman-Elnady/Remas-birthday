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
     One palette per moment of the day. The progress value of the master
     timeline (0..1) walks through them with a cubic spline, in OKLab, so
     there is never a visible step. The palette is the site's own: dusty
     periwinkle and cream by day, honey and rose at sunset, then the same
     plum the rest of the site lives in, until the night is plum-black. */
  var CN = ["s0", "s1", "s2", "s3", "s4", "glow", "far", "mid", "near", "riverT", "riverB", "cT", "cB", "mist", "rim", "dust"];
  var SN = ["ca", "ga", "rl", "rr", "vg", "mt"];
  /*       p     s0         s1         s2         s3         s4         glow       far        mid        near       riverT     riverB     cT         cB         mist       rim        dust       ca   ga   rl   rr   vg   mt */
  var ROWS = [
    [0.00, "#6F8DC4", "#8CA6D6", "#AFBFE2", "#D3D0E8", "#EDE0DC", "#FFF1D2", "#A9B6D4", "#8E9BBE", "#5E6A8E", "#E9DDE2", "#9FB0D2", "#FFFFFF", "#E5E0F0", "#F4EAE0", "#FFFFFF", "#FFF1D0", .62, .25, 0, .10, .14, .36],
    [0.17, "#6C8AC3", "#8FA7D8", "#B5C0E2", "#DDD1E4", "#F6E3D2", "#FFEBC4", "#AEB0CE", "#9494B8", "#625E86", "#F0DCD8", "#A2AACF", "#FFFFFF", "#EBDDE8", "#F8E8D8", "#FFF4DA", "#FFEBC4", .64, .30, 0, .12, .15, .38],
    [0.30, "#7F88C0", "#A596C6", "#E8C0AA", "#F4CE98", "#FFE2B0", "#FFD9A0", "#B9A3B8", "#9F86A8", "#6A5678", "#F7DDB8", "#B5A3C4", "#FFF3E0", "#F0CDB5", "#FFE2BC", "#FFE0A8", "#FFE0A0", .70, .50, 0, .30, .18, .42],
    [0.40, "#7A78B2", "#A58BB8", "#E2AFA8", "#F6C28A", "#FFD79A", "#FFC88A", "#A98DA6", "#8A6F92", "#5A445F", "#FFCF9A", "#A890B4", "#FFE6CB", "#F3B79C", "#FFD2A0", "#FFD39A", "#FFD890", .72, .75, .02, .60, .22, .50],
    [0.48, "#625F9E", "#8F73A6", "#D58FA0", "#F3A27E", "#FFC98C", "#FFAE86", "#8E6C94", "#6F5380", "#47344E", "#F7B58E", "#8D74A8", "#EBB4B8", "#F6A090", "#FFB98E", "#FFB890", "#FFD0A0", .70, .95, .04, .90, .26, .55],
    [0.56, "#4A4684", "#6E5698", "#B1709F", "#E58E94", "#F9B48C", "#F59A92", "#6C5588", "#54416E", "#35283F", "#E39A98", "#6D5890", "#A37DA8", "#F09A9C", "#EE9E9C", "#F7A8A0", "#F6C0A8", .66, 1, .08, 1, .30, .55],
    [0.64, "#2B2554", "#443670", "#74528E", "#B1678F", "#D88E95", "#C97890", "#46386B", "#362B57", "#231A33", "#B87592", "#3E3068", "#5A4580", "#B46E92", "#C07A94", "#D79AB0", "#E6C6C0", .58, .80, .12, .80, .36, .50],
    [0.73, "#1A1536", "#2A2150", "#47306C", "#6D4682", "#A0628E", "#8E5588", "#2E2552", "#231C3F", "#171027", "#7C5088", "#2A2050", "#352A62", "#7C4F8C", "#7A4F88", "#B8A0D4", "#D8C4E0", .50, .50, .30, .45, .42, .42],
    [0.83, "#0E0A1E", "#15102C", "#1F1840", "#2C2150", "#3A2C62", "#44356E", "#1C1634", "#150F28", "#0E0918", "#2A2050", "#120C1E", "#241C46", "#41336E", "#2A2050", "#C9B5D3", "#E6D8EE", .42, .20, .55, .20, .50, .32],
    [1.00, "#090614", "#0F0B22", "#171236", "#241B48", "#32265A", "#3A2E62", "#171230", "#110C24", "#0B0714", "#241B48", "#0F0A18", "#1D1640", "#38295F", "#241B48", "#D4C4E0", "#F0E4F4", .38, .16, .60, .20, .55, .30]
  ];
  var KEYS = ROWS.map(function (r) {
    var c = {}, v = {}, i;
    for (i = 0; i < CN.length; i++) c[CN[i]] = r[1 + i];
    for (i = 0; i < SN.length; i++) v[SN[i]] = r[1 + CN.length + i];
    return { p: r[0], c: c, v: v };
  });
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
  function pc(vec, name) {
    var k = CN.indexOf(name) * 3;
    return lab2rgb(vec[k], vec[k + 1], vec[k + 2]);
  }
  function mixc(a, b, t) { return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))]; }
  function css(rgb, a) {
    return a == null ? "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")" : "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")";
  }
  function pv(vec, name) { return vec[CN.length * 3 + SN.indexOf(name)]; }

  /* the clock on the HUD */
  var HOURS = [[0, 11.0], [0.46, 18.5], [0.64, 19.6], [0.83, 21.8], [1, 24.0]];
  function hourAt(p) {
    for (var i = 0; i < HOURS.length - 1; i++) {
      if (p <= HOURS[i + 1][0]) return lerp(HOURS[i][1], HOURS[i + 1][1], seg(HOURS[i][0], HOURS[i + 1][0], p));
    }
    return 24;
  }

  /* ----------------------------------------------------------- copy */
  var PHOTOS = [
    { src: "photos/sunset-river.webp", en: "Golden hour by the river", ar: "ساعة الدهب جنب النهر" },
    { src: "photos/sunset-sea.webp", en: "A boat at sunset", ar: "مركب في الغروب" },
    { src: "photos/rose-pink.webp", en: "Soft pinks and creams", ar: "وردي ناعم وكريمي" },
    { src: "photos/night-pink.webp", en: "Night in pink light", ar: "ليل في ضوء وردي" }
  ];
  var PHASES = [
    [0.00, "Daylight", "نهار"], [0.30, "Golden hour", "ساعة الدهب"], [0.48, "Sunset", "الغروب"],
    [0.62, "Twilight", "الشفق"], [0.76, "Night", "ليل"], [0.97, "Midnight", "منتصف الليل"]
  ];

  /* ----------------------------------------------------- stylesheet
     Typography, paper and tape are borrowed from the rest of the site:
     Cormorant italics, Lora for the quiet lines, cream paper polaroids
     with lilac washi tape, plum shadows, the little heartbeat divider. */
  var SER = "'Cormorant Garamond',Georgia,serif", BODY = "'Lora',Georgia,serif", ARF = "'Aref Ruqaa','Amiri','Noto Naskh Arabic',serif";
  var CSS = [
    "#journey{position:relative;background:#0F0A18;color:#F3ECE0;-webkit-text-size-adjust:100%}",
    "#journey *{box-sizing:border-box}",
    "#journey .jr-stage{position:relative;width:100%;height:100vh;height:100svh;min-height:540px;overflow:hidden;background:#0F0A18;isolation:isolate;contain:layout paint;touch-action:pan-y}",
    "#journey .jr-world,#journey .jr-text{position:absolute;inset:0;pointer-events:none}",
    "#journey .jr-l{position:absolute;pointer-events:none;display:block}",
    "#journey canvas.jr-l{left:0;top:0}",
    "#journey .jr-sun{left:0;top:0;will-change:transform}",
    "#journey .jr-sun i{position:absolute;display:block;border-radius:50%}",
    "#journey .s-h1{inset:-260%;background:radial-gradient(circle,rgba(255,248,228,.95) 0%,rgba(255,232,176,.5) 9%,rgba(255,216,152,.2) 24%,rgba(255,204,144,.07) 44%,rgba(255,200,140,0) 66%);mix-blend-mode:screen}",
    "#journey .s-h2{inset:-260%;background:radial-gradient(circle,rgba(255,200,166,.95) 0%,rgba(250,152,142,.5) 12%,rgba(236,122,142,.2) 32%,rgba(212,102,142,.07) 50%,rgba(210,100,140,0) 68%);mix-blend-mode:screen;opacity:0}",
    "#journey .s-d{inset:0;background:radial-gradient(circle at 50% 50%,#FFFEF8 0%,#FFF6DE 46%,#FFE7BC 80%,#FFDAA4 100%);box-shadow:0 0 36px 10px rgba(255,238,196,.7),0 0 120px 40px rgba(255,216,164,.3)}",
    "#journey .s-d2{inset:0;background:radial-gradient(circle at 50% 50%,#FFE6C8 0%,#FFC9A4 55%,#FBA692 100%);opacity:0}",
    "#journey .jr-glow{left:0;top:0;background:radial-gradient(ellipse 50% 100% at 50% 100%,var(--glc,#fff) 0%,rgba(255,255,255,0) 72%);mix-blend-mode:screen;will-change:transform,opacity}",
    "#journey .jr-rays{left:0;top:0;will-change:transform,opacity;mix-blend-mode:screen;-webkit-mask-image:radial-gradient(circle,#000 0%,rgba(0,0,0,.5) 34%,transparent 70%);mask-image:radial-gradient(circle,#000 0%,rgba(0,0,0,.5) 34%,transparent 70%)}",
    "#journey .jr-neb{inset:0;background:radial-gradient(ellipse 55% 45% at 72% 18%,rgba(160,120,210,.2),rgba(160,120,210,0) 70%),radial-gradient(ellipse 50% 40% at 28% 40%,rgba(230,140,176,.09),rgba(230,140,176,0) 70%),radial-gradient(ellipse 60% 40% at 55% 6%,rgba(120,130,220,.14),rgba(120,130,220,0) 70%);opacity:0;will-change:opacity}",
    "#journey .jr-moon{left:0;top:0;will-change:transform,opacity}",
    "#journey .jr-moon i,#journey .jr-moon canvas{position:absolute;display:block;border-radius:50%}",
    "#journey .m-halo{inset:-300%;background:radial-gradient(circle,rgba(240,232,255,.5) 0%,rgba(200,184,240,.2) 12%,rgba(160,140,220,.08) 30%,rgba(140,120,210,0) 60%);mix-blend-mode:screen}",
    "#journey .m-ring{inset:-430%;background:radial-gradient(circle,rgba(0,0,0,0) 57%,rgba(220,208,246,.08) 60%,rgba(220,208,246,.035) 65%,rgba(0,0,0,0) 72%);mix-blend-mode:screen}",
    "#journey .m-disc{inset:0;width:100%;height:100%;box-shadow:0 0 28px 5px rgba(240,232,255,.4),0 0 100px 32px rgba(180,160,235,.2)}",
    "#journey .m-warm{inset:0;background:radial-gradient(circle,rgba(255,196,160,.9) 0%,rgba(245,160,150,.8) 100%);mix-blend-mode:multiply}",
    "#journey .jr-cloud{left:0;top:0;will-change:transform,opacity;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}",
    "#journey .jr-svg{display:block;overflow:visible}",
    "#journey .jr-river{left:0;width:100%}",
    "#journey .jr-mist{left:0;width:100%;will-change:opacity}",
    "#journey .jr-vig{inset:0;background:radial-gradient(ellipse 120% 100% at 50% 46%,rgba(0,0,0,0) 50%,rgba(21,15,28,.66) 100%);will-change:opacity}",
    "#journey .jr-leak{inset:0;background:radial-gradient(ellipse 70% 60% at 100% 10%,rgba(255,196,140,.42),rgba(255,196,140,0) 70%),radial-gradient(ellipse 60% 50% at 0% 100%,rgba(240,150,150,.22),rgba(240,150,150,0) 70%);mix-blend-mode:screen;opacity:0;will-change:opacity}",
    "#journey .jr-hud{left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px 0;text-align:center;color:#F3ECE0;text-shadow:0 1px 14px rgba(40,30,60,.5);z-index:7;display:flex;flex-direction:column;align-items:center;gap:3px}",
    "#journey .jr-time{font-family:" + SER + ";font-style:italic;font-size:clamp(1.15rem,3.4vw,1.45rem);font-weight:500;letter-spacing:.08em;font-variant-numeric:lining-nums tabular-nums;opacity:.92}",
    "#journey .jr-phase{font-family:" + BODY + ";font-size:.6rem;letter-spacing:.38em;text-transform:uppercase;opacity:.7;color:#E6D8EE}",
    "#journey .jr-hint{left:0;right:0;bottom:0;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 22px);text-align:center;font-family:" + SER + ";font-style:italic;font-size:1.05rem;color:#F3ECE0;text-shadow:0 1px 14px rgba(40,30,60,.6);z-index:7;will-change:opacity}",
    "#journey .jr-hint b{display:block;width:1px;height:34px;margin:8px auto 0;background:linear-gradient(#F3ECE0,rgba(243,236,224,0));transform-origin:50% 0;animation:jr-drip 2.2s ease-in-out infinite}",
    "@media (max-width:719px){#journey .m-ring{display:none}}",
    "@keyframes jr-drip{0%{transform:scaleY(0);opacity:0}30%{opacity:1}100%{transform:scaleY(1);opacity:0}}",
    /* ---- typography ---- */
    "#journey .jr-tx{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 6vw;will-change:transform,opacity}",
    "#journey .jr-tx>*{max-width:min(94vw,64rem)}",
    "#journey .jr-en{display:block}#journey .jr-ar{display:none}",
    "html[lang='ar'] #journey .jr-en{display:none}html[lang='ar'] #journey .jr-ar{display:block}",
    "#journey .ln{display:block;overflow:hidden;padding:.08em .12em .26em;margin-bottom:-.16em}",
    "#journey .ln>span{display:block;will-change:transform}",
    "#journey .jr-ar .ln{padding-top:.34em}",
    "#journey .jr-ar,#journey .jr-ar *{letter-spacing:0!important;text-transform:none!important}",
    "#journey .jr-k{margin:0 0 1.1rem;font-family:" + BODY + ";font-weight:400;font-size:clamp(.66rem,1.7vw,.8rem);letter-spacing:.42em;text-transform:uppercase;color:#F3ECE0;text-shadow:0 1px 3px rgba(50,40,100,.4),0 1px 16px rgba(50,40,100,.6)}",
    "#journey .jr-ar.jr-k{font-family:" + ARF + ";font-size:clamp(1rem,2.6vw,1.2rem)}",
    "#journey .jr-hb{font-family:" + SER + ";font-style:italic;font-weight:500;font-size:clamp(1.5rem,4.8vw,2.7rem);letter-spacing:.04em;color:#FFF9EE}",
    "#journey .jr-ar .jr-hb{font-family:" + ARF + ";font-style:normal;font-weight:700;font-size:clamp(1.6rem,5.2vw,3rem);line-height:1.5}",
    "#journey .jr-nm{font-family:'Pinyon Script','Lora',cursive;font-size:clamp(4.4rem,18vw,9rem);line-height:1.02;color:#FFF9EE}",
    "#journey .jr-ar .jr-nm{font-family:" + ARF + ";font-weight:700;font-size:clamp(3.6rem,15vw,7.6rem);line-height:1.5}",
    "#journey .jr-ecg{display:block;width:clamp(120px,22vw,190px);height:18px;margin:.9rem auto 0;opacity:.8;overflow:visible}",
    "#journey .jr-ecg path{fill:none;stroke:#F3ECE0;stroke-width:1;stroke-linecap:round;stroke-linejoin:round}",
    "#journey .jr-sub{margin:.9rem 0 0;font-family:" + BODY + ";font-weight:400;font-size:clamp(.92rem,2.4vw,1.1rem);line-height:1.6;color:#F3ECE0;text-shadow:0 1px 2px rgba(58,46,100,.5),0 1px 18px rgba(58,46,100,.65)}",
    "#journey .jr-sub .jr-ar{font-family:" + ARF + ";font-size:clamp(1.1rem,3vw,1.4rem);line-height:1.8}",
    "#journey .jr-big{margin:0;font-family:" + SER + ";font-style:italic;font-weight:500;font-size:clamp(1.9rem,5.8vw,3.7rem);line-height:1.16;color:#F6EEE6}",
    "#journey .jr-big .jr-ar{font-family:" + ARF + ";font-style:normal;font-weight:700;font-size:clamp(2rem,6.2vw,3.8rem);line-height:1.5}",
    "#journey .jr-big.night{color:#EFE6F6}",
    "#journey .jr-dr{font-family:'Pinyon Script','Lora',cursive;font-size:clamp(4.2rem,17vw,8.4rem);line-height:1.04;color:#F6E6BE}",
    "#journey .jr-ar .jr-dr{font-family:" + ARF + ";font-weight:700;font-size:clamp(3.2rem,13vw,6.8rem);line-height:1.5}",
    "#journey .jr-fine{margin:.5rem 0 0;font-family:" + BODY + ";font-style:italic;font-weight:400;font-size:clamp(.95rem,2.6vw,1.15rem);line-height:1.6;color:#C9B5D3;text-shadow:0 1px 18px rgba(0,0,0,.5)}",
    "#journey .jr-fine .jr-ar{font-family:" + ARF + ";font-style:normal;font-size:clamp(1.05rem,3vw,1.35rem);line-height:1.8}",
    "#journey .jr-gl{margin:0;font-family:" + SER + ";font-style:italic;font-weight:500;font-size:clamp(1.4rem,4.2vw,2.4rem);line-height:1.3;color:#FFF9EE}",
    "#journey .jr-gl .jr-ar{font-family:" + ARF + ";font-style:normal;font-weight:700;font-size:clamp(1.5rem,4.6vw,2.5rem);line-height:1.6}",
    /* ---- memories: the same cream polaroid + lilac tape as the Memories chapter ---- */
    "#journey .jr-mem{left:0;top:0;margin:0;will-change:transform,opacity;pointer-events:none;position:absolute}",
    "#journey .jr-pol{position:relative;background:#FBF8F1;padding:10px 10px 0;border-radius:2px;box-shadow:0 26px 44px -18px rgba(30,16,50,.55),0 3px 8px rgba(30,16,50,.22)}",
    "#journey .jr-tape{position:absolute;top:-11px;left:50%;width:62px;height:20px;margin-left:-31px;transform:rotate(-3deg);background:rgba(190,166,216,.62);box-shadow:0 1px 2px rgba(60,40,90,.15);z-index:3}",
    "#journey .jr-ph{position:relative;overflow:hidden;background:#d9cfe0}",
    "#journey .jr-ph img{display:block;width:100%;height:100%;object-fit:cover;will-change:transform}",
    "#journey .jr-ph:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,200,150,.1),rgba(255,200,150,0) 45%,rgba(60,30,80,.12));pointer-events:none}",
    "#journey .jr-cap{padding:.65rem .4rem .85rem;text-align:center;font-family:" + BODY + ";font-style:italic;font-size:clamp(.78rem,2vw,.92rem);line-height:1.3;color:#5B4C62}",
    "#journey .jr-cap .ln{padding-bottom:.1em;margin:0}",
    "#journey .jr-cap .jr-ar{font-family:" + ARF + ";font-style:normal;font-size:1.05rem;line-height:1.7}",
    "#journey .jr-tx h2,#journey .jr-gl{filter:drop-shadow(0 1px 2px rgba(58,46,100,.35)) drop-shadow(0 4px 22px rgba(58,46,100,.55))}",
    "#journey .jr-tx h3{filter:drop-shadow(0 2px 24px rgba(30,16,60,.6))}",
    "#journey .jr-tx h3.night{filter:drop-shadow(0 2px 24px rgba(120,90,210,.55))}",
    "#journey [data-r=t5] h2{filter:drop-shadow(0 0 24px rgba(240,200,130,.5)) drop-shadow(0 2px 8px rgba(0,0,0,.4))}",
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
    var old = document.getElementById("jr-css");
    if (old) old.remove();
    var s = document.createElement("style");
    s.id = "jr-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ============================================== procedural artwork */

  /* painterly cloud masks: soft cumulus and long drifting wisps */
  function cloudMask(seed, wisp) {
    var w = wisp ? 720 : 512, h = wisp ? 150 : 230;
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var x = cv.getContext("2d"), r = rng(seed), i;
    if (wisp) {
      for (i = 0; i < 26; i++) {
        var cx = w * (0.12 + 0.76 * r()), cy = h * (0.38 + (r() - 0.5) * 0.34), rx = w * (0.08 + r() * 0.2), ry = h * (0.05 + r() * 0.1);
        x.save(); x.translate(cx, cy); x.scale(rx, ry);
        var g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, "rgba(255,255,255," + (0.35 + r() * 0.35) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 6.2832); x.fill(); x.restore();
      }
      var e = x.createLinearGradient(0, 0, w, 0);
      e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(0.18, "#000"); e.addColorStop(0.82, "#000"); e.addColorStop(1, "rgba(0,0,0,0)");
      x.globalCompositeOperation = "destination-in"; x.fillStyle = e; x.fillRect(0, 0, w, h);
      return cv.toDataURL();
    }
    var n = 22;
    for (i = 0; i < n; i++) {
      var t = i / (n - 1), bump = Math.sin(Math.PI * t);
      var px = w * (0.1 + 0.8 * t) + (r() - 0.5) * w * 0.04;
      var rad = h * 0.18 + bump * h * 0.28 * (0.6 + r() * 0.6);
      var py = h * 0.7 - bump * h * 0.24 * (0.5 + r() * 0.7);
      var gg = x.createRadialGradient(px, py, rad * 0.02, px, py, rad);
      gg.addColorStop(0, "rgba(255,255,255,.85)"); gg.addColorStop(0.5, "rgba(255,255,255,.4)"); gg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gg; x.beginPath(); x.arc(px, py, rad, 0, 6.2832); x.fill();
    }
    x.globalCompositeOperation = "destination-in";
    var m = x.createLinearGradient(0, h * 0.5, 0, h * 0.86);
    m.addColorStop(0, "#fff"); m.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = m; x.fillRect(0, 0, w, h);
    return cv.toDataURL();
  }

  /* the moon: a quiet pearl, barely marked */
  function drawMoon(cv) {
    var S = cv.width, R = S / 2, x = cv.getContext("2d"), r = rng(77), i;
    var g = x.createRadialGradient(R * 0.86, R * 0.82, R * 0.08, R, R, R);
    g.addColorStop(0, "#FFFDF8"); g.addColorStop(0.6, "#F4EEF4"); g.addColorStop(1, "#D9D0E4");
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, 6.2832); x.fill();
    x.save(); x.beginPath(); x.arc(R, R, R, 0, 6.2832); x.clip();
    [[.38, .34, .22, .2], [.56, .29, .16, .17], [.64, .5, .2, .15], [.34, .56, .15, .15], [.5, .7, .13, .12], [.28, .42, .1, .16]].forEach(function (b) {
      var cx = b[0] * S, cy = b[1] * S, rr = b[2] * S, gg = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
      gg.addColorStop(0, "rgba(150,138,170," + b[3] + ")"); gg.addColorStop(1, "rgba(150,138,170,0)");
      x.fillStyle = gg; x.beginPath(); x.arc(cx, cy, rr, 0, 6.2832); x.fill();
    });
    for (i = 0; i < 40; i++) {
      var a = r() * 6.2832, d = Math.sqrt(r()) * R * 0.92, cx2 = R + Math.cos(a) * d, cy2 = R + Math.sin(a) * d, rr2 = 2 + Math.pow(r(), 2.2) * R * 0.08;
      var cg = x.createRadialGradient(cx2, cy2, rr2 * 0.1, cx2, cy2, rr2);
      cg.addColorStop(0, "rgba(130,120,150,.1)"); cg.addColorStop(1, "rgba(130,120,150,0)");
      x.fillStyle = cg; x.beginPath(); x.arc(cx2, cy2, rr2, 0, 6.2832); x.fill();
    }
    var lm = x.createRadialGradient(R, R, R * 0.72, R, R, R);
    lm.addColorStop(0, "rgba(0,0,0,0)"); lm.addColorStop(1, "rgba(60,44,96,.26)");
    x.fillStyle = lm; x.fillRect(0, 0, S, S);
    x.restore();
  }

  /* a faint, dusty-lilac Milky Way band drawn once */
  function drawMilkyWay(cv) {
    var w = cv.width, h = cv.height, x = cv.getContext("2d"), r = rng(5), i;
    x.clearRect(0, 0, w, h);
    x.save(); x.translate(w * 0.5, h * 0.36); x.rotate(-0.55);
    var L = Math.hypot(w, h);
    for (i = 0; i < 46; i++) {
      var t = (i / 45 - 0.5) * L * 0.95, off = (r() - 0.5) * h * 0.05, rad = h * (0.12 + r() * 0.12);
      var g = x.createRadialGradient(t, off, 0, t, off, rad);
      var a = 0.05 + 0.04 * Math.sin(i * 0.7) + r() * 0.03;
      g.addColorStop(0, "rgba(214,196,240," + a + ")"); g.addColorStop(0.5, "rgba(180,160,230," + a * 0.45 + ")"); g.addColorStop(1, "rgba(150,130,220,0)");
      x.fillStyle = g; x.beginPath(); x.arc(t, off, rad, 0, 6.2832); x.fill();
    }
    for (i = 0; i < 1300; i++) {
      var tt = (r() - 0.5) * L * 0.95, gg = (r() + r() + r() - 1.5) * h * 0.11;
      x.fillStyle = "rgba(244,234,255," + (0.15 + r() * 0.5) + ")";
      x.fillRect(tt, gg, 0.9 + r() * 0.8, 0.9 + r() * 0.8);
    }
    x.restore();
  }

  /* ---------------- landscape: soft layered ridges + olive branches --- */
  function nz(seed) {
    var r = rng(seed), ph = [], fr = [], i;
    for (i = 0; i < 4; i++) { ph.push(r() * 6.28); fr.push(0.7 + r() * 0.7); }
    return function (x) {
      var v = 0, amp = 1, tot = 0, i;
      for (i = 0; i < 4; i++) { v += Math.sin(x * (2.1 + i * 2.7) * fr[i] + ph[i]) * amp; tot += amp; amp *= 0.5; }
      return 0.5 + 0.5 * v / tot;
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
  function grad(id, a, b) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(' + a + ')"/><stop offset="1" style="stop-color:var(' + b + ')"/></linearGradient>';
  }
  var RIM = '<linearGradient id="jrRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--jr-rim);stop-opacity:var(--jr-rl)"/><stop offset="1" style="stop-color:var(--jr-rim);stop-opacity:var(--jr-rr)"/></linearGradient>';

  function farSVG() {
    var n = nz(11), n2 = nz(23);
    var p = ridgePaths(1600, 200, function (x) {
      var rise = 1 - sstep(0, 0.72, x);
      return clamp(0.92 - 0.6 * rise * (0.35 + 0.9 * n(x * 1.4)) - 0.05 * n2(x * 3), 0.12, 0.95);
    }, 12);
    return '<svg class="jr-svg" viewBox="0 0 1600 200" preserveAspectRatio="none" width="100%" height="100%"><defs>' + grad("jrgF", "--jr-far", "--jr-farB") + RIM + '</defs>' +
      '<path d="' + p.fill + '" fill="url(#jrgF)"/><path d="' + p.top + '" fill="none" stroke="url(#jrRim)" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>';
  }
  function midSVG() {
    var n = nz(31), n2 = nz(47);
    var p = ridgePaths(1600, 140, function (x) {
      return clamp(0.88 - 0.5 * n(x * 1.6) * (1 - 0.55 * x) - 0.12 * n2(x * 5), 0.25, 0.97);
    }, 10);
    return '<svg class="jr-svg" viewBox="0 0 1600 140" preserveAspectRatio="none" width="100%" height="100%"><defs>' + grad("jrgM", "--jr-mid", "--jr-midB") + RIM + '</defs>' +
      '<path d="' + p.fill + '" fill="url(#jrgM)"/><path d="' + p.top + '" fill="none" stroke="url(#jrRim)" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>';
  }
  /* an olive branch in silhouette: the site's own line-art motif, lit from behind */
  function branch(x0, y0, x1, y1, cx, cy, seed, nLeaves, scale) {
    var r = rng(seed), s = "", i, stem = "M" + x0 + "," + y0 + " Q" + cx + "," + cy + " " + x1 + "," + y1;
    s += '<path class="jr-s-near" d="' + stem + '" fill="none" stroke-width="' + (2.4 * scale).toFixed(1) + '" stroke-linecap="round"/>';
    for (i = 0; i < nLeaves; i++) {
      var t = 0.14 + 0.86 * (i / (nLeaves - 1)), u = 1 - t;
      var px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
      var tx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * u * (cy - y0) + 2 * t * (y1 - cy), tl = Math.hypot(tx, ty) || 1;
      var ang = Math.atan2(ty, tx);
      [1, -1].forEach(function (side, k) {
        if (i === nLeaves - 1 && k) return;
        var a = ang + side * (0.62 + r() * 0.3) * (i === nLeaves - 1 ? 0 : 1);
        var L = (34 - 16 * t + r() * 8) * scale, W = L * 0.3;
        var ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L;
        var mx = px + Math.cos(a) * L * 0.5, my = py + Math.sin(a) * L * 0.5, nx = -Math.sin(a) * W, ny = Math.cos(a) * W;
        s += '<path class="jr-f-near" d="M' + px.toFixed(1) + "," + py.toFixed(1) + " Q" + (mx + nx).toFixed(1) + "," + (my + ny).toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1) +
          " Q" + (mx - nx).toFixed(1) + "," + (my - ny).toFixed(1) + " " + px.toFixed(1) + "," + py.toFixed(1) + 'Z"/>';
      });
      if (r() < 0.22 && t > 0.3) s += '<ellipse class="jr-f-near" cx="' + (px + 4).toFixed(1) + '" cy="' + (py + 7).toFixed(1) + '" rx="' + (3.2 * scale).toFixed(1) + '" ry="' + (4.4 * scale).toFixed(1) + '"/>';
    }
    return s;
  }
  function bankSVG(side) {
    var w = 460, h = 520, s = "";
    var mound = "M0,520 L0,452 C70,436 150,452 240,486 S400,512 460,520 Z";
    s += '<path class="jr-f-near" d="' + mound + '"/>';
    s += branch(64, 462, 168, 84, 36, 270, side ? 5 : 3, 17, 1.25);
    s += branch(108, 472, 270, 196, 132, 330, side ? 8 : 9, 13, 1.05);
    s += branch(28, 452, 70, 250, 12, 360, side ? 13 : 12, 9, 0.9);
    return '<svg class="jr-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMinYMax meet" width="100%" height="100%">' + s + '</svg>';
  }

  /* make the stage markup (no photos / text yet) */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function lines(arr) { return arr.map(function (t) { return '<span class="ln"><span>' + esc(t) + "</span></span>"; }).join(""); }
  function bi(en, ar, cls) {
    return '<span class="jr-en' + (cls ? " " + cls : "") + '">' + en + '</span><span class="jr-ar' + (cls ? " " + cls : "") + '" dir="rtl" lang="ar">' + ar + "</span>";
  }

  CSS += [
    "#journey .jr-f-near{fill:var(--jr-near)}#journey .jr-s-near{stroke:var(--jr-near)}",
    "#journey.jr-rm .jr-mem{margin-left:auto;margin-right:auto}"
  ].join("\n");

  /* ----------------------------------------------------- the markup */
  function markup() {
    var m = [];
    m.push('<div class="jr-stage"><div class="jr-world" aria-hidden="true">');
    m.push('<canvas class="jr-l" data-r="sky" width="4" height="256" style="width:100%;height:100%"></canvas>');
    m.push('<canvas class="jr-l" data-r="mw" style="width:100%;height:100%;opacity:0"></canvas>');
    m.push('<div class="jr-l jr-neb" data-r="neb"></div>');
    m.push('<canvas class="jr-l" data-r="stars" style="width:100%;height:100%"></canvas>');
    m.push('<div class="jr-l jr-glow" data-r="glow"></div>');
    m.push('<div class="jr-l jr-rays" data-r="rays"></div>');
    m.push('<div class="jr-l jr-sun" data-r="sun"><i class="s-h1"></i><i class="s-h2"></i><i class="s-d"></i><i class="s-d2"></i></div>');
    m.push('<div class="jr-l jr-moon" data-r="moon"><i class="m-ring"></i><i class="m-halo"></i><canvas class="m-disc" width="320" height="320"></canvas><i class="m-warm"></i></div>');
    m.push('<div class="jr-l" data-r="clouds" style="inset:0"></div>');
    m.push('<div class="jr-l" data-r="far"></div>');
    m.push('<div class="jr-l" data-r="mid"></div>');
    m.push('<div class="jr-l jr-river" data-r="river"><canvas class="jr-l" data-r="water"></canvas></div>');
    m.push('<div class="jr-l jr-mist" data-r="mist"></div>');
    m.push('<div class="jr-l" data-r="nearL" style="transform-origin:0 100%"></div><div class="jr-l" data-r="nearR" style="transform-origin:100% 100%"></div>');
    m.push('<canvas class="jr-l" data-r="fx" style="width:100%;height:100%"></canvas>');
    m.push('<div class="jr-l jr-leak" data-r="leak"></div>');
    m.push('<div class="jr-l jr-vig" data-r="vig"></div>');
    m.push('</div>');

    var ecg = function (r) { return '<svg class="jr-ecg" data-r="' + r + '" viewBox="0 0 120 18" aria-hidden="true"><path d="M0 9 H44 L50 9 L54 3 L60 15 L65 9 H120"/></svg>'; };
    m.push('<div class="jr-text">');
    m.push('<div class="jr-tx" data-r="t1" style="padding-top:12vh">' +
      '<p class="jr-k" data-r="k1">' + bi("A day, just for you", "يوم كله ليكي", "jr-k") + "</p>" +
      '<h2 style="margin:0;font-weight:400"><span class="jr-en"><span class="ln"><span class="jr-hb">Happy Birthday</span></span><span class="ln"><span class="jr-nm">Remas</span></span></span>' +
      '<span class="jr-ar" dir="rtl" lang="ar"><span class="ln"><span class="jr-hb">كل سنة وإنتي طيبة</span></span><span class="ln"><span class="jr-nm">يا ريماس</span></span></span></h2>' +
      ecg("ecg1") + '<p class="jr-sub" data-r="sub1">' + bi("Today, the sun rose just for you.", "النهارده الشمس طلعت عشانك.") + "</p></div>");
    m.push('<div class="jr-tx" data-r="gl" style="padding-top:6vh"><p class="jr-gl">' +
      bi('<span class="ln"><span>Some days are made of</span></span><span class="ln"><span>small, golden moments.</span></span>',
        '<span class="ln"><span>فيه أيام بتتعمل من</span></span><span class="ln"><span>لحظات صغيرة دهبية.</span></span>') + "</p></div>");
    PHOTOS.forEach(function (ph, i) {
      m.push('<figure class="jr-mem" data-r="m' + i + '"><div class="jr-pol"><span class="jr-tape"></span><div class="jr-ph"><img src="' + ph.src + '" alt="" decoding="async" draggable="false"></div><figcaption class="jr-cap">' +
        bi('<span class="ln"><span>' + esc(ph.en) + "</span></span>", '<span class="ln"><span>' + esc(ph.ar) + "</span></span>") + "</figcaption></div></figure>");
    });
    m.push('<div class="jr-tx" data-r="t3" style="padding-bottom:6vh"><h3 class="jr-big" style="margin:0;font-weight:500">' +
      bi(lines(["Every day eventually", "becomes night,"]), lines(["كل يوم في الآخر", "بيبقى ليل،"])) + "</h3></div>");
    m.push('<div class="jr-tx" data-r="t4" style="padding-bottom:10vh"><h3 class="jr-big night" style="margin:0;font-weight:500">' +
      bi(lines(["but some people make", "every moment feel", "like sunshine."]), lines(["بس فيه ناس بتخلّي", "كل لحظة زي", "ضوء الشمس."])) + "</h3></div>");
    m.push('<div class="jr-tx" data-r="t5" style="padding-top:10vh">' +
      '<p class="jr-k" data-r="k5" style="color:#E6D8EE">' + bi("Happy Birthday", "كل سنة وإنتي طيبة", "jr-k") + "</p>" +
      '<h2 style="margin:0;font-weight:400"><span class="jr-en"><span class="ln"><span class="jr-dr">Dr. Remas</span></span></span>' +
      '<span class="jr-ar" dir="rtl" lang="ar"><span class="ln"><span class="jr-dr">دكتورة ريماس</span></span></span></h2>' +
      ecg("ecg5") + '<p class="jr-fine" data-r="fine5">' + bi("Wishing you a year full of joy and success.", "بتمنّالك سنة كلها فرحة ونجاح.") + "</p></div>");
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
    gr.addColorStop(0.25, "rgba(" + r + "," + g + "," + b + ",.5)");
    gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return c;
  }
  /* wide, soft beams of light (never spiky) */
  function raysGradient(seed) {
    var r = rng(seed), a = 0, st = [];
    while (true) {
      var w = 5 + r() * 9, gap = 8 + r() * 22, al = (0.05 + r() * 0.11).toFixed(3);
      if (a + w + gap > 350) break;
      st.push("rgba(255,240,214,0) " + a.toFixed(1) + "deg", "rgba(255,240,214," + al + ") " + (a + w * 0.5).toFixed(1) + "deg", "rgba(255,240,214,0) " + (a + w).toFixed(1) + "deg");
      a += w + gap;
    }
    return "conic-gradient(from 0deg," + st.join(",") + ",rgba(255,240,214,0) 360deg)";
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
    ["sky", "mw", "neb", "stars", "glow", "rays", "sun", "moon", "clouds", "far", "mid", "river", "water", "mist", "nearL", "nearR", "fx", "leak", "vig",
      "t1", "k1", "ecg1", "sub1", "gl", "t3", "t4", "t5", "k5", "ecg5", "fine5", "hud", "time", "phase", "hint"].forEach(function (n) { E[n] = q(n); });
    E.mem = PHOTOS.map(function (_, i) { return q("m" + i); });
    var sunH1 = E.sun.querySelector(".s-h1"), sunH2 = E.sun.querySelector(".s-h2"), sunD2 = E.sun.querySelector(".s-d2");
    var moonHalo = E.moon.querySelector(".m-halo"), moonWarm = E.moon.querySelector(".m-warm");

    drawMoon(E.moon.querySelector(".m-disc"));
    E.far.innerHTML = farSVG(); E.mid.innerHTML = midSVG();
    E.nearL.innerHTML = bankSVG(0); E.nearR.innerHTML = bankSVG(1); E.nearR.firstChild.style.transform = "scaleX(-1)";
    E.rays.style.backgroundImage = raysGradient(3);

    var S = {
      W: 0, H: 0, hy: 0, rx: 0, ry: 0, D: 0, Dm: 0, mobile: window.innerWidth < 720, dpr: 1,
      p: 0, vec: new Array(DIM), sx: 0, sy: 0, mx: 0, my: 0, moonVis: 0, dark: 0, fw: 0, active: false, fc: 0, acc: 0,
      starsOn: false, fxOn: false, fwTimer: 0.6, bursts: [], ss: null, lastPaint: -1, lastTime: "", lastPhase: -1,
      lightSun: 0, lightMoon: 0, sunCol: "#FFE9C4", dustAmt: 0, wishAmt: 0, bokAmt: 0
    };
    var sctx = E.stars.getContext("2d"), fctx = E.fx.getContext("2d"), wctx = E.water.getContext("2d"), skyctx = E.sky.getContext("2d");
    var glowSpr = sprite(255, 255, 255), sprWarm = sprite(255, 232, 200), sprGold = sprite(255, 224, 160), sprLilac = sprite(214, 196, 246), sprRose = sprite(255, 190, 190);
    var i;

    /* stars: fine, scattered, a few that sparkle */
    var nStars = S.mobile ? 800 : 1900, sr = rng(2024), stars = [[], [], []];
    for (i = 0; i < nStars; i++) {
      var b = Math.pow(sr(), 5), ct = sr();
      stars[ct < 0.14 ? 1 : ct < 0.26 ? 2 : 0].push({
        x: sr(), y: sr(), r: 0.4 + b * 1.4 + sr() * 0.25, th: clamp(0.85 * Math.pow(1 - b, 2.2) * (0.35 + 0.65 * sr()) + 0.1 * sr(), 0, 0.98),
        sp: 1.2 + sr() * 2.6, ph: sr() * 6.28, amp: sr() < 0.18 ? 0.5 : 0.22, spark: b > 0.55
      });
    }
    /* gold dust, rising wishes, soft bokeh */
    var dust = [], wish = [], bok = [], mr = rng(808), nd = S.mobile ? 34 : 64, nw = S.mobile ? 12 : 22, nb = S.mobile ? 7 : 12;
    for (i = 0; i < nd; i++) dust.push({ x: mr(), y: mr(), vy: 4 + mr() * 9, sp: 0.4 + mr() * 1.1, ph: mr() * 6.28, r: 1 + mr() * 1.8, a: 0.4 + mr() * 0.6, c: mr() < 0.6 ? 0 : 1 });
    for (i = 0; i < nw; i++) wish.push({ x: mr(), y: 0.55 + mr() * 0.45, vy: 12 + mr() * 18, sp: 0.5 + mr(), ph: mr() * 6.28, r: 2 + mr() * 2.6, a: 0.45 + mr() * 0.55, c: mr() < 0.5 ? 0 : 2 });
    for (i = 0; i < nb; i++) bok.push({ x: mr(), y: 0.1 + mr() * 0.7, r: 22 + mr() * 54, a: 0.07 + mr() * 0.12, vx: (mr() - 0.5) * 6, ph: mr() * 6.28 });

    /* clouds: a few soft cumulus, mostly long wisps, all in the site's lilac light */
    var masks = [cloudMask(5, false), cloudMask(12, false), cloudMask(41, true), cloudMask(8, true), cloudMask(21, true)];
    var CL = [
      { k: 0, m: 0, w: 0.30, y: 0.15, sp: 4, par: 0.25, x: 0.10 }, { k: 1, m: 2, w: 0.55, y: 0.3, sp: 3, par: 0.35, x: 0.58 },
      { k: 1, m: 3, w: 0.7, y: 0.45, sp: 2.2, par: 0.20, x: 0.28 }, { k: 0, m: 1, w: 0.24, y: 0.08, sp: 5, par: 0.45, x: 0.86 },
      { k: 1, m: 4, w: 0.6, y: 0.53, sp: 2.6, par: 0.30, x: 0.72 }, { k: 1, m: 2, w: 0.5, y: 0.22, sp: 3.4, par: 0.40, x: 0.38 },
      { k: 1, m: 3, w: 0.62, y: 0.38, sp: 2.4, par: 0.22, x: 0.05 }, { k: 0, m: 1, w: 0.2, y: 0.28, sp: 5.5, par: 0.5, x: 0.92 }
    ].slice(0, S.mobile ? 6 : 8);
    CL.forEach(function (c) {
      var el = document.createElement("div");
      el.className = "jr-l jr-cloud";
      el.style.webkitMaskImage = el.style.maskImage = "url(" + masks[c.m] + ")";
      E.clouds.appendChild(el); c.el = el; c.cx = 0; c.cw = 0;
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
      S.W = w; S.H = h; S.mobile = w < 720; S.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      S.hy = Math.round(h * 0.655);
      S.rx = w * (S.mobile ? 0.36 : 0.34); S.ry = h * 0.5;
      S.D = Math.round(clamp(Math.min(w, h) * 0.15, 80, 190));
      S.Dm = Math.round(clamp(Math.min(w, h) * 0.16, 76, 180));
      S.phi0 = 108 * RAD; S.phi1 = Math.asin(-(S.D * 0.5 * 1.3 * 1.12) / S.ry);
      sizeCanvas(E.stars, sctx, w, h); sizeCanvas(E.fx, fctx, w, h);
      sizeCanvas(E.water, wctx, w, h - S.hy);
      E.mw.width = Math.round(w / 2); E.mw.height = Math.round(h / 2); drawMilkyWay(E.mw);
      box(E.sun, 0, 0, S.D, S.D); box(E.moon, 0, 0, S.Dm, S.Dm);
      var gw = w * 1.7, gh = h * 0.85; box(E.glow, 0, 0, gw, gh); S.gw = gw; S.gh = gh;
      var rs = Math.max(w, h) * 1.3; box(E.rays, 0, 0, rs, rs); S.rs = rs;
      var fh = h * 0.2; box(E.far, 0, S.hy - fh + 2, w, fh);
      var mh = h * 0.1; box(E.mid, 0, S.hy - mh + 2, w, mh);
      box(E.river, 0, S.hy, w, h - S.hy);
      box(E.mist, 0, S.hy - h * 0.07, w, h * 0.16);
      var lh = clamp(Math.min(h * 0.62, w * (w < 720 ? 0.78 : 0.95)), 220, 560); box(E.nearL, -w * 0.02, h - lh, lh * 0.885, lh);
      var rh = lh * 0.78; box(E.nearR, w - rh * 0.885 + w * 0.02, h - rh, rh * 0.885, rh);
      CL.forEach(function (c) {
        c.cw = c.w * w * (S.mobile ? 1.7 : 1); var ar = c.k ? 0.208 : 0.449;
        c.el.style.width = c.cw + "px"; c.el.style.height = c.cw * ar + "px"; c.ty = c.y * h;
      });
      /* memory polaroids */
      var cardW = [0.32, 0.32, 0.2, 0.2], mob = [0.62, 0.62, 0.46, 0.46];
      var pos = S.mobile ? [[0.34, 0.5], [0.4, 0.52], [0.33, 0.5], [0.38, 0.48]] : [[0.2, 0.43], [0.46, 0.58], [0.2, 0.46], [0.45, 0.45]];
      var asp = [0.75, 0.75, 1.33, 1.33];
      E.mem.forEach(function (el, k) {
        var wd = S.mobile ? w * mob[k] : Math.min(w * cardW[k], k < 2 ? 420 : 280), phh = (wd - 20) * asp[k];
        el.style.width = wd + "px";
        el.querySelector(".jr-ph").style.height = phh + "px";
        if (!reduce) { el.style.left = (w * pos[k][0] - wd / 2) + "px"; el.style.top = (h * pos[k][1] - (phh + 62) / 2) + "px"; }
      });
      S.rot = [-2.4, 2.2, -1.8, 2.6];
    }

    /* ----------------------------------------------------- the render
       Everything that depends on the time of day is computed here from
       a single number, p (0..1), which the master timeline owns. */
    function render(p) {
      S.p = p;
      var vec = samplePalette(p, S.vec), W = S.W, H = S.H, hy = S.hy, st = stage.style;
      var far = pc(vec, "far"), mid = pc(vec, "mid"), mist = pc(vec, "mist");
      st.setProperty("--jr-far", css(far)); st.setProperty("--jr-farB", css(mixc(far, mist, 0.62)));
      st.setProperty("--jr-mid", css(mid)); st.setProperty("--jr-midB", css(mixc(mid, mist, 0.5)));
      st.setProperty("--jr-near", css(pc(vec, "near"))); st.setProperty("--jr-rim", css(pc(vec, "rim")));
      st.setProperty("--jr-rl", clamp(pv(vec, "rl"), 0, 1).toFixed(3)); st.setProperty("--jr-rr", clamp(pv(vec, "rr"), 0, 1).toFixed(3));

      var g = skyctx.createLinearGradient(0, 0, 0, 256), hz = hy / H;
      g.addColorStop(0, css(pc(vec, "s0"))); g.addColorStop(0.18 * hz / 0.635, css(pc(vec, "s1"))); g.addColorStop(0.38 * hz / 0.635, css(pc(vec, "s2")));
      g.addColorStop(0.54 * hz / 0.635, css(pc(vec, "s3"))); g.addColorStop(hz, css(pc(vec, "s4"))); g.addColorStop(1, css(pc(vec, "s4")));
      skyctx.fillStyle = g; skyctx.fillRect(0, 0, 4, 256);

      /* the sun travels one arc across the sky */
      var u = clamp(p / 0.64, 0, 1), phi = lerp(S.phi0, S.phi1, u);
      var sx = W * 0.5 + S.rx * Math.cos(phi), sy = hy - S.ry * Math.sin(phi);
      S.sx = sx; S.sy = sy;
      var sc = 1 + 0.3 * sstep(0.26, 0.5, p), red = sstep(0.3, 0.5, p), halo = 1 - sstep(0.55, 0.64, p);
      E.sun.style.transform = "translate3d(" + (sx - S.D / 2).toFixed(1) + "px," + (sy - S.D / 2).toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
      E.sun.style.visibility = p > 0.7 ? "hidden" : "visible";
      sunH1.style.opacity = ((1 - red) * halo).toFixed(3); sunH2.style.opacity = (red * halo).toFixed(3); sunD2.style.opacity = (red * 0.7).toFixed(3);
      S.lightSun = 1 - sstep(0.5, 0.62, p);
      S.sunCol = css(mixc([255, 233, 196], [255, 176, 150], red));

      E.glow.style.setProperty("--glc", css(pc(vec, "glow")));
      E.glow.style.transform = "translate3d(" + (sx - S.gw / 2).toFixed(1) + "px," + (hy - S.gh).toFixed(1) + "px,0)";
      E.glow.style.opacity = clamp(pv(vec, "ga"), 0, 1).toFixed(3);

      var rayA = (0.7 * (1 - sstep(0.34, 0.5, p)) + 0.5 * sstep(0.34, 0.5, p)) * (1 - sstep(0.5, 0.6, p));
      E.rays.style.opacity = rayA.toFixed(3);
      E.rays.style.transform = "translate3d(" + (sx - S.rs / 2).toFixed(1) + "px," + (sy - S.rs / 2).toFixed(1) + "px,0) rotate(" + (p * 40).toFixed(2) + "deg)";
      E.leak.style.opacity = (sstep(0.3, 0.46, p) * (1 - sstep(0.5, 0.62, p)) * 0.8).toFixed(3);

      /* the moon rises behind the far ridge only after the sun has gone */
      var mm = seg(0.62, 0.9, p), e = 1 - Math.pow(1 - mm, 3);
      var x0 = W * 0.13, xf = W * (S.mobile ? 0.3 : 0.27), y0 = H * 0.66, yf = H * (S.mobile ? 0.2 : 0.23);
      var mx = lerp(x0, xf, e), my = lerp(y0, yf, e), ms = lerp(1.2, 1, sstep(0.66, 0.88, p));
      S.mx = mx; S.my = my; S.moonVis = sstep(0.62, 0.7, p);
      E.moon.style.transform = "translate3d(" + (mx - S.Dm / 2).toFixed(1) + "px," + (my - S.Dm / 2).toFixed(1) + "px,0) scale(" + ms.toFixed(3) + ")";
      E.moon.style.opacity = sstep(0.6, 0.64, p).toFixed(3); E.moon.style.visibility = p < 0.6 ? "hidden" : "visible";
      moonWarm.style.opacity = (0.7 * (1 - sstep(0.66, 0.86, p))).toFixed(3);
      moonHalo.style.opacity = lerp(0.25, 1, sstep(0.66, 0.9, p)).toFixed(3);
      S.lightMoon = sstep(0.7, 0.86, p);

      S.dark = sstep(0.58, 0.86, p); S.fw = sstep(0.9, 0.95, p);
      E.mw.style.opacity = (sstep(0.74, 0.92, p) * 0.9).toFixed(3);
      E.neb.style.opacity = (sstep(0.72, 0.94, p)).toFixed(3);
      S.dustAmt = lerp(0.5, 0.75, sstep(0.2, 0.5, p)) * (1 + 0.3 * sstep(0.7, 0.9, p));
      S.wishAmt = sstep(0.74, 0.92, p); S.bokAmt = sstep(0.24, 0.42, p) * (1 - sstep(0.54, 0.66, p));

      var cT = css(pc(vec, "cT")), cB = css(pc(vec, "cB")), warm = pc(vec, "glow"), near = (0.12 + 0.6 * sstep(0.3, 0.5, p)) * (1 - sstep(0.56, 0.68, p)), ca = clamp(pv(vec, "ca"), 0, 1);
      var paint = Math.abs(p - S.lastPaint) > 0.0015 || S.lastPaint < 0;
      CL.forEach(function (c) {
        c.el.style.opacity = (ca * (c.k ? 0.9 : 1)).toFixed(3);
        if (paint) {
          var lx = clamp(50 + (sx - c.cx - c.cw / 2) / c.cw * 100, -40, 140);
          c.el.style.backgroundImage = "radial-gradient(ellipse 75% 85% at " + lx.toFixed(0) + "% 112%," + css(warm, near.toFixed(2)) + " 0%," + css(warm, 0) + " 100%),linear-gradient(180deg," + cT + " 0%," + cB + " 100%)";
        }
      });
      if (paint) {
        var mt = clamp(pv(vec, "mt"), 0, 1);
        E.mist.style.backgroundImage = "linear-gradient(180deg," + css(mist, 0) + " 0%," + css(mist, (mt * 0.9).toFixed(2)) + " 44%," + css(mist, (mt * 0.25).toFixed(2)) + " 72%," + css(mist, 0) + " 100%)";
        E.river.style.backgroundImage = "linear-gradient(180deg," + css(pc(vec, "riverT")) + " 0%," + css(pc(vec, "riverB")) + " 100%)";
        S.lastPaint = p;
      }
      E.vig.style.opacity = clamp(pv(vec, "vg") * 1.5, 0, 1).toFixed(3);
      E.mid.style.transform = "translate3d(" + (-W * 0.012 * p).toFixed(1) + "px," + (H * 0.006 * p).toFixed(1) + "px,0) scale(1.03)";

      var ar = document.documentElement.lang === "ar", h = hourAt(p) % 24, hh = Math.floor(h), mi = Math.floor((h - hh) * 60);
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
      var W = S.W, H = S.H, p = S.p, mob = S.mobile ? 0.7 : 1;
      CL.forEach(function (c) {
        var span = W + c.cw * 1.4, x = ((c.x * W + t * c.sp * mob - p * c.par * W * 0.35) % span + span) % span - c.cw * 0.7;
        c.cx = x;
        c.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + (c.ty).toFixed(1) + "px,0)";
      });
      /* foreground branches drift with the camera and sway in a breath of wind */
      E.nearL.style.transform = "translate3d(" + (-W * 0.03 * p).toFixed(1) + "px," + (H * 0.03 * p).toFixed(1) + "px,0) scale(1.03) rotate(" + (Math.sin(t * 0.45) * 0.55).toFixed(3) + "deg)";
      E.nearR.style.transform = "translate3d(" + (W * 0.03 * p).toFixed(1) + "px," + (H * 0.03 * p).toFixed(1) + "px,0) scale(1.03) rotate(" + (Math.sin(t * 0.4 + 1.3) * -0.55).toFixed(3) + "deg)";
    }
    function sparkle(c, x, y, len, a) {
      c.globalAlpha = a; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(x - len, y); c.lineTo(x + len, y); c.moveTo(x, y - len); c.lineTo(x, y + len); c.stroke();
    }
    function drawStars(t, dt) {
      var c = sctx, W = S.W, H = S.H, hy = S.hy, dark = S.dark, fw = S.fw;
      if (dark <= 0.001 && fw <= 0.001) { if (S.starsOn) { c.clearRect(0, 0, W, H); S.starsOn = false; S.bursts.length = 0; } return; }
      S.starsOn = true;
      c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H);
      var cols = ["#FFFFFF", "#D8D0FF", "#FFE6C8"], ci, n, s, vis, x, y, ext, a, tw, dx, dy, d2, rr = S.Dm * S.Dm * 10;
      for (ci = 0; ci < 3; ci++) {
        c.fillStyle = cols[ci]; c.strokeStyle = cols[ci];
        for (n = stars[ci], i = 0; i < n.length; i++) {
          s = n[i]; vis = (dark - s.th) / 0.14; if (vis <= 0) continue; if (vis > 1) vis = 1;
          x = s.x * W; y = s.y * hy;
          ext = 1 - sstep(0.7, 1, s.y) * 0.85; ext *= 1 - (1 - dark) * sstep(0.45, 0.95, s.y) * 0.9;
          tw = 0.78 + s.amp * Math.sin(t * s.sp + s.ph) - (s.amp * 0.5);
          a = vis * ext * tw;
          if (S.moonVis > 0.02) { dx = x - S.mx; dy = y - S.my; d2 = dx * dx + dy * dy; if (d2 < rr) a *= 1 - S.moonVis * 0.9 * (1 - d2 / rr); }
          if (a < 0.02) continue;
          c.globalAlpha = a > 1 ? 1 : a;
          if (s.r < 1.1) c.fillRect(x - s.r, y - s.r, s.r * 2, s.r * 2);
          else {
            c.beginPath(); c.arc(x, y, s.r, 0, 6.2832); c.fill();
            if (s.r > 1.3) { c.globalAlpha = a * 0.35; var gsz = s.r * 8; c.drawImage(glowSpr, x - gsz / 2, y - gsz / 2, gsz, gsz); }
            if (s.spark && a > 0.5) sparkle(c, x, y, s.r * (3.5 + 1.5 * Math.sin(t * s.sp + s.ph)), a * 0.55);
          }
        }
      }
      if (dark > 0.95 && S.p < 0.975 && !S.ss && Math.random() < dt * 0.08) {
        var dir = Math.random() < 0.5 ? 1 : -1;
        S.ss = { x: W * (0.45 + Math.random() * 0.45), y: H * (0.08 + Math.random() * 0.2), vx: -dir * W * 0.5, vy: H * 0.2, life: 0 };
      }
      if (S.ss) {
        var o = S.ss; o.life += dt; o.x += o.vx * dt; o.y += o.vy * dt;
        var al = Math.sin(clamp(o.life / 0.9, 0, 1) * Math.PI);
        var gr = c.createLinearGradient(o.x, o.y, o.x - o.vx * 0.12, o.y - o.vy * 0.12);
        gr.addColorStop(0, "rgba(255,244,224," + (al * 0.9).toFixed(2) + ")"); gr.addColorStop(1, "rgba(255,244,224,0)");
        c.globalAlpha = 1; c.strokeStyle = gr; c.lineWidth = 1.3; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - o.vx * 0.12, o.y - o.vy * 0.12); c.stroke();
        if (o.life > 0.9) S.ss = null;
      }
      /* the finale: slow, delicate bursts of gold and lilac light */
      if (fw > 0.02) {
        S.fwTimer -= dt;
        if (S.fwTimer <= 0 && S.bursts.length < 2) {
          var pal = [["246,230,190", "240,200,140"], ["214,196,246", "236,214,250"], ["250,196,206", "255,226,200"]][Math.floor(Math.random() * 3)];
          var left = Math.random() < 0.5, bxp = left ? 0.1 + Math.random() * 0.24 : 0.66 + Math.random() * 0.24, cnt = S.mobile ? 44 : 70, sc = Math.min(1, W / 900) * 0.7 + 0.4, parts = [];
          for (i = 0; i < cnt; i++) { var ang = (i / cnt) * 6.2832 + Math.random() * 0.12, spd = (60 + Math.random() * 62) * sc; parts.push({ vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, x: 0, y: 0, c: i % 3 ? pal[0] : pal[1] }); }
          S.bursts.push({ x: W * bxp, y: H * (0.14 + Math.random() * 0.24), age: 0, life: 3, p: parts });
          S.fwTimer = 2.4 + Math.random() * 1.8;
        }
      } else S.bursts.length = 0;
      c.globalCompositeOperation = "lighter";
      for (i = S.bursts.length - 1; i >= 0; i--) {
        var bu = S.bursts[i]; bu.age += dt;
        if (bu.age > bu.life) { S.bursts.splice(i, 1); continue; }
        var k = bu.age / bu.life, fade = Math.pow(1 - k, 1.4) * clamp(fw * 1.6, 0, 1);
        if (bu.age < 0.16) { c.globalAlpha = (1 - bu.age / 0.16) * 0.3 * fw; c.drawImage(glowSpr, bu.x - 50, bu.y - 50, 100, 100); }
        for (var pi = 0; pi < bu.p.length; pi++) {
          var pt = bu.p[pi], ox = pt.x, oy = pt.y;
          pt.vx *= 1 - 1.5 * dt; pt.vy = pt.vy * (1 - 1.5 * dt) + 20 * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
          var flick = k > 0.55 ? 0.35 + 0.65 * Math.abs(Math.sin(bu.age * 22 + pi * 1.7)) : 0.85;
          c.globalAlpha = fade * 0.4 * flick; c.strokeStyle = "rgb(" + pt.c + ")"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(bu.x + ox, bu.y + oy); c.lineTo(bu.x + pt.x, bu.y + pt.y); c.stroke();
          c.globalAlpha = fade * flick * 0.9; c.drawImage(glowSpr, bu.x + pt.x - 3, bu.y + pt.y - 3, 6, 6);
        }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    function drawWater(t) {
      var c = wctx, W = S.W, RH = S.H - S.hy, srcs = [];
      if (S.lightSun > 0.01) srcs.push({ x: S.sx, I: S.lightSun * 0.85, col: S.sunCol, sp: 1 });
      if (S.lightMoon > 0.01) srcs.push({ x: S.mx, I: S.lightMoon * 0.7, col: "rgb(230,218,246)", sp: 0.8 });
      c.clearRect(0, 0, W, RH);
      if (!srcs.length) return;
      srcs.forEach(function (s, si) {
        var spread = W * 0.055 * s.sp, gr = c.createLinearGradient(s.x - spread, 0, s.x + spread, 0);
        gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, s.col); gr.addColorStop(1, "rgba(255,255,255,0)");
        c.globalAlpha = s.I * 0.2; c.fillStyle = gr; c.fillRect(s.x - spread, 0, spread * 2, RH * 0.9);
        c.fillStyle = s.col;
        for (var y = 2; y < RH; y += 3) {
          var tt = y / RH, sp2 = (0.012 + 0.07 * tt) * W * s.sp;
          var f = 0.5 + 0.5 * Math.sin(y * 0.9 + t * 1.8 + si * 3) * Math.sin(y * 0.37 - t * 1.1);
          var len = sp2 * (0.2 + f * 1.0), off = Math.sin(y * 0.21 + t * 0.6) * sp2 * 0.3;
          c.globalAlpha = clamp(s.I * (0.85 - 0.55 * tt) * (0.2 + f * 0.85), 0, 1);
          c.fillRect(s.x + off - len / 2, y, len, 1.2 + tt * 1.2);
        }
      });
      c.globalAlpha = 1;
    }
    function drawFx(t, dt) {
      var c = fctx, W = S.W, H = S.H, dAmt = S.dustAmt, wAmt = S.wishAmt, bAmt = S.bokAmt;
      if (dAmt < 0.01 && wAmt < 0.01 && bAmt < 0.01) { if (S.fxOn) { c.clearRect(0, 0, W, H); S.fxOn = false; } return; }
      S.fxOn = true; c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
      var night = S.p > 0.72, k, m, x, y, a, sz, spr;
      /* soft bokeh in the golden light */
      if (bAmt > 0.01) for (k = 0; k < bok.length; k++) {
        m = bok[k]; x = ((m.x * W + t * m.vx) % W + W) % W; y = m.y * H + Math.sin(t * 0.3 + m.ph) * 8;
        c.globalAlpha = bAmt * m.a * (0.7 + 0.3 * Math.sin(t * 0.6 + m.ph)); sz = m.r * 2;
        c.drawImage(sprWarm, x - sz / 2, y - sz / 2, sz, sz);
      }
      /* gold dust, always drifting upward in the light */
      for (k = 0; k < dust.length; k++) {
        m = dust[k];
        m.y -= m.vy * dt / H; if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); }
        x = m.x * W + Math.sin(t * m.sp + m.ph) * 14; y = m.y * H;
        a = dAmt * m.a * (0.5 + 0.5 * Math.sin(t * m.sp * 1.3 + m.ph));
        if (a < 0.02) continue;
        spr = night ? (m.c ? sprLilac : sprGold) : (m.c ? sprGold : sprWarm); sz = m.r * 5;
        c.globalAlpha = clamp(a, 0, 1); c.drawImage(spr, x - sz / 2, y - sz / 2, sz, sz);
      }
      /* wishes: warm lights rising from the water into the night */
      if (wAmt > 0.01) for (k = 0; k < wish.length; k++) {
        m = wish[k];
        m.y -= m.vy * dt / H; if (m.y < 0.08) { m.y = 1.02; m.x = Math.random(); }
        x = m.x * W + Math.sin(t * m.sp + m.ph) * 26; y = m.y * H;
        var life = Math.sin(clamp((1.02 - m.y) / 0.94, 0, 1) * Math.PI);
        a = wAmt * m.a * life * (0.65 + 0.35 * Math.sin(t * m.sp * 2.2 + m.ph));
        if (a < 0.02) continue;
        spr = m.c === 0 ? sprGold : sprRose; sz = m.r * 7;
        c.globalAlpha = clamp(a, 0, 1); c.drawImage(spr, x - sz / 2, y - sz / 2, sz, sz);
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
    var ctx, intro, master = null, onRefreshInit, onRefresh, ro;
    measure();
    if (reduce) {
      render(0.86);
      S.dark = 1; S.fw = 0; S.dustAmt = 0.5; S.wishAmt = 1; S.bokAmt = 0; S.lightMoon = 1; S.lightSun = 0; S.moonVis = 1;
      CL.forEach(function (c, n) { c.cx = (n / CL.length) * S.W; c.el.style.transform = "translate3d(" + c.cx + "px," + c.ty + "px,0)"; });
      drawStars(0, 0); drawWater(0); drawFx(0, 0.0001);
    } else {
      ctx = G.context(function () {
        var tl = G.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage, start: "top top", pin: true, anticipatePin: 1, invalidateOnRefresh: true, id: "journey",
            end: function () { return "+=" + Math.round(stage.offsetHeight * (S.mobile ? 5.4 : 6.2)); },
            scrub: (window.matchMedia && matchMedia("(pointer:coarse)").matches) ? 0.5 : 0.9
          }
        });
        master = tl;
        var P = { v: 0 };
        tl.to(P, { v: 1, duration: 100, onUpdate: function () { render(P.v); } }, 0);

        function block(el, inA, inB, outA, outB) {
          var ln = el.querySelectorAll(".ln>span");
          G.set(el, { autoAlpha: 0 });
          tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: (inB - inA) * 40 }, inA * 100);
          tl.fromTo(ln, { yPercent: 112 }, { yPercent: 0, duration: (inB - inA) * 100, ease: "power3.out", stagger: (inB - inA) * 20 }, inA * 100);
          tl.to(el, { autoAlpha: 0, yPercent: -7, duration: (outB - outA) * 100, ease: "power1.in" }, outA * 100);
        }
        G.set(E.t1.querySelectorAll(".ln>span"), { yPercent: 112 }); G.set([E.k1, E.sub1, E.ecg1], { autoAlpha: 0, y: 14 });
        intro = G.timeline({ paused: true })
          .to(E.k1, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, 0)
          .to(E.t1.querySelectorAll(".jr-hb"), { yPercent: 0, duration: 1.5, ease: "power3.out" }, 0.2)
          .to(E.t1.querySelectorAll(".jr-nm"), { yPercent: 0, duration: 1.9, ease: "power3.out" }, 0.5)
          .to(E.ecg1, { autoAlpha: 0.8, y: 0, duration: 1.2, ease: "power2.out" }, 1.2)
          .to(E.sub1, { autoAlpha: 1, y: 0, duration: 1.4, ease: "power2.out" }, 1.4);
        ST.create({ trigger: stage, start: "top 62%", onEnter: function () { intro.play(); }, onLeaveBack: function () { intro.reverse(); } });
        tl.to(E.t1, { autoAlpha: 0, yPercent: -8, duration: 6, ease: "power1.in" }, 8);
        block(E.gl, 0.16, 0.2, 0.27, 0.31);

        var win = [[0.25, 0.31, 0.38, 0.43], [0.33, 0.39, 0.45, 0.5], [0.4, 0.45, 0.51, 0.55], [0.47, 0.52, 0.57, 0.6]];
        E.mem.forEach(function (el, k) {
          var w = win[k], ph = el.querySelector(".jr-ph"), img = el.querySelector("img"), capln = el.querySelectorAll(".jr-cap .ln>span");
          G.set(el, { autoAlpha: 0 });
          tl.fromTo(el, { autoAlpha: 0, yPercent: 14, scale: 0.95, rotate: S.rot[k] * 1.8 }, { autoAlpha: 1, yPercent: 0, scale: 1, rotate: S.rot[k], duration: (w[1] - w[0]) * 100, ease: "power2.out" }, w[0] * 100);
          tl.fromTo(ph, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: (w[1] - w[0]) * 90, ease: "power3.out" }, w[0] * 100);
          tl.fromTo(img, { scale: 1.2 }, { scale: 1.03, duration: (w[3] - w[0]) * 100 }, w[0] * 100);
          tl.fromTo(capln, { yPercent: 115 }, { yPercent: 0, duration: (w[1] - w[0]) * 60, ease: "power3.out" }, (w[0] + (w[1] - w[0]) * 0.5) * 100);
          tl.to(el, { y: function () { return -S.H * 0.06; }, duration: (w[3] - w[1]) * 100 }, w[1] * 100);
          tl.to(el, { autoAlpha: 0, yPercent: -9, scale: 1.02, duration: (w[3] - w[2]) * 100, ease: "power1.in" }, w[2] * 100);
        });

        block(E.t3, 0.62, 0.68, 0.74, 0.785);
        block(E.t4, 0.77, 0.83, 0.875, 0.915);
        var ln5 = E.t5.querySelectorAll(".jr-dr");
        G.set(E.t5, { autoAlpha: 0 }); G.set([E.k5, E.fine5, E.ecg5], { autoAlpha: 0, y: 12 });
        tl.fromTo(E.t5, { autoAlpha: 0 }, { autoAlpha: 1, duration: 3 }, 88);
        tl.to(E.k5, { autoAlpha: 1, y: 0, duration: 4, ease: "power2.out" }, 88);
        tl.fromTo(ln5, { yPercent: 112 }, { yPercent: 0, duration: 6, ease: "power3.out" }, 89.5);
        tl.to(E.ecg5, { autoAlpha: 0.8, y: 0, duration: 3, ease: "power2.out" }, 93);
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
        if (Math.abs(world.clientWidth - lw) > 1 || Math.abs(world.clientHeight - lh) > 1) { lw = world.clientWidth; lh = world.clientHeight; measure(); render(S.p); if (reduce) { drawStars(0, 0); drawWater(0); drawFx(0, 0.0001); } }
      });
      ro.observe(world);
    }
    var warmT = setTimeout(function () { PHOTOS.forEach(function (ph) { var im = new Image(); im.src = ph.src; }); }, 1800);

    inst = {
      section: section, S: S, tl: master,
      destroy: function () {
        clearTimeout(warmT);
        if (ro) ro.disconnect();
        if (!reduce) { G.ticker.remove(tick); ST.removeEventListener("refreshInit", onRefreshInit); ST.removeEventListener("refresh", onRefresh); }
        if (intro) intro.kill();
        if (ctx) ctx.revert();
        section.innerHTML = ""; section.classList.remove("jr-rm");
      }
    };
  }

  function unmount() { if (inst) { var i = inst; inst = null; i.destroy(); } }

  window.REMA_JOURNEY = { mount: mount, unmount: unmount, version: "2.0", debug: function () { return inst; } };
})();
