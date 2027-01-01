/* Little Mind Games â€” offline service worker.
   Only same-origin static assets are cached; external requests are ignored
   so they can never break offline loading. Bump CACHE_NAME on any
   asset change so stale caches are purged on activate. */
const CACHE_NAME = "littlemindgames-v78";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./css/01-base.css",
  "./css/02-components.css",
  "./css/03-games.css",
  "./css/04-layout-responsive.css",
  "./css/05-candy-carnival.css",
  "./js/01-core.js",
  "./js/02-progress.js",
  "./js/03-audio.js",
  "./js/04-voice.js",
  "./js/05-navigation.js",
  "./js/06-effects.js",
  "./js/07-helpers.js",
  "./js/08-games-data.js",
  "./js/09-paths.js",
  "./js/10-daily.js",
  "./js/11-dedicated-numbers.js",
  "./js/12-dedicated-letters.js",
  "./js/13-dedicated-colors.js",
  "./js/14-dedicated-shapes.js",
  "./js/15-dedicated-boards-memory.js",
  "./js/16-dedicated-tracing.js",
  "./js/17-dedicated-hindi-teen-days.js",
  "./js/18-dedicated-class123.js",
  "./js/19-dedicated-letters2.js",
  "./js/20-dedicated-batch-a.js",
  "./js/21-dedicated-batch-b.js",
  "./js/22-dedicated-batch-c.js",
  "./js/23-init.js",
  "./js/24-quiz-engine.js",
  "./js/25-quiz-numbers.js",
  "./js/26-quiz-letters.js",
  "./js/27-quiz-colors.js",
  "./js/28-quiz-shapes.js",
  "./js/29-quiz-bigkids.js",
  "./js/30-quiz-superstars.js",
  "./vendor/three.min.js",
  "./js/31-hello-buddy.js",
  "./js/32-catch-alphabet.js",
  "./js/33-touch-blast.js",
  "./js/34-alphabet-match.js",
  "./js/35-alphabet-train.js",
  "./js/36-find-the-letter.js",
  "./js/37-number-bubble-pop.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./icon-192.svg",
  "./icon-512.svg",
];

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

