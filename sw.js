// Service worker: keeps a copy of the app on the phone so it opens without
// signal inside the store. Change VERSION whenever app files change.

const VERSION = "shelfscout-v28";

const APP_FILES = [
  "./",
  "index.html",
  "css/app.css",
  "js/app.js",
  "js/views.js",
  "js/catalog.js",
  "js/online.js",
  "js/search.js",
  "js/store.js",
  "js/data.js",
  "js/data-de.js",
  "js/lang.js",
  "js/country.js",
  "js/data-local.js",
  "js/locate.js",
  "js/photo.js",
  "js/voice.js",
  "js/helper.js",
  "js/shops.js",
  "js/route.js",
  "js/service.js",
  "js/count.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "fonts/barlow-latin-400-normal.woff2",
  "fonts/barlow-latin-500-normal.woff2",
  "fonts/barlow-latin-600-normal.woff2",
  "fonts/barlow-condensed-latin-600-normal.woff2",
  "fonts/barlow-condensed-latin-700-normal.woff2",
];

// "reload" fetches every file fresh from the server. Without it the browser
// may hand over files it kept from the previous version, and the saved copy
// would be a mix of old and new files that do not fit together.
self.addEventListener("install", (event) => {
  const fresh = APP_FILES.map((file) => new Request(file, { cache: "reload" }));
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(fresh)));
  self.skipWaiting();
});

// Remove copies left over from older versions.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(names.filter((name) => name !== VERSION).map((name) => caches.delete(name))))
  );
  self.clients.claim();
});

// Try the network first so updates arrive; fall back to the saved copy offline.
// "no-cache" makes the browser ask the server whether its copy of a file is
// still current, so after an update all files change together.
self.addEventListener("fetch", (event) => {
  // Only the app's own files; the shop lookup goes straight to the network.
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(event.request.url, { cache: "no-cache" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
