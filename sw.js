const CACHE = "word-quest-shell-v4";
const SHELL = ["/", "/styles.css", "/word-game.js", "/zip-levels.js", "/zip-game.js", "/leaderboard.js", "/manifest.webmanifest", "/api/icon?size=192", "/api/icon?size=512"];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("word-quest-shell-") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (req.mode === "navigate" && url.pathname === "/") {
    event.respondWith(fetch(req).then(response => { if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put("/", copy)); } return response; }).catch(() => caches.match("/")));
  } else if (SHELL.includes(url.pathname + url.search) && url.pathname !== "/") {
    event.respondWith(fetch(req).then(response => { if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(req, copy)); } return response; }).catch(() => caches.match(req)));
  }
});
