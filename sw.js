const CORE = "edi-core-v2", IMG = "edi-img";
const CORE_FILES = ["./", "index.html", "lib/leaflet.js", "lib/leaflet.css", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CORE).then(c => c.addAll(CORE_FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("edi-core") && k !== CORE).map(k => caches.delete(k))))); self.clients.claim(); });
const put = (name, req, res) => { if (res && (res.ok || res.type === "opaque")) { const cl = res.clone(); caches.open(name).then(c => c.put(req, cl)); } return res; };
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname.includes("/img/")) { e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(IMG, req, res)))); return; }
    e.respondWith(fetch(req).then(res => put(CORE, req, res)).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || u.hostname.endsWith("amazonaws.com")) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(CORE, req, res))));
  }
});
