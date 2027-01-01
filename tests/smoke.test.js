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
check("manifest never locks the screen to portrait — the app rotates with the device",
  manifest.orientation === "any");

/* 6b. Hello Buddy (v65): vendored three.js + buddy script + markup + CSS */
check("hello buddy: vendor/three.min.js exists and is precached by the service worker",
  fs.existsSync(path.join(root, "vendor", "three.min.js")) &&
  /"\.\/vendor\/three\.min\.js"/.test(sw) && /"\.\/js\/31-hello-buddy\.js"/.test(sw));
check("hello buddy: three.js loads before the buddy script in index.html",
  html.indexOf('src="vendor/three.min.js"') > -1 &&
  html.indexOf('src="vendor/three.min.js"') < html.indexOf('src="js/31-hello-buddy.js"'));
check("hello buddy: welcome screen has the stage, canvas and the greeting text",
  /id="hello-buddy"/.test(html) && /id="buddy-canvas"/.test(html) && /id="buddy-msg"/.test(html) &&
  /Hello! Welcome!/.test(html) && /learn with fun/i.test(html));
check("hello buddy: buddy styles exist and the script file is on disk",
  /\.hello-buddy \{/.test(css) && /\.buddy-bubble/.test(css) && /\.buddy-stage/.test(css) &&
  fs.existsSync(path.join(root, "js", "31-hello-buddy.js")));
check("hello buddy: the boy walks a runway, rotates messages every 5s and laughs on tap",
  /function stepWalk/.test(fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8")) &&
  /MSG_INTERVAL = 5/.test(fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8")) &&
  /function applyLaughPose/.test(fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8")));
check("hello buddy: the boy stands 1.5× taller with a clear face (v65)",
  /BOY_SCALE = 1\.5/.test(fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8")) &&
  /kid\.scale\.setScalar\(BOY_SCALE\)/.test(fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8")));
check("hello buddy: the greeting bubble follows the walking boy (v67)",
  /function placeBubble/.test(fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8")) &&
  /--tail-x/.test(css));
check("hello buddy: v68 character sheet — striped tee, trousers, backpack, smartwatch",
  (() => {
    const b = fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8");
    return /stripeTeal/.test(b) && /stripeGrape/.test(b) &&
      /trousers = MAT\(0x3E5C99\)/.test(b) && /packMat/.test(b) &&
      /smartwatch on the right wrist/.test(b) && /CHARACTER SHEET/.test(b) &&
      /* v69: the hair hugs the skull and the sheen dome is gone for good */
      /hairCap\.scale\.set\(0\.98/.test(b) && !/const sheen/.test(b);
  })());
/* v70 (user: "the face looks horror") — the features are DRAWN on a canvas
   texture lying flat on the skin, never solid spheres stuck proud of the
   head (bulging eyeballs + floating smile arc = uncanny). Blink/laugh are
   expression redraws of the same texture. */
check("hello buddy: v70 drawn face — canvas texture, no protruding feature spheres",
  (() => {
    const b = fs.readFileSync(path.join(root, "js", "31-hello-buddy.js"), "utf8");
    return /function drawFace\(/.test(b) && /new THREE\.CanvasTexture/.test(b) &&
      /function setFace/.test(b) && !/irisGeo/.test(b) && !/whiteGeo/.test(b) &&
      !/smileMesh/.test(b) && !/openMouth/.test(b) && !/eyeL/.test(b);
  })());

/* 7. Service worker caches only existing files */
const swAssets = [...sw.matchAll(/"\.\/(.+?)"/g)].map((m) => m[1]);
const missingSw = swAssets.filter((a) => a !== "" && !fs.existsSync(path.join(root, a)));
check("service worker assets exist", missingSw.length === 0, missingSw.join(","));
check("service worker has cache version", /CACHE_NAME\s*=\s*"littlemindgames-v\d+"/.test(sw));
/* The manifest orientation fix (portrait→any) requires a cache bump so the
   old locked manifest is purged. v62 is the minimum version with this fix. */
const swVersion = Number(sw.match(/CACHE_NAME\s*=\s*"littlemindgames-v(\d+)"/)?.[1] || 0);
check("service worker cache is v62+ (manifest orientation fix requires cache purge)", swVersion >= 62);
/* The update check must bypass the HTTP cache or a heuristic-cached sw.js
   silently pins users on the old build (no banner, stale assets). */
check("SW registration uses updateViaCache none (v66: update check hits network)",
  /register\("\.\/sw\.js",\s*\{\s*updateViaCache:\s*"none"\s*\}\)/.test(js));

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
check("Back buttons: 6 categories + 74 game screens + class/subject/path + certificate + Daily Adventure",
  (html.match(/class="nav-btn back-btn"/g) || []).length === 85,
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
check("all 85 topbars use labelled nav pills (Back/Home/Sound)", navCounts.every((n) => n === 85), `counts=${navCounts}`);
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
check("Spiral band model: non-Superstars show in intro class + next, every class non-empty",
  games.filter((g) => g.category !== "superstars")
    .every((g) => { const b = g.bands.split(",").map((x) => +x.trim()); return b.length === 2 && b[1] === b[0] + 1; })
  && [0, 1, 2, 3, 4].every((band) => games.some((g) => g.bands.split(",").map(Number).includes(band))));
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
check("service worker cache bumped (v90: Game Zone rename)",
  /CACHE_NAME\s*=\s*"littlemindgames-v90"/.test(sw));
check("feedback is an out-of-flow overlay centred via the translate property (v54)",
  /FEEDBACK OVERLAY \(v54/.test(css)
  && /\.screen\.game \.feedback,\s*\.screen\.game \.fb \{[^}]*position: absolute;[^}]*translate: -50% -50%;[^}]*pointer-events: none;/.test(css));
check("yayFb/ohFb anchor the message out-of-flow so the stage never moves (v54)",
  /const FB_STAGES = \[/.test(js)
  && /function overlayFb\(fb\) \{/.test(js)
  && /fb\.offsetParent/.test(js)
  && (js.match(/if \(!overlayFb\(fb\)\) placeFbAboveControls\(fb\);/g) || []).length === 2
  && !/placeFbAboveControls\(fb\);\s*\n\s*fb\.textContent/.test(js));
/* v58 (user rule): the message must never cover the objects to guess/judge.
   overlayFb tries anchors in order (above the bottom cluster → below cluster
   content → above the prompt → below stage content) and picks the first
   collision-free one; the old quiz-only #quiz-options branch is gone because
   the generic ".options" cluster anchor reproduces it. */
check("feedback placement is collision-aware and never covers game objects (v58)",
  /const FB_CLUSTERS = \[/.test(js)
  && /for \(const sel of FB_CLUSTERS\)/.test(js)
  && /prot\.some\(/.test(js)
  /* C3 measures the stage CONTENT bottom, not the stretched stage box —
     grid games keep their empty band under the cells. */
  && /let sBottom = -Infinity;/.test(js)
  && !/quiz-options/.test(js.match(/function overlayFb\(fb\) \{[\s\S]*?\n\}/)?.[0] || ""));
/* v59 (user): "Add Hundreds" printed 1400/600/1000 on the candy buttons and
   the text was not clearly visible — white ink washed out on the light
   yellow/green gradients. v60 (user): the v59 full-width pills for 4-digit
   numbers broke symmetry next to short ones ("900") — numbers now stay
   uniform squares and fitOptText() measures + shrinks the font so long
   labels never clip. Word labels keep the opt-word pill (v39). */
check("numbers stay uniform squares with measured font-fit; light candy keeps dark ink (v60)",
  /function fitOptText\(b\) \{/.test(js)
  && /b\.scrollWidth > b\.clientWidth/.test(js)
  /* digits must NOT get the pill class any more (v59 regression guard) */
  && /label\.match\(\/\\p\{L\}\/gu\)/.test(js)
  && (js.match(/fitOptText\(b\);/g) || []).length >= 2
  && /\.opt\.c2:not\(\[style\*="background" i\]\), \.opt\.c3:not\(\[style\*="background" i\]\) \{ color: #333;/.test(css));
/* v61 (user): button.opt.c2 painted WHITE with hardcoded color:#fff was
   white-on-white (Color Name / Color Find / Bright or Dark paint real
   colours inline). inkOn() now guarantees readable ink on every inline-
   painted option button: WCAG luminance of background vs current ink,
   flip only when contrast < 2.5:1 — dark charcoal on light bgs, white on
   dark ones. Class-painted candy keeps its validated CSS ink. */
check("inline-painted option buttons get contrast-guaranteed ink (v61)",
  /function wcagLum\(css\) \{/.test(js)
  && /function inkOn\(el\) \{/.test(js)
  && /ratio\(ink, lum\) >= 2\.5/.test(js)
  && /const dark = lum > 0\.245;/.test(js)
  /* hooked into BOTH option render paths + the show() sweep */
  && (js.match(/inkOn\(b\);/g) || []).length >= 2
  && /target\.querySelectorAll\("\.opt"\)\.forEach\(inkOn\)/.test(js)
  /* no more hardcoded white ink on painted colour options */
  && !/;color:#fff;font-weight:700"/.test(js)
  /* light class-painted family (yellow pills/cards, green strip cells) */
  && /\.opt\.clock-opt \{ color: #333;/.test(css)
  && /\.rhyme-card\.c2 \{ color: #333;/.test(css)
  && /\.strip-cell\.filled-cell \{ color: #333;/.test(css));
/* v56 audit guard: every game screen that shows a feedback message must have
   a stage container listed in FB_STAGES, so overlayFb anchors the message
   over it instead of falling back to legacy DOM placement. Catches newly
   added games whose stage shape was never registered. */
const fbStageSels = (js.match(/const FB_STAGES = \[([\s\S]*?)\];/) || [, ""])[1]
  .match(/"[^"]+"/g)?.map((s) => s.slice(1, -1)) || [];
const screensWithFb = html.split(/(?=<div class="screen game[^"]*" id="screen-)/)
  .filter((p) => /^<div class="screen game/.test(p) && /<div class="(?:feedback|fb)" id="/.test(p));
const screenId = (p) => (p.match(/id="screen-([a-z0-9]+)"/) || [, "?"])[1];
const uncoveredScreens = screensWithFb.filter((p) => !fbStageSels.some((s) =>
  s[0] === "."
    ? new RegExp(`class="[^"]*\\b${s.slice(1)}\\b`).test(p)
    : p.includes(`id="${s.slice(1)}"`)
)).map(screenId);
check("every game screen with a feedback strip has an FB_STAGES stage (v56)",
  fbStageSels.length >= 48 && screensWithFb.length === 68 && uncoveredScreens.length === 0,
  `sels=${fbStageSels.length} screens=${screensWithFb.length} uncovered=${uncoveredScreens.join(",")}`);
check("word pills cap at 480px from 600px up and tracing canvas is capped on tablets only",
  /@media \(min-width: 600px\) \{\s*\.screen\.game \.opt\.opt-word,\s*\.opt\.opt-word \{ width: min\(100%, 480px\); \}/.test(css)
  && /@media \(min-width: 768px\) and \(max-width: 1023px\) \{\s*\.screen\.game \.trace-wrap \{ width: min\(80vw, 360px\); \}/.test(css));
check("class + subject grids are centred inside .cat-inner on wide screens",
  /\.class-grid, \.subject-grid \{ width:100%; max-width:860px; margin-inline: auto; \}/.test(css));
check("Shadow Colors options stay visible: no near-black filter, white ring border",
  /filter: brightness\(0\.6\) saturate\(1\.2\);/.test(css)
  && !/brightness\(0\.35\)/.test(css)
  && /\.shadow-opt \{[^}]*border: 3px solid rgba\(255,255,255,0\.85\);/.test(css)
  && /\.shadow-opt\.correct-shadow \{[^}]*filter: none;/.test(css));
check("find/recognize rounds always show a visual anchor (blob or hero letter)",
  /blob\.className = "color-blob";\s*\n\s*blob\.style\.background = cfColor\[1\];\s*\n\s*stage\.appendChild\(blob\);\s*\n\s*const others/.test(js)
  && /slot\.innerHTML = `<div class="letter-hero">/.test(js)
  && /letter-hero hindi-hero/.test(js)
  && /\.letter-hero\.hindi-hero \{/.test(css));
check("game topbar hugs the edges so the centre column widens",
  /\.screen\.game \{ padding-left: 6px; padding-right: 6px; \}/.test(css)
  && /\.screen\.game \.topbar \{ padding-left: 3px; padding-right: 3px; gap: 2px; \}/.test(css));
check("game prompts centre via auto margins and .game-body centres its children (desktop tray fix)",
  /\.screen\.game > \.prompt \{ margin-top: auto; \}/.test(css)
  && /\.screen\.game > \.game-body \{[^}]*display: flex;[^}]*flex-direction: column;[^}]*align-items: center;/.test(css)
  && /\.game-body > \.prompt \{ margin-top: auto; \}/.test(css));
check("game titles are big glossy nameplate badges, not 13px captions",
  /\.game-topbar \.game-name \{[^}]*font-size: clamp\(15px, 4\.1vw, 19px\)[^}]*color: #fff[^}]*background: linear-gradient\(180deg, #C9A0F5/.test(css));
check("phone game topbars go icon-only so the title nameplate can breathe",
  /@media \(max-width: 400px\) \{[\s\S]*?\.game-topbar \.nav-label \{[\s\S]*?clip-path: inset\(50%\)/.test(css));
check("game titles auto-shrink to stay fully visible (never ellipsized)",
  /function fitGameName\(scope\)/.test(js) && /fitGameName\(target\)/.test(js));
check("service worker never trusts the HTTP cache (precache, navigation and revalidation all use cache: reload)",
  (sw.match(/cache: "reload"/g) || []).length >= 3
  && !/cache\.addAll/.test(sw));
check("menu-card labels (categories, classes, subjects) are white on candy gradients",
  /\.cat-name, \.class-label, \.class-name, \.subject-name \{[^}]*color: #fff;/.test(css));
check("game-card labels on EVERY menu screen (categories, path, daily, superstars) are white",
  ["numbers", "letters", "color-cat", "shapes-cat", "bigkids", "path", "daily", "superstars"]
    .every((s) => css.includes("#screen-" + s + " .game-card .g-name"))
  && /#screen-superstars \.game-card \.g-name \{[^}]*color: #fff;/.test(css)
  && ["numbers", "letters", "color-cat", "shapes-cat", "bigkids", "path", "daily", "superstars"]
    .every((s) => css.includes("#screen-" + s + " .game-card .g-serial"))
  && /#screen-superstars \.game-card \.g-serial \{[^}]*color: #fff;/.test(css));
check("category pages share the gradient card design — the white-tile override is gone for good",
  !/:is\(#screen-numbers[^{]*\{/.test(css) && !/puffy white tiles/.test(css));
check("game-card icon+label stay balanced on every screen (no stray 15px-label / 44px-icon override)",
  /\.game-card \.g-art \{ width: 40px; height: 40px; font-size: 23px; \}/.test(css)
  && !/\.game-card \.g-name \{[^}]*font-size: 15px/.test(css)
  && /\.game-card \.g-name\s*\{ font-size: clamp\(16px, 3\.8vw, 24px\)/.test(css));
check("Data Chart bars are slim vertical rectangles on a common baseline (never pills)",
  /quiz-barchart/.test(js) && /\.quiz-vbar \{[^}]*border-radius: 10px 10px 3px 3px;/.test(css)
  && !/class="quiz-bar" style="width:44px/.test(js));
check("option buttons are never white-on-white: candy fallback background, c3 gradient, colour class on colorOpt, luminance-aware ink helper",
  /\.opt \{[^}]*background: linear-gradient\(180deg, #a9e88f/.test(css)
  && /\.opt\.c3 \{ background:/.test(css)
  && /function colorOpt\(v, i\) \{ const b = document\.createElement\("button"\); b\.className = "opt c" \+ i;/.test(js)
  && /function optTextOn\(btn, bgHex\)/.test(js)
  && (js.match(/optTextOn\(/g) || []).length >= 7);
check("word-answer pills stack full-width (one per row) and grow with their text — labels never clipped",
  /\.screen\.game \.opt\.opt-word,\s*\.opt\.opt-word \{[^}]*width: 100%;[^}]*height: auto;[^}]*min-height: clamp\(56px/.test(css));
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
check("welcome has a Game Zone link right below LET'S START (v71)",
  /class="cta-start"[\s\S]{0,400}?class="more-games-link" onclick="openMoreGames\(\)"/.test(html) &&
  /\.more-games-link \{/.test(css));
check("Game Zone rename (v90): welcome link + game-list title read 'Game Zone'",
  /openMoreGames\(\)">🎮 Game Zone/.test(html) &&
  /<span aria-hidden="true">🎮<\/span> Game Zone/.test(html));
check("More Games page exists with a Back-only topbar (no Home/Sound pills)",
  (() => {
    const i = html.indexOf('id="screen-more-games"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="back-chip" onclick="goBack()"') &&
      !block.includes("nav-btn") && !block.includes("home-btn") && !block.includes("sound-btn");
  })());
check("More Games navigation is wired (openMoreGames + hash + parent fallback)",
  /function openMoreGames\(\)/.test(js) &&
  /"screen-more-games": "#more-games"/.test(js) &&
  /id === "screen-more-games"\) return "screen-welcome"/.test(js));
check("More Games page hosts Catch the Correct Alphabet (v72)",
  /onclick="startCatchAlphabet\(\)"/.test(html) &&
  /id="screen-catch-alphabet"/.test(html) &&
  /<script src="js\/32-catch-alphabet\.js"><\/script>/.test(html));
check("Catch Alphabet screen has the standard game topbar + all three views",
  (() => {
    const i = html.indexOf('id="screen-catch-alphabet"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="nav-btn back-btn"') && block.includes('class="nav-btn home-btn"') &&
      block.includes('class="nav-btn sound-btn"') &&
      block.includes('id="ca-menu"') && block.includes('id="ca-play"') && block.includes('id="ca-win"') &&
      block.includes('id="ca-canvas"') && block.includes('id="ca-how"') && block.includes('id="ca-tally"');
  })());
check("Catch Alphabet is wired into navigation + music (hash, parent, letters track)",
  /"screen-catch-alphabet": "#catch-alphabet"/.test(js) &&
  /id === "screen-catch-alphabet"\) return "screen-more-games"/.test(js) &&
  /MUSIC_FOR_MODE\["catch-alphabet"\] = "letters"/.test(js) &&
  /function startCatchAlphabet\(\)/.test(js) &&
  /function startLevel\(/.test(js));
check("Catch Alphabet implements the 3-level danger-ball spec functions",
  ["initializeGame", "startLevel", "generateTargetLetters", "spawnAlphabet", "spawnDangerBall",
    "updateFallingObjects", "updateFallingSpeed", "checkCollisions", "catchAlphabet", "catchDangerBall",
    "updateScore", "completeLevel", "gameOver", "restartGame", "pauseGame", "resumeGame"]
    .every((n) => new RegExp("function " + n + "\\(").test(js)));
check("Catch Alphabet v79: wrong-catch penalty, bomb blast sound + FX, tally panel",
  /CA_WRONG_PENALTY = 10/.test(js) &&
  /run\.score = Math\.max\(0, run\.score - CA_WRONG_PENALTY\)/.test(js) &&
  /function caSndBoom\(\)/.test(js) &&
  /function caMakeBlast\(/.test(js) &&
  /function caDrawBlast\(/.test(js) &&
  /run\.blast = caMakeBlast\(run\.hitX, run\.hitY\)/.test(js) &&
  /function caPaintTally\(\)/.test(js) &&
  /id="ca-tally"/.test(html));
check("Catch Alphabet v80: immersive fullscreen arcade shell",
  /class="screen game ca-screen arcade"/.test(html) &&
  /function caToggleFullscreen\(\)/.test(js) &&
  /function caRequestFullscreen\(/.test(js) &&
  /function caExitGame\(\)/.test(js) &&
  /fullscreenchange/.test(js) &&
  /caRequestFullscreen\(\);/.test(js) &&
  /function caDrawBasket\(/.test(js) &&
  /id="ca-fs-btn"/.test(html) &&
  /id="ca-hud"/.test(html) &&
  /data-ca-opt="music"/.test(html) &&
  /Back to Game Hub/.test(html));
check("Catch Alphabet v81: status strip in top HUD, 10%-smaller letters, swipe steering",
  (() => {
    const i = html.indexOf('id="ca-hud"');
    const s = html.indexOf('id="ca-status"', i);
    const t = html.indexOf('id="ca-tally"', i);
    return i >= 0 && s > i && t > s && /class="ca-hud-row"/.test(html);
  })() &&
  /return Math\.max\(34, Math\.min\(92, H \* \(caRun \? caRun\.cfg\.size : 0\.15\)\)\) \* 0\.9;/.test(js) &&
  /CA_SWIPE_GAIN/.test(js) &&
  /dragBaseX \+ \(\(e\.clientX - dragStartX\) \/ r\.width\) \* CA_SWIPE_GAIN/.test(js) &&
  /field\.addEventListener\("pointerup", endDrag\)/.test(js));
check("Catch Alphabet v89: target letters ride a left-edge vertical rail",
  (() => {
    const f = html.indexOf('id="ca-field"');
    const s = html.indexOf('id="ca-status"', f);
    const m = html.indexOf('class="ca-hud-mid"', f);
    const t = html.indexOf('id="ca-tally"', f);
    return f >= 0 && s > f && m > s && t > m;   /* rail sits after the status strip, before the tally — out of the top row */
  })() &&
  /\.ca-screen\.arcade \.ca-hud-mid \{[^}]*position: absolute;[^}]*left: 10px;[^}]*top: 50%;[^}]*translateY\(-50%\)/.test(css) &&
  /\.ca-screen\.arcade \.ca-hud-mid \.ca-targets \{ flex-direction: column; \}/.test(css) &&
  /\.ca-hud-mid button/.test(js));
check("Catch Alphabet precached by the service worker",
  /"\.\/js\/32-catch-alphabet\.js"/.test(sw));
check("More Games page hosts Touch & Blast Alphabet (v73)",
  /onclick="startTouchBlast\(\)"/.test(html) &&
  /id="screen-touch-blast"/.test(html) &&
  /<script src="js\/33-touch-blast\.js"><\/script>/.test(html));
check("Touch Blast screen has the standard game topbar + all three views",
  (() => {
    const i = html.indexOf('id="screen-touch-blast"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="nav-btn back-btn"') && block.includes('class="nav-btn home-btn"') &&
      block.includes('class="nav-btn sound-btn"') &&
      block.includes('id="tb-menu"') && block.includes('id="tb-play"') && block.includes('id="tb-win"') &&
      block.includes('id="tb-canvas"') && block.includes('id="tb-how"') &&
      block.includes('id="tb-themes"') && !block.includes('id="tb-levels"');
  })());
check("Touch Blast is wired into navigation + music (hash, parent, letters track)",
  /"screen-touch-blast": "#touch-blast"/.test(js) &&
  /id === "screen-touch-blast"\) return "screen-more-games"/.test(js) &&
  /MUSIC_FOR_MODE\["touch-blast"\] = "letters"/.test(js) &&
  /function startTouchBlast\(\)/.test(js) &&
  /function tbBegin\(\)/.test(js) &&
  /function tbFinish\(\)/.test(js));
check("Touch Blast learning setup: 3 modes, 6 auto levels, Auto + 3 themes, word map",
  /TB_MODES\s*=\s*\{/.test(js) && /TB_LEVELS\s*=\s*\[/.test(js) &&
  /TB_THEMES\s*=\s*\[/.test(js) && /TB_WORDS\s*=\s*\{/.test(js) &&
  /littlemindgames-touch-blast-v1/.test(js));
check("Touch Blast precached by the service worker",
  /"\.\/js\/33-touch-blast\.js"/.test(sw));
check("Touch Blast v82: immersive fullscreen arcade shell",
  /class="screen game tb-screen arcade"/.test(html) &&
  (() => {
    const i = html.indexOf('id="screen-touch-blast"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('id="tb-hud"') && block.includes('id="tb-fs-btn"') &&
      block.includes('id="tb-pause-btn"') && block.includes('class="tb-sky"') &&
      block.includes('data-tb-opt="music"') && block.includes('tbExitGame()') &&
      block.includes('tb-sun') && block.includes('tb-cloud') && block.includes('tb-hill') &&
      !block.includes('tb-play-btns');
  })() &&
  /function tbIsFs\(\)/.test(js) &&
  /function tbRequestFullscreen\(\)/.test(js) &&
  /function tbToggleFullscreen\(\)/.test(js) &&
  /function tbExitGame\(\)/.test(js) &&
  /function tbPaintFsBtn\(\)/.test(js) &&
  /tbRequestFullscreen\(\);/.test(js) &&
  /scr\.classList\.toggle\("in-game", name === "play" \|\| name === "win" \|\| name === "finale"\)/.test(js) &&
  /document\.addEventListener\("fullscreenchange", tbPaintFsBtn\)/.test(js) &&
  /document\.addEventListener\("webkitfullscreenchange", tbPaintFsBtn\)/.test(js) &&
  /\.tb-screen\.arcade\.active \{/.test(css) &&
  /body:has\(\.tb-screen\.arcade\.active\) #music-btn/.test(css) &&
  /\.tb-screen\.arcade\.in-game \.game-topbar \{ display: none; \}/.test(css));
check("Touch Blast v83: falling bubbles, coin bank, speed ramp, two finales",
  (() => {
    const i = html.indexOf('id="screen-touch-blast"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('id="tb-finale"') && block.includes('id="tb-finale-title"') &&
      block.includes('id="tb-coins"') && block.includes('id="tb-speed"') &&
      block.includes('id="tb-speedup"') && block.includes('id="tb-bank-fill"') &&
      block.includes('id="tb-win-coins"') && !block.includes('tb-win-alldone');
  })() &&
  /const TB_COIN_GOAL = 10000/.test(js) &&
  /const TB_COIN_CATCH = 5/.test(js) &&
  /const TB_COIN_LEVEL = 50/.test(js) &&
  /const TB_MILESTONE = 100/.test(js) &&
  /function tbGiveCoins\(/.test(js) &&
  /function tbUpdateSpeed\(/.test(js) &&
  /function tbSpeedFx\(/.test(js) &&
  /function tbCoinFinale\(/.test(js) &&
  /function tbShowFinale\(/.test(js) &&
  /const n = run\.level \+ 4;/.test(js) &&           /* v85: bubble count = level + 4 */
  /b\.y - b\.r > H \+ 8/.test(js) &&             /* past the bottom → floats back in from the top */
  /run\.speedMul/.test(js) &&
  /tbStore\.coins = 0;/.test(js) &&              /* the bank resets after the Coin Champion finale */
  /coins: tbStore\.coins, champions: tbStore\.champions/.test(js) &&
  /\.tb-bank-fill/.test(css) &&
  /\.tb-speedup/.test(css) &&
  /\.tb-finale/.test(css));
check("Touch Blast v84: 10% smaller bubbles, two more per level, continuous rain",
  /run\.cfg\.size \* 0\.9/.test(js) &&              /* v84: flat 10% size cut */
  /function tbRefillBubble\(/.test(js) &&           /* blasted bubble → instant sky restock */
  /function tbSyncExact\(/.test(js) &&              /* re-aim the persistent rain, never wipe it */
  /run\.bubbles\.push\(tbRefillBubble\(\)\)/.test(js) &&
  !/run\.bubbles = \[\];\s*\n\s*run\.ready = false;\s*\n\s*run\.waiting = false;\s*\n\s*run\.spawnIn = 0\.45;/.test(js));
check("Touch Blast v85: steady letter rain — faster fall, level+4 bubbles, even top stream",
  /speed: 55,/.test(js) && /speed: 90,/.test(js) && /speed: 130,/.test(js) &&
  /-b\.r - 10 - Math\.random\(\) \* 90/.test(js) &&   /* wide respawn spread = even top stream */
  /idx \* \(base \* 0\.45\)/.test(js));               /* tighter first-rain stagger */
check("Touch Blast v86: whole-alphabet rain, random refills, no level picker, Auto/Bubbles/Balloons/Stars",
  /const pool = ALPHABET\.slice\(\);/.test(js) &&          /* all 26 letters rain as distractors */
  /let seq = cfg\.sequential \? pool\.slice\(\) : shuffle\(pool\.slice\(\)\);/.test(js) &&
  !/const nextCh = run\.targets/.test(js) &&                /* refills no longer replay one letter */
  !/id: "space"/.test(js) &&                                /* Space theme retired */
  /id: "auto"/.test(js) && /id: "balloon"/.test(js) && /id: "star"/.test(js) &&
  !/tb-lv/.test(js) &&                                      /* level picker gone from the menu render */
  /"Lv " \+ run\.level;/.test(js) &&                        /* chip shows the level, not a letter range */
  !/lv\.letters/.test(js));                                 /* levels no longer box the letter pool */
check("Touch Blast v87: bubbles disappear past the bottom — no pile, no resize resurrection",
  /if \(b\.y - b\.r > H \+ 8\) b\.dead = true;/.test(js) &&   /* slipped bubbles die → sky restocks */
  !/b\.y = h - b\.r - 4/.test(js) &&                          /* resize never pins bubbles to the floor */
  /Math\.min\(need \/ 2, 20\)/.test(js));                     /* vertical jostle is capped */
check("Touch Blast v88: every bubble is the same size, 5% smaller",
  !/base \* \(0\.85/.test(js) &&                            /* the random radius spread is gone */
  (js.match(/base \* 0\.95/g) || []).length === 2);         /* spawn + refill share one uniform size */
check("More Games page hosts Alphabet Match (v74)",
  /onclick="startAlphabetMatch\(\)"/.test(html) &&
  /id="screen-alphabet-match"/.test(html) &&
  /<script src="js\/34-alphabet-match\.js"><\/script>/.test(html));
check("Alphabet Match screen has the standard game topbar + all three views",
  (() => {
    const i = html.indexOf('id="screen-alphabet-match"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="nav-btn back-btn"') && block.includes('class="nav-btn home-btn"') &&
      block.includes('class="nav-btn sound-btn"') &&
      block.includes('id="am-menu"') && block.includes('id="am-play"') && block.includes('id="am-win"') &&
      block.includes('id="am-board"') && block.includes('id="am-links"') && block.includes('id="am-how"') &&
      block.includes('id="am-levels"') && block.includes('id="am-themes"');
  })());
check("Alphabet Match is wired into navigation + music (hash, parent, letters track)",
  /"screen-alphabet-match": "#alphabet-match"/.test(js) &&
  /id === "screen-alphabet-match"\) return "screen-more-games"/.test(js) &&
  /MUSIC_FOR_MODE\["alphabet-match"\] = "letters"/.test(js) &&
  /function startAlphabetMatch\(\)/.test(js) &&
  /function amBegin\(\)/.test(js) &&
  /function amFinish\(\)/.test(js));
check("Alphabet Match learning setup: 3 modes, 6 letter levels, 4 themes, both match methods, word map",
  /AM_MODES\s*=\s*\{/.test(js) && /AM_LEVELS\s*=\s*\[/.test(js) &&
  /AM_THEMES\s*=\s*\[/.test(js) && /AM_WORDS\s*=\s*\{/.test(js) &&
  /amMethod === "drag"/.test(js) && /amMemory/.test(js) &&
  /littlemindgames-alphabet-match-v1/.test(js));
check("Alphabet Match precached by the service worker",
  /"\.\/js\/34-alphabet-match\.js"/.test(sw));
check("More Games page hosts Alphabet Train (v75)",
  /onclick="startAlphabetTrain\(\)"/.test(html) &&
  /id="screen-alphabet-train"/.test(html) &&
  /<script src="js\/35-alphabet-train\.js"><\/script>/.test(html));
check("Alphabet Train screen has the standard game topbar + all three views",
  (() => {
    const i = html.indexOf('id="screen-alphabet-train"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="nav-btn back-btn"') && block.includes('class="nav-btn home-btn"') &&
      block.includes('class="nav-btn sound-btn"') &&
      block.includes('id="at-menu"') && block.includes('id="at-play"') && block.includes('id="at-win"') &&
      block.includes('id="at-train"') && block.includes('id="at-blocks"') && block.includes('id="at-how"') &&
      block.includes('id="at-levels"') && block.includes('id="at-arrange"');
  })());
check("Alphabet Train is wired into navigation + music (hash, parent, letters track)",
  /"screen-alphabet-train": "#alphabet-train"/.test(js) &&
  /id === "screen-alphabet-train"\) return "screen-more-games"/.test(js) &&
  /MUSIC_FOR_MODE\["alphabet-train"\] = "letters"/.test(js) &&
  /function startAlphabetTrain\(\)/.test(js) &&
  /function atrnBegin\(\)/.test(js) &&
  /function atrnFinish\(\)/.test(js));
check("Alphabet Train learning setup: 3 modes, 8 levels, arrange variation, station puzzles, word map",
  /ATRN_MODES\s*=\s*\{/.test(js) && /ATRN_LEVELS\s*=\s*\[/.test(js) &&
  /ATRN_WORDS\s*=\s*\{/.test(js) &&
  /kind === "station"/.test(js) && /atrnArrange/.test(js) &&
  /littlemindgames-alphabet-train-v1/.test(js));
check("Alphabet Train never deducts points and never shows a failure screen",
  (() => {
    const i = js.indexOf('MUSIC_FOR_MODE["alphabet-train"]');
    const src = i < 0 ? "" : js.slice(i);   /* 35-alphabet-train.js is the last script */
    return !/score\s*-=/.test(src) && !/best\[[^\]]+\]\s*-=\s/.test(src) &&
      /starN = acc >= 85 \? 3 : acc >= 60 \? 2 : 1/.test(src);
  })());
check("Alphabet Train precached by the service worker",
  /"\.\/js\/35-alphabet-train\.js"/.test(sw));
check("More Games page hosts Find the Letter (v76)",
  /onclick="startFindTheLetter\(\)"/.test(html) &&
  /id="screen-find-the-letter"/.test(html) &&
  /<script src="js\/36-find-the-letter\.js"><\/script>/.test(html));
check("Find the Letter screen has the standard game topbar + all three views",
  (() => {
    const i = html.indexOf('id="screen-find-the-letter"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="nav-btn back-btn"') && block.includes('class="nav-btn home-btn"') &&
      block.includes('class="nav-btn sound-btn"') &&
      block.includes('id="fltr-menu"') && block.includes('id="fltr-play"') && block.includes('id="fltr-win"') &&
      block.includes('id="fltr-pic"') && block.includes('id="fltr-opts"') && block.includes('id="fltr-how"') &&
      block.includes('id="fltr-levels"') && block.includes('id="fltr-cats"');
  })());
check("Find the Letter is wired into navigation + music (hash, parent, letters track)",
  /"screen-find-the-letter": "#find-the-letter"/.test(js) &&
  /id === "screen-find-the-letter"\) return "screen-more-games"/.test(js) &&
  /MUSIC_FOR_MODE\["find-the-letter"\] = "letters"/.test(js) &&
  /function startFindTheLetter\(\)/.test(js) &&
  /function fltrBegin\(\)/.test(js) &&
  /function fltrFinish\(\)/.test(js));
check("Find the Letter learning setup: 3 modes, 9 levels, 6 categories, picture database",
  /FLTR_MODES\s*=\s*\{/.test(js) && /FLTR_LEVELS\s*=\s*\[/.test(js) &&
  /FLTR_CATS\s*=\s*\[/.test(js) && /FLTR_DB\s*=\s*\[/.test(js) &&
  /littlemindgames-find-the-letter-v1/.test(js));
check("Find the Letter question database: 26 letters × 3+ entries, spelling-safe, valid categories",
  (() => {
    const src = read("js/36-find-the-letter.js");
    const start = src.indexOf("const FLTR_DB = [");
    if (start < 0) return false;
    let i = src.indexOf("[", start);
    let depth = 0, inStr = null;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (inStr) { if (ch === "\\") i++; else if (ch === inStr) inStr = null; continue; }
      if (ch === '"' || ch === "'" || ch === "`") { inStr = ch; continue; }
      if (ch === "[") depth++;
      else if (ch === "]") { depth--; if (depth === 0) break; }
    }
    let db;
    try { db = new Function("return " + src.slice(src.indexOf("[", start), i + 1))(); } catch (e) { return false; }
    if (!Array.isArray(db) || db.length < 78) return false;
    const cats = new Set(["fruits", "animals", "vegetables", "birds", "everyday"]);
    const perLetter = {};
    const words = new Set();
    for (const it of db) {
      if (!it || typeof it.w !== "string" || !/^[A-Za-z]/.test(it.w)) return false;
      if (typeof it.e !== "string" || !it.e) return false;
      if (!cats.has(it.c)) return false;
      const L = it.w[0].toUpperCase();
      perLetter[L] = (perLetter[L] || 0) + 1;
      const key = it.w.toLowerCase();
      if (words.has(key)) return false;
      words.add(key);
    }
    for (const L of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") if ((perLetter[L] || 0) < 3) return false;
    return true;
  })());
check("Find the Letter never deducts points and never shows a failure screen",
  (() => {
    const i = js.indexOf('MUSIC_FOR_MODE["find-the-letter"]');
    const src = i < 0 ? "" : js.slice(i);   /* spans 36 + 37 (the More Games family) — none may deduct */
    return !/score\s*-=/.test(src) && !/best\[[^\]]+\]\s*-=\s/.test(src) &&
      /starN = acc >= 85 \? 3 : acc >= 60 \? 2 : 1/.test(src);
  })());
check("Find the Letter precached by the service worker",
  /"\.\/js\/36-find-the-letter\.js"/.test(sw));
check("More Games page hosts Number Bubble Pop (v77)",
  /onclick="startNumberBubblePop\(\)"/.test(html) &&
  /id="screen-number-bubble-pop"/.test(html) &&
  /<script src="js\/37-number-bubble-pop\.js"><\/script>/.test(html));
check("Number Bubble Pop screen has the standard game topbar + all three views",
  (() => {
    const i = html.indexOf('id="screen-number-bubble-pop"');
    if (i < 0) return false;
    const block = html.slice(i, html.indexOf('<div class="screen', i + 10));
    return block.includes('class="nav-btn back-btn"') && block.includes('class="nav-btn home-btn"') &&
      block.includes('class="nav-btn sound-btn"') &&
      block.includes('id="nbp-menu"') && block.includes('id="nbp-play"') && block.includes('id="nbp-win"') &&
      block.includes('id="nbp-stage"') && block.includes('id="nbp-bubbles"') && block.includes('id="nbp-how"') &&
      block.includes('id="nbp-levels"') && block.includes('id="nbp-target"');
  })());
check("Number Bubble Pop is wired into navigation + music (hash, parent, numbers track)",
  /"screen-number-bubble-pop": "#number-bubble-pop"/.test(js) &&
  /id === "screen-number-bubble-pop"\) return "screen-more-games"/.test(js) &&
  /MUSIC_FOR_MODE\["number-bubble-pop"\] = "numbers"/.test(js) &&
  /function startNumberBubblePop\(\)/.test(js) &&
  /function nbpBegin\(\)/.test(js) &&
  /function nbpFinish\(\)/.test(js));
check("Number Bubble Pop learning setup: 4 modes, 4 difficulties, count kinds, own storage key",
  /NBP_MODES\s*=\s*\{/.test(js) && /NBP_LEVELS\s*=\s*\[/.test(js) &&
  /NBP_COUNT_KINDS\s*=\s*\[/.test(js) &&
  /littlemindgames-number-bubble-pop-v1/.test(js));
check("Number Bubble Pop question setup: bubbles 3/5/7/10, ranges 1-10/1-20/1-50/1-100",
  /bubbles: 3,\s+min: 1, max: 10/.test(js) && /bubbles: 5,\s+min: 1, max: 20/.test(js) &&
  /bubbles: 7,\s+min: 1, max: 50/.test(js) && /bubbles: 10, min: 1, max: 100/.test(js));
check("Number Bubble Pop never deducts points and never shows a failure screen",
  (() => {
    const i = js.indexOf('MUSIC_FOR_MODE["number-bubble-pop"]');
    const src = i < 0 ? "" : js.slice(i);   /* 37-number-bubble-pop.js is the last script */
    return !/score\s*-=/.test(src) && !/best\[[^\]]+\]\s*-=\s/.test(src) &&
      /starN = acc >= 85 \? 3 : acc >= 60 \? 2 : 1/.test(src);
  })());
check("Number Bubble Pop precached by the service worker",
  /"\.\/js\/37-number-bubble-pop\.js"/.test(sw));
check("Play Games button is hidden (v48, user request) — button and note wrapper both",
  /class="text-link play-games-btn"/.test(html) &&
  /\.play-games-btn,\s*\.play-games-note \{ display: none; \}/.test(css));
check("taller subject cards still fit Browse-all without scrolling",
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
check("Browse-all button is a pill labelled 'Show all games' (v49 rename)",
  /\.text-link \{[^}]*border-radius: 999px;[^}]*text-decoration: none;/.test(css) &&
  /<button type="button" class="text-link" onclick="show\('screen-home'\)">🎮 Show all games<\/button>/.test(html));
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
check("short landscape re-keys stage/answer sizes to dvh (v62, no vw blow-ups)",
  /@media \(orientation: landscape\) and \(max-height: 620px\) \{[\s\S]*?\.color-blob \{ width: clamp\(64px, 20dvh, 110px\)/.test(css)
  && /@media \(orientation: landscape\) and \(max-height: 620px\) \{[\s\S]*?\.opt\.opt-word \{[\s\S]*?width: min\(46%, 340px\)/.test(css)
  && /@media \(orientation: landscape\) and \(max-height: 620px\) \{[\s\S]*?\.sort-bin \{ width: min\(clamp\(72px, 18vw, 110px\), 24dvh\)/.test(css)
  && /@media \(orientation: landscape\) and \(max-height: 620px\) and \(min-width: 640px\) \{[\s\S]*?\.welcome-inner \{[\s\S]*?justify-content: center;[\s\S]*?padding-left: 44%;[\s\S]*?\.welcome-inner > \.welcome-hero \{[\s\S]*?position: absolute;[\s\S]*?translate: 0 -50%;/.test(css));

console.log(failures ? `\n${failures} FAILURE(S)` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
