/* 33-touch-blast.js — Touch & Blast Alphabet: tap-the-correct-letter arcade
   game hosted on the More Games page. Load order matters: classic (non-module)
   scripts share one global scope. */
/* ============================================================
   TOUCH & BLAST ALPHABET  (v73 — GAME 02)
   Alphabet bubbles float around the field; the child hears
   "Find and blast the letter B!" and taps the matching bubble.
   Correct → pop + particles + stars + praise ("Excellent! That's
   B — B for Ball!"). Wrong → gentle shake + soft boop, points
   never deducted. Genuinely different from Catch the Correct
   Alphabet (no falling letters, no basket): this is a tap-target
   game with floating bubbles, 6 letter-band levels, 4 visual
   themes, sequential/random practice and optional example words.
   NOT part of the GAMES registry: no category card, serial or
   hub stars; progress lives in its own storage key.
   ============================================================ */

MUSIC_FOR_MODE["touch-blast"] = "letters";

const TB_MODES = {
  easy:      { label: "Easy",      emoji: "🐣", ages: "Ages 3–4", q: 5,  nMin: 3, nMax: 4,  speed: 36, size: 0.165, mixedCase: false, sequential: true  },
  medium:    { label: "Medium",    emoji: "🐥", ages: "Ages 4–5", q: 10, nMin: 5, nMax: 6,  speed: 64, size: 0.132, mixedCase: false, sequential: false },
  challenge: { label: "Challenge", emoji: "🦉", ages: "Ages 5–7", q: 15, nMin: 7, nMax: 10, speed: 98, size: 0.108, mixedCase: true,  sequential: false },
};
const TB_LEVELS = [
  { label: "A–E", letters: "ABCDE"   },
  { label: "F–J", letters: "FGHIJ"   },
  { label: "K–O", letters: "KLMNO"   },
  { label: "P–T", letters: "PQRST"   },
  { label: "U–Z", letters: "UVWXYZ"  },
  { label: "A–Z", letters: null      },   /* level 6: all 26 letters */
];
const TB_THEMES = [
  { id: "auto",    emoji: "🎲", label: "Auto" },
  { id: "bubble",  emoji: "🫧", label: "Bubbles",  wins: 0 },
  { id: "balloon", emoji: "🎈", label: "Balloons", wins: 1 },
  { id: "star",    emoji: "⭐", label: "Stars",    wins: 3 },
  { id: "space",   emoji: "🪐", label: "Space",    wins: 5 },
];
const TB_PRAISE = ["Excellent!", "Amazing!", "You got it!", "Wonderful!", "Fantastic!", "Great job!", "You're doing amazing!"];
const TB_OOPS = ["Almost! Try again!", "No worries — keep looking!", "You can do it! Check the big letter at the top!", "So close! Look again!"];
const TB_COLORS = ["#E8457F", "#F4693B", "#E8871E", "#3FB95C", "#0FA3A3", "#2E9BDD", "#8B5CF6", "#C2478F"];
const TB_WORDS = {
  A: "Apple", B: "Ball", C: "Cat", D: "Dog", E: "Elephant", F: "Fish", G: "Goat", H: "Hat",
  I: "Ice cream", J: "Jelly", K: "Kite", L: "Lion", M: "Moon", N: "Nest", O: "Orange",
  P: "Penguin", Q: "Queen", R: "Rainbow", S: "Sun", T: "Tree", U: "Umbrella", V: "Violin",
  W: "Watermelon", X: "Xylophone", Y: "Yo-yo", Z: "Zebra",
};
const TB_FONT = '"Fredoka", "Baloo 2", "Nunito", "Segoe UI Rounded", "Comic Sans MS", system-ui, sans-serif';
const TB_STORE_KEY = "littlemindgames-touch-blast-v1";
const TAU = Math.PI * 2;

