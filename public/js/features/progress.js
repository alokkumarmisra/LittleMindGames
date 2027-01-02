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
      /* Tier-3 fix: prune daily history to the last 60 days. Keys are
         "YYYY-MM-DD" (one per day), so lexicographic cutoff works — and no
         streak display ever needs more than a couple of months of history.
         Without this, storage grows by an entry every single day forever. */
      const doneCutoff = new Date(); doneCutoff.setDate(doneCutoff.getDate() - 60);
      const doneCutoffKey = dailyKey(doneCutoff);
      for (const k of Object.keys(dailyDone)) if (k < doneCutoffKey) delete dailyDone[k];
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

/* ---------- parental gate (Tier-3 fix) ----------
   The old reset was protected only by window.confirm() — a single "OK" tap
   for a curious child, while the 🔒 label promised protection it didn't
   have. Now a modal demands a deliberate 3-second press-and-hold (pointer
   or keyboard); releasing early cancels, and the reset only runs when the
   hold completes. */
const PG_HOLD_MS = 3000;
let pgRaf = null, pgStart = 0;

function resetProgress() {
  const gate = $("parent-gate");
  if (!gate) { doResetProgress(); return; } /* markup missing — never trap a parent */
  gate.hidden = false;
  const hold = $("parent-gate-hold");
  if (hold) hold.focus();
}

function closeParentGate() {
  const gate = $("parent-gate");
  if (gate) gate.hidden = true;
  pgStopHold();
}

function pgStopHold() {
  if (pgRaf) { cancelAnimationFrame(pgRaf); pgRaf = null; }
  const fill = $("parent-gate-fill");
  if (fill) fill.style.width = "0%";
  const hold = $("parent-gate-hold");
  if (hold) hold.textContent = "Hold to Reset";
}

function pgBeginHold() {
  if (pgRaf) return;
  pgStart = performance.now();
  const step = () => {
    const held = performance.now() - pgStart;
    const pct = Math.min(100, (held / PG_HOLD_MS) * 100);
    const fill = $("parent-gate-fill");
    if (fill) fill.style.width = pct + "%";
    const hold = $("parent-gate-hold");
    if (hold) hold.textContent = "Keep holding…";
    if (pct >= 100) {
      pgRaf = null;
      closeParentGate();
      doResetProgress();
      return;
    }
    pgRaf = requestAnimationFrame(step);
  };
  pgRaf = requestAnimationFrame(step);
}

/* Wire the hold button once (all screens exist in the DOM before scripts
   run). Pointer events cover mouse + touch; keydown/keyup gives keyboard
   parents the same hold gesture. Backdrop click and Escape cancel. */
(function wireParentGate() {
  const hold = $("parent-gate-hold");
  const gate = $("parent-gate");
  if (hold) {
    hold.addEventListener("pointerdown", (e) => { e.preventDefault(); pgBeginHold(); });
    hold.addEventListener("pointerup", pgStopHold);
    hold.addEventListener("pointercancel", pgStopHold);
    hold.addEventListener("pointerleave", pgStopHold);
    hold.addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); pgBeginHold(); }
    });
    hold.addEventListener("keyup", pgStopHold);
  }
  if (gate) {
    gate.addEventListener("click", (e) => { if (e.target === gate) closeParentGate(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !gate.hidden) closeParentGate(); });
  }
})();

/* The actual reset — only ever reached through a completed hold. */
function doResetProgress() {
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

