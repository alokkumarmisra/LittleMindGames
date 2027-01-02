/* 32-catch-alphabet.js — Catch the Correct Alphabet: three-level basket
   catching game with danger balls, hosted on the More Games page.
   Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   CATCH THE CORRECT ALPHABET  (v78 remake · v79: −10 wrong
   catch floored at 0, bomb-blast on danger catch, top-left
   tally · v80: immersive fullscreen arcade shell — fixed
   edge-to-edge viewport, floating glass HUD, Fullscreen API
   on START GAME, sky/clouds/hills, hand-drawn basket · v81:
   status strip moved into the top HUD, letters 10% smaller,
   swipe-relative basket steering · v90: caught letters visibly
   drop INTO the basket (pop + sink behind the weave) with a
   ring/spark/star catch burst; speed · next · goal chips ride a
   right-edge rail)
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
const CA_OOPS = ["That one wasn't a target!", "Oops! Look for the target letters!", "No worries — keep catching the targets!", "Almost! Only the target letters score."];
const CA_WRONG_PENALTY = 10;  /* wrong letter costs 10 points — score never goes below 0 */
const CA_SINK_DUR = 0.46;     /* seconds a caught letter takes to pop + sink into the basket */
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
/* bomb blast: white-noise crack through a falling lowpass + sub boom + debris rumble */
function caSndBoom() {
  if (!audioCtx || !soundOn) return;
  const t0 = audioCtx.currentTime;
  const len = Math.floor(audioCtx.sampleRate);
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4);
  const crack = audioCtx.createBufferSource();
  crack.buffer = buf;
  const lp = audioCtx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(3600, t0);
  lp.frequency.exponentialRampToValueAtTime(90, t0 + 0.85);
  const cg = audioCtx.createGain();
  cg.gain.setValueAtTime(0.5, t0);
  cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95);
  crack.connect(lp); lp.connect(cg); cg.connect(audioCtx.destination);
  crack.start(t0); crack.stop(t0 + 1);
  const boom = audioCtx.createOscillator();
  boom.type = "sine";
  boom.frequency.setValueAtTime(150, t0);
  boom.frequency.exponentialRampToValueAtTime(34, t0 + 0.55);
  const bg = audioCtx.createGain();
  bg.gain.setValueAtTime(0.5, t0);
  bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
  boom.connect(bg); bg.connect(audioCtx.destination);
  boom.start(t0); boom.stop(t0 + 0.65);
  const rumble = audioCtx.createBufferSource();
  rumble.buffer = buf;
  const bp = audioCtx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 750;
  const rg = audioCtx.createGain();
  rg.gain.setValueAtTime(0.0001, t0);
  rg.gain.setValueAtTime(0.2, t0 + 0.13);
  rg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.75);
  rumble.connect(bp); bp.connect(rg); rg.connect(audioCtx.destination);
  rumble.start(t0 + 0.1); rumble.stop(t0 + 0.85);
}

/* blast particles: sparks fly out with gravity, smoke puffs rise and expand */
function caMakeBlast(x, y) {
  const cols = ["#FFD43B", "#FFA94D", "#FF6B6B", "#FFF3BF", "#E8590C", "#FF922B"];
  const parts = [];
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 70 + Math.random() * 280;
    const life = 0.5 + Math.random() * 0.65;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life, max: life, color: pick(cols), size: 2.5 + Math.random() * 4 });
  }
  const smoke = [];
  for (let i = 0; i < 9; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 15 + Math.random() * 55;
    const life = 0.7 + Math.random() * 0.7;
    smoke.push({ x: x + (Math.random() - 0.5) * 26, y: y + (Math.random() - 0.5) * 26, vx: Math.cos(a) * sp, vy: -25 - Math.random() * 45, r: 9 + Math.random() * 14, life, max: life });
  }
  return { t: 0, parts, smoke };
}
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
  const apply = (el, on) => {
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
  };
  apply($("ca-tgl-music"), musicOn);
  apply($("ca-tgl-fx"), caStore.opts.sfx);
  apply($("ca-tgl-voice"), caStore.opts.voice);
  /* the pause-overlay sound settings mirror the same state */
  document.querySelectorAll("[data-ca-opt]").forEach((el) => {
    const k = el.getAttribute("data-ca-opt");
    apply(el, k === "music" ? musicOn : caStore.opts[k]);
  });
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
  /* in-game views hide the hub topbar — the floating arcade HUD takes over */
  const scr = $("screen-catch-alphabet");
  if (scr) scr.classList.toggle("in-game", name === "play" || name === "win");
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
    objects: [], recent: [], tally: {},
    score: 0, correct: 0, wrong: 0, tier: 0, speedUpN: 0,
    basketX: 0.5,
    phase: "intro",      /* intro → play; over/done freeze everything */
    over: false, done: false, overAt: 0,
    time: 0, spawnIn: 0.6, sinceTarget: 0,
    speedFrame: cfg.speed, speedPx: cfg.speed * 60,
    catchFx: 0, dangerFx: 0, shake: 0, dangerWarned: false,
    blast: null,
    sinks: [], fxList: [],
    hitX: 0, hitY: 0, fbUntil: 0,
  };
  for (const ch of caRun.targets) caRun.tally[ch] = 0;
  caPaused = false;
  caSetPauseUI(false);
  const over = $("ca-over"); if (over) over.hidden = true;
  const intro = $("ca-intro"); if (intro) intro.hidden = false;
  const speedup = $("ca-speedup"); if (speedup) speedup.classList.remove("show");
  const fb = $("ca-fb"); if (fb) fb.classList.remove("show");
  caPaintIntro();
  caPaintTargets();
  caPaintTally();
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