let tbMode = "easy";
let tbLevel = 1;
let tbTheme = "auto";
let tbStore = {
  best: { easy: 0, medium: 0, challenge: 0 },
  unlockedLevel: 1, wins: 0, themes: ["bubble"],
  opts: { sfx: true, voice: true, words: true, calm: false },
};
let tbRun = null;
let tbRAF = 0;
let tbLastT = 0;
let tbPaused = false;
let tbBound = false;
let tbLastOops = 0;

/* ---------------- persistence ---------------- */
function tbLoad() {
  try {
    const raw = localStorage.getItem(TB_STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.best && typeof d.best === "object") {
          for (const m of Object.keys(TB_MODES)) tbStore.best[m] = Math.max(0, Math.floor(Number(d.best[m]) || 0));
        }
        tbStore.unlockedLevel = Math.min(6, Math.max(1, Math.floor(Number(d.unlockedLevel) || 1)));
        tbStore.wins = Math.max(0, Math.floor(Number(d.wins) || 0));
        if (Array.isArray(d.themes)) {
          tbStore.themes = ["bubble"].concat(d.themes.filter(t => TB_THEMES.some(x => x.id === t && x.id !== "auto")));
        }
        if (TB_MODES[d.mode]) tbMode = d.mode;
        if (d.level >= 1 && d.level <= tbStore.unlockedLevel) tbLevel = d.level;
        if (d.theme === "auto" || TB_THEMES.some(x => x.id === d.theme)) tbTheme = d.theme;
        if (d.opts && typeof d.opts === "object") {
          for (const k of Object.keys(tbStore.opts)) tbStore.opts[k] = d.opts[k] !== false;
        }
      }
    } else if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tbStore.opts.calm = true;   /* fresh install + OS asks for calm → honour it */
    }
  } catch (e) { /* fresh start */ }
  tbSave();
}
function tbSave() {
  try {
    localStorage.setItem(TB_STORE_KEY, JSON.stringify({
      best: tbStore.best, unlockedLevel: tbStore.unlockedLevel, wins: tbStore.wins,
      themes: tbStore.themes, mode: tbMode, level: tbLevel, theme: tbTheme, opts: tbStore.opts,
    }));
  } catch (e) { /* storage blocked — game still works */ }
}
function tbCalm() { return tbStore.opts.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function tbSnd(fn) { if (tbStore.opts.sfx) fn(); }
function tbSay(text) { if (tbStore.opts.voice) speak(text); }

/* ---------------- views ---------------- */
function tbShowView(name) {
  const menu = $("tb-menu"), play = $("tb-play"), win = $("tb-win");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  const chip = $("tb-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose your setup";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else chip.textContent = TB_MODES[tbMode].emoji + " " + TB_MODES[tbMode].label + " · Lv " + tbLevel;
  }
  const scr = $("screen-touch-blast");
  if (scr) scr.classList.toggle("calm", tbCalm());
  if (name !== "play") tbPaused = false;
}

/* ---------------- entry points ---------------- */
function startTouchBlast() {
  ensureAudio(); tbSnd(sndPop);
  tbLoad();
  tbRun = null;
  tbPaused = false;
  tbRenderMenu();
  tbShowView("menu");
  mode = "touch-blast";
  show("screen-touch-blast");
}

function tbBegin() {
  ensureAudio(); tbSnd(sndPop);
  tbStartRun();
}

function tbPlayAgain() { ensureAudio(); tbSnd(sndPop); tbStartRun(); }

function tbNextLevel() {
  if (tbLevel >= 6) return;
  ensureAudio(); tbSnd(sndPop);
  tbLevel = Math.min(tbLevel + 1, tbStore.unlockedLevel);
  tbSave();
  tbStartRun();
}

function tbRestart() {
  if (!tbRun) return;
  ensureAudio(); tbSnd(sndPop);
  tbSetPauseUI(false);
  tbStartRun();
}

function tbTogglePause() {
  if (!tbRun || tbRun.done) return;
  tbPaused = !tbPaused;
  tbSetPauseUI(tbPaused);
  if (tbPaused) tbSnd(sndFlip); else tbSnd(sndPop);
}
function tbSetPauseUI(paused) {
  tbPaused = paused;
  const ov = $("tb-pause-overlay");
  if (ov) ov.hidden = !paused;
  const btn = $("tb-pause-btn");
  if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
}

function tbShowHow() {
  ensureAudio(); tbSnd(sndPop);
  const el = $("tb-how");
  if (el) el.hidden = false;
  tbSay("Touch the bubble with the letter that glows at the top. Blast it to win stars!");
}
function tbHideHow() {
  tbSnd(sndFlip);
  const el = $("tb-how");
  if (el) el.hidden = true;
}

/* ---------------- menu pickers ---------------- */
function tbPickMode(m) {
  if (!TB_MODES[m]) return;
  tbSnd(sndFlip);
  tbMode = m;
  tbSave();
  tbRenderMenu();
}
function tbPickLevel(n) {
  if (n < 1 || n > 6 || n > tbStore.unlockedLevel) return;
  tbSnd(sndFlip);
  tbLevel = n;
  tbSave();
  tbRenderMenu();
}
function tbPickTheme(id) {
  if (id !== "auto" && !tbStore.themes.includes(id)) return;
  tbSnd(sndFlip);
  tbTheme = id;
  tbSave();
  tbRenderMenu();
}
function tbToggleOpt(key) {
  if (!(key in tbStore.opts)) return;
  tbStore.opts[key] = !tbStore.opts[key];
  tbSnd(sndFlip);
  tbSave();
  tbPaintToggles();
  tbShowView(currentTbView());
  const scr = $("screen-touch-blast");
  if (scr) scr.classList.toggle("calm", tbCalm());
}
function tbToggleMusic() {
  toggleMusicBtn();       /* shared hub music state (musicOn + gain + saveProgress) */
  tbPaintToggles();
}
function currentTbView() {
  const menu = $("tb-menu"), win = $("tb-win");
  if (menu && !menu.hidden) return "menu";
  if (win && !win.hidden) return "win";
  return "play";
}
function tbPaintToggles() {
  const set = (id, on, label) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) el.innerHTML = label;
  };
  set("tb-tgl-music", musicOn, "🎵 Music");
  set("tb-tgl-fx", tbStore.opts.sfx, "🔊 Sounds");
  set("tb-tgl-voice", tbStore.opts.voice, "🗣 Voice");
  set("tb-tgl-words", tbStore.opts.words, "📖 Words");
  set("tb-tgl-calm", tbCalm(), "🌙 Calm");
}
function tbRenderMenu() {
  /* mode buttons */
  for (const m of Object.keys(TB_MODES)) {
    const el = $("tb-mode-" + m);
    if (el) el.classList.toggle("on", tbMode === m);
  }
  /* best score line */
  const best = tbStore.best[tbMode] || 0;
  const bl = $("tb-best");
  if (bl) {
    bl.textContent = best > 0 ? "🏆 Best on " + TB_MODES[tbMode].label + ": " + best : "";
    bl.hidden = best <= 0;
  }
  /* levels */
  const lv = $("tb-levels");
  if (lv) {
    lv.innerHTML = "";
    for (let i = 1; i <= 6; i++) {
      const locked = i > tbStore.unlockedLevel;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tb-lv" + (tbLevel === i ? " on" : "") + (locked ? " locked" : "");
      b.disabled = locked;
      b.setAttribute("aria-label", locked ? "Level " + i + " — locked" : "Level " + i + ": letters " + TB_LEVELS[i - 1].label);
      b.innerHTML = "<b>" + i + "</b><span>" + (locked ? "🔒" : TB_LEVELS[i - 1].label) + "</span>";
      b.onclick = () => tbPickLevel(i);
      lv.appendChild(b);
    }
  }
  /* themes */
  const th = $("tb-themes");
  if (th) {
    th.innerHTML = "";
    for (const t of TB_THEMES) {
      const locked = t.id !== "auto" && !tbStore.themes.includes(t.id);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tb-th" + (tbTheme === t.id ? " on" : "") + (locked ? " locked" : "");
      b.disabled = locked;
      b.setAttribute("aria-label", locked ? t.label + " theme — win " + t.wins + " time" + (t.wins > 1 ? "s" : "") + " to unlock" : t.label + " theme");
      b.innerHTML = "<span aria-hidden='true'>" + (locked ? "🔒" : t.emoji) + "</span> " + t.label;
      b.onclick = () => tbPickTheme(t.id);
      th.appendChild(b);
    }
  }
  tbPaintToggles();
}

