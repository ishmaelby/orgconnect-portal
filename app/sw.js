/* OrgConnect Portal service worker - BYAKATONDA ISHMAEL (MAY24/BCS/4377U)
   Change CACHE_VERSION on every release so devices pick up the new build. */
const CACHE_VERSION = "orgconnect-v1.0.0-2026.12.12-001";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon.svg", "./version.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first so new deployments appear immediately; cache fallback when offline
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE_VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