/* top-left tally panel: how many of each target letter the child has caught */
function caPaintTally() {
  const run = caRun;
  const box = $("ca-tally");
  if (!run || !box) return;
  box.innerHTML = "";
  for (const ch of run.targets) {
    const row = document.createElement("span");
    row.className = "ca-tally-row";
    const b = document.createElement("b");
    b.textContent = ch;
    b.style.color = caColorFor(ch);
    row.appendChild(b);
    row.appendChild(document.createTextNode(": " + (run.tally[ch] || 0)));
    box.appendChild(row);
  }
}

/* START GAME — the falling begins here. Runs inside the button's click
   gesture, so this is also where the browser-fullscreen request happens. */
function caStartPlay() {
  const run = caRun;
  if (!run || run.phase !== "intro") return;
  ensureAudio(); caSnd(sndPop);
  caRequestFullscreen();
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
  if (btn) {
    btn.textContent = paused ? "▶" : "⏸";
    btn.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  }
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
  /* v81: letters render 10% smaller than the v80 arcade size */
  return Math.max(34, Math.min(92, H * (caRun ? caRun.cfg.size : 0.15))) * 0.9;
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
  if (!active || active.id !== "screen-catch-alphabet" || !caRun) {
    /* the player left the game — leave fullscreen too, but keep state intact */
    if (caIsFs() && (!active || active.id !== "screen-catch-alphabet")) caExitFs();
    return;
  }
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
  /* the bomb blast keeps animating even though the level is frozen */
  if (run.blast) {
    run.blast.t += dt;
    for (const p of run.blast.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt; }
    run.blast.parts = run.blast.parts.filter(p => p.life > 0);
    for (const s of run.blast.smoke) { s.x += s.vx * dt; s.y += s.vy * dt; s.r += 30 * dt; s.life -= dt; }
    run.blast.smoke = run.blast.smoke.filter(s => s.life > 0);
    if (run.blast.t > 1.6 && !run.blast.parts.length && !run.blast.smoke.length) run.blast = null;
  }
  /* caught letters keep sinking into the basket and catch bursts keep sparkling
     even while the level is frozen (danger blast / level complete) */
  if (run.sinks.length) {
    for (const s of run.sinks) {
      s.t += dt;
      s.y += s.vy * dt * (1 + s.t * 2.5);   /* accelerates as it drops in */
      s.rot += s.spin * dt;
    }
    run.sinks = run.sinks.filter(s => s.t < s.dur);
  }
  if (run.fxList.length) {
    for (const fx of run.fxList) {
      fx.t += dt;
      for (const p of fx.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 480 * dt; p.life -= dt; }
      fx.parts = fx.parts.filter(p => p.life > 0);
      for (const st of fx.stars) { st.x += st.vx * dt; st.y += st.vy * dt; st.vy += 380 * dt; st.rot += st.vr * dt; st.life -= dt; }
      fx.stars = fx.stars.filter(st => st.life > 0);
    }
    run.fxList = run.fxList.filter(fx => fx.t < 1.15);
  }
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

/* Spec entry: basket vs falling objects. Catches happen AT the basket mouth —
   the rim centre exactly where caDrawBasket paints it — and the caught letter
   is handed to a sink animation so it visibly drops INTO the basket instead of
   vanishing behind it. */
function checkCollisions() {
  const run = caRun;
  if (!run || run.over || run.done) return;
  const { W, H } = caFieldSize();
  const bw = caBasketW(W);
  const mouthY = H - bw * 0.538 - 4;   /* rim centre in draw coords (caDrawBasket) */
  const bx = run.basketX * W;
  for (const o of run.objects) {
    if (o.dead) continue;
    if (o.y >= mouthY - o.size * 0.1 && Math.abs(o.x - bx) < bw * 0.55) {
      o.dead = true;
      if (o.type === "danger") catchDangerBall(o);
      else catchAlphabet(o);
      if (run.over || run.done) break;
    }
  }
  run.objects = run.objects.filter(o => !o.dead);
}

/* ---------------- catch outcomes ---------------- */
/* Spec entry: a letter reached the basket. Targets score +10 and bump the
   top-left tally; a wrong letter costs −10 (score never below 0). */
function catchAlphabet(o) {
  const run = caRun;
  if (!run) return;
  const f = $("ca-field");
  if (o.isTarget) {
    run.correct++;
    run.tally[o.ch] = (run.tally[o.ch] || 0) + 1;
    caPaintTally();
    run.catchFx = 0.45;
    caSnd(sndYay);
    caStartSink(o);
    caCatchBurst(o.x, o.y, o.color, true, "+10");
    if (f) {
      const fr = f.getBoundingClientRect();
      burstSparkles(fr.left + o.x, fr.top + Math.max(20, o.y), 16);
      flyStar(fr.left + o.x, fr.top + Math.max(20, o.y));
    }
    caFb(pick(CA_PRAISE) + "  +10 ⭐");
    const now = caNow();
    if (now - caLastPraise > 1400) { caLastPraise = now; caSay(pick(CA_PRAISE)); }
    updateScore(10);
  } else {
    run.wrong++;
    run.score = Math.max(0, run.score - CA_WRONG_PENALTY);   /* wrong catch: −10, floored at 0 */
    caSnd(sndBoop);
    run.catchFx = 0.3;
    caStartSink(o);
    caCatchBurst(o.x, o.y, "#AEB6C2", false, "−10");
    if (f) {
      const fr = f.getBoundingClientRect();
      burstSparkles(fr.left + o.x, fr.top + Math.max(20, o.y), 5);
    }
    const now = caNow();
    if (now - caLastOops > 1400) { caLastOops = now; caSay(pick(CA_OOPS) + " Minus 10 points!"); }
    caFb(pick(CA_OOPS) + "  −10 ❌");
    caHud();
  }
}

/* A caught letter becomes a sink animation: it pops up once, then tumbles down
   into the basket while shrinking, spinning and fading. It is drawn BEFORE the
   basket in caDraw, so the woven front wall covers it — the letter truly goes
   inside instead of disappearing behind the bucket. */
function caStartSink(o) {
  const run = caRun;
  if (!run) return;
  run.sinks.push({
    ch: o.ch, x: o.x, y: o.y, size: o.size, color: o.color, isTarget: o.isTarget,
    t: 0, dur: CA_SINK_DUR,
    vy: Math.max(run.speedPx * 0.85, 190),
    spin: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2.5),
    rot: 0,
  });
}