/* ---------------- round lifecycle ---------------- */
function tbStartRun() {
  const cfg = TB_MODES[tbMode];
  const lv = TB_LEVELS[tbLevel - 1];
  const pool = lv.letters ? lv.letters.split("") : ALPHABET.slice();
  /* target sequence: Easy levels 1–5 walk the alphabet in order; everything else random */
  let seq = (cfg.sequential && tbLevel <= 5) ? pool.slice() : shuffle(pool.slice());
  const targets = [];
  for (let i = 0; targets.length < cfg.q; i++) targets.push(seq[i % seq.length]);
  tbRun = {
    cfg, level: tbLevel, theme: tbTheme === "auto" ? tbPickUnlockedTheme() : tbTheme,
    pool, targets, tIndex: 0,
    target: null,
    score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, runStars: 0,
    bubbles: [], particles: [],
    ready: false, waiting: false, done: false,
    spawnIn: 0.45, time: 0, fbUntil: 0,
  };
  tbSetPauseUI(false);
  tbShowView("play");
  tbResize();
  tbBind();
  tbNewTarget();
  if (!tbRAF) { tbLastT = 0; tbRAF = requestAnimationFrame(tbLoop); }
}
function tbPickUnlockedTheme() {
  const ids = TB_THEMES.filter(t => t.id !== "auto" && tbStore.themes.includes(t.id)).map(t => t.id);
  return ids.length ? pick(ids) : "bubble";
}

