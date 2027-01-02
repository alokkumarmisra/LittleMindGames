# Code Review — SOLID Analysis & Optimization Plan
**Project:** Little Mind Games (Modular Edition) · **Date:** 2027-01-02 · **Baseline:** all 9 tests passing

---

## 1. Executive Summary

**Yes, the code can be optimized significantly, and yes, it can be broken into small chunks using SOLID principles.**

The architecture (manifest-driven server, registry-driven games, shared quiz engine) is fundamentally sound. The problems are:

1. **Massive copy-paste duplication** — ~38 near-identical `start*()` functions and ~40 copy-pasted answer handlers; the same win-card/pause/store/fullscreen code repeated **6×** across the arcade games.
2. **God files & god functions** — 11 games in one 886-line file, 12 concerns in one `show()` function, a 221-line 3D-model builder.
3. **Adding one game requires editing 5+ places** (manifest ×2, registry, navigation ×2 tables, analytics titles).
4. **Server re-reads ~80 files from disk synchronously on every request** with no caching and `Cache-Control: no-store` on everything.
5. **Content (words, colors, SVG drawings) is hard-coded inside JS** instead of data files.

Estimated impact of the plan below: **30–40% less game code**, game-addition drops from 5+ edit sites to ~2, and much faster server responses + asset caching.

---

## 2. Current State

| Metric | Value |
|---|---|
| Frontend JS | 45 files, ~680 KB, classic scripts sharing one global scope |
| CSS | 5 files, ~400 KB |
| Games | 180 in registry (67 dedicated + 113 shared-quiz) + 6 arcade games **outside** the registry |
| Screens | 78 partials rendered into one shell |
| Server | 4 files, ~5 KB — small and mostly clean |
| Tests | 9 passing (`npm test`) |

**What already works well (keep these):**
- `quiz-engine.js` — one reusable component powering 113 games via config objects. This is the right pattern; extend it everywhere.
- `helpers.js` — `renderOptions`, `shapeDiv`, `later()` (generation-guarded timers).
- Registry pattern (`GAMES` array + derived lookup maps).
- Manifest-driven server rendering + service-worker precache.
- Path-traversal protection in `static.js`, graceful 405/404/500 handling.

---

## 3. SOLID Findings

### 3.1 SRP — Single Responsibility (worst violation)

**God files** (many games / many concerns in one file):

| File | Lines | Problem |
|---|---|---|
| `games/shared/class-1-3-dedicated.js` | 886 | 11 independent games, ~90 loose globals |
| `games/colors/dedicated.js` | 837 | 10 games, 5 competing color palettes |
| `features/hello-buddy.js` | 855 | 9 concerns: WebGL scene, 221-line `buildKid()`, 119-line `drawFace()`, walk state machine, audio, test API |
| `games/arcade/catch-alphabet.js` | 1346 | game logic + audio synthesis + particles + storage + DOM |
| `games/shared/dedicated-batch-a.js` / `-b.js` | 374 / 333 | 9 and 8 games each |

**God functions:**

| Function | Location | Concerns mixed |
|---|---|---|
| `show()` | `navigation.js:96-120` | 12+: screen swap, music mount, particles, confetti, speech, scroll, badge, music track, nameplate fit, ink pass, history |
| `updateStars()` | `navigation.js:129-154` | 4 unrelated UI jobs |
| `resetProgress()` | `progress.js:59-88` | resets 15 globals owned by 3+ files, calls 9 cross-module functions |
| `caUpdate()` | `catch-alphabet.js:528-585` | fx timers, particle physics, per-frame DOM query, keyboard, spawning, collisions |
| `amTryMatch()` | `alphabet-match.js:591-661` | 71 lines: validation, state, 4-class DOM, SVG links, sparkles, sound, voice, HUD, progression |
| `tbUpdate()` | `touch-blast.js:694-776` | physics + O(n²) separation solver + particles + per-frame DOM query |
| `buildKid()` | `hello-buddy.js:258-478` | 221-line character model built inline |

