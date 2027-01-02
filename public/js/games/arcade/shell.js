/* ARCADE_SHELL — shared primitives for the six arcade games (Phase 3d of
   docs/code-review-solid-optimization.md). Classic-script contract: exactly
   ONE top-level name, no side effects at load (games call it at click time).
   Only byte-identical duplication is absorbed; per-game store shapes, best-
   keying, clamps, star formulas and state stay in the game files.
   Refitted: find-the-letter, number-bubble-pop, alphabet-match,
   alphabet-train, touch-blast (makeLoop below). Not refitted yet:
   catch-alphabet.js (protected working tree; its star formula and store
   differ — it will use fs/sizeCanvas/setPauseUI/makeLoop and keep its own
   variants). Deliberately deferred: icon-only pause style + in-game class +
   extra views (ca/tb), toggle/visibility handlers (6-9 lines each, ca's
   variant differs), fb variant A (run.fbUntil — tb) and B (show class —
   am/atrn). */
const ARCADE_SHELL = {
  /* ---- localStorage primitives (whole-store loaders differ per game) ---- */
  readStore(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const d = JSON.parse(raw);
      return d && typeof d === "object" ? d : null;
    } catch (e) { return null; }
  },
  writeStore(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* storage blocked — game still works */ }
  },
  /* opts merge loop shared by all six loaders: keep a saved choice unless
     it was explicitly disabled (undefined/false → default true) */
  mergeOpts(opts, saved) {
    if (saved && typeof saved === "object") {
      for (const k of Object.keys(opts)) opts[k] = saved[k] !== false;
    }
  },
  clampInt(v, lo, hi) { return Math.min(hi, Math.max(lo, Math.floor(Number(v) || lo))); },

  /* ---- calm + sound gating (identical bodies in five games; calm reuses
     the shared prefersReducedMotion MediaQueryList — same media query) ---- */
  calm(opts) { return opts.calm || !!prefersReducedMotion.matches; },
  snd(opts, fn) { if (opts.sfx) fn(); },
  say(opts, text) { if (opts.voice) speak(text); },

  /* ---- small DOM jobs ---- */
  setText(id, v) { const el = $(id); if (el) el.textContent = v; },
  paintToggle(id, on, label) {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) el.innerHTML = label;
  },
  bump(el) {
    if (!el) return;
    el.classList.remove("bump");
    void el.offsetWidth;   /* forced reflow so the animation restarts */
    el.classList.add("bump");
  },

  /* ---- pause overlay (the paused flag itself stays in the game) ---- */
  setPauseUI(paused, overlayId, btnId) {
    const ov = $(overlayId);
    if (ov) ov.hidden = !paused;
    const btn = $(btnId);
    if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
  },

  /* ---- menu/play/win view switching + chip text ----
     cfg: { menuId, playId, winId, chipId, screenId, menuChip, winChip,
            playChip() → string, calm() → bool, onLeavePlay() } */
  showView(cfg, name) {
    const menu = $(cfg.menuId), play = $(cfg.playId), win = $(cfg.winId);
    if (menu) menu.hidden = name !== "menu";
    if (play) play.hidden = name !== "play";
    if (win) win.hidden = name !== "win";
    const chip = $(cfg.chipId);
    if (chip) {
      if (name === "menu") chip.textContent = cfg.menuChip;
      else if (name === "win") chip.textContent = cfg.winChip;
      else chip.textContent = cfg.playChip();
    }
    const scr = $(cfg.screenId);
    if (scr) scr.classList.toggle("calm", cfg.calm());
    if (name !== "play" && cfg.onLeavePlay) cfg.onLeavePlay();
  },
  currentView(menuId, winId) {
    const menu = $(menuId), win = $(winId);
    if (menu && !menu.hidden) return "menu";
    if (win && !win.hidden) return "win";
    return "play";
  },

  /* ---- scoring (five DOM games; catch-alphabet's wrong-count variant
     stays local on purpose) ---- */
  accPct(correct, wrong) { const total = correct + wrong; return total ? Math.round((correct / total) * 100) : 100; },
  starN(acc) { return acc >= 85 ? 3 : acc >= 60 ? 2 : 1; },   /* never zero — no failure screens */
  starString(n) { return "★".repeat(n) + "☆".repeat(3 - n); },
  streakGain(streak) { return 10 + Math.min(15, 5 * (streak - 1)); },
  FINISH_BONUS: 20,   /* round completion bonus added before scoring */
  now() { return (window.performance && performance.now) ? performance.now() : Date.now(); },

  /* ---- feedback banner, tone variant (find-the-letter ≡ number-bubble-pop):
     class swap + auto-clear, token-guarded so a newer message wins.
     _fbTok is internal: bump via fbCancel() to drop pending clears. ---- */
  _fbTok: {},
  fbTone(id, baseClass, msg, tone) {
    const el = $(id);
    if (!el) return;
    const tok = ARCADE_SHELL._fbTok[id] = (ARCADE_SHELL._fbTok[id] || 0) + 1;
    el.textContent = msg || "";
    el.className = baseClass + (tone ? " fb-" + tone : "");
    if (!msg) return;
    later(() => {
      if (ARCADE_SHELL._fbTok[id] !== tok) return;
      el.textContent = "";
      el.className = baseClass;
    }, tone === "yay" ? 1600 : 2600);
  },
  fbCancel(id) { ARCADE_SHELL._fbTok[id] = (ARCADE_SHELL._fbTok[id] || 0) + 1; },

  /* ---- immersive fullscreen (byte-identical catch-alphabet ≡ touch-blast;
     toggle/exitGame take the game's sfx-gated opts + sound fn) ---- */
  fs: {
    isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
    request() {
      if (ARCADE_SHELL.fs.isFullscreen()) return;
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) return;                       /* unsupported → viewport-fill layout stays */
      try {
        const p = req.call(el);
        if (p && typeof p.catch === "function") p.catch(() => {});   /* denied → keep playing */
      } catch (e) { /* ignore */ }
    },
    exit() {
      if (!ARCADE_SHELL.fs.isFullscreen()) return;
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (!ex) return;
      try {
        const p = ex.call(document);
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch (e) { /* ignore */ }
    },
    toggle(opts, fn) {
      ensureAudio();
      if (opts.sfx) fn();
      if (ARCADE_SHELL.fs.isFullscreen()) ARCADE_SHELL.fs.exit(); else ARCADE_SHELL.fs.request();
    },
    exitGame(opts, fn) {
      ensureAudio();
      if (opts.sfx) fn();
      ARCADE_SHELL.fs.exit();
      goBack();
    },
    paintBtn(btnId) {
      const b = $(btnId);
      if (!b) return;
      const on = ARCADE_SHELL.fs.isFullscreen();
      b.classList.toggle("on", on);
      b.setAttribute("aria-label", on ? "Exit fullscreen" : "Enter fullscreen");
    },
  },

  /* ---- canvas DPR sizing (byte-identical core of caResize ≡ tbResize);
     post-resize game adjustments (clamping, repositioning) stay local ---- */
  sizeCanvas(canvasId, fieldId) {
    const cv = $(canvasId);
    const field = $(fieldId);
    if (!cv || !field) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, field.clientWidth);
    const h = Math.max(1, field.clientHeight);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = w + "px";
    cv.style.height = h + "px";
    const ctx = cv.getContext("2d");
    if (ctx && ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h };
  },

  /* ---- RAF loop (touch-blast shape; catch-alphabet may adopt too):
     start() replicates the game's `if (!raf) { last = 0; raf = rAF(loop) }`
     kickoff; frame owns the .screen.active check (onExit fires only on a real
     screen change), the 0.05s dt clamp and rescheduling. Pause / draw-while-
     paused semantics stay inside the game's onFrame — the shell owns no pause
     flag. stop() = cancelAnimationFrame (the new capability; loops otherwise
     self-terminate). Ordering is a hard requirement: the active-check runs
     BEFORE shouldTerminate, so a finished run never triggers onExit. ---- */
  makeLoop(cfg) {
    let raf = 0, lastT = 0;
    function frame(t) {
      raf = 0;
      const active = document.querySelector(".screen.active");
      if (!active || active.id !== cfg.screenId) {
        if (cfg.onExit) cfg.onExit();
        return;
      }
      if (cfg.shouldTerminate && cfg.shouldTerminate()) return;
      if (!lastT) lastT = t;
      const dt = Math.min(Math.max((t - lastT) / 1000, 0), 0.05);
      lastT = t;
      cfg.onFrame(dt);
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { if (raf) return; lastT = 0; raf = requestAnimationFrame(frame); },
      stop() { if (raf) cancelAnimationFrame(raf); raf = 0; },
    };
  },

  /* ---- hub engagement credit (Tier-1 fix) ----
     The six arcade games keep their own coins/levels/best-scores economy, but
     finishing a run must ALSO feed the hub, or they stayed invisible to the
     whole engagement system (no stars, no card progress, no certificate
     credit, no daily credit, no analytics game_win — they finish on their own
     win cards, never on the hub win screen). Called once per completed run
     from each game's finish handler with the registry key + run star rating
     (1–3). addStar does the heavy lifting: lifetime stars, per-game card
     progress (x/10, keyed by screen id like every dedicated game) and the
     star_earned analytics event. Never throws — hub credit must not break a
     run. */
  awardHub(key, rating) {
    try {
      if (typeof GAMES === "undefined") return;
      const g = GAMES.find((x) => x.key === key || x.screen === key);
      if (!g) return;
      const n = Math.min(3, Math.max(1, Math.floor(Number(rating) || 1)));
      for (let i = 0; i < n; i++) addStar(null);
      gamesWon.add(g.mode);            /* same identity winGame uses (mode) — the certificate tallies gamesWon.size */
      lastPlayedKey = g.key;           /* what recordDailyCompletion matches the daily launch against */
      if (typeof recordDailyCompletion === "function") recordDailyCompletion();
      saveProgress();                  /* persist gamesWon (addStar already saved the stars) */
      if (typeof window.trackArcadeWin === "function") window.trackArcadeWin(g);
    } catch (e) { /* hub credit is best-effort — the arcade run already finished */ }
  },

  /* ---- shared arcade data (byte-identical across touch-blast,
     alphabet-match, alphabet-train; catch-alphabet passes its own
     reordered palette to letterColor) ---- */
  COLORS: ["#E8457F", "#F4693B", "#E8871E", "#3FB95C", "#0FA3A3", "#2E9BDD", "#8B5CF6", "#C2478F"],
  WORDS: {
    A: "Apple", B: "Ball", C: "Cat", D: "Dog", E: "Elephant", F: "Fish", G: "Goat", H: "Hat",
    I: "Ice cream", J: "Jelly", K: "Kite", L: "Lion", M: "Moon", N: "Nest", O: "Orange",
    P: "Penguin", Q: "Queen", R: "Rainbow", S: "Sun", T: "Tree", U: "Umbrella", V: "Violin",
    W: "Watermelon", X: "Xylophone", Y: "Yo-yo", Z: "Zebra",
  },
  letterColor(ch, palette) {
    const p = palette || ARCADE_SHELL.COLORS;
    return p[ALPHABET.indexOf(ch) % p.length];
  },
};