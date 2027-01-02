/* Shared game registry. Category files add their entries via registerCategory(). */
const GAMES = [];

/* One registry factory (Phase 2): category defaults + one row per game.
   - serial: auto-numbered per category in file order — the "#N" badge on
     game cards and the per-category uniqueness rule are unchanged.
   - key: a game's identity — dedicated games key on their screen id, quiz
     games on their mode. Omit it and it is derived (key → screen → mode).
   - screen: dedicated games name their own screen; quiz games all share
     screen-quiz. Omit it and it is derived from the key.
   - Validation is load-time: a malformed row or a duplicate mode/key throws
     immediately, instead of silently breaking a card later.
   Rows keep every genuinely per-game field (mode, starter, title, emoji,
   color, bands, skill, difficulty, plus subject/music when they vary within
   a category); category-uniform fields move into the defaults object. */
const REG_SERIAL = {};
function registerCategory(category, defaults, rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("registerCategory(" + JSON.stringify(category) + "): rows must be a non-empty array");
  }
  REG_SERIAL[category] = REG_SERIAL[category] || 0;
  rows.forEach((row, i) => {
    const where = category + " row " + (i + 1);
    for (const field of ["mode", "starter", "title", "emoji", "color", "skill"]) {
      if (typeof row[field] !== "string" || !row[field]) {
        throw new Error("registerCategory(" + where + "): missing or empty \"" + field + "\"");
      }
    }
    if (!Array.isArray(row.bands) || row.bands.length === 0 || !row.bands.every((b) => typeof b === "number")) {
      throw new Error("registerCategory(" + where + "): bands must be a non-empty list of class bands (e.g. [1, 2])");
    }
    if (typeof row.difficulty !== "number") {
      throw new Error("registerCategory(" + where + "): missing difficulty");
    }
    const key = row.key || row.screen || row.mode;
    const screen = row.screen || (String(key).startsWith("screen-") ? key : "screen-quiz");
    const clash = GAMES.find((g) => g.mode === row.mode || g.key === key);
    if (clash) {
      throw new Error("registerCategory(" + where + "): duplicate mode/key \"" + row.mode + "\" (already used by " + clash.key + ")");
    }
    REG_SERIAL[category]++;
    GAMES.push(Object.assign({}, defaults, row, { category, key, screen, mode: row.mode, serial: REG_SERIAL[category] }));
  });
}