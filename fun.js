/* Playful warning shown before the gift opens. */
(function () {
  try { if (sessionStorage.getItem("rema-warned")) return; } catch (e) {}
  var d = document.createElement("div");
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-label", "Warning");
  d.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#1B1420;color:#F6EFE6;text-align:center;font-family:Lora,Georgia,serif";
  d.innerHTML = '<div style="max-width:340px"><p style="font-size:44px;margin:0">\u26A0\uFE0F</p>' +
    '<p style="font-size:21px;line-height:1.5">Warning: this gift is for future doctors with a sense of humour only. Continue?</p>' +
    '<p dir="rtl" style="font-size:19px;line-height:1.8;color:#C9B5D3">تحذير: الهدية دي لدكاترة المستقبل اللي دمهم خفيف بس. تكملي؟</p>' +
    '<div style="display:flex;gap:16px;justify-content:center;margin-top:28px">' +
    '<button type="button" data-y style="min-width:110px;min-height:48px;border:0;border-radius:99px;background:#E6D3A0;color:#241C2A;font:600 18px Lora,serif">Yes \u00B7 أيوه</button>' +
    '<button type="button" data-n style="min-width:110px;min-height:48px;padding:0 18px;border:1px solid #C9B5D3;border-radius:99px;background:#1B1420;color:#F6EFE6;font:18px Lora,serif;transition:transform .18s">No \u00B7 لأ</button></div></div>';
  document.body.appendChild(d);
  var no = d.querySelector("[data-n]"), n = 0, lines = ["Nice try \u00B7 حاولي تاني", "Too slow \u00B7 بطيئة", "Just say yes \u00B7 قولي أيوه بقى"];
  function run(e) {
    e.preventDefault();
    var x = (n % 2 ? 1 : -1) * (30 + Math.random() * 50), y = 75 + (n % 3) * 55;
    no.style.transform = "translate(" + x + "px," + y + "px)";
    no.textContent = lines[Math.min(n++, lines.length - 1)];
  }
  no.addEventListener("pointerdown", run);
  no.addEventListener("click", run);
  d.querySelector("[data-y]").addEventListener("click", function () {
    try { sessionStorage.setItem("rema-warned", "1"); } catch (e) {}
    d.remove();
  });
})();
