"use strict";
/* Static smoke tests for Little Mind Games.
   No dependencies — run with: node tests/smoke.test.js */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const html = read("index.html");
const js = read("base.js");
const css = read("styles.css");
const sw = read("sw.js");
const manifest = JSON.parse(read("manifest.json"));

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : " — " + detail}`);
  if (!ok) failures++;
}

/* 1. Every inline onclick/oninput/onchange handler is defined in base.js */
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
/* startStarPop is the win-screen mini-game, called from winGame() — not a
   game card. startMusic is a music helper. */
const unwired = [...fnDefs].filter(
  (d) => d.startsWith("start") && d !== "startMusic" && d !== "startStarPop" && !html.includes(d + "(")
);
check("all start* functions wired", unwired.length === 0, unwired.join(","));

/* 5. Game count consistency: 67 game cards and matching MUSIC_FOR_MODE entries */
const cardCount = (html.match(/class="game-card/g) || []).length;
check("67 game cards", cardCount === 67, `found ${cardCount}`);
const modeBlock = js.match(/const MUSIC_FOR_MODE\s*=\s*\{([\s\S]*?)\n\};/);
const modeCount = modeBlock
  ? [...modeBlock[1].matchAll(/(\w+)\s*:\s*"(home|numbers|letters|fun)"/g)].length
  : 0;
check("68 MUSIC_FOR_MODE entries (67 games + home)", modeCount === 68, `found ${modeCount}`);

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
const gameCat = {};
{
  const m = js.match(/const GAME_CATEGORY\s*=\s*\{([\s\S]*?)\n\};/);
  for (const mm of (m ? [...m[1].matchAll(/"(screen-[^"]+)"\s*:\s*"(\w+)"/g)] : []))
    gameCat[mm[1]] = mm[2];
}
check("GAME_CATEGORY covers all 67 games",
  Object.keys(gameCat).length === 67 &&
  Object.values(gameCat).every((c) => c in catScreens) &&
  Object.keys(gameCat).every((id) => htmlIds.has(id)),
  `found ${Object.keys(gameCat).length}`);
check("no legacy cat-back-btn / Home-as-Back in topbars", !/cat-back-btn/.test(html));
check("Back buttons: 5 categories + 67 games + certificate",
  (html.match(/class="nav-btn back-btn"/g) || []).length === 73,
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
  const gamesOk = Object.keys(gameCat).every(hasNav);
  const catsOk = Object.values(catScreens).every(hasNav);
  check("every topbar (games + categories) has Back + Home + Sound pills", gamesOk && catsOk,
    `gamesOk=${gamesOk} catsOk=${catsOk}`);
}
const navCounts = ['back', 'home', 'sound'].map((k) => (html.match(new RegExp(`nav-label">${k[0].toUpperCase() + k.slice(1)}</span>`, 'g')) || []).length);
check("all 73 topbars use labelled nav pills (Back/Home/Sound)", navCounts.every((n) => n === 73), `counts=${navCounts}`);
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

/* 16. Responsive no-scroll layout: all 67 game screens are fixed-height
       .screen.game (no .scrollable); only home, 5 categories and the
       certificate scroll. Guess bars are pinned to the bottom. */
check("67 game screens are no-scroll .screen.game",
  (html.match(/<div class="screen[^"]* game"/g) || []).length === 67,
  `found ${(html.match(/<div class="screen[^"]* game"/g) || []).length}`);
check("only menus keep .scrollable",
  (html.match(/class="screen[^"]*scrollable"/g) || []).length === 7 &&
  !/id="screen-win"[^>]*scrollable/.test(html));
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

console.log(failures ? `\n${failures} FAILURE(S)` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
