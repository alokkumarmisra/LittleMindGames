/* 32-catch-alphabet.js — Catch the Correct Alphabet: three-level basket
   catching game with danger balls, hosted on the More Games page.
   Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   CATCH THE CORRECT ALPHABET  (v78 remake)
   Letters and dangerous red balls fall from the sky. The child
   steers a basket (finger / mouse / arrow keys) to catch ONLY the
   target letters announced before the level starts. Catching a red
   danger ball ends the level instantly. Every 100 points the fall
   speed rises — permanently for that level. NOT part of the GAMES
   registry: no category card, serial or hub stars; best scores live
   in their own storage key.
   ============================================================ */

MUSIC_FOR_MODE["catch-alphabet"] = "letters";

const CA_MAX_LEVEL = 3;
const CA_LEVELS = {
  1: { targets: 1, speed: 1.5, goal: 200, maxN: 4, minN: 2, spawn: 1.20, size: 0.160, note: "Catch 1 letter · slow" },
  2: { targets: 2, speed: 2.0, goal: 300, maxN: 5, minN: 3, spawn: 1.00, size: 0.145, note: "Catch 2 letters · faster" },
  3: { targets: 3, speed: 2.5, goal: 400, maxN: 6, minN: 4, spawn: 0.85, size: 0.130, note: "Catch 3 letters · fastest" },
};
const CA_SPEED_INC = 0.3;     /* px/frame added per 100-point milestone (spec formula) */
const CA_MILESTONE = 100;     /* speed rises exactly at every 100 points */
const CA_DANGER_P = 0.10;     /* danger balls ≈ 10% of spawns (spec: 8–12%) */
const CA_DANGER_MAX = 1;      /* at most one danger ball on screen at once */
const CA_TARGET_P = 0.35;     /* target letters ≈ 35% of letter spawns (spec: 30–40%) */
const CA_TARGET_PITY = 3.5;   /* seconds without a target spawn → force one (fairness) */
const CA_PRAISE = ["Excellent!", "Amazing!", "You got it!", "Wonderful job!", "Super catching!", "Yes! Great job!"];
const CA_OOPS = ["That one wasn't a target — no points lost!", "Oops! Look for the target letters!", "No worries — keep catching the targets!", "Almost! Only the target letters score."];
const CA_COLORS = ["#E8457F", "#E8871E", "#2E9BDD", "#3FB95C", "#8B5CF6", "#F4693B", "#0FA3A3", "#C2478F"];
const CA_FONT = '"Fredoka", "Baloo 2", "Nunito", "Segoe UI Rounded", "Comic Sans MS", system-ui, sans-serif';
const CA_EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
const CA_STORE_KEY = "littlemindgames-catch-alphabet-v1";

let caLevel = 1;
let caStore = { best: { 1: 0, 2: 0, 3: 0 }, unlocked: 1, wins: 0, opts: { sfx: true, voice: true } };
let caRun = null;                    /* live level state (null on menu) */
let caRAF = 0;
let caLastT = 0;
let caPaused = false;
let caBound = false;
let caKeys = { left: false, right: false };
let caLastOops = 0;
let caLastPraise = 0;

/* ---------------- sound/voice wrappers (per-game opts) ---------------- */
function caSnd(fn) { if (caStore.opts.sfx) fn(); }
function caSay(text) { if (caStore.opts.voice) speak(text); }
function caSndDanger() { tone(220, 0, 0.3, "sawtooth", 0.16); tone(150, 0.12, 0.38, "sawtooth", 0.13); }
function caSndSpeed() { [440, 554, 659].forEach((f, i) => tone(f, i * 0.07, 0.14, "triangle", 0.22)); }
function caSndOver() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.28, "triangle", 0.15)); }
function caNow() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

