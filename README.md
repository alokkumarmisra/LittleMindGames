# Little Mind Games

An offline-first PWA of **180 educational games** (67 dedicated screens +
113 games on the shared quiz engine) for Nursery, Pre-School, Kindergarten
and Class 1–5: numbers, letters, Hindi, colours, shapes, tracing, clock,
money, fractions and more. Pure vanilla HTML / CSS / JavaScript — no build
step, no framework, no server-side code. All 180 games are defined once in
the `GAMES` registry in `base.js`; category grids, music, serials and
back-navigation are derived from it.

Kids can play free (six category grids) or follow a guided **My Class →
Subject → Skill Path** flow: pick Class 0–5, then a subject, then work
through games ordered Easy → Challenge (10 rounds, no-fail retry, stars).
The chosen class is remembered on the home screen.

The **Daily Adventure** offers 3 seeded games a day for the child's class
with a streak, and the Class 4–5 **Superstars** games adapt their difficulty
(3 levels) inside the 10-round quiz model.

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
