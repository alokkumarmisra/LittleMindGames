"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { getManifest, renderIndex, renderServiceWorker } = require("../server/render");
const { publicDir } = require("../server/config");

const manifest = getManifest();
const html = renderIndex();
const readPublic = (name) => fs.readFileSync(path.join(publicDir, name), "utf8");

test("every manifest asset and screen partial exists", () => {
  const publicFiles = [...manifest.styles, ...manifest.scripts, ...manifest.assets];
  for (const file of publicFiles) {
    assert.ok(fs.existsSync(path.join(publicDir, file)), `Missing public file: ${file}`);
  }
  for (const screen of manifest.screens) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", "templates", screen.partial)), `Missing partial: ${screen.partial}`);
  }
});

test("the rendered app contains every screen once and no duplicate element IDs", () => {
  assert.equal(manifest.screens.length, 91); /* 90 + screen-grownups (For Grown-Ups panel) */
  for (const screen of manifest.screens) {
    assert.equal(html.split(`id="${screen.id}"`).length - 1, 1, `Screen rendered incorrectly: ${screen.id}`);
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, "Duplicate HTML element IDs found");
});

/* The registry files build GAMES through registerCategory (registry/base.js).
   Run them in a vm and read back the real entries — no text parsing, so the
   factory's derivations and load-time validation are what the test exercises. */
function readGames() {
  const catalogFiles = manifest.scripts.filter((file) => file.startsWith("js/games/registry/"));
  const source = catalogFiles.map(readPublic).join("\n");
  const context = { console };
  vm.runInNewContext(source + "\n;globalThis.__games = GAMES;", context);
  return context.__games;
}

test("game catalogs contain 186 unique games, 30 per class category + 6 arcade", () => {
  const games = readGames();
  assert.equal(games.length, 186);
  assert.equal(new Set(games.map((game) => game.key)).size, 186);
  assert.equal(new Set(games.map((game) => game.mode)).size, 186);
  const counts = {};
  for (const game of games) counts[game.category] = (counts[game.category] || 0) + 1;
  assert.deepEqual(counts, {
    numbers: 30,
    letters: 30,
    color: 30,
    shapes: 30,
    bigkids: 30,
    superstars: 30,
    arcade: 6,
  });
});

test("every catalog entry has a defined starter and rendered screen", () => {
  const scripts = manifest.scripts
    .filter((file) => file.startsWith("js/"))
    .map(readPublic)
    .join("\n");
  const functions = new Set(
    [...scripts.matchAll(/^\s*(?:async\s+)?function\s+(\w+)/gm)].map((match) => match[1])
  );
  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const game of readGames()) {
    assert.ok(functions.has(game.starter), `Missing starter ${game.starter} for ${game.key}`);
    assert.ok(htmlIds.has(game.screen), `Missing screen ${game.screen} for ${game.key}`);
  }
});

test("all inline event handlers have definitions", () => {
  const scripts = manifest.scripts
    .filter((file) => file.startsWith("js/"))
    .map(readPublic)
    .join("\n");
  const handlers = new Set(
    [...html.matchAll(/\bon(?:click|input|change)\s*=\s*["'](\w+)\s*\(/g)].map((match) => match[1])
  );
  const definitions = new Set([
    ...[...scripts.matchAll(/^\s*(?:async\s+)?function\s+(\w+)/gm)].map((match) => match[1]),
    ...[...scripts.matchAll(/^\s*(?:const|let|var)\s+(\w+)\s*=/gm)].map((match) => match[1]),
  ]);
  const missing = [...handlers].filter((handler) => !definitions.has(handler));
  assert.deepEqual(missing, []);
});

test("the generated service worker precaches every manifest asset", () => {
  const sw = renderServiceWorker();
  const match = sw.match(/const CORE_ASSETS = (\[[\s\S]*?\]);/);
  assert.ok(match, "CORE_ASSETS was not generated");
  const assets = JSON.parse(match[1]);
  for (const file of [...manifest.styles, ...manifest.scripts, ...manifest.assets]) {
    assert.ok(assets.includes(`./${file}`), `Service worker does not cache ${file}`);
  }
});