/* ---------------- persistence (best per level + unlock + options) ---------------- */
function caLoad() {
  try {
    const raw = localStorage.getItem(CA_STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      /* v72 stores (best keyed easy/medium/challenge) are retired — start fresh */
      if (d && typeof d === "object" && d.best && typeof d.best === "object" && !("easy" in d.best)) {
        for (let lv = 1; lv <= CA_MAX_LEVEL; lv++) caStore.best[lv] = Math.max(0, Math.floor(Number(d.best[lv]) || 0));
        const un = Math.floor(Number(d.unlocked) || 1);
        caStore.unlocked = Math.min(CA_MAX_LEVEL, Math.max(1, un));
        caStore.wins = Math.max(0, Math.floor(Number(d.wins) || 0));
        if (d.opts && typeof d.opts === "object") {
          for (const k of Object.keys(caStore.opts)) caStore.opts[k] = d.opts[k] !== false;
        }
      }
    }
  } catch (e) { /* fresh start */ }
  caPaintMenu();
  caPaintToggles();
}
function caSave() {
  try {
    localStorage.setItem(CA_STORE_KEY, JSON.stringify({ best: caStore.best, unlocked: caStore.unlocked, wins: caStore.wins, opts: caStore.opts }));
  } catch (e) { /* storage full/blocked — game still works */ }
}
function caPaintMenu() {
  for (let lv = 1; lv <= CA_MAX_LEVEL; lv++) {
    const btn = $("ca-lv-" + lv);
    const bestEl = $("ca-best-" + lv);
    if (bestEl) bestEl.textContent = caStore.best[lv] > 0 ? "🏆 " + caStore.best[lv] : "";
    if (btn) {
      const locked = lv > caStore.unlocked;
      btn.disabled = locked;
      btn.classList.toggle("ca-mode-locked", locked);
      const note = btn.querySelector(".ca-mode-note");
      if (note) note.textContent = locked ? "🔒 Win level " + (lv - 1) + " first" : CA_LEVELS[lv].note;
    }
  }
}
function caPaintToggles() {
  const set = (id, on) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
  };
  set("ca-tgl-music", musicOn);
  set("ca-tgl-fx", caStore.opts.sfx);
  set("ca-tgl-voice", caStore.opts.voice);
}
function caToggleOpt(key) {
  if (!(key in caStore.opts)) return;
  caStore.opts[key] = !caStore.opts[key];
  caSave();
  caPaintToggles();
  if (caStore.opts.sfx) caSnd(sndFlip);
}
function caToggleMusic() {
  toggleMusicBtn();       /* shared hub music state (musicOn + gain + saveProgress) */
  caPaintToggles();
}

/* ---------------- views ---------------- */
function caShowView(name) {
  const menu = $("ca-menu"), play = $("ca-play"), win = $("ca-win");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  const chip = $("ca-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose a level";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else {
      const n = caRun ? caRun.targets.length : CA_LEVELS[caLevel].targets;
      chip.textContent = "Level " + caLevel + " · Catch " + n + (n > 1 ? " letters" : " letter");
    }
  }
  if (name !== "play") caPaused = false;
}

/* ---------------- entry points ---------------- */
function startCatchAlphabet() {
  ensureAudio(); caSnd(sndPop);
  caRun = null;
  caPaused = false;
  initializeGame();
  caShowView("menu");
  mode = "catch-alphabet";
  show("screen-catch-alphabet");
}

/* Spec entry: full game initialization (store + input bindings, idempotent). */
function initializeGame() {
  caLoad();
  caBind();
}

/* ---------------- level lifecycle ---------------- */
/* Spec entry: pick `n` distinct random letters from A–Z. */
function generateTargetLetters(n) {
  return shuffle(ALPHABET.slice()).slice(0, Math.max(1, n));
}

function startLevel(n) {
  n = Math.floor(Number(n));
  if (!(n >= 1 && n <= CA_MAX_LEVEL)) return;
  if (n > caStore.unlocked) { caSnd(sndBoop); return; }   /* locked levels never start */
  ensureAudio(); caSnd(sndPop);
  caStartLevel(n, null);
}

