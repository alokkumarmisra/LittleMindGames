/* Little Mind Games â€” offline service worker.
   Only same-origin static assets are cached; external requests are ignored
   so they can never break offline loading. Bump CACHE_NAME on any
   asset change so stale caches are purged on activate. */
const CACHE_NAME = "littlemindgames-modular-v3";
const CORE_ASSETS = {{coreAssets}};

self.addEventListener("install", (event) => {
  /* No skipWaiting() here: the new worker stays "waiting" so the page
     can prompt the user to update first (see 23-init.js). The page
     sends SKIP_WAITING only after the user taps "Update now". */
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      /* cache: "reload" bypasses the browser's HTTP cache. Dev servers like
         `python -m http.server` send no Cache-Control, and Chrome's heuristic
         HTTP cache can otherwise feed stale bytes into the precache. */
      Promise.all(CORE_ASSETS.map((url) =>
        fetch(url, { cache: "reload" }).then((res) => {
          if (!res || !res.ok) throw new Error("precache failed: " + url + " (" + (res && res.status) + ")");
          return cache.put(url, res);
        })
      ))
    )
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("littlemindgames-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // external: let the network handle it

  // Navigation: network-first so a fresh deploy shows immediately,
  // falling back to the cached app shell when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req, { cache: "reload" })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match("./index.html", { ignoreSearch: true });
          if (cached) return cached;
          /* Cache was evicted while the worker is still active: never
             resolve undefined, fall back to a minimal offline page. */
          return new Response(
            "<!doctype html><meta charset=\"utf-8\"><title>Offline</title>" +
            "<p style=\"font-family:sans-serif;text-align:center;padding:2em\">" +
            "Little Mind Games is offline. Please reconnect to play.</p>",
            { headers: { "Content-Type": "text/html" } }
          );
        })
    );
    return;
  }

  // Static assets: stale-while-revalidate. The revalidation fetch also uses
  // cache: "reload" so a heuristic HTTP cache can never re-poison the SW cache.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req, { cache: "reload" })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

