/* Notifications go through your own relay (WISH_ENDPOINT in config.js), which publishes to ntfy. Version N3.
   Open the site with ?from=test to see on screen whether the message was sent. */
(function () {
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
    var relay = ((window.REMA_CONFIG || {}).WISH_ENDPOINT || "").trim();
    if (!relay) { show("N3: no relay address in config.js"); return; }
    show("N3: sending\u2026");
    try {
      /* a plain string body keeps this a simple request (no preflight) */
      fetch(relay, { method: "POST", body: message, cache: "no-store", keepalive: true })
        .then(function (r) { show(r.ok ? "N3: sent OK" : "N3: failed, status " + r.status); })
        .catch(function (e) { show("N3: failed (" + (e && e.message || "blocked") + ")"); });
    } catch (e) { show("N3: failed (" + e.message + ")"); }
  };

  function ping() {
    if (who.toLowerCase() === "me") return;
    window.remaNotify("Site opened by " + who + " | " + new Date().toLocaleString("en-GB"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ping);
  else ping();
})();