function caStartLevel(lv, keepTargets) {
  const cfg = CA_LEVELS[lv];
  caLevel = lv;
  caRun = {
    level: lv, cfg,
    targets: (keepTargets && keepTargets.length) ? keepTargets.slice() : generateTargetLetters(cfg.targets),
    objects: [], recent: [],
    score: 0, correct: 0, wrong: 0, tier: 0, speedUpN: 0,
    basketX: 0.5,
    phase: "intro",      /* intro → play; over/done freeze everything */
    over: false, done: false, overAt: 0,
    time: 0, spawnIn: 0.6, sinceTarget: 0,
    speedFrame: cfg.speed, speedPx: cfg.speed * 60,
    catchFx: 0, dangerFx: 0, shake: 0, dangerWarned: false,
    hitX: 0, hitY: 0, fbUntil: 0,
  };
  caPaused = false;
  caSetPauseUI(false);
  const over = $("ca-over"); if (over) over.hidden = true;
  const intro = $("ca-intro"); if (intro) intro.hidden = false;
  const speedup = $("ca-speedup"); if (speedup) speedup.classList.remove("show");
  const fb = $("ca-fb"); if (fb) fb.classList.remove("show");
  caPaintIntro();
  caPaintTargets();
  caShowView("play");
  caResize();
  caBind();
  updateFallingSpeed();
  caHud();
  if (!caRAF) { caLastT = 0; caRAF = requestAnimationFrame(caLoop); }
}

/* The target instruction screen shown BEFORE any letter falls. */
function caPaintIntro() {
  const run = caRun;
  if (!run) return;
  const k = $("ca-intro-kicker");
  if (k) k.textContent = "Level " + run.level;
  const t = $("ca-intro-title");
  if (t) t.textContent = run.targets.length === 1 ? "Catch This Letter!" : "Catch These Letters!";
  const box = $("ca-intro-targets");
  if (box) {
    box.innerHTML = "";
    for (const ch of run.targets) {
      const s = document.createElement("span");
      s.className = "ca-intro-chip";
      s.style.background = caColorFor(ch);
      s.textContent = ch;
      box.appendChild(s);
    }
  }
  caSayTargets();
}

/* Voice line: "Catch the letter A!" / "Catch A and B!" / "Catch A, B and C!" */
function caSayTargets() {
  const run = caRun;
  if (!run) return;
  const t = run.targets;
  const line = t.length === 1
    ? "Catch the letter " + t[0] + "!"
    : "Catch " + t.slice(0, -1).join(", ") + " and " + t[t.length - 1] + "!";
  caSay(line);
}

function caPaintTargets() {
  const run = caRun;
  const box = $("ca-targets");
  if (!run || !box) return;
  box.innerHTML = "";
  for (const ch of run.targets) {
    const s = document.createElement("span");
    s.className = "ca-target-chip";
    s.style.background = caColorFor(ch);
    s.textContent = ch;
    box.appendChild(s);
  }
}

/* START GAME — the falling begins here. */
function caStartPlay() {
  const run = caRun;
  if (!run || run.phase !== "intro") return;
  ensureAudio(); caSnd(sndPop);
  run.phase = "play";
  const intro = $("ca-intro");
  if (intro) intro.hidden = true;
  const fb = $("ca-fb");
  if (fb) fb.classList.remove("show");
  /* opening burst — a target letter always enters first, then the rest */
  const size = caLetterSize();
  for (let i = 0; i < run.cfg.minN; i++) {
    spawnAlphabet(i === 0);
    const o = run.objects[run.objects.length - 1];
    if (o) o.y = -size * (0.8 + i * 1.7 + Math.random() * 0.4);
  }
  run.spawnIn = 0.7;
  run.sinceTarget = 0;
  caHud();
}

/* Spec entry: restart the current level. regen=true → brand-new random
   targets; regen=false → retry with the same targets (game-over "Play Again"). */
function restartGame(regen) {
  const run = caRun;
  ensureAudio(); caSnd(sndPop);
  const lv = run ? run.level : caLevel;
  caStartLevel(lv, regen ? null : (run ? run.targets : null));
}

function caNextLevel() {
  if (caLevel >= CA_MAX_LEVEL) return;
  startLevel(caLevel + 1);
}

/* ---------------- pause / resume (spec entries) ---------------- */
function pauseGame() {
  const run = caRun;
  if (!run || run.phase !== "play" || run.over || run.done || caPaused) return;
  caPaused = true;
  caSetPauseUI(true);
  caSnd(sndFlip);
}
function resumeGame() {
  const run = caRun;
  if (!run || !caPaused) return;
  caPaused = false;
  caSetPauseUI(false);
  caSnd(sndPop);
}
function caTogglePause() {
  const run = caRun;
  if (!run || run.phase !== "play" || run.over || run.done) return;
  if (caPaused) resumeGame(); else pauseGame();
}
function caSetPauseUI(paused) {
  caPaused = paused;
  const ov = $("ca-pause-overlay");
  if (ov) ov.hidden = !paused;
  const btn = $("ca-pause-btn");
  if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
}

