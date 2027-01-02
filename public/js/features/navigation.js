/* 05-navigation.js — Screen switching, history/popstate, category and win navigation. Load order matters: classic (non-module) scripts share one global scope. */
/* ---------------- screens + stars + history navigation ---------------- */
let navGeneration = 0; // guards delayed callbacks after navigation
let currentViewIndex = 0;
let historyReady = false;
let renderingFromHistory = false;
let lastHistoryView = "screen-welcome";
let moreReturnView = "screen-welcome";

const VIEW_HASH = {
  "screen-welcome": "#welcome",
  "screen-home": "#categories",
  "screen-numbers": "#category/numbers",
  "screen-letters": "#category/letters",
  "screen-color-cat": "#category/color",
  "screen-shapes-cat": "#category/shapes",
  "screen-bigkids": "#category/bigkids",
  "screen-superstars": "#category/superstars",
  "screen-daily": "#daily",
  "screen-class": "#class",
  "screen-subject": "#subjects",
  "screen-path": "#path",
  "screen-more": "#more",
  "screen-more-games": "#more-games",
  "screen-catch-alphabet": "#catch-alphabet",
  "screen-touch-blast": "#touch-blast",
  "screen-alphabet-match": "#alphabet-match",
  "screen-alphabet-train": "#alphabet-train",
  "screen-find-the-letter": "#find-the-letter",
  "screen-number-bubble-pop": "#number-bubble-pop",
  "screen-cert": "#certificate",
};

function viewHash(id) {
  if (id === "screen-win") return "#win";
  if (id === "screen-quiz") return "#game/" + (mode || "");
  if (typeof GAME_CATEGORY !== "undefined" && GAME_CATEGORY[id]) return "#game/" + (mode || "");
  return VIEW_HASH[id] || "#welcome";
}

/* keep browser history in sync with app navigation: every view change pushes
   an entry (the win screen replaces its game entry instead) so the browser's
   Back/Forward buttons walk the app exactly like the in-app Back button. */
function syncHistory(id) {
  if (!historyReady || renderingFromHistory) { lastHistoryView = id; return; }
  const prev = lastHistoryView;
  let replace = false;
  if (id === "screen-win") replace = true;              // game entry becomes the win screen
  else if (prev === "screen-win") replace = true;       // leaving the win screen never goes "forward" to it
  else if (id === prev) replace = true;
  const nextIdx = replace ? currentViewIndex : currentViewIndex + 1;
  const state = { view: id, mode: mode || null, cat: lastCategory || null, band: currentBand ?? selectedBand ?? null, subject: currentSubject || null, idx: nextIdx };
  if (replace) history.replaceState(state, "", viewHash(id));
  else history.pushState(state, "", viewHash(id));
  currentViewIndex = nextIdx;
  lastHistoryView = id;
}

/* Park the small music button inside the active screen's topbar so it can
   never cover game controls; it floats only on screens without a topbar. */
function mountMusicBtn(id) {
  const mb = $("music-btn");
  if (!mb) return;
  const screenEl = $(id);
  let slot = null;
  if (screenEl) {
    if (id === "screen-home") slot = screenEl.querySelector(".hub-topbar");
    else slot = screenEl.querySelector(".topbar-right");
  }
  if (slot) {
    if (mb.parentElement !== slot) {
      const before = slot.classList.contains("hub-topbar")
        ? slot.querySelector(".more-chip")
        : slot.querySelector(".sound-btn");
      slot.insertBefore(mb, before && before.parentElement === slot ? before : null);
    }
    mb.classList.add("in-bar");
  } else {
    if (mb.parentElement !== document.body) document.body.appendChild(mb);
    mb.classList.remove("in-bar");
  }
}

/* Game serials are derived from the GAMES registry (see below). */
function updateSerialBadge(id) {
  const badge = $("serial-badge");
  if (!badge) return;
  const target = $(id);
  if (target && target.classList.contains("game")) {
    const n = id === "screen-quiz" ? QUIZ_SERIAL[mode] : GAME_SERIAL[id];
    if (n) { badge.textContent = "Game #" + n; badge.hidden = false; return; }
  }
  badge.hidden = true;
}

