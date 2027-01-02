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
      /* Grown-ups settings: validate everything; anything invalid falls back
         to the safe default (full volume, limit off, consent OFF). */
      volumeLevel = Number.isFinite(data.volumeLevel) ? Math.min(1, Math.max(0, data.volumeLevel)) : 1;
      dailyLimitMin = Number.isFinite(data.dailyLimitMin) ? Math.min(240, Math.max(0, Math.floor(data.dailyLimitMin))) : 0;
      analyticsConsent = data.analyticsConsent === true;
      playTotalSec = Number.isFinite(data.playTotalSec) ? Math.max(0, Math.floor(data.playTotalSec)) : 0;
      playTodayKey = typeof data.playTodayKey === "string" ? data.playTodayKey : "";
      playTodaySec = (playTodayKey === dailyKey() && Number.isFinite(data.playTodaySec))
        ? Math.max(0, Math.floor(data.playTodaySec)) : 0;
      if (playTodayKey !== dailyKey()) playTodayKey = "";
      coachSeen = data.coachSeen === true;
    }
  } catch (e) { /* storage unavailable or corrupted — start fresh */ }
}

function saveProgress() {
  flushPlay(); /* keep the play-time stats honest on every save */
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
      volumeLevel,
      dailyLimitMin,
      analyticsConsent,
      playTotalSec,
      playTodayKey,
      playTodaySec,
      coachSeen,
    }));
  } catch (e) { /* private mode / quota — game still works in memory */ }
}

/* ---------- local play-time tracking (grown-ups stats; never uploaded) ----------
   Visible time only: hidden-tab stretches are not play time. Flushed on every
   save (saveProgress calls it first), on backgrounding and on pagehide. */
let playMark = Date.now();
function flushPlay() {
  const now = Date.now();
  const sec = Math.max(0, (now - playMark) / 1000);
  playMark = now;
  if (document.hidden) return; /* background time is not play time */
  playTotalSec += sec;
  const today = dailyKey();
  if (playTodayKey !== today) { playTodayKey = today; playTodaySec = 0; }
  playTodaySec += sec;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveProgress(); /* flush + persist when backgrounded */
  else playMark = Date.now();
});
window.addEventListener("pagehide", () => saveProgress());

/* ---------- parental gate (Tier-3 fix) ----------
   The old reset was protected only by window.confirm() — a single "OK" tap
   for a curious child, while the 🔒 label promised protection it didn't
   have. Now a modal demands a deliberate 3-second press-and-hold (pointer
   or keyboard); releasing early cancels, and the reset only runs when the
   hold completes. */
const PG_HOLD_MS = 3000;
let pgRaf = null, pgStart = 0;
let pgAfter = null;  /* what the completed hold unlocks: reset OR grown-ups panel */
let pgLabel = "Hold to Reset";

/* One gate, two destinations (backlog: grown-ups panel needs the same
   deliberate hold). The modal itself lives in app-shell.html (shell level)
   so it works from the More screen, the panel and the break overlay alike. */
function openParentGate(after, holdLabel, text) {
  const gate = $("parent-gate");
  if (!gate) { if (typeof after === "function") after(); return; } /* markup missing — never trap a parent */
  pgAfter = typeof after === "function" ? after : null;
  pgLabel = holdLabel || "Hold to Reset";
  const hold = $("parent-gate-hold");
  if (hold) {
    hold.textContent = pgLabel;
    hold.setAttribute("aria-label", pgLabel + " — press and hold for 3 seconds");
  }
  const txt = $("parent-gate-text");
  if (txt && text) txt.textContent = text;
  gate.hidden = false;
  if (hold) hold.focus();
}

function resetProgress() {
  openParentGate(doResetProgress, "Hold to Reset",
    "Press and hold the button for 3 seconds to reset all stars, completed games and certificate progress. This cannot be undone.");
}

