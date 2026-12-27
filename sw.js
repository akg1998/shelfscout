// ShelfScout has moved to https://shelf-scout.github.io/. Phones that saved
// the app from this old address still run its offline helper; this file
// replaces it, clears what it saved and switches it off, so they get the
// page that sends them to the new address.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) await caches.delete(name);
    await self.registration.unregister();
    for (const page of await self.clients.matchAll({ type: "window" })) page.navigate(page.url);
  })());
});