/* ---------------- how-to overlay ---------------- */
function caShowHow() {
  ensureAudio(); caSnd(sndPop);
  const el = $("ca-how");
  if (el) el.hidden = false;
  caSay("Look at the target letters first. Move the basket with your finger, mouse, or arrow keys. Catch the target letters for points — and never catch the red danger balls!");
}
function caHideHow() {
  caSnd(sndFlip);
  const el = $("ca-how");
  if (el) el.hidden = true;
}

/* ---------------- spawning ---------------- */
function caColorFor(ch) { return CA_COLORS[ALPHABET.indexOf(ch) % CA_COLORS.length]; }
function caFieldSize() {
  const f = $("ca-field");
  return { W: f && f.clientWidth ? f.clientWidth : 320, H: f && f.clientHeight ? f.clientHeight : 320 };
}
function caLetterSize() {
  const { H } = caFieldSize();
  return Math.max(34, Math.min(92, H * (caRun ? caRun.cfg.size : 0.15)));
}
function caBasketW(W) { return Math.max(84, Math.min(150, W * 0.19)); }

/* horizontal position that avoids stacking on objects still near the top */
function caSpawnFx(size) {
  const run = caRun;
  const { W } = caFieldSize();
  let fx = 0.5;
  for (let tries = 0; tries < 8; tries++) {
    fx = 0.1 + Math.random() * 0.8;
    if (!run.objects.some(o => o.y < size * 2.4 && Math.abs(o.x - fx * W) < size * 1.15)) break;
  }
  return Math.min(0.92, Math.max(0.08, fx));
}

/* Spec entry: spawn one falling letter. Balanced: targets ≈35% of letter
   spawns, forced when none has appeared for CA_TARGET_PITY seconds, never
   repeating the last few letters. */
function spawnAlphabet(forceTarget) {
  const run = caRun;
  if (!run) return;
  const { W } = caFieldSize();
  const size = caLetterSize();
  const onScreenTarget = run.objects.some(o => o.type === "letter" && o.isTarget);
  const wantTarget = !!forceTarget ||
    (!onScreenTarget && run.sinceTarget > CA_TARGET_PITY) ||
    Math.random() < CA_TARGET_P;
  let ch;
  if (wantTarget) {
    const fresh = run.targets.filter(t => !run.recent.includes(t));
    ch = fresh.length ? pick(fresh) : pick(run.targets);
  } else {
    const pool = ALPHABET.filter(c => !run.targets.includes(c) && !run.recent.includes(c));
    const fallback = ALPHABET.filter(c => !run.targets.includes(c));
    ch = pool.length ? pick(pool) : pick(fallback);
  }
  const fx = caSpawnFx(size);
  const isTarget = run.targets.includes(ch);
  run.objects.push({
    type: "letter", ch, isTarget, fx, x: fx * W,
    y: -size * (0.7 + Math.random() * 0.5),
    size, color: caColorFor(ch),
    jitter: 0.92 + Math.random() * 0.16,
    phase: Math.random() * Math.PI * 2,
    dead: false,
  });
  run.recent.push(ch);
  if (run.recent.length > 4) run.recent.shift();
  if (isTarget) run.sinceTarget = 0;
}

/* Spec entry: spawn one dangerous red ball. At most CA_DANGER_MAX on screen. */
function spawnDangerBall() {
  const run = caRun;
  if (!run) return;
  const { W } = caFieldSize();
  const size = caLetterSize() * 0.85;
  const fx = caSpawnFx(size);
  run.objects.push({
    type: "danger", ch: "", isTarget: false, fx, x: fx * W,
    y: -size * 0.8, size, color: "#E03131",
    jitter: 0.94 + Math.random() * 0.12,
    phase: Math.random() * Math.PI * 2,
    dead: false,
  });
  if (!run.dangerWarned) {
    run.dangerWarned = true;
    caSay("Watch out for the red danger ball!");
  }
}