function tbNewTarget() {
  const run = tbRun;
  if (!run || run.done) return;
  const ch = run.targets[run.tIndex];
  const lower = run.cfg.mixedCase && Math.random() < 0.5;
  run.target = { ch, lower };
  run.bubbles = [];
  run.ready = false;
  run.waiting = false;
  run.spawnIn = 0.45;
  const shown = lower ? ch.toLowerCase() : ch;
  const tEl = $("tb-target");
  if (tEl) { tEl.textContent = shown; tEl.style.background = tbColorFor(ch); tbBump(tEl); }
  const iEl = $("tb-instr");
  if (iEl) iEl.textContent = "Touch and blast the letter " + shown + "!";
  const fb = $("tb-fb");
  if (fb) fb.classList.remove("show");
  tbHud();
  tbSay("Find and blast the letter " + ch + "!");
}

function tbFinish() {
  const run = tbRun;
  if (!run || run.done) return;
  run.done = true;
  run.ready = false;
  const bonus = 20;                       /* level-completion reward */
  run.score += bonus;
  const total = run.correct + run.wrong;
  const acc = total ? Math.round((run.correct / total) * 100) : 100;
  const starN = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;   /* never zero */
  tbStore.wins++;
  if (run.level < 6) tbStore.unlockedLevel = Math.max(tbStore.unlockedLevel, run.level + 1);
  const newThemes = [];
  for (const t of TB_THEMES) {
    if (t.wins > 0 && tbStore.wins >= t.wins && !tbStore.themes.includes(t.id)) {
      tbStore.themes.push(t.id);
      newThemes.push(t);
    }
  }
  const isNewBest = run.score > (tbStore.best[tbMode] || 0);
  if (isNewBest) tbStore.best[tbMode] = run.score;
  tbSave();
  tbSnd(sndFanfare);
  burstConfetti(tbCalm() ? 60 : 150);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("tb-win-score", run.score);
  set("tb-win-best", tbStore.best[tbMode]);
  set("tb-win-acc", acc + "%");
  set("tb-win-correct", run.correct);
  set("tb-win-wrong", run.wrong);
  set("tb-win-stars", "✨ " + run.runStars);
  set("tb-win-bonus", "+" + bonus);
  set("tb-win-stars-big", "★".repeat(starN) + "☆".repeat(3 - starN));
  const nb = $("tb-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const un = $("tb-win-unlock");
  if (un) {
    un.hidden = newThemes.length === 0;
    un.textContent = newThemes.length ? "🎁 New theme" + (newThemes.length > 1 ? "s" : "") + " unlocked: " + newThemes.map(t => t.emoji + " " + t.label).join(", ") + "!" : "";
  }
  const allDone = $("tb-win-alldone");
  if (allDone) allDone.hidden = run.level < 6;
  const nl = $("tb-next-level-btn");
  if (nl) nl.hidden = run.level >= 6;
  tbShowView("win");
  const runRef = run;
  later(() => { if (tbRun === runRef) tbSay("Congratulations! You are an alphabet champion!"); }, 500);
}

/* ---------------- HUD ---------------- */
function tbHud() {
  const run = tbRun;
  if (!run) return;
  const s = $("tb-score");
  if (s) { s.textContent = run.score; tbBump(s.parentElement); }
  const p = $("tb-progress");
  if (p) p.textContent = Math.min(run.tIndex + 1, run.targets.length) + " / " + run.targets.length;
  const l = $("tb-level-chip");
  if (l) l.textContent = "Lv " + run.level + " · " + TB_LEVELS[run.level - 1].label;
  const st = $("tb-streak");
  if (st) { st.hidden = run.streak < 2; st.textContent = "🔥 ×" + run.streak; }
  const rs = $("tb-run-stars");
  if (rs) rs.textContent = "✨ " + run.runStars;
}
function tbBump(el) {
  if (!el) return;
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}
function tbFb(msg) {
  const el = $("tb-fb");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  if (tbRun) tbRun.fbUntil = tbRun.time + 1.6;
}

/* ---------------- helpers ---------------- */
function tbColorFor(ch) { return TB_COLORS[ALPHABET.indexOf(ch) % TB_COLORS.length]; }
function tbFieldSize() {
  const f = $("tb-field");
  return { W: f && f.clientWidth ? f.clientWidth : 320, H: f && f.clientHeight ? f.clientHeight : 320 };
}
function tbTint(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}

/* ---------------- bubbles ---------------- */
function tbSpawnBubbles() {
  const run = tbRun;
  const { W, H } = tbFieldSize();
  const base = Math.min(W, H) * run.cfg.size;
  const n = run.cfg.nMin + ((Math.random() * (run.cfg.nMax - run.cfg.nMin + 1)) | 0);
  /* exactly one exact-match bubble (letter AND case); distractors never match it */
  const list = [{ ch: run.target.ch, lower: run.target.lower, exact: true }];
  const others = run.pool.filter(c => c !== run.target.ch);
  if (run.cfg.mixedCase) others.push(run.target.ch);   /* same letter allowed ONLY case-flipped */
  for (let i = 1; i < n; i++) {
    const raw = others[(Math.random() * others.length) | 0];
    let lo = false;
    if (run.cfg.mixedCase) lo = raw === run.target.ch ? !run.target.lower : Math.random() < 0.5;
    list.push({ ch: raw, lower: lo, exact: false });
  }
  shuffle(list);
  const bubbles = [];
  const cols = Math.ceil(Math.sqrt(list.length));
  list.forEach((item, idx) => {
    const r = Math.max(26, Math.min(96, base * (0.85 + Math.random() * 0.3)));
    let x = 0, y = 0, ok = false;
    for (let t = 0; t < 300 && !ok; t++) {
      x = r + 8 + Math.random() * Math.max(1, W - 2 * (r + 8));
      y = r + 8 + Math.random() * Math.max(1, H - 2 * (r + 8));
      ok = bubbles.every(b => Math.hypot(b.x - x, b.y - y) >= b.r + r + 10);
    }
    if (!ok) {   /* grid fallback — separation keeps them apart afterwards */
      const gx = ((idx % cols) + 0.5) / cols * W;
      const gy = (((idx / cols) | 0) + 0.5) / Math.ceil(list.length / cols) * H;
      x = Math.max(r + 8, Math.min(W - r - 8, gx));
      y = Math.max(r + 8, Math.min(H - r - 8, gy));
    }
    const ang = Math.random() * TAU;
    const sp = run.cfg.speed * (Math.min(W, H) / 480) * (0.8 + Math.random() * 0.4) * (tbCalm() ? 0.25 : 1);
    bubbles.push({
      raw: item.ch, ch: item.lower ? item.ch.toLowerCase() : item.ch, lower: item.lower, exact: item.exact,
      x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r,
      color: tbColorFor(item.ch), phase: Math.random() * TAU,
      wob: 3 + Math.random() * 3, popT: 0, popping: false, shakeT: 0, dead: false,
    });
  });
  run.bubbles = bubbles;
  run.ready = true;
}

/* ---------------- main loop ---------------- */
function tbLoop(t) {
  tbRAF = 0;
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "screen-touch-blast" || !tbRun || tbRun.done) return;
  if (!tbLastT) tbLastT = t;
  const dt = Math.min(Math.max((t - tbLastT) / 1000, 0), 0.05);
  tbLastT = t;
  if (!tbPaused) tbUpdate(dt);
  tbDraw();
  tbRAF = requestAnimationFrame(tbLoop);
}

