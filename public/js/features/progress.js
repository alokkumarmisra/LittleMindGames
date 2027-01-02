/* 02-progress.js — localStorage persistence (load/save) and parent reset. Load order matters: classic (non-module) scripts share one global scope. */
/* ---------------- local progress persistence ---------------- */
const STORAGE_KEY = "littlemindgames-progress-v1";
const prefersReducedMotion = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : { matches: false };

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && typeof data === "object") {
      stars = Number.isFinite(data.stars) ? Math.max(0, Math.floor(data.stars)) : 0;
      gamesWon = new Set(Array.isArray(data.gamesWon) ? data.gamesWon.filter(x => typeof x === "string") : []);
      gameProgress = {};
      if (data.gameProgress && typeof data.gameProgress === "object") {
        for (const [key, value] of Object.entries(data.gameProgress)) {
          if (typeof key === "string" && Number.isFinite(value)) {
            gameProgress[key] = Math.max(0, Math.min(GAME_PROGRESS_MAX, Math.floor(value)));
          }
        }
      }
      soundOn = data.soundOn !== false;
      musicOn = data.musicOn !== false;
      certName = typeof data.certName === "string" ? data.certName.slice(0, 24) : "";
      selectedBand = Number.isInteger(data.selectedBand) && data.selectedBand >= 0 && data.selectedBand <= 4 ? data.selectedBand : null;
      if (data.dailyDone && typeof data.dailyDone === "object") { dailyDone = {}; for (const [k, v] of Object.entries(data.dailyDone)) if (typeof k === "string" && Number.isFinite(v) && v > 0) dailyDone[k] = Math.min(3, Math.floor(v)); }
      /* Restore the daily double-count guard. Only today's entries matter
         (keys are "date|gameKey"); keeping just those also caps storage.
         Without this, a reload would clear the guard and let the same game
         be credited up to 3×/day. */
      dailyRecorded.clear();
      if (Array.isArray(data.dailyRecorded)) {
        const today = dailyKey();
        for (const x of data.dailyRecorded) if (typeof x === "string" && x.indexOf(today + "|") === 0) dailyRecorded.add(x);
      }
    }
  } catch (e) { /* storage unavailable or corrupted — start fresh */ }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      stars,
      gamesWon: [...gamesWon],
      gameProgress,
      soundOn,
      musicOn,
      certName,
      selectedBand,
      dailyDone,
      dailyRecorded: [...dailyRecorded],
    }));
  } catch (e) { /* private mode / quota — game still works in memory */ }
}

/* Parent-accessible reset with confirmation */
function resetProgress() {
  if (!window.confirm("Reset all stars, completed games and certificate progress? This cannot be undone.")) return;
  stars = 0;
  gamesWon = new Set();
  gameProgress = {};
  certName = "";
  selectedBand = null;
  currentBand = null;
  currentSubject = null;
  lastPathContext = null;
  pathNextKey = null;
  dailyDone = {};
  dailyLaunchedKey = null;
  dailyLaunchedGame = null;
  lastDailyPlayed = null;
  dailyRecorded.clear();
  soundOn = true;
  musicOn = true;
  locked = false;
  saveProgress();
  syncSoundBtns();
  syncMusicBtns();
  ensureMusicBus();
  if (musicGain) musicGain.gain.value = 1;
  updateMusicForScreen();
  updateStars();
  updateMyClassBanner();
  updateDailyBanner();
  if (mode === "cert") openCertificate();
  sndPop();
}

