/* "The sky you were born under": real stars, planets and Moon for her birth date. Set BIRTH_DATE in config.js. */
(function () {
  var CFG = window.REMA_CONFIG || {}, RAD = Math.PI / 180, LAT = 31.04, LON = 31.38;
  var D = (CFG.BIRTH_DATE || "2010-07-12").split("-").map(Number), HOUR = CFG.BIRTH_HOUR == null ? 21 : CFG.BIRTH_HOUR;
  var MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var PLN = { Venus: "Venus", Mars: "Mars", Jupiter: "Jupiter", Saturn: "Saturn" };
  var CN = { Ori: "الجبّار", UMa: "الدب الأكبر", UMi: "الدب الأصغر", Cas: "ذات الكرسي", Cyg: "الدجاجة", Lyr: "القيثارة", Sco: "العقرب", Leo: "الأسد", Tau: "الثور", Gem: "التوأمان", Aql: "النسر الطائر", Peg: "الفرس الأعظم", And: "المرأة المسلسلة", Sgr: "القوس", CMa: "الكلب الأكبر", Aur: "ممسك الأعنّة", Boo: "العوّاء", Cep: "قيفاوس", Vir: "العذراء", Cnc: "السرطان", Psc: "الحوتان", Aqr: "الدلو", Cap: "الجدي", Lib: "الميزان", Per: "حامل رأس الغول" };
  var SN = { Sirius: "الشعرى اليمانية", Vega: "النسر الواقع", Altair: "النسر الطائر", Deneb: "ذنب الدجاجة", Betelgeuse: "إبط الجوزاء", Rigel: "رجل الجبّار", Arcturus: "السماك الرامح", Spica: "السماك الأعزل", Antares: "قلب العقرب", Aldebaran: "الدبران", Capella: "العيّوق", Regulus: "قلب الأسد", Procyon: "الشعرى الشامية", Canopus: "سهيل", Fomalhaut: "فم الحوت" };
  function ar(x) { return String(x).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  var PL = { Venus: ["#FFF1C9", 4.2], Jupiter: ["#FFF5DF", 4], Mars: ["#FF9E7A", 3.2], Saturn: ["#F1DFA8", 3.2] };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var A = null, css = document.createElement("style");
  css.textContent =
    "#sky .sk-h{font-family:'Aref Ruqaa',serif;font-weight:700;font-size:clamp(2.2rem,9vw,3.4rem);line-height:1.5;color:#E6D3A0;margin:0}" +
    "#sky .sk-d{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:1.25rem;color:rgba(251,246,236,.72);margin:.7rem 0 1.6rem}" +
    "#sky .sk-w{position:relative;width:min(94vw,540px);margin:0 auto}#sky canvas{display:block;width:100%;aspect-ratio:1;touch-action:pan-y;cursor:grab}" +
    "#sky .sk-c{font-family:'Lora',serif;font-size:.95rem;color:#C9B5D3;margin:.4rem 0 0;min-height:1.4em}" +
    "#sky .sk-t{max-width:26rem;margin:1.8rem auto 0;min-height:9.5rem;font-family:Lora,serif;font-size:1rem;line-height:1.7;color:rgba(251,246,236,.84)}" +
    "#sky .sk-t p{margin:.45rem 0;opacity:0;transform:translateY(10px);transition:opacity 1.2s,transform 1.2s}#sky .sk-t.on p{opacity:1;transform:none}" +
    "#sky .sk-t.on p:nth-child(2){transition-delay:.7s}#sky .sk-t.on p:nth-child(3){transition-delay:1.4s}#sky .sk-t.on p:nth-child(4){transition-delay:2.1s}" +
    "#sky .sk-t p:last-child{font-family:'Aref Ruqaa',serif;font-size:1.8rem;color:#E6D3A0;line-height:1.6;margin-top:1rem}" +
    "#sky .sk-f{font-family:Amiri,serif;font-size:1.1rem;color:rgba(230,211,160,.8);margin:1.1rem 0 0;transition:opacity .8s}";
  document.head.appendChild(css);

  function utc(off) { // birth night in Cairo local time -> UTC ms
    var t = Date.UTC(D[0], D[1] - 1, D[2], HOUR) - 72e5;
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hourCycle: "h23", hour: "numeric" }).formatToParts(new Date(t));
      var lh = +p.filter(function (x) { return x.type === "hour"; })[0].value, df = HOUR - lh;
      t += (df > 12 ? df - 24 : df < -12 ? df + 24 : df) * 36e5;
    } catch (e) { var m = D[1]; t -= (m > 4 && m < 10 ? 1 : 0) * 36e5; }
    return t + (off || 0) * 36e5;
  }
  function lst(ms) { var jd = ms / 864e5 + 2440587.5; return ((280.46061837 + 360.98564736629 * (jd - 2451545) + LON) % 360 + 360) % 360; }
  function altaz(ra, de, L) { // ra,de degrees
    var h = (L - ra) * RAD, d = de * RAD, la = LAT * RAD, sa = Math.sin(d) * Math.sin(la) + Math.cos(d) * Math.cos(la) * Math.cos(h);
    return [Math.asin(sa) / RAD, Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(la) - Math.cos(d) * Math.sin(la) * Math.cos(h)) / RAD];
  }
  function bodies(ms) {
    if (!A) return null;
    var t = A.MakeTime(new Date(ms)), ob = new A.Observer(LAT, LON, 10), o = { L: lst(ms) }, n;
    ["Moon", "Sun", "Venus", "Mars", "Jupiter", "Saturn"].forEach(function (b) {
      var e = A.Equator(b, t, ob, false, true), p = altaz(e.ra * 15, e.dec, o.L);
      o[b] = { alt: p[0], az: p[1] };
    });
    o.Moon.f = A.Illumination("Moon", t).phase_fraction; o.Moon.ang = A.MoonPhase(t);
    return o;
  }
  function nm(a) { return a.length < 2 ? a[0] || "" : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  function clock(off) {
    var h = HOUR + off, m = Math.round((h % 1) * 60), hh = Math.floor(h); if (m === 60) { m = 0; hh++; }
    var x = ((hh % 24) + 24) % 24, ap = x >= 12 ? "PM" : "AM", h12 = x % 12 || 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }
  function load(src, cb) { var s = document.createElement("script"); s.src = src; s.onload = function () { cb(0); }; s.onerror = function () { cb(1); }; document.head.appendChild(s); }

  function mount(el) {
    if (!el || el.__sky || !window.SKY_DATA) return; el.__sky = 1;
    el.style.cssText = "position:relative;overflow:hidden;padding:6rem 1rem 5rem;text-align:center;color:#FBF6EC;background:linear-gradient(180deg,#241C2A 0%,#130D1C 20%,#0D0815 72%,#241C2A 100%)";
    el.lang = "en"; el.innerHTML = '<h2 class="sk-h" dir="rtl" lang="ar">السماء يوم ميلادك</h2><p class="sk-d">' + D[2] + " " + MON[D[1] - 1] + " " + D[0] + " &middot; " + clock(0) + ' &middot; over Egypt</p><div class="sk-w"><canvas></canvas></div><p class="sk-c"></p><div class="sk-t"><p></p><p></p><p></p><p dir="rtl" lang="ar">كل ده كان مستنّي الدكتورة ريماس.</p></div><p class="sk-f" dir="rtl" lang="ar" style="opacity:0">اسحبي السما عشان ترجّعي الوقت، والمسي أي نجمة واطلبي أمنية</p>';
    var cv = el.querySelector("canvas"), cx = cv.getContext("2d"), clk = el.querySelector(".sk-c"), tx = el.querySelector(".sk-t"), foot = el.querySelector(".sk-f");
    var started = false, shots = [], ac = null, autoT = 0, S = 0, dpr = 1, user = 0, t0 = 0, vis = false, raf = 0, drag = null, moved = 0, tip = null, shoot = null, nextShoot = 0, dragged = 0;
    var sd = window.SKY_DATA, stars = sd.s, cons = [];
    Object.keys(sd.c).forEach(function (k) {
      var segs = []; sd.c[k].l.forEach(function (pl) { for (var i = 0; i < pl.length - 1; i++) segs.push([pl[i][0], pl[i][1], pl[i + 1][0], pl[i + 1][1]]); });
      cons.push({ id: k, n: sd.c[k].n, segs: segs });
    });
    var glow = document.createElement("canvas"); glow.width = glow.height = 64; var g = glow.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,248,230,1)"); gr.addColorStop(.2, "rgba(255,240,210,.45)"); gr.addColorStop(1, "rgba(255,240,210,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    function size() { var w = cv.clientWidth || 360; dpr = Math.min(2, window.devicePixelRatio || 1); S = w; cv.width = cv.height = Math.round(w * dpr); }
    function pos(alt, az, Rd) { var r = Rd * (90 - alt) / 90; return [S / 2 - r * Math.sin(az * RAD), S / 2 - r * Math.cos(az * RAD)]; }
    function facts() {
      var b = bodies(utc(0)), ps = tx.querySelectorAll("p"); if (!b) { ps[0].remove(); ps[1].remove(); ps[2].remove(); return; }
      var f = b.Moon.f, w = b.Moon.ang < 180, d = f < .03 ? "a hair-thin new Moon" : f < .4 ? (w ? "a young crescent Moon" : "a fading crescent Moon") : f < .6 ? "a half Moon" : f < .95 ? "a bright, nearly full Moon" : "a full Moon";
      ps[0].textContent = "The Moon was " + d + (b.Moon.alt < 0 ? ", already set." : ".");
      var up = ["Venus", "Mars", "Jupiter", "Saturn"].filter(function (k) { return b[k].alt > 5; });
      if (up.length) ps[1].textContent = "Shining above you: " + nm(up) + "."; else ps[1].remove();
      var oc = cons.filter(function (k) { return k.id === "Oph"; })[0], ov = 0; if (oc) oc.segs.forEach(function (sg) { if (altaz(sg[0], sg[1], b.L)[0] > 10) ov++; });
      if (oc && ov > oc.segs.length * .6) ps[2].textContent = "Ophiuchus, the Healer, the serpent-bearer who is medicine's own sign, was riding high."; else ps[2].remove();
    }
    function draw(now) {
      var t = now / 1e3, e = t0 ? now - t0 : 0, sp = reduce ? 1 : Math.min(1, e / 2400), lp = reduce ? 1 : Math.min(1, Math.max(0, (e - 1600) / 3800));
      var ease = 1 - Math.pow(1 - Math.min(1, reduce ? 1 : e / 4200), 3), off = user + (reduce ? 0 : 5 * (1 - ease)), ms = utc(off), L = lst(ms), Rd = S * .43, c = S / 2;
      clk.textContent = clock(user); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, S, S);
      cx.save(); cx.beginPath(); cx.arc(c, c, Rd, 0, 7); cx.clip();
      var bg = cx.createRadialGradient(c, c * .8, 0, c, c, Rd); bg.addColorStop(0, "#1D1531"); bg.addColorStop(1, "#0A0712"); cx.fillStyle = bg; cx.fillRect(0, 0, S, S);
      var hz = cx.createRadialGradient(c, c, Rd * .7, c, c, Rd); hz.addColorStop(0, "rgba(201,181,211,0)"); hz.addColorStop(1, "rgba(232,183,170,.2)"); cx.fillStyle = hz; cx.fillRect(0, 0, S, S);
      var hit = []; for (var i = 0; i < stars.length; i++) {
        var s = stars[i], q = altaz(s[0], s[1], L); if (q[0] < -1) continue;
        var al = Math.max(0, Math.min(1, (sp - (s[2] + 1.5) / 6.5 * .7) / .3)); if (al <= 0) continue;
        var p = pos(q[0], q[1], Rd), tw = reduce ? 1 : .8 + .2 * Math.sin(t * (1.3 + i % 5 * .4) + i), r = .45 + (4.7 - s[2]) * .4;
        cx.globalAlpha = al * tw * Math.min(1, .35 + (q[0] + 1) / 14);
        if (s[2] < 2.6) { var gs = r * 7; cx.drawImage(glow, p[0] - gs, p[1] - gs, gs * 2, gs * 2); }
        cx.fillStyle = i % 7 === 0 ? "#E6D3A0" : i % 5 === 0 ? "#DCCBEA" : "#FBF6EC"; cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fill();
        if (sd.n[i] && al > .5) hit.push([p, sd.n[i]]);
      }
      cx.globalAlpha = 1; cx.lineCap = "round"; cx.font = "italic " + Math.round(S * .036) + "px 'Cormorant Garamond',Amiri,serif"; cx.textAlign = "center";
      cons.forEach(function (k, ci) {
        var pr = Math.min(1, Math.max(0, (lp * (cons.length + 3) - ci) / 3)); if (pr <= 0) return;
        var oph = k.id === "Oph", n = k.segs.length * pr, sx = 0, sy = 0, cn = 0, tot = 0;
        cx.strokeStyle = oph ? "rgba(255,226,150,.8)" : "rgba(230,211,160,.34)"; cx.lineWidth = oph ? 1.4 : .9; cx.shadowColor = "rgba(255,220,140,.9)"; cx.shadowBlur = oph ? 8 : 0; cx.beginPath();
        k.segs.forEach(function (sg, j) {
          if (j >= n) return; var a = altaz(sg[0], sg[1], L), b = altaz(sg[2], sg[3], L); if (a[0] < 0 || b[0] < 0) return;
          var pa = pos(a[0], a[1], Rd), pb = pos(b[0], b[1], Rd), fr = Math.min(1, n - j);
          cx.moveTo(pa[0], pa[1]); cx.lineTo(pa[0] + (pb[0] - pa[0]) * fr, pa[1] + (pb[1] - pa[1]) * fr); sx += pa[0]; sy += pa[1]; cn++;
        });
        cx.stroke(); cx.shadowBlur = 0; k.vis = cn / k.segs.length;
        if (pr >= 1 && cn > k.segs.length * .6) { cx.fillStyle = oph ? "rgba(255,226,150,.95)" : "rgba(251,246,236,.55)"; cx.fillText(oph ? "Ophiuchus \u00b7 the Healer" : k.n, sx / cn, sy / cn - 6); }
      });
      var bd = bodies(ms);
      if (bd && sp > .6) {
        Object.keys(PL).forEach(function (k) {
          var o = bd[k]; if (o.alt < 0) return; var p = pos(o.alt, o.az, Rd), sz = PL[k][1] * S / 420;
          cx.globalAlpha = .9; cx.drawImage(glow, p[0] - sz * 6, p[1] - sz * 6, sz * 12, sz * 12); cx.globalAlpha = 1; cx.fillStyle = PL[k][0]; cx.beginPath(); cx.arc(p[0], p[1], sz, 0, 7); cx.fill();
          cx.fillStyle = "rgba(251,246,236,.8)"; cx.fillText(PLN[k], p[0], p[1] + sz * 4 + 12); hit.push([p, PLN[k]]);
        });
        var m = bd.Moon; if (m.alt > -1) {
          var p = pos(m.alt, m.az, Rd), su = pos(bd.Sun.alt, bd.Sun.az, Rd), r = S * .028, kk = 1 - 2 * m.f;
          cx.save(); cx.translate(p[0], p[1]); cx.globalAlpha = .55; cx.drawImage(glow, -r * 4, -r * 4, r * 8, r * 8); cx.globalAlpha = 1;
          cx.fillStyle = "rgba(251,246,236,.1)"; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.rotate(Math.atan2(su[1] - p[1], su[0] - p[0]));
          cx.fillStyle = "#FBF6EC"; cx.beginPath(); cx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); cx.ellipse(0, 0, Math.abs(kk) * r, r, 0, Math.PI / 2, Math.PI * 1.5, kk >= 0); cx.fill(); cx.restore();
          hit.push([p, "The Moon"]);
        }
      }
      cv.__hit = hit;
      if (!started) {
        var pu = .5 + .5 * Math.sin(t * 2.2), gz = S * (.07 + .02 * pu);
        cx.globalAlpha = .9; cx.drawImage(glow, c - gz * 2, c - gz * 2, gz * 4, gz * 4); cx.globalAlpha = 1; cx.fillStyle = "#FFF1C9"; cx.beginPath(); cx.arc(c, c, 3.4, 0, 7); cx.fill();
        cx.strokeStyle = "rgba(230,211,160," + (.55 - .35 * pu) + ")"; cx.lineWidth = 1; cx.beginPath(); cx.arc(c, c, S * (.05 + .07 * pu), 0, 7); cx.stroke();
        cx.fillStyle = "rgba(251,246,236,.88)"; cx.font = Math.round(S * .055) + "px Amiri,serif"; cx.fillText("المسي النجمة", c, c + S * .21);
      } else if (lp >= 1) {
        var zg = Math.min(1, (e - 5400) / 1600);
        if (zg > 0) {
          var zx = c + S * .06, zy = c - S * .1, zs = S * .02 * (1 + .12 * Math.sin(t * 2)) * zg;
          cx.globalAlpha = zg; cx.drawImage(glow, zx - zs * 6, zy - zs * 6, zs * 12, zs * 12); cx.save(); cx.translate(zx, zy); cx.rotate(t * .15); cx.strokeStyle = "#FFE7A8"; cx.lineWidth = 1.3;
          for (var q4 = 0; q4 < 4; q4++) { cx.rotate(Math.PI / 2); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -zs * 3.4); cx.stroke(); }
          cx.restore(); cx.fillStyle = "#FFF6D8"; cx.beginPath(); cx.arc(zx, zy, zs * .7, 0, 7); cx.fill(); cx.globalAlpha = 1; hit.push([[zx, zy], "نجمة ريماس"]);
        }
        if (!reduce && t > nextShoot && !shots.length) { addShot(Math.random() * S, Math.random() * S * .4); nextShoot = t + 9 + Math.random() * 7; }
      }
      shots = shots.filter(function (h) {
        var u = (t - h.t) / 1.1; if (u > 1) return false; var l = S * .3 * u, hx = h.x + Math.cos(h.a) * l, hy = h.y + Math.sin(h.a) * l, tx2 = hx - Math.cos(h.a) * 80, ty2 = hy - Math.sin(h.a) * 80, tg = cx.createLinearGradient(hx, hy, tx2, ty2);
        tg.addColorStop(0, "rgba(255,245,220," + (1 - u) + ")"); tg.addColorStop(1, "rgba(255,245,220,0)"); cx.strokeStyle = tg; cx.lineWidth = 1.8; cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(tx2, ty2); cx.stroke(); return true;
      });
      cx.restore();
      cx.lineWidth = 1.2; cx.strokeStyle = "rgba(230,211,160,.55)"; cx.beginPath(); cx.arc(c, c, Rd, 0, 7); cx.stroke(); cx.strokeStyle = "rgba(230,211,160,.2)"; cx.beginPath(); cx.arc(c, c, Rd + 5, 0, 7); cx.stroke();
      cx.fillStyle = "rgba(230,211,160,.75)"; cx.font = "500 " + Math.round(S * .042) + "px 'Cormorant Garamond',serif";
      [["N", 0, -1], ["E", -1, 0], ["S", 0, 1], ["W", 1, 0]].forEach(function (d) { cx.fillText(d[0], c + d[1] * (Rd + S * .045), c + d[2] * (Rd + S * .045) + S * .014); });
      if (tip && t - tip.t < 2.4) { cx.font = "italic 600 " + Math.round(S * .05) + "px 'Cormorant Garamond',Amiri,serif"; cx.fillStyle = "rgba(255,240,200," + Math.min(1, 2.4 - (t - tip.t)) + ")"; cx.fillText(tip.s, tip.x, tip.y - 14); }
      if (lp >= 1 && !tx.classList.contains("on")) { tx.classList.add("on"); window.remaTrack && window.remaTrack("sky_revealed"); }
    }
    function loop(now) { if (!vis) { raf = 0; return; } if (started && !t0) t0 = now; draw(now); raf = requestAnimationFrame(loop); }
    function addShot(x, y) { shots.push({ x: x, y: y, a: Math.random() < .5 ? .7 + Math.random() * .4 : Math.PI - .7 - Math.random() * .4, t: performance.now() / 1e3 }); }
    function chime(fr) { if (reduce) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); fr.forEach(function (f, i) { var o = ac.createOscillator(), g = ac.createGain(), s0 = ac.currentTime + i * .13; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, s0); g.gain.linearRampToValueAtTime(.07, s0 + .02); g.gain.exponentialRampToValueAtTime(.0001, s0 + 1.6); o.connect(g); g.connect(ac.destination); o.start(s0); o.stop(s0 + 1.7); }); } catch (e) {} }
    function start() { if (started) return; started = true; t0 = 0; clearTimeout(autoT); chime([523, 784, 1047, 1568]); try { navigator.vibrate && navigator.vibrate([12, 40, 12]); } catch (e) {} window.remaTrack && window.remaTrack("sky_started"); setTimeout(function () { if (!dragged) foot.style.opacity = 1; }, 7000); }
    function pt(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * S / r.width, (ev.clientY - r.top) * S / r.height]; }
    cv.addEventListener("pointerdown", function (ev) { if (!started) { start(); return; } drag = { x: ev.clientX, u: user }; moved = 0; cv.style.cursor = "grabbing"; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
    cv.addEventListener("pointermove", function (ev) { if (!drag) return; var dx = ev.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); user = Math.max(-HOUR + 17.5, Math.min(7, drag.u + dx / cv.clientWidth * 7)); if (moved > 6 && !dragged) { dragged = 1; foot.style.opacity = 0; window.remaTrack && window.remaTrack("sky_dragged"); } });
    function up(ev) {
      if (drag && moved < 6 && cv.__hit) { var q = pt(ev), best = null; cv.__hit.forEach(function (h) { var d = Math.hypot(h[0][0] - q[0], h[0][1] - q[1]); if (d < 26 && (!best || d < best[0])) best = [d, h]; }); if (!best) { addShot(q[0], q[1]); chime([1175, 1568]); } else { chime([988, 1319]); tip = { s: best[1][1], x: best[1][0][0], y: best[1][0][1], t: performance.now() / 1e3 }; try { navigator.vibrate && navigator.vibrate(10); } catch (e) {} } }
      drag = null; cv.style.cursor = "grab";
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", function () { drag = null; });
    size(); window.addEventListener("resize", size);
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); clearTimeout(autoT); if (vis && !started) autoT = setTimeout(start, 9000); }, { threshold: .25 }).observe(cv);
    if (reduce) { user = 0; t0 = 1; started = true; foot.style.opacity = 1; }
    load("./astronomy.min.js", function (err) { if (!err) A = window.Astronomy; facts(); });
  }
  window.REMA_SKY = { mount: mount };
})();
