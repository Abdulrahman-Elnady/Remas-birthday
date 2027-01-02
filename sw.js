/* Remas gift site service worker. Version e1a66e940c (changes whenever any file changes). */
const VER = "e1a66e940c";
const CORE = "rema-core-" + VER, MEDIA = "rema-media-" + VER;
const PRECACHE = [
 "./",
 "index.html",
 "config.js",
 "fun.js",
 "notify.js",
 "sky-data.js",
 "sky86.js",
 "journey112.js",
 "letters.js",
 "letter-portrait.html",
 "study/remas-letters.jpg",
 "astronomy.min.js",
 "manifest.webmanifest",
 "icon-180.png",
 "icon-192.png",
 "icon-512.png",
 "assets/index-letters.js",
 "assets/index-facet111.css",
 "assets/cormorant-garamond-latin-400-italic-Dc_OZ8oc.woff2",
 "assets/cormorant-garamond-latin-400-normal-B-1hWBU7.woff2",
 "assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2",
 "assets/cormorant-garamond-latin-500-normal-BsRWmXhO.woff2",
 "assets/lora-latin-400-italic-DYjZp4sZ.woff2",
 "assets/lora-latin-400-normal-DnxXpLNu.woff2",
 "assets/lora-latin-500-italic-D1ptFfg7.woff2",
 "assets/lora-latin-500-normal-Dh16O2IA.woff2",
 "assets/lora-latin-600-normal-B-3RcLOQ.woff2",
 "assets/pinyon-script-latin-400-normal-HCoaxbyT.woff2",
 "assets/art-and-medicine-poster.jpg",
 "assets/gift-war-poster.jpg",
 "og-image.jpg",
 "photos/night-pink.webp",
 "photos/rose-pink.webp",
 "photos/rose-red.webp",
 "photos/rose-white.webp",
 "photos/sunset-river.webp",
 "photos/sunset-sea.webp",
 "photos/watch/watch-1.jpg",
 "photos/watch/watch-2.jpg",
 "study/remas-new-portrait-640.webp",
 "study/remas-new-portrait.webp",
 "video/finale-bg.jpg",
 "voices/angham.jpg",
 "voices/ramy-sabry.jpg",
 "voices/tamer-ashour.jpg"
];
const INDEX = new URL("./index.html", self.registration.scope).href;
const isMedia = (u) => /\.(mp3|mp4)$/i.test(u.pathname);

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    /* one missing file must never block the install */
    await Promise.allSettled(PRECACHE.map((p) => c.add(new Request(p, { cache: "reload" }))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("rema-") && k !== CORE && k !== MEDIA) await caches.delete(k);
    await self.clients.claim();
  })());
});

const filling = new Set();
async function fillMedia(url) {
  if (filling.has(url)) return;
  filling.add(url);
  try {
    const cn = navigator.connection || {};
    if (cn.saveData || cn.type === "cellular") return;
    await new Promise((r) => setTimeout(r, 4000));
    const c = await caches.open(MEDIA);
    if (await c.match(url)) return;
    const r = await fetch(url);
    if (r && r.status === 200) await c.put(url, r);
  } catch (e) {} finally { filling.delete(url); }
}

async function serveRange(hit, req) {
  const range = req.headers.get("range");
  if (!range) return hit;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return hit;
  const blob = await hit.blob();
  const size = blob.size;
  let start = m[1] === "" ? Math.max(0, size - parseInt(m[2], 10)) : parseInt(m[1], 10);
  let end = m[1] === "" || m[2] === "" ? size - 1 : Math.min(parseInt(m[2], 10), size - 1);
  if (start >= size) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": hit.headers.get("Content-Type") || "application/octet-stream",
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Accept-Ranges": "bytes",
    },
  });
}

async function media(e, url) {
  const c = await caches.open(MEDIA);
  const hit = await c.match(url.href);
  if (hit) return serveRange(hit, e.request);
  e.waitUntil(fillMedia(url.href));
  return fetch(e.request);
}

async function page(e) {
  const c = await caches.open(CORE);
  /* newest page first, so an upload shows on the next open; the saved copy covers offline or a very slow network */
  const net = fetch(e.request, { cache: "no-cache" }).then((r) => { if (r && r.ok) c.put(INDEX, r.clone()); return r; });
  const cached = await c.match(INDEX);
  if (!cached) return net;
  e.waitUntil(net.catch(() => {}));
  return Promise.race([net.then((r) => (r.ok ? r : cached)).catch(() => cached), new Promise((res) => setTimeout(() => res(cached), 4000))]);
}

async function asset(e) {
  const c = await caches.open(CORE);
  const hit = await c.match(e.request, { ignoreSearch: true });
  if (hit) return hit;
  const r = await fetch(e.request);
  if (r && r.ok && r.status === 200) c.put(e.request, r.clone());
  return r;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { e.respondWith(page(e).catch(() => caches.match(INDEX))); return; }
  /* settings and notifications: always take the newest copy, cache only as offline backup */
  if (/\/(config|notify|letters)\.js$/.test(url.pathname)) { e.respondWith(fetch(req, { cache: "no-cache" }).catch(() => caches.match(req))); return; }
  if (isMedia(url)) { e.respondWith(media(e, url).catch(() => fetch(req))); return; }
  e.respondWith(asset(e).catch(() => fetch(req)));
});