/* ---------------- main loop (delta-time, guarded) ---------------- */
function caLoop(t) {
  caRAF = 0;
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "screen-catch-alphabet" || !caRun) return;
  if (!caLastT) caLastT = t;
  const dt = Math.min(Math.max((t - caLastT) / 1000, 0), 0.05);
  caLastT = t;
  caUpdate(dt);
  caDraw();
  const run = caRun;
  /* stop the loop once the level is finished (or the danger FX are done) */
  if (run.done || (run.over && run.time - run.overAt > 1.8)) return;
  caRAF = requestAnimationFrame(caLoop);
}

function caUpdate(dt) {
  const run = caRun;
  if (!run || caPaused) return;
  run.time += dt;
  if (run.catchFx > 0) run.catchFx = Math.max(0, run.catchFx - dt);
  if (run.dangerFx > 0) run.dangerFx = Math.max(0, run.dangerFx - dt);
  if (run.shake > 0) run.shake = Math.max(0, run.shake - dt);
  const fb = $("ca-fb");
  if (fb && run.fbUntil && run.time > run.fbUntil) { fb.classList.remove("show"); run.fbUntil = 0; }
  /* intro / game-over / complete: no steering, spawning, falling or catching */
  if (run.phase !== "play" || run.over || run.done) return;

  /* keyboard steering */
  const dir = (caKeys.right ? 1 : 0) - (caKeys.left ? 1 : 0);
  if (dir) run.basketX = Math.min(0.94, Math.max(0.06, run.basketX + dir * 1.3 * dt));

  /* balanced spawning: keep the sky stocked up to the level's max */
  run.sinceTarget += dt;
  run.spawnIn -= dt;
  if (run.objects.length < run.cfg.maxN && run.spawnIn <= 0) {
    const dangers = run.objects.filter(o => o.type === "danger").length;
    if (dangers < CA_DANGER_MAX && Math.random() < CA_DANGER_P) spawnDangerBall();
    else spawnAlphabet(false);
    run.spawnIn = run.cfg.spawn * (0.75 + Math.random() * 0.5);
  }

  updateFallingObjects(dt);
  checkCollisions();
}

/* Spec entry: move every falling object (delta-time based) and drop the
   ones that leave the screen — missing letters NEVER costs points. */
function updateFallingObjects(dt) {
  const run = caRun;
  if (!run) return;
  const { H } = caFieldSize();
  for (const o of run.objects) o.y += run.speedPx * o.jitter * dt;
  run.objects = run.objects.filter(o => o.y - o.size * 0.6 <= H);
}

/* Spec entry: score-based speed. speed = levelStart + floor(score/100)*0.3
   px/frame, applied immediately to every falling object (world px/second). */
function updateFallingSpeed() {
  const run = caRun;
  if (!run) return;
  run.speedFrame = run.cfg.speed + run.tier * CA_SPEED_INC;
  run.speedPx = run.speedFrame * 60;
  const s = $("ca-speed");
  if (s) s.textContent = run.speedFrame.toFixed(1);
  const nx = $("ca-next");
  if (nx) nx.textContent = (run.tier + 1) * CA_MILESTONE;
}

/* Spec entry: basket vs falling objects. */
function checkCollisions() {
  const run = caRun;
  if (!run || run.over || run.done) return;
  const { W, H } = caFieldSize();
  const bw = caBasketW(W);
  const bh = bw * 0.7;
  const basketTop = H - bh - 6;
  const bx = run.basketX * W;
  for (const o of run.objects) {
    if (o.dead) continue;
    if (o.y + o.size * 0.3 >= basketTop && o.y <= basketTop + bh && Math.abs(o.x - bx) < bw * 0.55) {
      o.dead = true;
      if (o.type === "danger") catchDangerBall(o);
      else catchAlphabet(o);
      if (run.over || run.done) break;
    }
  }
  run.objects = run.objects.filter(o => !o.dead);
}

/* ---------------- catch outcomes ---------------- */
/* Spec entry: a letter reached the basket. Targets score +10; every other
   letter scores 0 — points are never deducted. */