**Mixed-concern files:** `helpers.js` (5 unrelated jobs + a hidden `document.fonts.ready` side effect); `audio.js` (sound engine + music engine + DOM button syncing + persistence); `game-registry.js` (derivation + DOM building + a top-level `renderGameCards()` side effect at line 71).

### 3.2 OCP — Open/Closed (adding features requires editing existing code)

**Adding one game/screen touches 5+ places:**
1. `config/app-manifest.json` (`screens` + `scripts`)
2. `public/js/games/registry/<category>.js` (new entry)
3. New game logic file + manifest `scripts` entry
4. `navigation.js` — `VIEW_HASH` (lines 10-32) **and** `parentView()` (228-252) if-chain
5. `analytics.js` — `SCREEN_TITLES` (45-56)

Screen-id knowledge lives in **5 parallel tables/chains** (navigation ×4 + analytics ×1), all derivable from the registry. The 6 arcade games aren't in the registry at all and exist only as hard-codes in `parentView()` lines 244-249.

**Content baked into code:**
- `find-the-letter.js:31-58` — `FLTR_DB`: 120-item word/emoji database as a JS literal
- `colors/dedicated.js:137-148` — `SPLASH_DRAWINGS`: raw inline SVG strings
- `hello-buddy.js:71-76` — welcome messages
- Level/difficulty curves hard-coded in function bodies (`class-1-3-dedicated.js` lines 22, 119, 537, 608, 661, 729, 809)

**if/else chains that should be data/strategy tables:**
- `parentView()` — 20 branches (`navigation.js:228-252`)
- `nbpMakeQuestion()` — 74-line mode chain (`number-bubble-pop.js:152-225`)
- `atrnSliceLetters()` — 64-line level chain (`alphabet-train.js:310-373`)
- `tbDraw()` — theme chain (`touch-blast.js:863-866`); `tbDrawSpace()` (954-978) is **dead code**

### 3.3 LSP — Liskov Substitution

There is **no common Game contract**. Each game has its own starter name, storage key, state variables, and scoring code. Consequences:
- Arcade games cannot be substituted into the registry pipeline (no serial, no card, no navigation entry).
- "Game" is not a substitutable concept anywhere — it's 180 hand-maintained object literals + bespoke functions.
- The 6 registry files all restart `serial: 1..30` independently — nothing enforces global uniqueness ("Game #7" badges repeat across categories).

**Fix:** define one `Game` shape (registry factory validates it) and one starter contract; make dedicated games, quiz games, and arcade games all conform.

### 3.4 ISP — Interface Segregation

The global scope is a **fat interface**: `core.js` alone exposes ~30 mutable globals (`mode`, `stars`, `locked`, `soundOn`, `musicOn`, `selectedBand`, `dailyDone`, `gamesWon`, `gameProgress`…), and every file may read *and* write any of them.
- `progress.js` mutates 15 globals declared in other files.
- `makeGameCard()`'s click handler (`game-registry.js:68`) directly mutates daily-adventure globals.
- `catch-alphabet.js` claims dangerously generic global names (`gameOver`, `startLevel`, `initializeGame`, `restartGame`…) — a future script defining the same name silently clobbers it (or a duplicate top-level `const` like `TAU` in `touch-blast.js:80` would be a load-time SyntaxError killing the whole app).

**Fix:** per-game namespace objects (e.g. `window.CatchAlphabet = { start, pause, ... }` via IIFE), state objects instead of loose globals, and a small public "app state" API for cross-module changes.

### 3.5 DIP — Dependency Inversion

Everything depends on concrete globals by bare name:
- Starters resolved stringly through `globalThis[g.starter]` (`game-registry.js:19,55`) — a typo fails silently as `undefined`.
- `analytics.js` monkey-patches `window.show`, `window.winGame`, `window.addStar` by name (lines 141-222) and depends on strict load order.
- `navigation.js` reads `CERT_STAR_GOAL`, which is declared in a *game file* (`letters/dedicated-advanced.js:441`) — a game file is a load-order dependency of core navigation.
- `quiz-engine.js` reads `COLORS`, `SHAPES`, `PRAISE` globals directly.