/* Cool catch effect at the basket mouth: expanding ring + spark shower +
   spinning stars + a floating score popup (plus a warm flash on targets). */
function caCatchBurst(x, y, color, isTarget, points) {
  const run = caRun;
  if (!run) return;
  const reduced = prefersReducedMotion.matches;
  const fx = {
    t: 0, x, y, isTarget, points,
    ring: isTarget ? "255, 205, 70" : "190, 198, 210",
    textColor: isTarget ? "#FFB020" : "#7C8794",
    parts: [], stars: [],
  };
  const n = reduced ? 0 : (isTarget ? 18 : 8);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35;   /* mostly upward */
    const sp = 120 + Math.random() * 240;
    const life = 0.5 + Math.random() * 0.45;
    fx.parts.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      r: 2 + Math.random() * 3.5, life, max: life,
      color: pick(isTarget ? [color, "#FFD43B", "#FFF3BF", "#FFA94D", "#FFFFFF"] : ["#C3CAD6", "#9AA4B2", "#E2E7EE"]),
    });
  }
  if (isTarget && !reduced) {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      const sp = 90 + Math.random() * 180;
      const life = 0.6 + Math.random() * 0.5;
      fx.stars.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 5 + Math.random() * 5, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 9,
        life, max: life, color: pick(["#FFD43B", "#FFE066", "#FFF3BF", color]),
      });
    }
  }
  run.fxList.push(fx);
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
  ARCADE_SHELL.awardHub("screen-catch-alphabet", starN);   /* hub stars + card progress + daily/certificate credit */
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
  run.blast = caMakeBlast(run.hitX, run.hitY);
  const isNewBest = run.score > (caStore.best[run.level] || 0);
  if (isNewBest) caStore.best[run.level] = run.score;
  caSave();
  caSnd(caSndBoom);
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
  caSay("Boom! Oh no, you caught the danger ball! Let's try again!");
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

  /* caught letters sinking INTO the basket — drawn before the basket so its
     woven front wall covers them: the letter really goes inside */
  for (const s of run.sinks) caDrawSink(ctx, s);

  /* the bomb blast where the danger ball was caught */
  if (run.blast) caDrawBlast(ctx, run.hitX, run.hitY, run.blast);

  /* the basket — cartoon woven weave with a bounce on catches and a shake on danger */
  caDrawBasket(ctx, run, W, H);

  /* catch bursts (ring · sparks · stars · floating score) on top of everything */
  for (const fx of run.fxList) caDrawCatchFx(ctx, fx);
}

