// A very small service worker. It does nothing but let the browser offer Check Twice as an installable app,
// which is what puts it in the share sheet. It never stores or changes a request.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