**Fix:** an explicit event bus (or at least direct calls) for analytics instead of monkey-patching; validate registry starter names at startup; move shared constants (`CERT_STAR_GOAL`, `GAME_PROGRESS_MAX`) into a constants module loaded first.

---

## 4. Performance Findings

### 4.1 Server (quick, high-value wins)

| # | Issue | Location | Fix |
|---|---|---|---|
| S1 | `renderIndex()` re-reads the manifest + **79 templates synchronously** (`fs.readFileSync`) on **every request** to `/` | `render.js:15-32` | Render once at startup (or cache with mtime check); it's static content |
| S2 | `getManifest()` + `renderServiceWorker()` also re-parse/re-read per request | `render.js:7-9, 34-47` | Same cache |
| S3 | `Cache-Control: no-store` on **every** response, including CSS/JS/images | `app.js:13`, `static.js:46` | `no-store` only for `/` and `/sw.js`; `public, max-age=31536000, immutable` for hashed/versioned assets, short cache otherwise |
| S4 | No `ETag`/`Last-Modified` — no conditional requests ever | `static.js` | Add ETag (hash of path+mtime+size) → 304s |
| S5 | Whole files read into memory (`fs.promises.readFile`) then buffered | `static.js:41` | `fs.createReadStream` + pipe |
| S6 | Route handling is an if/else chain inside the request handler (OCP) | `app.js:17-54` | Small route table: `[{ method, pattern, handler }]` |
| S7 | `send()` duplicates response-writing logic that also exists inline in `static.js` | `app.js:8-15` vs `static.js:43-47` | One response module (SRP) |

### 4.2 Client

| # | Issue | Location | Fix |
|---|---|---|---|
| C1 | `fitOptText()` — writes `fontSize`, reads `scrollWidth`, up to **32 forced reflows per button**, called per option per round | `helpers.js:83-91`, used by `renderOptions` | Binary-search the font size, or measure with canvas `TextMetrics` |
| C2 | Per-frame DOM/layout reads in canvas loops: `querySelector(".screen.active")`, `$("ca-fb")`, `clientWidth/clientHeight` ~4×/frame | `catch-alphabet.js:511,564,592,617,877`; `touch-blast.js:680,698,700,853` | Cache field size on `resize` (both already have resize handlers); cache element refs |
| C3 | `saveProgress()` synchronously `JSON.stringify`s all state on **every star earned** | `progress.js:42-56`, called from `addStar` (`effects.js:45`) | Debounce (~500 ms) or `requestIdleCallback` |
| C4 | `caSndBoom()` allocates a ~48,000-sample noise buffer on **every explosion** | `catch-alphabet.js:65-68` | Generate once, reuse the AudioBuffer |
| C5 | `localStorage` write on every correct tap | `touch-blast.js:513-518` (`tbGiveCoins` → `tbSave`) | Batch saves (on level end / visibilitychange) |
| C6 | Ambient sparkles (`setInterval` 900 ms) + bubbles (1400 ms) + music scheduler (120 ms) keep firing while tab hidden | `effects.js:66,92`; `audio.js:125` | Pause/resume on `visibilitychange` (sparkles/bubbles already early-return but timers still fire) |
| C7 | `COLORS.find(x => x[0] === name)` linear scans inside loops (25-cell mazes, bingo grids) | `colors/dedicated.js:572-579, 634-641, 308…` | Precompute a `Map` name→hex once |
| C8 | Per-round re-creation of constant data (`sortItems`, `pairs`, `patterns`, `shapeEmojis`) | `colors/dedicated.js:459-468, 715-719, 777-788`; `dedicated-batch-b.js:198-207` | Hoist to module constants |
| C9 | 45 blocking classic scripts (~680 KB) — all render-blocking, no minification | manifest `scripts` | Short term: `defer` is impossible with order-dependent globals, but arcade/three.js/hello-buddy could load after first paint; long term: tiny bundle step (see §6 Phase 5) |
| C10 | `placeBubble()` reads `offsetWidth` + `clientWidth` every RAF frame after writing `textContent` → forced reflow every frame | `hello-buddy.js:560-571` | Cache bubble width; re-measure only when message changes |
| C11 | `kidVoiceFor(lang)` re-sorts **all** system voices on every `speak()` call | `voice.js:21-28,35` | Cache the chosen voice per language |
| C12 | Unbounded retry loop `while (b === a) b = nbpRandInt(min, max);` — pathological if a difficulty range ever shrinks to 1 value | `number-bubble-pop.js:205` | Bounded loop + fallback |
| C13 | RAF loops never explicitly cancelled; `tbLoop` keeps drawing while paused | `catch-alphabet.js:509-526`; `touch-blast.js:678-692` | `cancelAnimationFrame` on screen exit; skip draw while paused |

