/* Notifications through ntfy.sh, using a plain GET "publish" link. Version N2.
   Open the site with ?from=test to see on screen whether the message was sent. */
(function () {
  var TOPIC = "rema-gift-f67ea7d9ea";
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
    var url = "https://ntfy.sh/" + TOPIC + "/publish?message=" + encodeURIComponent(message);
    show("N2: sending\u2026");
    function backup(why) {
      var img = new Image();
      img.src = url + "&title=backup";
      show("N2: normal send failed (" + why + "), tried the backup way");
    }
    try {
      fetch(url, { cache: "no-store", keepalive: true })
        .then(function (r) { if (r.ok) show("N2: sent OK"); else backup("status " + r.status); })
        .catch(function (e) { backup(e && e.message || "blocked"); });
    } catch (e) { backup(e.message); }
  };

  function ping() {
    if (who.toLowerCase() === "me") return;
    window.remaNotify("Site opened by " + who + " | " + new Date().toLocaleString("en-GB"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ping);
  else ping();
})();