/* one caught letter mid-sink: a quick happy pop, then it tumbles down,
   shrinks and fades into the basket */
function caDrawSink(ctx, s) {
  const k = Math.min(1, s.t / s.dur);
  const scale = k < 0.26 ? 1 + (k / 0.26) * 0.24            /* pop up first */
                         : Math.max(0.22, 1.24 - ((k - 0.26) / 0.74) * 1.1);
  const alpha = k < 0.5 ? 1 : Math.max(0, 1 - (k - 0.5) / 0.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(s.x, s.y);
  ctx.rotate(s.rot);
  ctx.scale(scale, scale);
  if (s.isTarget) { ctx.shadowColor = "rgba(255, 214, 90, 0.9)"; ctx.shadowBlur = 16; }
  ctx.beginPath();
  ctx.arc(0, 0, s.size * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fill();
  ctx.lineWidth = Math.max(2, s.size * 0.055);
  ctx.strokeStyle = s.color;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.font = "800 " + Math.round(s.size) + "px " + CA_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, s.size * 0.14);
  ctx.strokeStyle = "#FFFFFF";
  ctx.strokeText(s.ch, 0, s.size * 0.03);
  ctx.fillStyle = s.color;
  ctx.fillText(s.ch, 0, s.size * 0.03);
  ctx.restore();
}

/* five-point star path centred on the current origin */
function caStarPath(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/* one catch burst: expanding ring → warm flash (targets) → spark shower →
   spinning stars → floating "+10" / "−10" score popup */
function caDrawCatchFx(ctx, fx) {
  const t = fx.t;
  if (t < 0.45) {
    const e = t / 0.45;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, 12 + e * (fx.isTarget ? 76 : 46), 0, Math.PI * 2);
    ctx.lineWidth = 6 * (1 - e) + 1;
    ctx.strokeStyle = "rgba(" + fx.ring + ", " + (0.75 * (1 - e)).toFixed(3) + ")";
    ctx.stroke();
  }
  if (fx.isTarget && t < 0.18) {
    const e = t / 0.18;
    const g = ctx.createRadialGradient(fx.x, fx.y, 2, fx.x, fx.y, 48);
    g.addColorStop(0, "rgba(255, 246, 195, " + (0.9 * (1 - e)).toFixed(3) + ")");
    g.addColorStop(1, "rgba(255, 214, 90, 0)");
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, 48, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }
  for (const p of fx.parts) {
    const a = Math.max(0, p.life / p.max);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const st of fx.stars) {
    const a = Math.max(0, st.life / st.max);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(st.x, st.y);
    ctx.rotate(st.rot);
    caStarPath(ctx, st.r * (0.6 + a * 0.4));
    ctx.fillStyle = st.color;
    ctx.fill();
    ctx.restore();
  }
  if (t < 0.95) {
    const e = t / 0.95;
    const alpha = e < 0.6 ? 1 : 1 - (e - 0.6) / 0.4;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = "800 " + (fx.isTarget ? 26 : 21) + "px " + CA_FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#FFFFFF";
    ctx.strokeText(fx.points, fx.x, fx.y - 28 - e * 52);
    ctx.fillStyle = fx.textColor;
    ctx.fillText(fx.points, fx.x, fx.y - 28 - e * 52);
    ctx.globalAlpha = 1;
  }
}

/* Hand-drawn cartoon basket: woven trapezoid + glossy rim + soft ground
   shadow — keeps the arcade look consistent on every device (no emoji). */
function caDrawBasket(ctx, run, W, H) {
  const bw = caBasketW(W);
  const bounce = run.catchFx > 0 ? Math.sin(run.catchFx * 25) * 4 : 0;
  const shake = run.shake > 0 ? Math.sin(run.time * 42) * 7 * run.shake : 0;
  ctx.save();
  ctx.translate(run.basketX * W + shake, H - bw * 0.34 - 4 + bounce);
  const w = bw;
  const h = bw * 0.66;
  const topW = w * 0.98;
  const botW = w * 0.66;
  const rimY = -h * 0.30;
  const botY = h * 0.44;

  /* ground shadow */
  ctx.beginPath();
  ctx.ellipse(0, botY + h * 0.10, topW * 0.54, h * 0.11, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(25, 55, 100, 0.20)";
  ctx.fill();

  /* body: rounded trapezoid */
  ctx.beginPath();
  ctx.moveTo(-topW / 2, rimY);
  ctx.lineTo(topW / 2, rimY);
  ctx.lineTo(botW / 2 + w * 0.02, botY - h * 0.06);
  ctx.quadraticCurveTo(botW / 2, botY, botW / 2 - w * 0.05, botY);
  ctx.lineTo(-botW / 2 + w * 0.05, botY);
  ctx.quadraticCurveTo(-botW / 2, botY, -botW / 2 - w * 0.02, botY - h * 0.06);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, rimY, 0, botY);
  bg.addColorStop(0, "#D2955A");
  bg.addColorStop(0.55, "#B4713A");
  bg.addColorStop(1, "#8E5327");
  ctx.fillStyle = bg;
  ctx.fill();

  /* weave: curved horizontal bands + light vertical stitches (clipped) */
  ctx.save();
  ctx.clip();
  ctx.lineWidth = Math.max(1.4, w * 0.016);
  ctx.strokeStyle = "rgba(96, 54, 22, 0.4)";
  for (let i = 1; i <= 3; i++) {
    const yy = rimY + (botY - rimY) * i / 4;
    ctx.beginPath();
    ctx.moveTo(-topW / 2, yy);
    ctx.quadraticCurveTo(0, yy + h * 0.05, topW / 2, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255, 226, 180, 0.35)";
  for (let i = 1; i <= 5; i++) {
    const xx = -topW / 2 + topW * i / 6;
    ctx.beginPath();
    ctx.moveTo(xx, rimY);
    ctx.lineTo(xx * (botW / topW), botY);
    ctx.stroke();
  }
  ctx.restore();

  /* rim: plump capsule with a shine */
  ctx.beginPath();
  ctx.ellipse(0, rimY, topW * 0.56, h * 0.13, 0, 0, Math.PI * 2);
  const rg = ctx.createLinearGradient(0, rimY - h * 0.13, 0, rimY + h * 0.13);
  rg.addColorStop(0, "#F0B878");
  rg.addColorStop(0.5, "#C98548");
  rg.addColorStop(1, "#96592C");
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, w * 0.015);
  ctx.strokeStyle = "rgba(96, 54, 22, 0.5)";
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-topW * 0.18, rimY - h * 0.05, topW * 0.22, h * 0.045, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 240, 214, 0.55)";
  ctx.fill();

  /* v90: golden catch glow around the rim right after a catch */
  if (run.catchFx > 0) {
    const g = Math.min(1, run.catchFx / 0.45);
    ctx.beginPath();
    ctx.ellipse(0, rimY, topW * 0.62, h * 0.17, 0, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, w * 0.035);
    ctx.strokeStyle = "rgba(255, 214, 90, " + (0.7 * g).toFixed(3) + ")";
    ctx.stroke();
  }

  ctx.restore();
}