function show(id, opts) {
  const target = $(id);
  if (!target) return;
  /* Tier-1 fix (winSub): snapshot the star total whenever a GAME screen
     opens, so the win screen can report the stars earned in THIS game.
     Every game starter ends with show(), and no game re-shows its own
     screen mid-run, so this is the single reliable start-of-game moment. */
  if (id === "screen-quiz" || (typeof GAME_CATEGORY !== "undefined" && GAME_CATEGORY[id])) starsAtGameStart = stars;
  const fromHistory = !!(opts && opts.fromHistory);
  navGeneration++;
  locked = false;
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  target.classList.add("active");
  /* Tier-4 fix: move focus to the new screen. Keyboard/switch users and
     screen readers were stranded on a button belonging to the now-hidden
     screen (show() never moved focus). tabindex -1 keeps the screen out of
     the tab order; preventScroll avoids a jump — the screen is scrolled to
     top a few lines below anyway. Pointer clicks never trigger the visible
     :focus-visible ring, so mouse play looks unchanged. */
  target.tabIndex = -1;
  try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
  mountMusicBtn(id);
  document.body.classList.toggle("playing", target.classList.contains("game") || id === "screen-win");
  // clear transient reward particles so nothing floats over the next screen
  qsa(".fly-star, .sparkle").forEach(el => el.remove());
  if (id !== "screen-win") { stopConfetti(); stopStarPop(); }
  /* Tier-2 fix: keepSpeech lets startGame's round-1 prompt survive this
     cancel — startGame renders (and speaks) BEFORE show() runs, so without
     the flag every dedicated game's first spoken prompt was cut off an
     instant after it started. Safe: speak() cancels any previous utterance
     itself (voice.js), so no stale audio can leak through. */
  if (window.speechSynthesis && !(opts && opts.keepSpeech)) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  window.scrollTo(0, 0);
  target.scrollTop = 0; /* scrollable screens scroll internally, not the document */
  updateSerialBadge(id);
  updateMusicForScreen(); /* swap background music per game type */
  fitGameName(target); /* keep the title nameplate fully visible on every screen */
  /* v61: app-wide ink guarantee — re-check every option button on the incoming
     screen whose background was painted inline (colour-answer games). */
  try { target.querySelectorAll(".opt").forEach(inkOn); } catch (e) {}
  if (fromHistory) lastHistoryView = id;
  else syncHistory(id);
  checkBreak(); /* grown-ups screen-time limit (no-op while the limit is off) */
}

/* Delayed game callbacks are cancelled automatically if the child navigates
   away or restarts the game before the timer fires. */
function later(fn, ms) {
  const gen = navGeneration;
  return setTimeout(() => { if (gen === navGeneration) fn(); }, ms);
}

function updateStars() {
  document.querySelectorAll(".star-count").forEach(el => {
    el.textContent = stars;
    el.classList.remove("bump");
    void el.offsetWidth; /* restart the animation */
    el.classList.add("bump");
  });
  /* Welcome screen: small star total + progress bar (200-star track) */
  const ws = $("welcome-stars");
  if (ws) ws.textContent = stars;
  const wf = $("welcome-star-fill");
  if (wf) wf.style.width = Math.min(100, (stars / 200) * 100) + "%";
  /* Per-game star progress shown on the category game cards (x/10) */
  document.querySelectorAll(".g-progress").forEach(el => {
    const gid = el.getAttribute("data-progress-for");
    const n = Math.min(GAME_PROGRESS_MAX, gameProgress[gid] || 0);
    el.textContent = n + "/" + GAME_PROGRESS_MAX;
  });
  /* More screen: certificate progress (goal is CERT_STAR_GOAL, 50 stars) */
  const fill = $("cert-progress-fill");
  if (fill) fill.style.width = Math.min(100, (stars / CERT_STAR_GOAL) * 100) + "%";
  const label = $("cert-progress-label");
  if (label) {
    if (stars < CERT_STAR_GOAL) {
      label.textContent = `${stars} / ${CERT_STAR_GOAL} stars — ${CERT_STAR_GOAL - stars} more for your certificate!`;
    } else {
      /* Reward economy: past the unlock the label becomes the rank ladder's
         next step instead of repeating "certificate ready" forever. */
      const rk = certRank();
      label.textContent = rk.next
        ? `${rk.cur.emoji} ${rk.cur.name}! Certificate ready — ${rk.next.min - stars} more for ${rk.next.emoji} ${rk.next.name}!`
        : `${rk.cur.emoji} Gold Star Champion! Certificate ready — you're at the top! 🌟`;
    }
  }
}

/* Home = the Welcome screen (top of the app). LET'S START goes to Categories.
   Jumping home rewinds the app history back to the base entry so the browser
   Back button never walks forward into an old game. */
/* ---------- mid-game exit confirmation (backlog fix) ----------
   Tapping Home or Back mid-game used to drop the child straight out — a
   round in progress vanished without a word. Now a gentle two-button card
   asks first. Keep Playing is the default (backdrop tap / Escape); leaving
   is safe because stars are awarded the moment they are earned, so the
   reassurance text is true, not a stall tactic.
   Scope: quiz games (a run exists while quizCfg is set) and dedicated game
   screens. Arcade runs manage their own pause/exit (ARCADE_SHELL), the win
   screen carries no .game class, and programmatic show() (history restores,
   audits, tests) never asks. Browser Back (popstate) cannot be intercepted
   without fighting the platform — v1 covers the in-app buttons, which are
   how kids navigate. */
