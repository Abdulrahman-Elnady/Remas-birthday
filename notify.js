/* Notifications through ntfy.sh with a POST request. Version N4.
   Open the site with ?from=test to see the result on screen. */
(function () {
  var TOPIC = "rema-gift-ed15e61211";
  var q = new URLSearchParams(location.search);
  var who = (q.get("from") || "unknown").replace(/[^\w\- ]/g, "").slice(0, 24) || "unknown";
  var test = /^test/i.test(who);

  function show(text) {
    if (!test) return;
    var d = document.getElementById("rema-notify-status");
    if (!d) {
      d = document.createElement("div");
      d.id = "rema-notify-status";
      d.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;padding:10px;border-radius:10px;background:#fff;color:#000;font:14px/1.4 sans-serif;text-align:center";
      (document.body || document.documentElement).appendChild(d);
    }
    d.textContent = text;
  }

  window.remaNotify = function (message) {
    function failed(e) { show("N4: failed (" + (e && e.message || "blocked") + ")"); }
    show("N4: sending\u2026");
    try {
      /* same POST method as the first working version */
      fetch("https://ntfy.sh/" + TOPIC, { method: "POST", mode: "no-cors", keepalive: true, body: message })
        .then(function () { show("N4: request left the phone. Check ntfy."); })
        .catch(failed);
    } catch (e) { failed(e); }
  };

  function ping() {
    if (who.toLowerCase() === "me") return;
    window.remaNotify("Site opened by " + who + " | " + new Date().toLocaleString("en-GB"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ping);
  else ping();
})();
