const CACHE = "word-quest-shell-v6";
const SHELL = [
  "/",
  "/styles.css",
  "/word-game.js",
  "/zip-levels.js",
  "/zip-game.js",
  "/word-games.js",
  "/logic-games.js",
  "/leaderboard.js",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png"
];

function hasExpectedType(path, response) {
  const type = (response.headers.get("content-type") || "").toLowerCase();
  if (path === "/") return type.includes("text/html");
  if (path.endsWith(".css")) return type.includes("text/css");
  if (path.endsWith(".js")) return type.includes("javascript");
  if (path.endsWith(".webmanifest")) return type.includes("json");
  if (path.startsWith("/api/icon")) return type.includes("image/png");
  return true;
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith("word-quest-shell-") && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const path = url.pathname + url.search;
  const isShellAsset = SHELL.includes(path);

  if (request.mode === "navigate" && url.pathname === "/") {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok && hasExpectedType("/", response)) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put("/", copy));
          return response;
        }
        return caches.match("/") || response;
      }).catch(() => caches.match("/"))
    );
    return;
  }

  if (!isShellAsset || url.pathname === "/") return;

  event.respondWith(
    fetch(request).then(response => {
      if (response.ok && hasExpectedType(url.pathname, response)) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
        return response;
      }
      return caches.match(request).then(cached => cached || response);
    }).catch(() => caches.match(request))
  );
});
