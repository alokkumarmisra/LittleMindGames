# Little Mind Games

An offline-first PWA of **67 educational games** for Nursery, Pre-School,
Kindergarten and Class 1–3: numbers, letters, Hindi, colours, shapes,
tracing, clock, money, fractions and more. Pure vanilla HTML / CSS /
JavaScript — no build step, no framework, no server-side code.

## Run locally

```bash
python -m http.server 8000   # then open http://localhost:8000
# or: npm run serve
```

The app is a static site; any static host works. The service worker
registers automatically on `https://` (or `localhost`) and caches the
app shell for offline play.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell: all screens and inline `onclick` handlers |
| `base.js` | All game logic, sounds (Web Audio), speech, progress storage |
| `styles.css` | All styling |
| `sw.js` | Offline cache (bump `CACHE_NAME` when assets change) |
| `manifest.json` | PWA manifest |
| `icon-*.png` / `icon-*.svg` | App icons (PNG for install, SVG fallback) |
| `kids-game-hub.html` | Redirect stub to `index.html` (old bookmarks) |
| `tests/smoke.test.js` | Static regression checks (no dependencies) |

## Tests

```bash
npm test        # node tests/smoke.test.js
```

Checks that every inline handler has a definition, every `$("id")`
reference exists in the HTML, IDs are unique, the manifest and service
worker reference real files, and the game count matches the UI claims.

## Notes

- Progress (stars, completed games, certificate name) is stored only in
  `localStorage` under `littlemindgames-progress-v1`.
- No analytics or tracking is loaded; the app works fully offline.
