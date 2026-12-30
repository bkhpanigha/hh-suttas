const scope = self.registration.scope;
const libraryCache = "hh-suttas-library";
const manifestPath = new URL("data/offline-manifest.json", scope).pathname;
const catalogPath = new URL("data/suttas-data.json", scope).pathname;

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

function getPageUrl(url) {
  // The manifest stores one entry per page, independent of the reader's search parameters.
  url.search = "";
  if (url.href === scope + "index.html") return scope;
  if (url.pathname.endsWith(".html")) url.pathname = url.pathname.slice(0, -".html".length);
  return url.href;
}

async function serveFromLibrary(request, url) {
  // Use the same URL keys as the download, even for modules requested with an Origin header.
  const key = request.mode === "navigate" ? getPageUrl(url) : url.href;

  try {
    const cached = await caches.match(key, { cacheName: libraryCache });
    if (cached) return cached;
  } catch (error) {
    console.warn("Could not read the offline library.", error);
  }

  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(scope)) return;
  if (request.cache === "no-store" || request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.pathname === self.location.pathname) return;
  if (url.pathname === manifestPath || url.pathname === catalogPath) return;

  event.respondWith(serveFromLibrary(request, url));
});