function openGrownUps() {
  openParentGate(function () { show("screen-grownups"); renderGrownUps(); }, "Hold to Open",
    "Press and hold for 3 seconds to open the Grown-Ups panel: play stats, screen-time limit, volume and usage-data settings.");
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
  if (hold) hold.textContent = pgLabel;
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
      const fn = pgAfter; pgAfter = null;
      if (fn) fn(); else doResetProgress();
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

/* ---------- For Grown-Ups panel ---------- */
function fmtDuration(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
  if (h > 0) return h + "h " + m + "m";
  if (m > 0) return m + " min";
  return sec + " sec";
}
function renderGrownUps() {
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("gu-stars", String(stars));
  set("gu-games", String(gamesWon.size));
  set("gu-streak", String(dailyStreak()));
  set("gu-total-time", fmtDuration(playTotalSec));
  set("gu-today-time", dailyLimitMin > 0
    ? fmtDuration(playTodaySec) + " / " + dailyLimitMin + " min limit"
    : fmtDuration(playTodaySec));
  const vol = $("gu-volume");
  if (vol) vol.value = String(Math.round(volumeLevel * 100));
  const vl = $("gu-volume-label");
  if (vl) vl.textContent = Math.round(volumeLevel * 100) + "%";
  const lim = $("gu-limit");
  if (lim) lim.value = String(dailyLimitMin);
  const con = $("gu-consent");
  if (con) con.checked = analyticsConsent === true;
}
function guVolumeInput(input) {
  setVolume(input.value / 100);
  const l = $("gu-volume-label");
  if (l) l.textContent = input.value + "%";
}
function setDailyLimit(min) {
  dailyLimitMin = Math.min(240, Math.max(0, Math.floor(Number(min) || 0)));
  saveProgress();
  checkBreak(); /* lowering it below today's time makes the break appear at once */
  renderGrownUps();
}
function setAnalyticsConsent(on) {
  analyticsConsent = on === true;
  saveProgress();
  /* Turning it OFF stops every event immediately (push() checks the flag);
     an already-injected GTM container then simply has nothing to fire. */
  if (analyticsConsent && typeof injectGtmContainer === "function") injectGtmContainer();
}

/* ---------- screen-time break overlay ----------
   Gentle, non-punishing: a full-cover card with a spoken cheer, a Home
   button, and a Grown-Ups escape (the shell-level gate lets a parent lift
   or raise the limit — checkBreak suppresses the overlay while that panel
   is the active screen). */
function limitReached() {
  return dailyLimitMin > 0 && playTodaySec >= dailyLimitMin * 60;
}
function showBreakOverlay() {
  if (document.getElementById("break-overlay")) return;
  const d = document.createElement("div");
  d.id = "break-overlay";
  d.className = "break-overlay";
  d.setAttribute("role", "alertdialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-labelledby", "break-title");
  d.innerHTML =
    '<div class="break-card">' +
    '<div class="break-emoji" aria-hidden="true">🌈</div>' +
    '<h2 id="break-title">Time for a break!</h2>' +
    '<p>You have played enough for today.<br>Come back tomorrow for more fun!</p>' +
    '<div class="break-btns">' +
    '<button type="button" class="btn btn-gold" onclick="goHome()">🏠 Home</button>' +
    '<button type="button" class="parent-reset" onclick="openGrownUps()">🔒 Grown-Ups</button>' +
    '</div></div>';
  document.body.appendChild(d);
  const btn = d.querySelector(".btn");
  if (btn) btn.focus();
  stopMusic();
  speak("Time for a break! Come back tomorrow!");
}
function hideBreakOverlay() {
  const d = document.getElementById("break-overlay");
  if (!d) return;
  d.remove();
  updateMusicForScreen();
}
function checkBreak() {
  const active = document.querySelector(".screen.active");
  if (active && active.id === "screen-grownups") { hideBreakOverlay(); return; } /* parents manage the limit here */
  if (limitReached()) showBreakOverlay(); else hideBreakOverlay();
}
/* Periodic guard: the overlay also appears while a game is running. */
setInterval(() => { if (!document.hidden) checkBreak(); }, 30000);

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
  /* Grown-ups settings go back to factory too (documented in the panel). */
  volumeLevel = 1;
  dailyLimitMin = 0;
  analyticsConsent = false;
  playTotalSec = 0;
  playTodayKey = "";
  playTodaySec = 0;
  playMark = Date.now();
  coachSeen = false; /* a different family on this device gets the tour again */
  saveProgress();
  syncSoundBtns();
  syncMusicBtns();
  ensureMusicBus();
  if (musicGain) musicGain.gain.value = volumeLevel;
  updateMusicForScreen();
  updateStars();
  updateMyClassBanner();
  updateDailyBanner();
  checkBreak();
  renderGrownUps();
  if (mode === "cert") openCertificate();
  sndPop();
}