function tbUpdate(dt) {
  const run = tbRun;
  if (!run || run.done) return;
  run.time += dt;
  const { W, H } = tbFieldSize();

  const fb = $("tb-fb");
  if (fb && run.fbUntil && run.time > run.fbUntil) { fb.classList.remove("show"); run.fbUntil = 0; }

  /* bubbles appear after the announcement has a moment to land */
  if (!run.ready && !run.waiting) {
    run.spawnIn -= dt;
    if (run.spawnIn <= 0) tbSpawnBubbles();
  }

  if (run.ready) {
    for (const b of run.bubbles) {
      if (b.popping) {
        b.popT -= dt;
        if (b.popT <= 0) { b.dead = true; tbBurst(b); }
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const m = b.r + 4;
      if (b.x < m) { b.x = m; b.vx = Math.abs(b.vx); }
      if (b.x > W - m) { b.x = W - m; b.vx = -Math.abs(b.vx); }
      if (b.y < m) { b.y = m; b.vy = Math.abs(b.vy); }
      if (b.y > H - m) { b.y = H - m; b.vy = -Math.abs(b.vy); }
      if (b.shakeT > 0) b.shakeT -= dt;
    }
    /* gentle separation — bubbles never overlap */
    for (let i = 0; i < run.bubbles.length; i++) {
      for (let j = i + 1; j < run.bubbles.length; j++) {
        const a = run.bubbles[i], c = run.bubbles[j];
        if (a.popping || c.popping) continue;
        const dx = c.x - a.x, dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const min = a.r + c.r + 6;
        if (d < min) {
          const push = (min - d) / 2, nx = dx / d, ny = dy / d;
          a.x -= nx * push; a.y -= ny * push;
          c.x += nx * push; c.y += ny * push;
        }
      }
    }
    run.bubbles = run.bubbles.filter(b => !b.dead);
  }

  /* pop particles */
  for (const p of run.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    p.life -= dt;
  }
  run.particles = run.particles.filter(p => p.life > 0);
}

/* ---------------- tap outcomes ---------------- */
function tbCorrect(b) {
  const run = tbRun;
  run.correct++;
  run.streak++;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.runStars++;
  const bonus = Math.min(15, 5 * (run.streak - 1));
  run.score += 10 + bonus;
  b.popping = true;
  b.popT = 0.22;
  run.waiting = true;                 /* no further taps until the next target */
  tbSnd(sndYay);
  const f = $("tb-field");
  if (f && !tbCalm()) {
    const fr = f.getBoundingClientRect();
    burstSparkles(fr.left + b.x, fr.top + b.y, 14);
    flyStar(fr.left + b.x, fr.top + b.y);
  }
  const praise = pick(TB_PRAISE);
  const word = tbStore.opts.words ? TB_WORDS[run.target.ch] : null;
  tbFb(praise + "  +" + (10 + bonus) + " ⭐");
  tbSay(praise + "! That's " + run.target.ch + (word ? " — " + run.target.ch + " for " + word : "") + "!");
  tbHud();
  run.tIndex++;
  const runRef = run;
  if (run.tIndex >= run.targets.length) {
    later(() => { if (tbRun === runRef) tbFinish(); }, 1250);
  } else {
    later(() => { if (tbRun === runRef) tbNewTarget(); }, 950);
  }
}

function tbWrong(b) {
  const run = tbRun;
  run.wrong++;
  run.streak = 0;
  b.shakeT = 0.5;
  tbSnd(sndBoop);
  tbHud();
  const now = (window.performance && performance.now) ? performance.now() : Date.now();
  if (now - tbLastOops > 1400) {
    tbLastOops = now;
    tbSay("Try finding the letter " + run.target.ch + "!");
  }
  tbFb(pick(TB_OOPS));
}

function tbBurst(b) {
  const run = tbRun;
  const n = tbCalm() ? 6 : 16;
  for (let i = 0; i < n; i++) {
    const ang = (TAU * i) / n + Math.random() * 0.5;
    const sp = 90 + Math.random() * 150;
    run.particles.push({
      x: b.x, y: b.y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 50,
      life: 0.5 + Math.random() * 0.35, max: 0.85,
      r: 2.5 + Math.random() * 3.5,
      color: Math.random() < 0.5 ? b.color : pick(TB_COLORS),
    });
  }
}

/* ---------------- drawing ---------------- */
function tbDraw() {
  const cv = $("tb-canvas");
  if (!cv || !tbRun) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const { W, H } = tbFieldSize();
  ctx.clearRect(0, 0, W, H);
  const run = tbRun;

  for (const b of run.bubbles) {
    const wob = tbCalm() ? 0 : Math.sin(run.time * 1.9 + b.phase) * b.wob;
    const shake = b.shakeT > 0 ? Math.sin(b.shakeT * 42) * 6 * (b.shakeT / 0.5) : 0;
    const scale = b.popping ? 1 + (1 - b.popT / 0.22) * 0.35 : 1;
    ctx.save();
    ctx.translate(b.x + shake, b.y + wob);
    ctx.scale(scale, scale);
    if (run.theme === "balloon") tbDrawBalloon(ctx, b, run.time);
    else if (run.theme === "star") tbDrawStar(ctx, b);
    else if (run.theme === "space") tbDrawSpace(ctx, b);
    else tbDrawBubble(ctx, b);
    ctx.restore();
  }

  for (const p of run.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, TAU);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function tbDrawLetter(ctx, b, sizeFactor) {
  ctx.font = "800 " + Math.round(b.r * 1.02 * (sizeFactor || 1)) + "px " + TB_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, b.r * 0.16);
  ctx.strokeStyle = "#FFFFFF";
  ctx.strokeText(b.ch, 0, b.r * 0.05);
  ctx.fillStyle = b.color;
  ctx.fillText(b.ch, 0, b.r * 0.05);
}
function tbHighlight(ctx, b) {
  ctx.beginPath();
  ctx.ellipse(-b.r * 0.35, -b.r * 0.44, b.r * 0.26, b.r * 0.14, -0.6, 0, TAU);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fill();
}
function tbDrawBubble(ctx, b) {
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, TAU);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, b.r * 0.1);
  ctx.strokeStyle = b.color;
  ctx.stroke();
  tbHighlight(ctx, b);
  tbDrawLetter(ctx, b);
}
function tbDrawBalloon(ctx, b, time) {
  const rx = b.r * 0.9, ry = b.r * 1.06;
  /* string */
  ctx.beginPath();
  ctx.moveTo(0, ry + b.r * 0.14);
  ctx.quadraticCurveTo(Math.sin(time * 1.6 + b.phase) * 6, ry + b.r * 0.55, Math.sin(time * 1.2 + b.phase) * 4, ry + b.r * 1.0);
  ctx.strokeStyle = "rgba(70, 60, 110, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  /* knot */
  ctx.beginPath();
  ctx.moveTo(-b.r * 0.12, ry - 1);
  ctx.lineTo(b.r * 0.12, ry - 1);
  ctx.lineTo(0, ry + b.r * 0.16);
  ctx.closePath();
  ctx.fillStyle = b.color;
  ctx.fill();
  /* body */
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, b.r * 0.09);
  ctx.strokeStyle = b.color;
  ctx.stroke();
  tbHighlight(ctx, b);
  tbDrawLetter(ctx, b, 0.96);
}
function tbStarPath(ctx, R) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : R * 0.54;
    const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
