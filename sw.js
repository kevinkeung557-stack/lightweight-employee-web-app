const scope = self.registration.scope;
const prefix = "teamdesk:" + scope + ":";
const cache = prefix + "v1";
const core = ["./", "./index.html", "./app.html", "./styles.css", "./showcase.css", "./preview.webp", "./config.js", "./app.js", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cache).then(bucket => bucket.addAll(core)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key !== cache && key.startsWith(prefix)).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(scope)) return;
  const knownAsset = core.some(asset => new URL(asset, scope).href === request.url);
  if (!knownAsset && request.mode !== "navigate") return;

  event.respondWith(caches.open(cache).then(async bucket => {
    try {
      const response = await fetch(request);
      if (response.ok && knownAsset) await bucket.put(request, response.clone());
      return response;
    } catch (error) {
      const match = await bucket.match(request);
      if (match) return match;
      if (request.mode === "navigate") {
        const fallback = new URL(request.url).pathname.endsWith("/app.html") ? "./app.html" : "./index.html";
        return bucket.match(new URL(fallback, scope));
      }
      throw error;
    }
  }));
});
