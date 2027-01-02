# Little Mind Games — Modular Edition

A separate, maintainable version of the game. The original `LittleMindGames/` repository is unchanged.

## Run

Requires Node.js 24 or newer. There are no runtime dependencies; jsdom is used only for the optional full-game audit.

```bash
cd LittleMindGames-Modular
npm start
```

Open <http://localhost:8000>. Use `PORT=9000 npm start` to choose another port, or `npm run dev` for automatic server restarts.

```bash
npm test
npm run test:audit   # optional full 180-game jsdom audit
```

## Structure

```text
LittleMindGames-Modular/
├── server.js                  # Node server entry point
├── server/
│   ├── app.js                 # HTTP routes
│   ├── config.js              # Shared paths
│   ├── render.js              # Shell, screen, script, and service-worker rendering (cached)
│   ├── response.js            # Shared HTTP response helper
│   └── static.js              # Safe static-file serving (ETag/304, streaming, caching)
├── config/
│   └── app-manifest.json      # Ordered screens, styles, scripts, and assets
├── templates/
│   ├── app-shell.html         # Persistent HTML shell
│   ├── sw.js                  # Service-worker template
│   └── screens/
│       ├── categories/        # Category screens
│       ├── features/          # Class, daily adventure, settings, etc.
│       └── games/             # Screens grouped by game/category
├── public/
│   ├── js/
│   │   ├── features/          # Core, progress, audio, navigation, etc.
│   │   └── games/
│   │       ├── registry/      # One catalog per game category
│   │       └── ...            # Game logic grouped by category
│   ├── styles/                # Base, components, games, layout, features
│   ├── vendor/                # Vendored libraries
│   └── icons and manifest
└── tests/                     # Smoke, server, and game characterization tests
```

The Node server renders `index.html` from the shell and screen partials. The manifest controls stylesheet/script order and automatically supplies the service worker's asset list.

Rendering is cached in memory: the manifest, templates and rendered output are read once on first use, so serving `/` touches no disk afterwards. Edits to templates or the manifest made while the server is running are picked up automatically (file-watch invalidation); deploys pick up changes on restart (`deploy.sh` restarts the service). Static assets are served with `ETag`/`Last-Modified` (conditional requests answer `304`), stream from disk instead of buffering, and are cacheable (`public, max-age=300`); the app shell and `sw.js` stay `no-store` because service-worker update detection depends on fresh bytes.

## Add or remove a feature

1. Add its HTML partial under `templates/screens/features/` and register it in `config/app-manifest.json` under `screens`.
2. Add its JavaScript or CSS under `public/js/features/` or `public/styles/features/`.
3. Register the files under `scripts` or `styles` in `config/app-manifest.json`, preserving dependency order.
4. Run `npm test`.

To remove a feature, remove its manifest entry and partial/module files.

## Add or remove a game

1. Add its screen partial under `templates/screens/games/<category>/` and register it in the manifest.
2. Add or remove its entry in `public/js/games/registry/<category>.js`.
3. Put its logic under the matching game-category folder and register the script in the manifest.
4. Run `npm test`.

The existing browser scripts are classic scripts that share a global scope. Keep the manifest's dependency order when adding modules; the original game behavior and load order are preserved.
