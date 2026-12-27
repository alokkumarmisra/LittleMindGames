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
  (html.match(/class="back-btn"/g) || []).length === 73,
  `found ${(html.match(/class="back-btn"/g) || []).length}`);
{
  // Per-screen topbar shape, based on the screen div that opens each block.
  const blocks = {};
  const re = /<div class="screen[^>]*id="(screen-[^"]+)"/g;
  let m;
  const starts = [];
  while ((m = re.exec(html))) starts.push([m[1], m.index]);
  for (let i = 0; i < starts.length; i++)
    blocks[starts[i][0]] = html.slice(starts[i][1], i + 1 < starts.length ? starts[i + 1][1] : html.length);
  const gamesOk = Object.keys(gameCat).every(
    (id) => blocks[id] && blocks[id].includes('class="back-btn"') && blocks[id].includes('class="home-btn"'));
  const catsOk = Object.values(catScreens).every(
    (id) => blocks[id] && blocks[id].includes('class="back-btn"') && !blocks[id].includes('class="home-btn"'));
  check("game topbars have Back + Home, category topbars only Back", gamesOk && catsOk,
    `gamesOk=${gamesOk} catsOk=${catsOk}`);
}
check("win screen offers More Games (back to category)", /onclick="goBack\(\)"[^>]*>\s*↩ More Games/.test(html));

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

console.log(failures ? `\n${failures} FAILURE(S)` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
