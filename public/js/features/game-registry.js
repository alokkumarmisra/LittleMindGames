/* Derived registry lookups and game-card rendering. Load after all category catalogs. */


/* Derived lookup maps. NOTE: this file runs BEFORE the starter functions
   in files 11–30 are defined, so a direct globalThis lookup here would
   always miss. GAME_STARTERS therefore uses lazy getters that resolve
   globalThis[g.starter] on first access (by then every script has loaded).
   Callers keep working: `GAME_STARTERS[m]` returns the function, or
   undefined before its file has loaded. */
const GAME_STARTERS = {};   /* mode -> starter function (lazy) */
const MUSIC_FOR_MODE = { cert: "home" };
const GAME_CATEGORY = {};   /* dedicated screen id -> category */
const QUIZ_CATEGORY = {};   /* quiz mode -> category */
const GAME_SERIAL = {};     /* dedicated screen id -> serial */
const QUIZ_SERIAL = {};     /* quiz mode -> serial */
for (const g of GAMES) {
  Object.defineProperty(GAME_STARTERS, g.mode, {
    enumerable: true, configurable: true,
    get() { return globalThis[g.starter]; },
  });
  MUSIC_FOR_MODE[g.mode] = g.music;
  if (g.screen === "screen-quiz") { QUIZ_CATEGORY[g.mode] = g.category; QUIZ_SERIAL[g.mode] = g.serial; }
  else { GAME_CATEGORY[g.screen] = g.category; GAME_SERIAL[g.screen] = g.serial; }
}

/* Build one game card. onStart (optional) runs before the starter so
   callers can record where the game was launched from (path vs category). */
function makeGameCard(g, opts) {
  opts = opts || {};
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "game-card " + g.color + (opts.next ? " next-up" : "");
  btn.dataset.game = g.screen;
  btn.dataset.progressFor = g.key;
  btn.setAttribute("aria-label", g.title + (opts.next ? " (recommended next)" : ""));
  const art = document.createElement("span"); art.className = "g-art"; art.setAttribute("aria-hidden", "true"); art.textContent = g.emoji;
  const info = document.createElement("span"); info.className = "g-info";
  const name = document.createElement("span"); name.className = "g-name"; name.textContent = g.title;
  const meta = document.createElement("span"); meta.className = "g-meta";
  const star = document.createElement("span"); star.className = "g-star"; star.setAttribute("aria-hidden", "true"); star.textContent = "⭐";
  const prog = document.createElement("span"); prog.className = "g-progress"; prog.dataset.progressFor = g.key; prog.textContent = "0/10";
  meta.append(star, prog); info.append(name, meta);
  const play = document.createElement("span"); play.className = "g-play"; play.setAttribute("aria-hidden", "true"); play.textContent = "▶";
  const serial = document.createElement("span"); serial.className = "g-serial"; serial.setAttribute("aria-hidden", "true"); serial.textContent = "#" + g.serial;
  btn.append(art, info, play, serial);
  if (opts.next) {
    const badge = document.createElement("span"); badge.className = "g-next"; badge.setAttribute("aria-hidden", "true"); badge.textContent = "▶ Next";
    btn.appendChild(badge);
  }
  /* Resolve the starter at click time, not render time: scripts load in
     order, so a starter defined in a later file is not yet a global when
     cards are rendered. */
  btn.addEventListener("click", () => {
    if (typeof opts.onStart === "function") opts.onStart();
    const fn = globalThis[g.starter];
    if (typeof fn === "function") fn();
  });
  return btn;
}

/* Render every category grid from GAMES (free-play browse). */
function renderGameCards() {
  const byCategory = {};
  for (const g of GAMES) (byCategory[g.category] ||= []).push(g);
  for (const [cat, list] of Object.entries(byCategory)) {
    const grid = document.querySelector('[data-grid="' + cat + '"]');
    if (!grid) continue;
    for (const g of list) grid.appendChild(makeGameCard(g, { onStart: () => { lastPathContext = null; dailyLaunchedKey = null; dailyLaunchedGame = null; } }));
  }
}
renderGameCards();

/* Startup validation (Phase 2): by the time `load` fires every classic script
   has run, so a starter that is missing, renamed, or typo'd is reported here
   instead of silently dead-clicking a card (the old globalThis[g.starter]
   lookup failed as `undefined` with no trace). */
function validateGameStarters() {
  const missing = GAMES
    .filter((g) => typeof globalThis[g.starter] !== "function")
    .map((g) => g.key + " -> " + g.starter);
  if (missing.length) console.error("Game starter(s) missing at startup:\n  " + missing.join("\n  "));
  return missing.length === 0;
}
if (document.readyState === "complete") validateGameStarters();
else window.addEventListener("load", validateGameStarters);