---

## 5. Duplication Hotspots (the biggest maintenance cost)

### 5.1 Across the 4 "dedicated" files (~2,400 lines total)

| Duplicated family | Count | Locations (examples) |
|---|---|---|
| Answer-handler skeleton (lock → sndYay/addStar/yayFb/speak → later(round++/winGame), else sndBoop/ohFb/shake) | **~25+** | `class-1-3:77,148,306,372,564,687,764,865`; `batch-a:52,107,181,281,314,340`; `batch-b:33,67,184,327`; `colors:85,109,181,331,407,503,583,654,737,816` |
| `start*()` template (`ensureAudio(); sndPop(); mode=…; round=1; next…(); show(…)`) | **38** | all 4 files |
| Win message `"You earned X star(s)!"` | **~39** | all 4 files |
| Shake-on-wrong (`classList.add("shake"); later(remove, 450)`) | ~25 | all 4 files |
| Distractor/near-option generators | ~10 | `nearOptions`/`coinOptions` (class-1-3:45,62), inline loops, `makeColorOptions` (colors:55), batch-b:201-207 |
| Whole game pairs copy-pasted | 3 | Symmetry Match (batch-a:81-112) ≈ Half Shape (batch-b:299-332) — identical win title; Shape Memory (batch-a:118-161) ≈ Color Memory (batch-b:77-112); Shape Builder frame ≈ Shape Tracing frame |

### 5.2 Across the 6 arcade games (~5,700 lines total)

| Duplicated family | Count |
|---|---|
| Store load/save (identical try/catch JSON + opts merge) | 6 (`caLoad/caSave` 126-150, `tbLoad/tbSave` 99-136, `atrnLoad/atrnSave` 73-105, `amLoad/amSave` 74-112, `fltrLoad/fltrSave` 107-139, `nbpLoad/nbpSave` 66-96) |
| Sound/voice wrappers (`xSnd`/`xSay`) | 6 |
| Pause UI | 6 |
| View switching + chip text | 6 |
| Toggles painting (internal `set(id,on,label)` closure) | 6 |
| Fullscreen suite | 2 verbatim suites (`catch-alphabet` 1236-1274 ≡ `touch-blast` 1016-1054) |
| Canvas DPR resize | 2 verbatim (`caResize` ≡ `tbResize`) |
| RAF loop skeleton | 2 |
| Win-card `set(id,v)` closure + star-rating formula + streak formula | 6 each |
| Drag state machine (90% character-identical) | 2 (`alphabet-match:738-817` ≡ `alphabet-train:950-1048`) |
| Byte-identical 26-entry word maps | 3 (`TB_WORDS` ≡ `ATRN_WORDS` ≡ `AM_WORDS`) |
| Same 8-color palette | 4 |

**A shared "arcade shell" module would eliminate roughly 1,500+ lines.**

### 5.3 Cross-cutting