function tbDrawStar(ctx, b) {
  tbStarPath(ctx, b.r * 1.14);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, b.r * 0.09);
  ctx.strokeStyle = b.color;
  ctx.stroke();
  tbDrawLetter(ctx, b, 0.92);
}
function tbDrawSpace(ctx, b) {
  /* ring behind the planet */
  ctx.beginPath();
  ctx.ellipse(0, b.r * 0.12, b.r * 1.42, b.r * 0.4, -0.35, 0, TAU);
  ctx.strokeStyle = tbTint(b.color, 0.7);
  ctx.lineWidth = Math.max(3, b.r * 0.12);
  ctx.stroke();
  /* planet */
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, TAU);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, b.r * 0.1);
  ctx.strokeStyle = b.color;
  ctx.stroke();
  /* craters */
  ctx.beginPath();
  ctx.arc(-b.r * 0.52, b.r * 0.48, b.r * 0.13, 0, TAU);
  ctx.fillStyle = tbTint(b.color, 0.4);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(b.r * 0.55, -b.r * 0.42, b.r * 0.09, 0, TAU);
  ctx.fill();
  tbDrawLetter(ctx, b, 0.98);
}

/* ---------------- sizing + input ---------------- */
function tbResize() {
  const cv = $("tb-canvas");
  const field = $("tb-field");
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
  if (tbRun) {
    for (const b of tbRun.bubbles) {
      b.x = Math.min(Math.max(b.r + 4, b.x), Math.max(b.r + 4, w - b.r - 4));
      b.y = Math.min(Math.max(b.r + 4, b.y), Math.max(b.r + 4, h - b.r - 4));
    }
  }
}

