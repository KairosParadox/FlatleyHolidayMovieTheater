/* ============================================================================
   FLATLEY HOLIDAY THEATER -- OFFLINE SERVICE WORKER (Network-First Strategy)
   Always pulls fresh updates when online; seamlessly falls back to cache offline.
   ============================================================================ */

const CACHE_NAME = "flatley-theater-offline-v1";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./js/prizes.js",
  "./js/photobooth.js",
  "./js/games/skeeball.js",
  "./js/games/claw.js",
  "./js/games/homealone.js",
  "./js/games/diehard.js",
  "./js/games/mora.js",
  "./js/games/elfsleigh.js",
  "./js/games/trivia.js", 
];

// Pre-cache core app files on first visit
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// Clean up any older cache versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-First for same-origin files (caches poster images automatically as they load!)
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkRes;
      })
      .catch(() => caches.match(event.request))
  );
});
// JavaScript Document