function catchAlphabet(o) {
  const run = caRun;
  if (!run) return;
  const f = $("ca-field");
  if (o.isTarget) {
    run.correct++;
    run.catchFx = 0.45;
    caSnd(sndYay);
    if (f) {
      const fr = f.getBoundingClientRect();
      burstSparkles(fr.left + o.x, fr.top + Math.max(20, o.y), 14);
      flyStar(fr.left + o.x, fr.top + Math.max(20, o.y));
    }
    caFb(pick(CA_PRAISE) + "  +10 ⭐");
    const now = caNow();
    if (now - caLastPraise > 1400) { caLastPraise = now; caSay(pick(CA_PRAISE)); }
    updateScore(10);
  } else {
    run.wrong++;
    caSnd(sndBoop);
    if (f) {
      const fr = f.getBoundingClientRect();
      burstSparkles(fr.left + o.x, fr.top + Math.max(20, o.y), 5);
    }
    const now = caNow();
    if (now - caLastOops > 1400) { caLastOops = now; caSay(pick(CA_OOPS)); }
    caFb(pick(CA_OOPS));
    caHud();
  }
}

/* Spec entry: the basket caught a red danger ball → hand over to gameOver(). */
function catchDangerBall(o) {
  const run = caRun;
  if (!run) return;
  run.hitX = o.x;
  run.hitY = Math.max(20, o.y);
  gameOver();
}

/* Spec entry: add points, bump speed at every 100-point milestone (exactly
   once each), and complete the level at the goal score. */
function updateScore(pts) {
  const run = caRun;
  if (!run || run.done || run.over) return;
  run.score += pts;
  const tier = Math.floor(run.score / CA_MILESTONE);
  if (tier > run.tier) {
    run.tier = tier;
    run.speedUpN++;
    updateFallingSpeed();
    caSpeedFx();
    caSnd(caSndSpeed);
    caSay("Speed is increasing!");
  }
  caHud();
  if (run.score >= run.cfg.goal) completeLevel();
}

function caSpeedFx() {
  const el = $("ca-speedup");
  if (!el) return;
  const runRef = caRun;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  later(() => { if (caRun === runRef) el.classList.remove("show"); }, 1600);
}