function tbPlayVisible() {
  const p = $("tb-play");
  const a = document.querySelector(".screen.active");
  return !!p && !p.hidden && !!a && a.id === "screen-touch-blast";
}

function tbBind() {
  if (tbBound) return;
  tbBound = true;
  const field = $("tb-field");
  const hit = (e) => {
    const run = tbRun;
    if (!run || run.done || tbPaused || !run.ready || run.waiting || !tbPlayVisible()) return;
    const r = field.getBoundingClientRect();
    if (!r.width) return;
    const x = e.clientX - r.left, y = e.clientY - r.top;
    for (let i = run.bubbles.length - 1; i >= 0; i--) {   /* topmost first */
      const b = run.bubbles[i];
      if (b.popping) continue;
      if (Math.hypot(b.x - x, b.y - y) <= b.r * 1.18) {   /* generous touch target */
        if (b.exact) tbCorrect(b); else tbWrong(b);
        return;
      }
    }
  };
  field.addEventListener("pointerdown", (e) => { e.preventDefault(); hit(e); });
  /* belt-and-braces against page scroll / pull-to-refresh on old iOS */
  field.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

  window.addEventListener("keydown", (e) => {
    if (!tbPlayVisible()) return;
    if (e.code === "Space" || e.code === "KeyP") { tbTogglePause(); e.preventDefault(); }
  });

  window.addEventListener("resize", tbResize);
  window.addEventListener("orientationchange", () => setTimeout(tbResize, 250));
  /* auto-pause when the tab is hidden — bubbles keep floating unattended otherwise */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && tbRun && !tbRun.done && !tbPaused && tbPlayVisible()) tbSetPauseUI(true);
  });
}
