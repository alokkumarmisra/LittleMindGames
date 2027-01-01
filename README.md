# Little Mind Games

An offline-first PWA of **180 educational games** (67 dedicated screens +
113 games on the shared quiz engine) for Nursery, Pre-School, Kindergarten
and Class 1–5: numbers, letters, Hindi, colours, shapes, tracing, clock,
money, fractions and more. Pure vanilla HTML / CSS / JavaScript — no build
step, no framework, no server-side code. All 180 games are defined once in
the `GAMES` registry in `js/08-games-data.js`; category grids, music, serials
and back-navigation are derived from it.

Kids can play free (six category grids) or follow a guided **My Class →
Subject → Skill Path** flow: pick Class 0–5, then a subject, then work
through games ordered Easy → Challenge (10 rounds, no-fail retry, stars).
The chosen class is remembered on the home screen.

The **Daily Adventure** offers 3 seeded games a day for the child's class
with a streak, and the Class 4–5 **Superstars** games adapt their difficulty
(3 levels) inside the 10-round quiz model.

## Run locally

```bash
python dev-server.py 8000   # then open http://localhost:8000
# or: npm run serve
```

Use `dev-server.py` rather than plain `python -m http.server`: it sends
`Cache-Control: no-store`, so edits are always picked up. Plain http.server
sends no cache headers, Chrome caches the files heuristically, and the
service-worker update check can then keep seeing the *old* `sw.js` — updated
builds stay invisible until caches are cleared by hand.

The app is a static site; any static host works. The service worker
registers automatically on `https://` (or `localhost`) and caches the
app shell for offline play.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell: all screens and inline `onclick` handlers |
| `js/01…31-*.js` | App logic, one numbered module each (core, progress, audio, voice, navigation, effects, helpers, GAMES registry, paths, daily, init, quiz engine + generators, dedicated games, hello buddy). Load order = file order; classic scripts share one global scope |
| `css/01…04-*.css` | All styling (base, components, games, responsive) |
| `vendor/three.min.js` | three.js r149 UMD (vendored — r160+ is ESM-only, which classic scripts can't load). Precached by the SW; only `js/31-hello-buddy.js` uses it |
| `sw.js` | Offline cache (bump `CACHE_NAME` when assets change) |
| `manifest.json` | PWA manifest |
| `icon-*.png` / `icon-*.svg` | App icons (PNG for install, SVG fallback) |
| `kids-game-hub.html` | Redirect stub to `index.html` (old bookmarks) |
| `tests/smoke.test.js` | Static regression checks (no dependencies) |

## Tests

```bash
npm test            # node tests/smoke.test.js
npm run test:audit  # node tests/prod-audit.mjs — full 180-game play-through in jsdom (~10 min)
```

Checks that every inline handler has a definition, every `$("id")`
reference exists in the HTML, IDs are unique, the manifest and service
worker reference real files, and the game count matches the UI claims.

The audit inlines every `js/` module into a jsdom page, then plays all
180 games. `vendor/` script tags are **stripped, not executed**: jsdom
has no WebGL, so app code that depends on a vendor library must have a
graceful no-library fallback (the hello buddy shows its 🧒 emoji there —
real three.js rendering is verified separately in a headless browser).

## Notes

- Progress (stars, completed games, certificate name) is stored only in
  `localStorage` under `littlemindgames-progress-v1`.
- No analytics or tracking is loaded; the app works fully offline.
- **Script load order matters.** Classic scripts run in `<script>` order and
  share one global scope, but `const`/`let` bindings are *not* visible to
  earlier scripts, and function declarations only land on `globalThis` when
  their own file runs. `js/08-games-data.js` therefore cannot resolve the
  starter functions defined in files 11–30 at load time — `GAME_STARTERS`
  uses lazy getters (`get() { return globalThis[g.starter]; }`) so "Play
  Again" and history restore resolve each starter on first access. Any new
  cross-file lookup table must do the same.