/* ---------------- level completion ---------------- */
/* Spec entry: goal reached — stop play, celebrate, award stars, unlock. */
function completeLevel() {
  const run = caRun;
  if (!run || run.done || run.over) return;
  run.done = true;
  const lv = run.level;
  const isNewBest = run.score > (caStore.best[lv] || 0);
  if (isNewBest) caStore.best[lv] = run.score;
  if (lv < CA_MAX_LEVEL) caStore.unlocked = Math.max(caStore.unlocked, lv + 1);
  caStore.wins = (caStore.wins || 0) + 1;
  caSave();
  caSnd(sndFanfare);
  burstConfetti(160);
  const starN = run.wrong === 0 ? 3 : run.wrong <= 3 ? 2 : 1;   /* never zero */
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("ca-win-title", lv >= CA_MAX_LEVEL ? "🏆 ALPHABET MASTER!" : "🎉 Level " + lv + " Complete!");
  set("ca-win-stars", "★".repeat(starN) + "☆".repeat(3 - starN));
  set("ca-win-score", run.score);
  set("ca-win-best", caStore.best[lv]);
  set("ca-win-level", lv);
  set("ca-win-correct", run.correct);
  set("ca-win-wrong", run.wrong);
  set("ca-win-cheer", lv >= CA_MAX_LEVEL
    ? "You caught every kind of letter — alphabet champion! 👑"
    : "Great catching! Ready for level " + (lv + 1) + "?");
  const nb = $("ca-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const nl = $("ca-next-level-btn");
  if (nl) nl.hidden = lv >= CA_MAX_LEVEL;
  caShowView("win");
  const runRef = run;
  later(() => {
    if (caRun !== runRef) return;
    caSay(lv >= CA_MAX_LEVEL ? "Alphabet master! Congratulations!" : "Congratulations!");
  }, 500);
}

/* ---------------- game over (danger ball) ---------------- */
/* Spec entry: stop spawning, stop falling, freeze the score, show the
   danger-ball Game Over screen. */
function gameOver() {
  const run = caRun;
  if (!run || run.over || run.done) return;
  run.over = true;
  run.overAt = run.time;
  run.dangerFx = 1.0;
  run.shake = 0.8;
  const isNewBest = run.score > (caStore.best[run.level] || 0);
  if (isNewBest) caStore.best[run.level] = run.score;
  caSave();
  caSnd(caSndDanger);
  const runRef = run;
  later(() => { if (caRun === runRef) caSnd(caSndOver); }, 260);
  const field = $("ca-field");
  if (field) {
    field.classList.remove("ca-danger-flash");
    void field.offsetWidth;
    field.classList.add("ca-danger-flash");
    later(() => { if (caRun === runRef) field.classList.remove("ca-danger-flash"); }, 900);
  }
  caSetPauseUI(false);
  caSay("Oh no! You caught the danger ball. Let's try again!");
  later(() => {
    if (caRun !== runRef) return;
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set("ca-over-score", run.score);
    set("ca-over-level", run.level);
    set("ca-over-best", caStore.best[run.level]);
    const ov = $("ca-over");
    if (ov) ov.hidden = false;
  }, 950);
}

/* ---------------- HUD ---------------- */
function caHud() {
  const run = caRun;
  if (!run) return;
  const s = $("ca-score");
  if (s) { s.textContent = run.score; caBump(s.parentElement); }
  const lv = $("ca-lvl");
  if (lv) lv.textContent = run.level;
  const b = $("ca-best-chip");
  if (b) b.textContent = caStore.best[run.level] || 0;
  const g = $("ca-goal");
  if (g) g.textContent = run.score;
  const gm = $("ca-goal-max");
  if (gm) gm.textContent = run.cfg.goal;
}
function caBump(el) {
  if (!el) return;
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}
function caFb(msg) {
  const el = $("ca-fb");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  if (caRun) caRun.fbUntil = caRun.time + 1.6;
}

/* ---------------- drawing ---------------- */
function caDraw() {
  const cv = $("ca-canvas");
  if (!cv || !caRun) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const { W, H } = caFieldSize();
  ctx.clearRect(0, 0, W, H);
  const run = caRun;

  for (const o of run.objects) {
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.type === "danger") {
      caDrawDanger(ctx, run, o);
    } else {
      ctx.rotate(Math.sin(run.time * 2.2 + o.phase) * 0.09);
      if (o.isTarget) {
        /* golden halo — the targets are always easy to spot */
        const pulse = 1 + Math.sin(run.time * 5) * 0.05;
        ctx.beginPath();
        ctx.arc(0, 0, o.size * 0.74 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 214, 90, 0.35)";
        ctx.fill();
        ctx.lineWidth = Math.max(2, o.size * 0.05);
        ctx.strokeStyle = "#F5B301";
        ctx.stroke();
      }
      /* soft bubble behind the letter */
      ctx.beginPath();
      ctx.arc(0, 0, o.size * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.fill();
      ctx.lineWidth = Math.max(2, o.size * 0.055);
      ctx.strokeStyle = o.color;
      ctx.stroke();
      /* the letter: white outline + colour fill, cartoon style */
      ctx.font = "800 " + Math.round(o.size) + "px " + CA_FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = Math.max(3, o.size * 0.14);
      ctx.strokeStyle = "#FFFFFF";
      ctx.strokeText(o.ch, 0, o.size * 0.03);
      ctx.fillStyle = o.color;
      ctx.fillText(o.ch, 0, o.size * 0.03);
    }
    ctx.restore();
  }

  /* danger-burst ring where the red ball was caught */
  if (run.dangerFx > 0) {
    const k = 1 - run.dangerFx;
    ctx.beginPath();
    ctx.arc(run.hitX, run.hitY, 14 + k * 90, 0, Math.PI * 2);
    ctx.lineWidth = 6 * run.dangerFx + 2;
    ctx.strokeStyle = "rgba(224, 49, 49, " + (0.55 * run.dangerFx).toFixed(3) + ")";
    ctx.stroke();
  }

  /* the basket — a cheerful 🧺 with a bounce on catches and a shake on danger */
  const bw = caBasketW(W);
  const bounce = run.catchFx > 0 ? Math.sin(run.catchFx * 25) * 4 : 0;
  const shake = run.shake > 0 ? Math.sin(run.time * 42) * 7 * run.shake : 0;
  ctx.save();
  ctx.translate(run.basketX * W + shake, H - bw * 0.34 - 4 + bounce);
  ctx.font = Math.round(bw * 0.95) + "px " + CA_EMOJI_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🧺", 0, 0);
  ctx.restore();
}

/* bright red warning ball: glow + spike ring + black "!" — never mistaken
   for a letter, but friendly enough for young children */
function caDrawDanger(ctx, run, o) {
  const pulse = 1 + Math.sin(run.time * 6 + o.phase) * 0.05;
  const r = o.size * 0.52 * pulse;
  ctx.rotate(Math.sin(run.time * 2.6 + o.phase) * 0.06);
  /* subtle warning glow */
  ctx.shadowColor = "rgba(255, 64, 64, 0.8)";
  ctx.shadowBlur = 12 + 5 * Math.sin(run.time * 6 + o.phase);
  /* spike ring */
  ctx.fillStyle = "#8E1616";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + run.time * 0.7;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(r * 0.92, -r * 0.18);
    ctx.lineTo(r * 1.34, 0);
    ctx.lineTo(r * 0.92, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.shadowBlur = 0;
  /* body */
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.15, 0, 0, r);
  g.addColorStop(0, "#FF6B6B");
  g.addColorStop(1, "#C92A2A");
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.strokeStyle = "#7A1010";
  ctx.stroke();
  /* black warning mark */
  ctx.fillStyle = "#1A1A1A";
  ctx.font = "900 " + Math.round(r * 1.05) + "px " + CA_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 0, r * 0.06);
}