| Duplicated family | Locations |
|---|---|
| Screen-id metadata in 5 parallel tables | `navigation.js` VIEW_HASH/CATEGORY_SCREENS/parentView/restoreViewFromState + `analytics.js` SCREEN_TITLES |
| `GAMES` derivation loop | `game-registry.js:16-24` ≡ `analytics.js:37-42` |
| Font-fit shrink loop | `helpers.js` `fitOptText` (83-91) ≡ `fitGameName` (157-169) |
| Luminance/ink logic — **3 implementations, 2 disagreeing formulas** (NTSC 0.299/0.587/0.114 vs WCAG 0.2126/0.7152/0.0722) | `helpers.js` `optTextOn`/`wcagLum`/`inkOn` |
| Oscillator+gain envelope | `audio.js` `tone` (15-28) ≡ `musicNote` (79-91) |
| Arpeggio preset | `audio.js` `sndYay`/`sndMatch`/`sndFanfare` + ad-hoc `hello-buddy.js:711-720` |
| Analytics payload shape | `analytics.js` 4 hand-built copies (122-130, 148-158, 212-219, 230-239) |
| Canvas readback preamble | `hello-buddy.js` 4× (764, 781, 814, 834) |
| Reduced-motion check | `progress.js:4-6` ≡ `hello-buddy.js:54-55` |
| **Color palettes with conflicting hex values** — "Red" is `#e84545` in `core.js COLORS` but `#e53935` in `RAINBOW_COLORS`/`MIX_HEX` | `core.js:49`, `batch-b:6-11`, `colors:359-366, 460-467, 698-701, 163, 724, 803` |
| 180 registry literals, 16-field schema, triple-encoded identity (`key === screen`, plus `mode` + `starter`) | all 6 registry files |

---

## 6. Refactoring Roadmap — small chunks, behavior-preserving

> **Ground rules:** keep all 9 tests green after every phase; respect manifest load order; the app intentionally has no build step — don't introduce one until Phase 5 (optional).
> **Before starting:** the working tree has uncommitted changes (`catch-alphabet.js`, `server.js`, `templates/sw.js`, catch-alphabet HTML, layout CSS). Commit or stash them first so refactors diff cleanly.

### Phase 0 — Safety net (½ day) — ✅ DONE (2027-01-02)
- **Tests:** ✅ 6 new tests in `tests/characterization.test.js`, one per duplication family plus two cross-cutting guarantees. Built on the proven jsdom harness from `analytics.test.js`/`prod-audit.mjs` (full app inlined, canvas/audio/speech stubbed) with a deterministic fake-timer queue so round-advance runs without real waiting.
  - Quiz engine (113 games) — `numbers/quiz.js` "Count to 20": count the DOM objects, wrong answer retries with no star/advance, correct answer earns a star and advances on the timer.
  - Dedicated answer skeleton (~40 handlers) — `colors/dedicated.js` "Color Fun": name/find rounds alternate, 10 correct answers win and persist progress.
  - Memory-flip mechanics — `shared/dedicated-batch-a.js` "Shape Memory": pairs match by `data-shape`, mismatches flip back, matched cards lock, 3 pairs advance the round.
  - Arcade DOM game — `arcade/find-the-letter.js`: menu starts a run, first letter wins, score/streak/progress update (characterized the real HUD-refresh-on-render timing).
  - Cross-cutting: `later()`'s navigation guard cancels pending game timers; progress save/restore round trip.
- Expectations are derived from the DOM (counted objects, `data-shape` pairs, the shown word), so they stay valid under any internal refactor. Suite: 20/20 passing.
- This is what makes every later phase safe.