function midGameActive() {
  const active = document.querySelector(".screen.active");
  if (!active || !active.classList.contains("game")) return false;
  if (active.id === "screen-quiz") return !!quizCfg;
  if (GAME_CATEGORY[active.id] === "arcade") return false;
  return true;
}

let exitThen = null;
function confirmGameExit(then) {
  if (document.getElementById("exit-confirm")) return; /* already asking */
  exitThen = typeof then === "function" ? then : null;
  const d = document.createElement("div");
  d.id = "exit-confirm";
  d.className = "break-overlay";
  d.setAttribute("role", "alertdialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-labelledby", "exit-title");
  d.innerHTML =
    '<div class="break-card">' +
    '<div class="break-emoji" aria-hidden="true">🎮</div>' +
    '<h2 id="exit-title">Leave this game?</h2>' +
    '<p>Your ⭐ are safe — everything you earned is saved.</p>' +
    '<div class="break-btns">' +
    '<button type="button" class="btn btn-gold" onclick="exitStay()">▶ Keep Playing</button>' +
    '<button type="button" class="exit-leave" onclick="exitLeave()">Leave game</button>' +
    '</div></div>';
  d.addEventListener("click", (e) => { if (e.target === d) exitStay(); });
  document.body.appendChild(d);
  const btn = d.querySelector(".btn");
  if (btn) btn.focus();
}
function exitStay() {
  const d = document.getElementById("exit-confirm");
  if (d) d.remove();
  exitThen = null;
}
function exitLeave() {
  const d = document.getElementById("exit-confirm");
  if (d) d.remove();
  const fn = exitThen; exitThen = null;
  if (fn) fn();
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") exitStay(); });

function goHome() {
  /* The break overlay already sends the child home — don't ask twice. */
  if (midGameActive() && !document.getElementById("break-overlay")) {
    confirmGameExit(goHomeNow);
    return;
  }
  goHomeNow();
}
function goHomeNow() {
  mode = null;
  lastCategory = null;
  if (historyReady && currentViewIndex > 0) {
    history.go(-currentViewIndex);
    return;
  }
  show("screen-welcome");
}

/* "Play Games" opens the Game Zone (the arcade hub) in place. The old
   version opened about:blank in a new tab — a dead-end that confused kids
   and left the app they were exploring behind. */
function openPlayGames() {
  openMoreGames();
}

function startAdventure() {
  ensureAudio(); sndPop();
  mode = null;
  lastCategory = null;
  if (selectedBand != null) showSubjectPicker();
  else showClassPicker();
}

function openMore() {
  const active = document.querySelector(".screen.active");
  const id = active ? active.id : null;
  moreReturnView = (id === "screen-home" || id === "screen-welcome") ? id : "screen-home";
  ensureAudio(); sndPop();
  mode = null;
  show("screen-more");
}

/* v71: Welcome → More Games. A simple page with a Back-only topbar —
   the game list lands here later. Back walks history (welcome) exactly
   like every other view. */
function openMoreGames() {
  ensureAudio(); sndPop();
  mode = null;
  show("screen-more-games");
}

/* ---------------- category navigation ---------------- */
const CATEGORY_SCREENS = {
  numbers: "screen-numbers",
  letters: "screen-letters",
  color:   "screen-color-cat",
  shapes:  "screen-shapes-cat",
  bigkids: "screen-bigkids",
  superstars: "screen-superstars"
};
let lastCategory = null;    /* category most recently opened from Home */
let lastGameCategory = null; /* category of the game that just finished (for screen-win) */
let lastPlayedKey = null;    /* progress key (mode or screen id) of the game that just finished */
let currentBand = null;      /* band of the subject/path currently being viewed */
let currentSubject = null;   /* subject of the path currently being viewed */
let lastPathContext = null;  /* {band, subject} when the last game was launched from a skill path */

/* Every game screen belongs to exactly one category (from the GAMES registry). */

function showCategory(cat) {
  if (!CATEGORY_SCREENS[cat]) { show("screen-home"); return; }
  lastCategory = cat;
  mode = null;
  show(CATEGORY_SCREENS[cat]);
}

/* Parent view used only when there is no history entry to go back to
   (e.g. the app was opened directly on a view). */
function parentView(id) {
  if (id === "screen-win") {
    if (lastPathContext) return "screen-path";
    return lastGameCategory ? CATEGORY_SCREENS[lastGameCategory] : "screen-home";
  }
  if (id === "screen-path") return "screen-subject";
  if (id === "screen-subject") return "screen-class";
  if (id === "screen-class") return "screen-welcome";
  if (lastPathContext && (id === "screen-quiz" || GAME_CATEGORY[id])) return "screen-path";
  if (id === "screen-quiz") return mode && QUIZ_CATEGORY[mode] ? CATEGORY_SCREENS[QUIZ_CATEGORY[mode]] : "screen-home";
  if (GAME_CATEGORY[id]) {
    /* Arcade games live in the Game Zone, not a class-band category screen.
       This check must come BEFORE the generic category lookup below — and
       it replaces the six hand-rolled arcade branches that used to live
       further down (they became unreachable once arcade joined GAME_CATEGORY). */
    if (GAME_CATEGORY[id] === "arcade") return "screen-more-games";
    return CATEGORY_SCREENS[GAME_CATEGORY[id]] || "screen-home";
  }
  if (id === "screen-daily") return "screen-home";
  if (id === "screen-home") return "screen-welcome";
  if (id === "screen-cert") return "screen-more";
  if (id === "screen-more") return moreReturnView || "screen-welcome";
  if (id === "screen-more-games") return "screen-welcome";
  if (Object.values(CATEGORY_SCREENS).includes(id)) return "screen-home";
  return null;
}

/* Back = one level up: game -> its category, category -> categories,
   categories -> welcome, certificate -> more. Uses browser history so the
   browser Back button and the in-app Back button always agree. */
function goBack() {
  const active = document.querySelector(".screen.active");
  const id = active ? active.id : null;
  if (!id || id === "screen-welcome") return;
  if (midGameActive()) { confirmGameExit(goBackNow); return; }
  goBackNow();
}
function goBackNow() {
  const active = document.querySelector(".screen.active");
  const id = active ? active.id : null;
  if (!id || id === "screen-welcome") return;
  if (historyReady && currentViewIndex > 0) {
    history.back();
    return;
  }
  const parent = parentView(id);
  mode = null;
  if (parent === "screen-path") renderPath();
  if (parent) show(parent);
  /* goHomeNow, not goHome: this path is already past the exit confirmation
     (or there was no game to confirm), so never ask twice. */
  else goHomeNow();
}

/* Re-render a view when the browser Back/Forward button (or our goBack via
   history.back()) navigates to a history entry. */
function restoreViewFromState(state) {
  const id = state && state.view;
  if (!id || !$(id)) { show("screen-welcome", { fromHistory: true }); return; }
  lastCategory = state.cat || null;
  currentViewIndex = Number.isFinite(state.idx) ? state.idx : 0;
  renderingFromHistory = true;
  try {
    if (id === "screen-win") {
      mode = state.mode || null;
      show("screen-win", { fromHistory: true });
      startStarPop(); // re-open the pop-the-stars mini game on Forward navigation
    } else if (id === "screen-quiz") {
      const m = state.mode;
      if (m && GAME_STARTERS[m]) GAME_STARTERS[m]();
      else { mode = null; show(id, { fromHistory: true }); }
    } else if (GAME_CATEGORY[id]) {
      const m = state.mode;
      if (m && GAME_STARTERS[m]) {
        GAME_STARTERS[m](); // re-opens the game (mode set inside the starter); history push is suppressed
      } else {
        mode = null;
        show(id, { fromHistory: true });
      }
    } else if (id === "screen-class") {
      renderClassCards(); show(id, { fromHistory: true });
    } else if (id === "screen-subject") {
      currentBand = Number.isInteger(state.band) ? state.band : selectedBand;
      if (currentBand == null) { show("screen-class", { fromHistory: true }); }
      else { renderSubjects(); show(id, { fromHistory: true }); }
    } else if (id === "screen-path") {
      currentBand = Number.isInteger(state.band) ? state.band : selectedBand;
      currentSubject = typeof state.subject === "string" ? state.subject : null;
      if (currentBand == null || !currentSubject) { show("screen-class", { fromHistory: true }); }
      else { renderPath(); show(id, { fromHistory: true }); }
    } else if (id === "screen-daily") {
      mode = null;
      renderDaily(); // re-render for the current band, not the stale launch state
      show(id, { fromHistory: true });
    } else if (id === "screen-cert") {
      openCertificate(); // sets mode = "cert" and shows the certificate
    } else {
      mode = state.mode || null;
      show(id, { fromHistory: true });
    }
  } finally {
    renderingFromHistory = false;
    lastHistoryView = id;
  }
}

function initHistory() {
  if (historyReady) return;
  historyReady = true;
  const state = { view: "screen-welcome", mode: null, cat: null, idx: 0 };
  history.replaceState(state, "", "#welcome");
  currentViewIndex = 0;
  lastHistoryView = "screen-welcome";
  window.addEventListener("popstate", (e) => restoreViewFromState(e.state));
  show("screen-welcome", { fromHistory: true });
}