/* the blast: smoke puffs → fireball → sparks → shockwave ring */
function caDrawBlast(ctx, x, y, b) {
  const k = b.t;
  for (const s of b.smoke) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(122, 112, 106, " + (0.28 * (s.life / s.max)).toFixed(3) + ")";
    ctx.fill();
  }
  if (k < 0.5) {                       /* white-hot fireball: core → orange → red */
    const e = k / 0.5;
    const r = 16 + e * 150;
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, "rgba(255, 255, 232, " + (0.95 * (1 - e)).toFixed(3) + ")");
    g.addColorStop(0.45, "rgba(255, 169, 77, " + (0.8 * (1 - e)).toFixed(3) + ")");
    g.addColorStop(1, "rgba(224, 49, 49, 0)");
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }
  for (const p of b.parts) {           /* sparks */
    const a = Math.max(0, p.life / p.max);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (k < 0.55) {                      /* shockwave ring */
    const e = k / 0.55;
    ctx.beginPath();
    ctx.arc(x, y, 20 + e * 240, 0, Math.PI * 2);
    ctx.lineWidth = 7 * (1 - e) + 1.5;
    ctx.strokeStyle = "rgba(255, 214, 90, " + (0.5 * (1 - e)).toFixed(3) + ")";
    ctx.stroke();
  }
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

/* ---------------- immersive fullscreen (Fullscreen API, graceful fallback) ----------------
   Entering happens on the START GAME click (a real user gesture) or the HUD
   ⛶ button. If the browser refuses or doesn't support it, the game simply
   keeps filling the viewport via the fixed arcade shell — never a dead end. */
function caIsFs() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function caRequestFullscreen() {
  if (caIsFs()) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;                       /* unsupported → viewport-fill layout stays */
  try {
    const p = req.call(el);
    if (p && typeof p.catch === "function") p.catch(() => {});   /* denied → keep playing */
  } catch (e) { /* ignore */ }
}
function caExitFs() {
  if (!caIsFs()) return;
  const ex = document.exitFullscreen || document.webkitExitFullscreen;
  if (!ex) return;
  try {
    const p = ex.call(document);
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (e) { /* ignore */ }
}
function caToggleFullscreen() {
  ensureAudio(); caSnd(sndPop);
  if (caIsFs()) caExitFs(); else caRequestFullscreen();
}
/* Exit the game: leave fullscreen only when the player chooses to leave. */
function caExitGame() {
  ensureAudio(); caSnd(sndPop);
  caExitFs();
  goBack();
}
function caPaintFsBtn() {
  const b = $("ca-fs-btn");
  if (!b) return;
  const on = caIsFs();
  b.classList.toggle("on", on);
  b.setAttribute("aria-label", on ? "Exit fullscreen" : "Enter fullscreen");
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
  /* taps on HUD buttons / overlay controls never steer the basket */
  const inUi = (t) => !!(t && t.closest && t.closest(".ca-hud button, .ca-hud-mid button, .ca-intro, .ca-pause-overlay, .ca-over"));
  /* v81: SWIPE steering — the basket follows the finger's relative movement from
     where the drag started, so a tap never teleports it and the speed feels
     natural on every screen size. Mouse drag works the same way. */
  const CA_SWIPE_GAIN = 1.0;
  let dragId = null, dragStartX = 0, dragBaseX = 0;
  const canSteer = () => !!(caRun && !caRun.over && !caRun.done && caRun.phase === "play" && !caPaused && caPlayVisible());
  const move = (e) => {
    if (!canSteer()) return;
    const r = field.getBoundingClientRect();
    if (!r.width) return;
    const nx = dragBaseX + ((e.clientX - dragStartX) / r.width) * CA_SWIPE_GAIN;
    caRun.basketX = Math.min(0.94, Math.max(0.06, nx));
  };
  field.addEventListener("pointerdown", (e) => {
    if (inUi(e.target)) return;           /* let HUD/overlay buttons receive the tap */
    e.preventDefault();
    if (!canSteer()) return;
    dragId = e.pointerId;
    dragStartX = e.clientX;
    dragBaseX = caRun.basketX;
    try { field.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events: no live pointer */ }
  });
  field.addEventListener("pointermove", (e) => {
    if (dragId === null || e.pointerId !== dragId) return;
    move(e);
  });
  const endDrag = (e) => { if (dragId !== null && e.pointerId === dragId) dragId = null; };
  field.addEventListener("pointerup", endDrag);
  field.addEventListener("pointercancel", endDrag);
  /* belt-and-braces against page scroll / pull-to-refresh on old iOS */
  field.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  /* keep the ⛶ button in sync when fullscreen changes (Esc key, phone gestures…) —
     listen on both the standard and webkit-prefixed events */
  document.addEventListener("fullscreenchange", caPaintFsBtn);
  document.addEventListener("webkitfullscreenchange", caPaintFsBtn);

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