### Phase 1 — Server quick wins (½ day, isolated, directly testable) — ✅ DONE (2027-01-02)
- **S1/S2:** ✅ `render.js` now builds the manifest + rendered outputs once (lazily) and keeps them in memory; `fs.watch` (unref'd, recursive) invalidates the cache when templates/manifest change, so edits are picked up without a restart.
- **S3/S4/S5:** ✅ `static.js` sends `public, max-age=300` + `ETag` + `Last-Modified`, answers conditional requests with `304`, and streams via `createReadStream` instead of buffering. `/`, `/index.html`, `/sw.js`, `/api/health` stay `no-store` (SW update detection needs fresh bytes).
- **S6/S7:** ✅ `app.js` uses an exact-match route table; response writing extracted to `server/response.js`.
- **Tests:** ✅ 5 new tests in `tests/server-http.test.js` (cache policy per route class, ETag/304 incl. weak-validator + stale-validator cases, byte-exact streaming, HEAD, 405/404/query guards). Suite: 14/14 passing.
- **Measured:** first `/` request 53.6 ms (one-time cache build); subsequent requests 4.5–15.6 ms with zero disk reads; template edit → picked up without restart ✓.

### Phase 2 — Unify data (1 day, low risk, high value) — ✅ DONE (2027-01-02)
- **One color registry:** ✅ `core.js COLORS` is now the single source of truth with precomputed `COLOR_LIST`/`COLOR_BY_NAME`/`COLOR_NAMES` + `colorHex(name)` accessor. Deleted `CG_COLORS` (batch-b), the literal `RAINBOW_COLORS`/`sortColors`/`MIX_HEX` hex tables (now derived from the registry), and every `COLORS.find(...)` linear scan (C7) in `colors/dedicated.js`, `quiz-engine.js colorName`, batch-a/b. **Deliberate consistency change:** Rainbow Order's purple is now "Purple"/`#9457e8` (was "Violet"/`#9c27b0`) so the sorting game matches the rest of the app; its spoken line was updated too. (`quiz-engine.js Q_RAINBOW` keeps Indigo/Violet — that's the classic 7-color sequence for the *different* "what comes next" quiz, out of scope.)
- **One distractor builder:** ✅ `buildDistractors(correct, pool, count = 3, isWrong)` in `helpers.js` replaced ~12 copy-pasted `shuffle(pool.filter(...)).slice(0, n)` one-liners (batch-b Color Guess/Mix/Speed, `colors/dedicated.js` Color Find/Shadow/Color Wheel/Color Pattern + deleted `makeColorOptions`, batch-a Logic Grid, `colors/quiz.js` C2Name + six `pickFrom`+spread sites). The **numeric** generators (`makeOptions`, `makeMissingOptions`, nearOptions, coinOptions, Shape Count) keep their deliberately tuned distributions — near-bias, coin steps, board exclusion — which plain uniform sampling would change; documented in the function comment.
- **One `fitText` core:** ✅ `fitText(el, step, guard, min, fallback)` in `helpers.js`; `fitOptText` and `fitGameName` are now thin wrappers (same step/guard/floor values), public names unchanged.
- **One luminance core:** ✅ `lumFromChannels` + `hexLum` shared by `wcagLum` and a re-implemented `optTextOn`. The old NTSC formula (0.299/0.587/0.114, cut 0.55) is gone. **Threshold 0.35, not 0.55** — calibrated programmatically: WCAG and NTSC rank a few mid-tones differently (e.g. `#ff5d8f`), so no single threshold matches NTSC everywhere; 0.35 reproduces *every* ink decision for every hex that actually reaches `optTextOn` (the COLORS palette, rainbow/mix hexes, `#fff`), verified across all palette values before shipping.
- **Registry factory:** ✅ `registerCategory(category, defaults, rows)` in `registry/base.js`; all six catalogs rewritten (verified field-by-field identical via a vm deep-compare before writing). Rows keep genuinely per-game fields; category-uniform `subject`/`music` move to defaults. `key`/`screen` auto-derived (dedicated → screen id, quiz → mode + `screen-quiz`); load-time schema validation + duplicate mode/key detection throw immediately. `smoke.test.js readGames()` now evaluates the real factory in a `vm` instead of text-parsing `{ key: "` lines. **Startup starter check** deferred to `window load` in `game-registry.js` (`validateGameStarters`) — at script-eval time the quiz starters haven't loaded yet — so a typo'd/renamed starter is reported at startup instead of dead-clicking silently.
- **Deviations from the original plan (intentional):**
  1. Serials are **per-category 1..30**, not a global counter — the visible `#N` card badge and `prod-audit`'s `category:serial` uniqueness rule depend on it.
  2. `starter` stays **explicit** on each row — names are irregular (`startShadowColors`, `startCFoodColor`, …) and can't be reliably derived.
  3. `bands` validation accepts any non-empty list of class numbers (superstars use `[4]` = class 4 only; consumed via `includes`).
- Suite: 20/20 green; `prod-audit` + `css-coverage` re-verified.