/* ---------------- sizing + input ---------------- */
function caResize() {
  const cv = $("ca-canvas");
  const field = $("ca-field");
  if (!cv || !field) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, field.clientWidth);
  const h = Math.max(1, field.clientHeight);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = w + "px";
  cv.style.height = h + "px";
  const ctx = cv.getContext("2d");
  if (ctx && ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (caRun) {
    const { W } = caFieldSize();
    for (const o of caRun.objects) {
      o.x = Math.min(Math.max(o.size * 0.6, o.fx * W), W - o.size * 0.6);
    }
    caRun.basketX = Math.min(0.94, Math.max(0.06, caRun.basketX));
  }
}

function caPlayVisible() {
  const p = $("ca-play");
  const a = document.querySelector(".screen.active");
  return !!p && !p.hidden && !!a && a.id === "screen-catch-alphabet";
}

function caBind() {
  if (caBound) return;
  caBound = true;
  const field = $("ca-field");
  const move = (e) => {
    if (!caRun || caRun.over || caRun.done || caRun.phase !== "play" || caPaused || !caPlayVisible()) return;
    const r = field.getBoundingClientRect();
    if (!r.width) return;
    caRun.basketX = Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / r.width));
  };
  /* mouse hover + touch/finger drag both steer the basket */
  field.addEventListener("pointerdown", (e) => { e.preventDefault(); move(e); });
  field.addEventListener("pointermove", move);
  /* belt-and-braces against page scroll / pull-to-refresh on old iOS */
  field.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

  window.addEventListener("keydown", (e) => {
    if (!caPlayVisible()) return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") { caKeys.left = true; e.preventDefault(); }
    else if (e.code === "ArrowRight" || e.code === "KeyD") { caKeys.right = true; e.preventDefault(); }
    else if (e.code === "Space" || e.code === "KeyP") { caTogglePause(); e.preventDefault(); }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") caKeys.left = false;
    else if (e.code === "ArrowRight" || e.code === "KeyD") caKeys.right = false;
  });

  window.addEventListener("resize", caResize);
  window.addEventListener("orientationchange", () => setTimeout(caResize, 250));
  /* the field can change size without a window resize (scrollbars, view swaps) */
  if (window.ResizeObserver && field) {
    const ro = new ResizeObserver(() => caResize());
    ro.observe(field);
  }
  /* auto-pause when the tab is hidden — nothing falls unattended */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && caRun && !caRun.over && !caRun.done && caRun.phase === "play" && !caPaused && caPlayVisible()) pauseGame();
  });
}