"use strict";
/* Static smoke tests for Little Mind Games.
   No dependencies — run with: node tests/smoke.test.js */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const html = read("index.html");
/* JS/CSS are split into ordered modules; concatenate in the exact order
   index.html loads them so load-time behaviour matches the browser. */
const jsFiles = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
const cssFiles = [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)].map((m) => m[1]);
check("index.html loads js/ and css/ modules in order", jsFiles.length >= 20 && cssFiles.length >= 2,
  `js=${jsFiles.length} css=${cssFiles.length}`);
const js = jsFiles.map(read).join("\n");
const css = cssFiles.map(read).join("\n");
check("every loaded js/css module exists on disk",
  [...jsFiles, ...cssFiles].every((f) => fs.existsSync(path.join(root, f))),
  [...jsFiles, ...cssFiles].filter((f) => !fs.existsSync(path.join(root, f))).join(","));
const sw = read("sw.js");
const manifest = JSON.parse(read("manifest.json"));

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : " — " + detail}`);
  if (!ok) failures++;
}

/* 1. Every inline onclick/oninput/onchange handler is defined in js/*.js */
const handlers = new Set(
  [...html.matchAll(/\bon(?:click|input|change)\s*=\s*["'](\w+)\s*\(/g)].map((m) => m[1])
);
const defs = new Set([
  ...[...js.matchAll(/^\s*(?:async\s+)?function\s+(\w+)/gm)].map((m) => m[1]),
  ...[...js.matchAll(/^\s*(?:const|let|var)\s+(\w+)\s*=/gm)].map((m) => m[1]),
]);
const missingHandlers = [...handlers].filter((h) => !defs.has(h));
check("all inline handlers defined", missingHandlers.length === 0, missingHandlers.join(","));

/* 2. Every $("id") / getElementById("id") reference exists in index.html
      (except IDs created dynamically by JS — allowlist those) */
/* sb-outline (Shape Builder) and ss-bin (Shape Sort) are created by
   nextShapeBuilder / nextShapeSort, not present in the static HTML. */
const dynamicIds = new Set(["sh-name", "mmg-left", "mmg-right", "sb-outline", "ss-bin"]);
const htmlIds = new Set([...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]));
const refs = new Set([
  ...[...js.matchAll(/\$\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]),
  ...[...js.matchAll(/getElementById\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]),
]);
const missingIds = [...refs].filter((id) => !htmlIds.has(id) && !dynamicIds.has(id));
check("$() id references exist", missingIds.length === 0, missingIds.join(","));

/* 3. No duplicate IDs in index.html */
const idCounts = {};
for (const id of htmlIds) idCounts[id] = (idCounts[id] || 0) + 1;
const dupes = Object.entries(idCounts).filter(([, n]) => n > 1).map(([id]) => id);
check("no duplicate ids", dupes.length === 0, dupes.join(","));

/* 4. Every start*() game function is wired from at least one button
      (function declarations only — local consts like `startL` are not games;
       startMusic is a music helper, not a game entry point) */
const fnDefs = new Set([...js.matchAll(/^\s*(?:async\s+)?function\s+(\w+)/gm)].map((m) => m[1]));
/* Game cards are rendered from the GAMES registry, so a starter is
   "wired" if it is an inline handler in the HTML or a GAMES entry.
   startStarPop is the win-screen mini-game, called from winGame() —
   not a game card. startMusic is a music helper. */
const registryStarters = new Set(
  [...js.matchAll(/starter:\s*"(\w+)"/g)].map((m) => m[1])
);
const unwired = [...fnDefs].filter(
  (d) => d.startsWith("start") && d !== "startMusic" && d !== "startStarPop"
    && !html.includes(d + "(") && !registryStarters.has(d)
);
check("all start* functions wired", unwired.length === 0, unwired.join(","));

/* 5. GAMES registry: the single source of truth for all 150 games.
      Cards are rendered from it, and MUSIC_FOR_MODE / GAME_CATEGORY /
      serials are derived from it — so the registry itself must be
      complete, unique and internally consistent. */
const gamesBlock = js.match(/const GAMES\s*=\s*\[([\s\S]*?)\n\];/);
const games = gamesBlock
  ? [...gamesBlock[1].matchAll(/\{ key: "([^"]+)", mode: "([^"]+)", screen: "([^"]+)", starter: "([^"]+)", title: "([^"]*)", emoji: "([^"]*)", color: "([^"]+)", category: "(\w+)", subject: "([^"]+)", bands: \[([^\]]*)\], skill: "([^"]*)", difficulty: (\d+), music: "(\w+)", serial: (\d+) \}/g)]
    .map((m) => ({ key: m[1], mode: m[2], screen: m[3], starter: m[4], category: m[8], subject: m[9], bands: m[10], difficulty: +m[12], music: m[13], serial: +m[14] }))
  : [];
check("GAMES registry has 180 entries", games.length === 180, `found ${games.length}`);
const perCategory = {};
for (const g of games) perCategory[g.category] = (perCategory[g.category] || 0) + 1;
check("30 games per category (6 categories)", Object.keys(perCategory).length === 6 && Object.values(perCategory).every((n) => n === 30), JSON.stringify(perCategory));
check("GAMES keys and modes are unique", new Set(games.map((g) => g.key)).size === 180 && new Set(games.map((g) => g.mode)).size === 180);
check("every GAMES entry has a defined starter, a real screen and valid music/subject",
  games.every((g) => fnDefs.has(g.starter) && htmlIds.has(g.screen) && ["numbers", "letters", "fun"].includes(g.music) && g.subject && g.bands.trim() && g.difficulty >= 1),
  games.filter((g) => !fnDefs.has(g.starter) || !htmlIds.has(g.screen)).map((g) => g.key).join(","));
const dedicated = games.filter((g) => g.screen !== "screen-quiz");
check("67 dedicated screens + 113 shared-quiz games", dedicated.length === 67 && games.length - dedicated.length === 113 && new Set(dedicated.map((g) => g.screen)).size === 67);
check("serials run 1–30 within each category",
  Object.entries(perCategory).every(([cat]) => {
    const serials = games.filter((g) => g.category === cat).map((g) => g.serial).sort((a, b) => a - b);
    return serials.join(",") === Array.from({ length: 30 }, (_, i) => i + 1).join(",");
  }));
check("MUSIC_FOR_MODE and categories are derived from GAMES",
  /const MUSIC_FOR_MODE = \{ cert: "home" \}/.test(js)
  && /for \(const g of GAMES\)/.test(js) && /MUSIC_FOR_MODE\[g\.mode\] = g\.music/.test(js)
  && /QUIZ_CATEGORY\[g\.mode\] = g\.category/.test(js) && /GAME_CATEGORY\[g\.screen\] = g\.category/.test(js));
check("cards render from GAMES into 6 data-grid containers (no static cards)",
  /function renderGameCards\(\)/.test(js) && /renderGameCards\(\);/.test(js)
  && (html.match(/data-grid="/g) || []).length === 6 && !/class="game-card/.test(html));

/* 5b. Phase 2 — My Class -> Subject -> Skill Path (guided flow over the
       same GAMES registry; free-play categories unchanged). */
check("My Class screens exist (class / subject / path)",
  ["screen-class", "screen-subject", "screen-path", "class-grid", "subject-grid", "path-head", "path-body", "myclass-banner"].every((id) => htmlIds.has(id)));
check("class picker has 5 bands (0..4) and 6 subjects",
  /const CLASSES = \[/.test(js) && /band: 4/.test(js) && /const SUBJECTS = \[/.test(js)
  && ["maths", "english", "hindi", "art", "shapes", "logic"].every((k) => js.includes(`key: "${k}"`)));
check("every band has games in at least one subject (no dead-end picker)",
  [0, 1, 2, 3, 4].every((b) => games.some((g) => g.bands.split(",").map(Number).includes(b))));
check("Hindi games are tagged subject hindi (not english)",
  games.filter((g) => g.key.startsWith("screen-hindi") || g.key.startsWith("l-hindi")).every((g) => g.subject === "hindi")
  && games.filter((g) => g.subject === "hindi").length >= 4);
check("Measurement is tagged maths (not logic)",
  games.find((g) => g.key === "screen-measure")?.subject === "maths");
check("resetProgress clears My Class state and refreshes the banner",
  /function resetProgress\(\)[\s\S]*?selectedBand = null/.test(js)
  && /function resetProgress\(\)[\s\S]*?currentBand = null/.test(js)
  && /function resetProgress\(\)[\s\S]*?lastPathContext = null/.test(js)
  && /function resetProgress\(\)[\s\S]*?updateMyClassBanner\(\)/.test(js));
check("guided flow wired: startAdventure -> class/subject, Play Next scoped to path",
  /function startAdventure\(\)[\s\S]*?showSubjectPicker\(\)/.test(js)
  && /function showClassPicker\(\)/.test(js) && /function renderSubjects\(\)/.test(js)
  && /function renderPath\(\)/.test(js) && /function gamesForSubject\(/.test(js)
  && /function nextGameCard\(\)[\s\S]*?lastPathContext/.test(js)
  && /function parentView\(id\)[\s\S]*?screen-path/.test(js));
check("selected class persists in progress storage",
  /selectedBand/.test(js) && /data\.selectedBand/.test(js) && /selectedBand,/.test(js));
check("home shows My Class banner and free-play heading",
  /id="myclass-banner"/.test(html) && /All Games — Free Play/.test(html)
  && /\.myclass-banner/.test(css) && /\.class-card/.test(css) && /\.path-skill/.test(css));
check("banners stack text above buttons (both My Class and Daily)",
  (html.match(/class="mc-head"/g) || []).length === 2
  && (html.match(/class="mc-actions"/g) || []).length === 2
  && /\.myclass-banner \{[^}]*flex-direction:column/.test(css)
  && /\.mc-head \{[^}]*display:flex/.test(css)
  && /\.mc-actions \{[^}]*display:flex/.test(css));

/* 6. Manifest references only existing files */
const missingManifest = manifest.icons
  .map((i) => i.src)
  .filter((src) => !fs.existsSync(path.join(root, src)));
check("manifest icons exist", missingManifest.length === 0, missingManifest.join(","));
check("manifest has PNG maskable icons",
  manifest.icons.some((i) => i.purpose === "maskable" && i.type === "image/png"));

/* 7. Service worker caches only existing files */
const swAssets = [...sw.matchAll(/"\.\/(.+?)"/g)].map((m) => m[1]);
const missingSw = swAssets.filter((a) => a !== "" && !fs.existsSync(path.join(root, a)));
check("service worker assets exist", missingSw.length === 0, missingSw.join(","));
check("service worker has cache version", /CACHE_NAME\s*=\s*"littlemindgames-v\d+"/.test(sw));

/* 8. No analytics/tracking in the shipped HTML */
check("no Google Tag Manager", !/googletagmanager|gtag\(/.test(html));

/* 9. CSS braces balanced and no dead legacy selectors */
check("CSS braces balanced", css.split("{").length === css.split("}").length);
check("no dead legacy CSS", !/\.cat-nav-header|\.tracing-opt|\.btn-pink/.test(css));

/* 10. Navigation: Back goes one level up, Home goes to the root.
       Category/certificate topbars show only Back; game topbars show both. */
check("goBack defined", /function goBack\(\)/.test(js));
const catScreens = {};
{
  const m = js.match(/const CATEGORY_SCREENS\s*=\s*\{([\s\S]*?)\n\};/);
  for (const mm of (m ? [...m[1].matchAll(/(\w+)\s*:\s*"(screen-[^"]+)"/g)] : []))
    catScreens[mm[1]] = mm[2];
}
/* GAME_CATEGORY is now derived from the GAMES registry (dedicated
   entries only), so rebuild it from `games` instead of a literal. */
const gameCat = {};
for (const g of dedicated) gameCat[g.screen] = g.category;
check("GAME_CATEGORY covers all 67 dedicated games",
  Object.keys(gameCat).length === 67 &&
  Object.values(gameCat).every((c) => c in catScreens) &&
  Object.keys(gameCat).every((id) => htmlIds.has(id)),
  `found ${Object.keys(gameCat).length}`);
check("no legacy cat-back-btn / Home-as-Back in topbars", !/cat-back-btn/.test(html));
check("Back buttons: 6 categories + 68 game screens + certificate + 3 My Class screens + Daily Adventure",
  (html.match(/class="nav-btn back-btn"/g) || []).length === 79,
  `found ${(html.match(/class="nav-btn back-btn"/g) || []).length}`);
{
  // Per-screen topbar shape, based on the screen div that opens each block.
  const blocks = {};
  const re = /<div class="screen[^>]*id="(screen-[^"]+)"/g;
  let m;
  const starts = [];
  while ((m = re.exec(html))) starts.push([m[1], m.index]);
  for (let i = 0; i < starts.length; i++)
    blocks[starts[i][0]] = html.slice(starts[i][1], i + 1 < starts.length ? starts[i + 1][1] : html.length);
  const hasNav = (id) => blocks[id] && blocks[id].includes('class="nav-btn back-btn"')
    && blocks[id].includes('class="nav-btn home-btn"') && blocks[id].includes('class="nav-btn sound-btn"');
  const gamesOk = [...Object.keys(gameCat), "screen-quiz"].every(hasNav);
  const catsOk = Object.values(catScreens).every(hasNav);
  check("every topbar (68 game screens + 6 categories + Daily Adventure) has Back + Home + Sound pills", gamesOk && catsOk && hasNav("screen-daily"),
    `gamesOk=${gamesOk} catsOk=${catsOk}`);
}
const navCounts = ['back', 'home', 'sound'].map((k) => (html.match(new RegExp(`nav-label">${k[0].toUpperCase() + k.slice(1)}</span>`, 'g')) || []).length);
check("all 79 topbars use labelled nav pills (Back/Home/Sound)", navCounts.every((n) => n === 79), `counts=${navCounts}`);
check("nav bar is sticky and uses labelled pill buttons",
  /position: sticky/.test(css) && /\.nav-btn\s*\{/.test(css) && /\.back-btn\s*\{[^}]*linear-gradient/.test(css));
check("sound toggle swaps only the icon span (label preserved)",
  /function syncSoundBtns\(\)/.test(js) && !/\.sound-btn"\)\.forEach\(b => b\.textContent = soundOn/.test(js));
check("guess/stage objects are sized larger than answer buttons",
  /\.object-area \.obj \{ font-size: clamp\(56px, 22vw, 140px\)/.test(css)
  && /\.add-group \.obj, \.group \.obj \{ font-size: clamp\(52px, 20vw, 140px\)/.test(css)
  && /\.word-row \.w-emoji \{ font-size: clamp\(64px, 20vw, 140px\)/.test(css)
  && /\.fill-chip \{ width: clamp\(60px, 14vw, 104px\); height: clamp\(70px, 16vw, 124px\)/.test(css));
check("win screen offers More Games (back to category)", /onclick="goBack\(\)"[^>]*>\s*↩ More Games/.test(html));
check("win screen flanks the trophy with Home (left) and More Games (right)",
  /<div class="win-topbar">[\s\S]*?onclick="goHome\(\)"[^>]*>🏠 Home[\s\S]*?<div class="trophy">[\s\S]*?onclick="goBack\(\)"[^>]*>↩ More Games/.test(html));
check("win screen is full-page with Play Next pinned to the bottom",
  /id="win-next"[^>]*onclick="playNext\(\)"[^>]*hidden/.test(html) &&
  /function playNext\(\)[\s\S]*?nextGameCard\(\)[\s\S]*?\.click\(\)/.test(js) &&
  /#screen-win \.win-actions[\s\S]*?margin-top: auto/.test(css) &&
  /\.btn-next\[hidden\] \{ display: none/.test(css));

/* 11. Regression: Symmetry / Half Shape halves must preserve each shape's
      own geometry (wrapper + shapeDiv), not overwrite clip-path, which
      turned Square/Rectangle/Triangle/... into identical rectangles. */
check("halfShapeDiv preserves shape geometry via shapeDiv wrapper",
  /function halfShapeDiv[\s\S]*?wrap\.appendChild\(shapeDiv\(name\)\)/.test(js) &&
  !/function halfShapeDiv[\s\S]*?d\.style\.clipPath = half/.test(js));

/* 12. Regression: Shape Memory cards are .opt (72–128px) and must sit in
      1fr tracks, not fixed 60px columns that they overflow and overlap. */
check("Shape Memory grid uses 1fr tracks",
  /grid-template-columns:repeat\(3,1fr\)/.test(js) &&
  !/grid-template-columns:repeat\(3,60px\)/.test(js));

/* 13. Regression: Build Pattern must offer 3 distinct options. Passing
       [bldAnswer, s2] (bldAnswer IS s2) offered the same correct shape
       twice, so every tap won. */
check("Build Pattern offers 3 distinct options",
  /function nextBuildPattern[\s\S]*?shuffle\(SHAPE_NAMES\.filter\(s => s !== bldAnswer\)\)\.slice\(0, 2\)/.test(js) &&
  !/shuffle\(\[bldAnswer, s2\]\)/.test(js));

/* 14. Regression: Shape Maze is a 6×6 grid — it must use the 6-column
       .shape-maze-grid (the 5-column .maze-grid wrapped it into 8 rows),
       name the real target shape in its prompt, and mark the start tile. */
check("Shape Maze uses 6-column grid, dynamic prompt and start marker",
  /<div class="shape-maze-grid" id="smz-grid">/.test(html) &&
  /function nextShapeMaze[\s\S]*?\$\("smz-prompt"\)/.test(js) &&
  /pathIdx === 0 \? "box-shadow:0 0 0 3px #ff9532/.test(js));

/* 15. Regression: Shape Safari / Shape Tracing stage shapes must not
       run the blob-wobble animation, which rounds a Square into a blob
       indistinguishable from a Circle. */
check("stage shapes keep true geometry (no blob-wobble)",
  /function nextShape[\s\S]*?stageShape\.style\.animation = "none"/.test(js) &&
  /function nextShapeTracing[\s\S]*?d\.style\.animation = "none"/.test(js));

/* 16. Responsive no-scroll layout: all 68 game screens (67 dedicated
       + shared screen-quiz) are fixed-height .screen.game
       (no .scrollable); only home, 5 categories and the
       certificate scroll. Guess bars are pinned to the bottom. */
check("68 game screens are no-scroll .screen.game",
  (html.match(/<div class="screen[^"]* game"/g) || []).length === 68,
  `found ${(html.match(/<div class="screen[^"]* game"/g) || []).length}`);
check("only menus keep .scrollable",
  (html.match(/class="screen[^"]*scrollable"/g) || []).length === 12 &&
  !/id="screen-win"[^>]*scrollable/.test(html));
check("scrollable screens are fixed-height internal scrollers (mobile-safe)",
  /\.screen\.scrollable \{[^}]*height: 100dvh;[^}]*max-height: 100dvh;[^}]*overflow-y: auto;[^}]*overflow-x: hidden;[^}]*overscroll-behavior: contain;[^}]*touch-action: pan-y;/.test(css) &&
  /#screen-more \{[^}]*height: 100dvh;[^}]*overflow-y: auto;[^}]*overscroll-behavior: contain;/.test(css));
check("navigation resets the internal scroll position",
  /function show\([\s\S]*?target\.scrollTop = 0;/.test(js));
check("game screens are height:100dvh with overflow hidden",
  /\.screen\.game \{\s*height: 100dvh;\s*max-height: 100dvh;\s*overflow: hidden;/.test(css));
check("guess bar pinned to bottom in game screens",
  /\.screen\.game \.options,[\s\S]*?margin-top: auto;[\s\S]*?position: sticky;[\s\S]*?bottom: calc\(6px/.test(css));
check("tablet and laptop breakpoints present",
  /@media \(min-width: 768px\)/.test(css) && /@media \(min-width: 1024px\)/.test(css));

/* 17. Object grid by count: 3 columns by default (10 => 3,3,3,1),
       2 columns for 2 and 4, 4 columns for 13+, size keyed to rows. */
check("object grid is 3 columns by default, 2 for 2/4, 4 for 13+",
  /\.screen\.game \.object-area,[\s\S]*?grid-template-columns: repeat\(3, 1fr\)/.test(css) &&
  /:nth-child\(2\):last-child\)[\s\S]*?repeat\(2, 1fr\)/.test(css) &&
  /:nth-child\(4\):last-child\)[\s\S]*?repeat\(2, 1fr\)/.test(css) &&
  /:nth-child\(13\)\)[\s\S]*?repeat\(4, 1fr\)/.test(css));
check("object size shrinks with row count (7-9 and 10-12 tiers)",
  /:nth-child\(7\)\) \.obj \{ font-size: max\(38px, min\(12vw, 9\.5dvh\)\)/.test(css) &&
  /:nth-child\(10\)\) \.obj \{ font-size: max\(32px, min\(10vw, 8dvh\)\)/.test(css));

/* 18. Tracing never auto-advances: completion requires a real stroke
       (accumulated path length >= 160px) and only the Done button
       (traceNextLetter / htNextLetter) moves to the next letter. */
const traceCoverage = js.match(/function checkTraceCoverage\(\) \{[\s\S]*?\n\}/);
const htCoverage = js.match(/function checkHtCoverage\(\) \{[\s\S]*?\n\}/);
check("English tracing has no auto-advance",
  !!traceCoverage && !/later\(/.test(traceCoverage[0]) && !/loadTraceLetter\(nextL\)/.test(traceCoverage[0]));
check("Hindi tracing has no auto-advance",
  !!htCoverage && !/later\(/.test(htCoverage[0]) && !/loadHtLetter\(next/.test(htCoverage[0]));
check("tracing requires real stroke length before celebrating",
  /tracePathLen >= 160/.test(js) && /htPathLen >= 160/.test(js) &&
  /tracePathLen \+= Math\.hypot/.test(js) && /htPathLen \+= Math\.hypot/.test(js));
check("Done buttons are the only way forward in tracing",
  /onclick="traceNextLetter\(\)"[^>]*>✅ Done!/.test(html) &&
  /onclick="htNextLetter\(\)"[^>]*>✅ आगे!/.test(html) &&
  /function traceNextLetter\(\)/.test(js) && /function htNextLetter\(\)/.test(js));

/* 19. Header / footer / button containers: home hero is a real <header>,
       the footer owns the star total + parent reset, and action rows use
       the shared .button-container class. */
check("home has hero header and app footer",
  /<header class="hero-header">/.test(html) && /<footer class="app-footer">/.test(html));
check("footer owns total stars and parent reset",
  /<footer class="app-footer">[\s\S]*?class="total-stars"[\s\S]*?class="parent-reset"/.test(html));
check("button containers wrap certificate + install actions",
  (html.match(/class="[^"]*button-container[^"]*"/g) || []).length >= 2
  && /\.button-container\s*\{[^}]*display:\s*flex/.test(css));
check("header/footer styled with rainbow trim",
  /\.hero-header::before/.test(css) && /\.app-footer::before/.test(css) && /\.cat-header::before/.test(css));


/* 20. Phase 3 — Superstars (Class 4-5, band 4), Daily Adventure, adaptive difficulty. */
check("Superstars category: 30 band-4 quiz games covering all 6 subjects",
  games.filter((g) => g.category === "superstars").length === 30
  && games.filter((g) => g.category === "superstars").every((g) => g.screen === "screen-quiz" && g.bands.trim() === "4")
  && ["maths", "english", "hindi", "art", "shapes", "logic"].every((s) => games.some((g) => g.category === "superstars" && g.subject === s)));
check("Superstars wired: category screen, CATEGORY_SCREENS, home card and theme CSS",
  htmlIds.has("screen-superstars") && /superstars: "screen-superstars"/.test(js)
  && /onclick="showCategory\('superstars'\)"/.test(html) && /data-grid="superstars"/.test(html)
  && /\.cat-card\.cat-superstars/.test(css) && /\.cat-theme-superstars/.test(css));
check("UI claims 180 games",
  /<span class="games-num">180<\/span>/.test(html) && /180 Games/.test(html));
check("Daily Adventure: seeded 3 games per day, streak, persisted completion, no dead ends",
  ["dailyKey", "hashSeed", "seededShuffle", "dailyGames", "dailyStreak", "startDaily", "renderDaily", "recordDailyCompletion", "updateDailyBanner"].every((f) => js.includes("function " + f))
  && /dailyDone/.test(js) && /data\.dailyDone/.test(js) && /dailyDone,/.test(js)
  && htmlIds.has("screen-daily") && htmlIds.has("daily-body") && htmlIds.has("daily-info")
  && /id="daily-done-label"/.test(html) && /id="daily-streak-label"/.test(html)
  && /onclick="startDaily\(\)"/.test(html)
  && /function parentView\(id\)[\s\S]*?screen-daily/.test(js)
  && /function winGame[\s\S]*?recordDailyCompletion\(\)/.test(js));
check("Daily Adventure only picks games for the chosen band (falls back to band 4)",
  /function dailyGames\(\)[\s\S]*?selectedBand == null \? 4 : selectedBand/.test(js)
  && /gamesForBand\(band\)/.test(js));
check("Adaptive difficulty: quiz engine adjusts level 1-3, generators take (round, level)",
  /let quizLevel = 1, quizStreak = 0, quizFirstTry = true/.test(js)
  && /quizCfg\.gen\(quizRound, quizLevel\)/.test(js)
  && /if \(quizCfg\.adaptive\)/.test(js)
  && /quizLevel\+\+/.test(js) && /quizLevel--/.test(js)
  && (js.match(/adaptive: true/g) || []).length === 30
  && (js.match(/gen\(round, level\)/g) || []).length >= 30);
check("All 30 Superstars starters are adaptive quiz games",
  games.filter((g) => g.category === "superstars").every((g) => new RegExp(`function ${g.starter}\(\).*?adaptive: true`, "s").test(js)));
check("Adaptive quiz keeps the 10-round no-fail-retry model",
  /const QUIZ_ROUNDS = 10/.test(js) && /Try again!/.test(js) && !/quizLevel/.test(js.match(/function quizAnswer[\s\S]*?\n\}/)?.[0] || "") === false);
check("service worker cache bumped for scroll + update prompt",
  /CACHE_NAME\s*=\s*"littlemindgames-v30"/.test(sw));
check("document locked against pull-to-refresh; every screen scrolls internally",
  /html \{ height: 100dvh; overflow: hidden; overscroll-behavior: none; \}/.test(css) &&
  /body \{[\s\S]*?height: 100dvh;\s*overflow: hidden;\s*overscroll-behavior: none;/.test(css) &&
  /\.screen \{[\s\S]*?height: 100dvh;\s*max-height: 100dvh;\s*overflow-y: auto;\s*overflow-x: hidden;\s*overscroll-behavior: contain;\s*touch-action: pan-y;/.test(css) &&
  /ptrStartY/.test(js) && /touchmove/.test(js) && /\{ passive: false \}/.test(js));
check("welcome levels pill uses a larger font size",
  /\.welcome-levels \{[\s\S]*?font-size: clamp\(12\.5px, 3\.6vw, 15px\);/.test(css));
check("master shell: header chrome, main with all screens, footer overlays",
  (() => {
    const headerOpen = html.indexOf('<header class="app-shell-header">');
    const mainOpen = html.indexOf('<main id="app-main">');
    const mainClose = html.indexOf("</main>");
    const footerOpen = html.indexOf('<footer class="app-shell-footer">');
    return headerOpen >= 0 && headerOpen < mainOpen && mainOpen < mainClose && mainClose < footerOpen &&
      html.indexOf('id="music-btn"') > headerOpen && html.indexOf('id="music-btn"') < mainOpen &&
      html.indexOf('id="confetti"') > headerOpen && html.indexOf('id="confetti"') < mainOpen &&
      html.indexOf('id="screen-welcome"') > mainOpen && html.indexOf('id="screen-win"') < mainClose &&
      html.indexOf('id="sw-update-banner"') > footerOpen && html.indexOf('id="serial-badge"') > footerOpen;
  })());
check("update prompt buttons are centered in the banner",
  /\.sw-update-banner \{[^}]*justify-content: center;/.test(css) &&
  /\.sw-update-text \{ flex: 1 1 100%; \}/.test(css));
check("LET'S START has extra space below the stars card, welcome spacing otherwise kept",
  /\.cta-start \{[\s\S]*?margin-top: clamp\(14px, 2\.4dvh, 22px\);/.test(css) &&
  /\.welcome-inner \{[\s\S]*?gap: clamp\(8px, 1\.9dvh, 16px\);/.test(css) &&
  /\.cta-start \{ min-height: 48px; margin-top: 12px; \}/.test(css));
check("welcome upper stack has breathing room on short screens too",
  /@media \(max-height: 700px\) and \(max-width: 600px\) \{[\s\S]*?\.welcome-inner \{ gap: 9px; \}[\s\S]*?\.welcome-hero \{ width: min\(56vw, 210px\); \}/.test(css));
check("Play Games button sits below Browse-all and opens a new blank page",
  (() => {
    const browse = html.indexOf("Browse all categories instead");
    const play = html.indexOf("Play Games");
    return browse >= 0 && play > browse &&
      /<button type="button" class="text-link play-games-btn" onclick="openPlayGames\(\)">▶ Play Games<\/button>/.test(html) &&
      /function openPlayGames\(\) \{[\s\S]*?window\.open\("about:blank", "_blank"/.test(js) &&
      /\.play-games-btn \{[^}]*#FF8B2A/.test(css);
  })());
check("taller subject cards still fit Browse-all + Play Games without scrolling",
  /\.subject-card \{ gap: 5px; padding: 18px 12px; border-radius: 24px; \}/.test(css) &&
  /#screen-subject \.subject-emoji \{ font-size: clamp\(34px, 8vw, 42px\);/.test(css) &&
  /#screen-subject \.cat-inner \{ gap: 8px; \}/.test(css) &&
  /#screen-subject \.cat-header \{ padding: 8px 12px; \}/.test(css) &&
  /\.subject-grid \{ gap: 8px; \}/.test(css));
check("subject screen keeps its scrollable fallback for future games",
  /<div class="screen scrollable" id="screen-subject">/.test(html) &&
  /\.screen\.scrollable \{[^}]*height: 100dvh;[^}]*overflow-y: auto;/.test(css));
check("Back/Home pills are always labelled with icon tiles",
  /\.back-btn \.nav-label, \.home-btn \.nav-label \{[^}]*position: static;[^}]*white-space: nowrap;/.test(css) &&
  /\.back-btn \.nav-ic, \.home-btn \.nav-ic \{[^}]*border-radius: 50%;/.test(css));
check("Browse all categories is a pill button, not an underlined text link",
  /\.text-link \{[^}]*border-radius: 999px;[^}]*text-decoration: none;/.test(css) &&
  /<button type="button" class="text-link" onclick="show\('screen-home'\)">🎮 Browse all categories instead<\/button>/.test(html));
check("service worker waits for user before activating an update",
  (() => {
    const install = sw.match(/addEventListener\("install"[\s\S]*?(?=addEventListener\("message")/);
    return !!install && !/self\.skipWaiting\(\)/.test(install[0]) &&
      /addEventListener\("message"[\s\S]*?type === "SKIP_WAITING"[\s\S]*?self\.skipWaiting\(\)/.test(sw);
  })());
check("update prompt: banner in HTML, updatefound/controllerchange handling in JS",
  /id="sw-update-banner"[^>]*hidden/.test(html) &&
  /onclick="applySwUpdate\(\)"/.test(html) && /onclick="dismissSwUpdate\(\)"/.test(html) &&
  /function applySwUpdate\(\)[\s\S]*?postMessage\(\{ type: "SKIP_WAITING" \}\)/.test(js) &&
  /addEventListener\("updatefound"/.test(js) &&
  /addEventListener\("controllerchange"[\s\S]*?if \(swUpdateAccepted\) location\.reload\(\)/.test(js) &&
  /reg\.update\(\)/.test(js));
check("service worker caches every js/css module and no stale monoliths",
  [...jsFiles, ...cssFiles].every((f) => sw.includes('"./' + f + '"'))
  && !/"\.\/(base\.js|styles\.css)"/.test(sw),
  [...jsFiles, ...cssFiles].filter((f) => !sw.includes('"./' + f + '"')).join(","));

console.log(failures ? `\n${failures} FAILURE(S)` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