### Phase 3 — Deduplicate game scaffolding (2-3 days, the biggest win)
- ✅ **3a — `winSub(phrase)` + timer leaks (done 2027-01-02).** Shared subtitle builder next to `winGame` in `daily-adventure.js`; 69 hand-rolled `` `You earned ${stars} star${stars===1?"":"s"}! …` `` subtitles replaced (also fixes the pre-existing "1 stars!" bug everywhere). The two raw `setTimeout` leaks flagged below → `later()` in `colors/dedicated.js` (mixed-match border reset, sort-bin pop). Other `setTimeout` uses (count-up chimes, resizers, number-game effects) are short-lived cosmetic timers and were left as-is by design.
- ✅ **3b — `startGame(cfg)` factory (done 2027-01-02).** `startGame({ mode, screen, reset, next })` in `helpers.js`; 61 of 67 dedicated `start*()` templates converted by strict-grammar script. 6 kept hand-written because their setup isn't a one-liner: `startOrder`, `startAbcOrder`, `startMemory` (forEach board setup), `startTracing`/`startHindiTrace` (canvas init), `startEvenOdd` (onclick wiring in reset). `startHundred`'s `next` is `buildBoard()` (chains to `nextHunt()`).
- ✅ **3c — `answerTap(cfg, correct, btn, e)` driver (done 2027-01-02).** One answer skeleton in `helpers.js`: lock → `sndYay`/`addStar`/`yayFb`/`[voice]`/`[reveal]` → `later(advance, delay)`; wrong → `sndBoop`/`ohFb`/shake. All **39** named dedicated answer handlers converted (compact batch-a/b + big-kids/advanced + class-1–3 + colors/letters/numbers/shapes + hindi-teen-days). cfg carries `fb`, `okMsg`, `wrongMsg`, optional `speakOk`+`voice`, `reveal()` (per-round DOM paint), `shake: false`, `delay`, and `advance` (round++ → next-or-win). Games with multi-step mechanics (memory pairs, tracing canvas, painting, tile placement) and the quiz engine keep their own handlers — quiz-engine's `quizStart` remains the proven reference pattern.
- ⬜ **Shared win-card builder** (`showWinCard({title, stars, best, unlocks, onNext})`) — 6+ copies; deferred (win-card markup varies per entry point).
- ✅ **3d — Arcade shell module (2027-01-02).** ✅ `public/js/games/arcade/shell.js` added — one global `ARCADE_SHELL`, side-effect-free at load, manifest slot before the arcade block. Absorbs only byte-identical (or trivially parameterised) duplication: store primitives (`readStore`/`writeStore`/`mergeOpts`/`clampInt`), `calm`/`snd`/`say` gating (reuses shared `prefersReducedMotion`), `setText`/`paintToggle`/`bump`, pause UI, `showView`/`currentView`, scoring (`accPct`/`starN`/`starString`/`streakGain`/`FINISH_BONUS`), tone feedback banner with token guard (`fbTone`/`fbCancel`), fullscreen suite, DPR canvas sizing, `makeLoop` RAF helper, shared `WORDS`/`COLORS`/`letterColor`. ✅ `find-the-letter.js` refit — first and safest candidate (DOM-based, characterization-covered): every listed family now delegates; suite 20/20 + audit CLEAN. ✅ `number-bubble-pop.js` refit — same families as fltr (fb/scoring/views/pause/toggles); 20/20. ✅ `alphabet-match.js` + `alphabet-train.js` refit — showView/pause/toggles/scoring/win-cards/bump/`now`; `AM_COLORS`/`AM_WORDS`/`ATRN_COLORS`/`ATRN_WORDS` now alias the shared `ARCADE_SHELL.COLORS`/`WORDS`; `atrnRenderWinTrain` uses `letterColor`; suite 20/20 + audit CLEAN (no characterization tests for these two — audit is the gate). ✅ `touch-blast.js` refit — fs suite → `ARCADE_SHELL.fs` (toggle/exitGame/paintBtn delegations; internal `tbIsFs`/`tbRequestFullscreen`/`tbExitFs` removed), `tbResize` → `sizeCanvas`, `tbBump`/`tbColorFor`/`tbPaintToggles`/load-save primitives/scoring/win+finale cards/`now` delegated, palette+word aliases; **`makeLoop` added to the shell** (dt clamp, screen-leave auto-stop via `onExit`, silent `shouldTerminate`, `start()` no-double-start guard, `stop()` cancel — pause/draw-while-paused stays game-side, active-check runs before shouldTerminate per the design brief) and `tbLoop`/kickoff delegated to it; two new characterization tests pin the contract (manual frame pump for the shell + jsdom translate-capture for tb's draw-while-paused / frozen-update / auto-stop-on-leave). Suite **22/22** + audit CLEAN. ⬜ `catch-alphabet.js` deferred (uncommitted user work; its star formula and store differ — future refit uses `fs`/`sizeCanvas`/`setPauseUI(…, iconOnly)`/`makeLoop` and keeps its own variants). Deliberately NOT absorbed: whole-store loaders (best-keying/clamps/scalars differ per game; raw parse kept for corrupt-storage zero drift), win-card field lists, toggle/visibility handlers, praise arrays, icon-only pause style + in-game class + extra views (ca/tb), fb variant A (run.fbUntil — tb) and B (show class — am/atrn).

### Phase 4 — Split god files into small chunks (2-3 days)
- **Per-game namespace objects** to end global-scope collisions:
  ```js
  window.CatchAlphabet = (function () { /* state + logic */ return { start, pause, resume }; })();
  ```
  Registry entries reference `CatchAlphabet.start` instead of stringly `startCatchAlphabet`.
- Split `class-1-3-dedicated.js` and `colors/dedicated.js` **one game per file** (or per theme), registered in the manifest.
- `hello-buddy.js`: split into `buddy-scene.js` (three.js setup), `buddy-model.js` (buildKid/drawFace), `buddy-behavior.js` (walk/laugh/messages); move `window.__buddy` test API into a test-only file excluded from the manifest.
- `navigation.js`: derive `VIEW_HASH`/`parentView` from registry metadata (add `parent`/`category` fields to registry rows); move the 6 arcade screens into the registry with a `zone: "arcade"` flag.
- `analytics.js`: one `payload()` builder; replace monkey-patching with explicit `trackScreenEnter/trackWin/trackStar` calls (or a 20-line event bus).
- `progress.js`: one `SCHEMA` object (field, default, validate, apply) consumed by `loadProgress`/`saveProgress`/`resetProgress` — adding a setting becomes one edit.
- `audio.js`: extract `envelope(dest, freq, t0, opts)` shared by `tone`/`musicNote`; move `syncMusicBtns`/`toggleMusicBtn` DOM code out of the audio engine.

### Phase 5 — Optional: content files & modules (later)
- Move `FLTR_DB`, `SPLASH_DRAWINGS`, `Q_*` word pools, level curves into `public/data/*.json` fetched once at boot (content editable without touching code — true OCP).
- If a build step is ever acceptable: ES modules + esbuild would replace the global-scope/load-order system entirely (manifest order becomes imports). The SW precache already handles offline, so this is a pure-devex win. Not required for any of Phases 1-4.

---

## 7. Estimated Impact

| Area | Before | After plan |
|---|---|---|
| Game scaffolding code | ~40 hand-written copies | 2 factories + config objects |
| Arcade games | ~5,700 lines, 6× duplication | ~4,200 lines, shared shell |
| Add a game | 5+ edit sites | registry row + partial (+ manifest only if new screen) |
| Add a setting | 3 coordinated edits (load/save/reset) | 1 schema entry |
| `/` request | ~80 sync disk reads | 0 (cached) |
| Static assets | `no-store`, no 304s | immutable cache + ETag |
| Same color in different games | conflicting hex | single source |

## 8. Risks & Constraints

1. **Load-order coupling** — every phase must keep the manifest order valid; the registry factory and namespace objects actually *reduce* this risk.
2. **Behavior preservation** — this is a kids' app; visual/UX regressions matter. Use the existing puppeteer audit (`npm run test:audit`) + new Phase 0 tests as the safety net.
3. **Uncommitted work** — 5 files modified in the working tree; commit/stash before refactoring.
4. **Dead code to verify before deleting** — `tbDrawSpace()` (unreachable theme), `atrnRelPhrase()` (alias), `fltrWord()` (vestigial).
5. **Don't refactor everything at once** — each phase is independently shippable and testable; stop anytime.