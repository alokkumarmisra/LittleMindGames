/* 33-touch-blast.js — Touch & Blast Alphabet: tap-the-correct-letter arcade
   game hosted on the More Games page. Load order matters: classic (non-module)
   scripts share one global scope. */
/* ============================================================
   TOUCH & BLAST ALPHABET  (v73 — GAME 02 · v82: immersive
   fullscreen arcade shell · v83: bubbles now FALL from the sky —
   the level sets how many fall at once (Level 1 = a single
   "Tap & Blast C!" bubble → Level 6 = six), score milestones
   speed them up (+25% per 100 points, like game 01), and a
   persistent coin bank (🪙 +5 per blast, +50 per level) chases
   two finales: ABC Superstar for finishing Level 6, Coin
   Champion for banking 10,000 coins — then the bank resets for
   a new chase · v84: the rain never stops — bubbles are 10%
   smaller, a blasted bubble is instantly replaced by the next
   letter's and the field is never wiped between rounds · v85:
   a steady letter rain — level + 4 bubbles (five → ten) fall
   at a steadier pace, so a letter streams in from the top every
   second or two and the sky is never sparse · v86: the whole
   alphabet rains — all 26 letters fall as distractors (the
   guessed letter is always in the sky), refills pick letters at
   random instead of replaying one, and the level picker is gone
   (progression rides the Next Level button; themes Auto,
   Bubbles, Balloons, Stars) · v87: bubbles that leave the bottom
   disappear for good — the sky restocks from the top, so letters
   never accumulate along the bottom edge · v88: every bubble is
   the SAME size (the random radius spread is gone) and 5% smaller)
   The child hears "Find and blast the letter B!" and taps the
   matching bubble as it drifts down.
   Correct → pop + particles + stars + praise ("Excellent! That's
   B — B for Ball!"). Wrong → gentle shake + soft boop, points
   never deducted; a bubble that slips past the bottom simply
   vanishes and the sky restocks from the top — missing is never a failure.
   Genuinely different from Catch the Correct Alphabet (no
   basket): this is a tap-target game with falling bubbles,
   6 auto-progressing levels, 4 visual themes, sequential/random
   practice and optional example words.
   NOT part of the GAMES registry: no category card, serial or
   hub stars; progress lives in its own storage key.
   ============================================================ */

MUSIC_FOR_MODE["touch-blast"] = "letters";

const TB_MODES = {
  easy:      { label: "Easy",      emoji: "🐣", ages: "Ages 3–4", q: 5,  speed: 55,  size: 0.165, mixedCase: false, sequential: true  },
  medium:    { label: "Medium",    emoji: "🐥", ages: "Ages 4–5", q: 10, speed: 90,  size: 0.132, mixedCase: false, sequential: false },
  challenge: { label: "Challenge", emoji: "🦉", ages: "Ages 5–7", q: 15, speed: 130, size: 0.108, mixedCase: true,  sequential: false },
};
/* v85: bubble count = level + 4 (5 → 10) and a steadier fall — letters stream in from the
   top every second or two, so the sky rains continuously; speed/case/rounds stay mode-driven */
const TB_COIN_GOAL = 10000;   /* Coin Champion: banking this much ends the game in glory */
const TB_COIN_CATCH = 5;      /* coins per blasted bubble */
const TB_COIN_LEVEL = 50;     /* coins per finished level */
const TB_MILESTONE = 100;     /* speed rises exactly at every 100 points (like game 01) */
const TB_SPEED_STEP = 0.25;   /* +25% fall speed per milestone, capped at ×3 */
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
  coins: 0, champions: 0,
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
        tbStore.coins = Math.max(0, Math.floor(Number(d.coins) || 0));
        tbStore.champions = Math.max(0, Math.floor(Number(d.champions) || 0));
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
      coins: tbStore.coins, champions: tbStore.champions,
      themes: tbStore.themes, mode: tbMode, level: tbLevel, theme: tbTheme, opts: tbStore.opts,
    }));
  } catch (e) { /* storage blocked — game still works */ }
}
function tbCalm() { return tbStore.opts.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function tbSnd(fn) { if (tbStore.opts.sfx) fn(); }
function tbSay(text) { if (tbStore.opts.voice) speak(text); }

/* ---------------- views ---------------- */
function tbShowView(name) {
  const menu = $("tb-menu"), play = $("tb-play"), win = $("tb-win"), fin = $("tb-finale");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  if (fin) fin.hidden = name !== "finale";
  const chip = $("tb-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose your setup";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else if (name === "finale") chip.textContent = "Champion! 🏆";
    else chip.textContent = TB_MODES[tbMode].emoji + " " + TB_MODES[tbMode].label + " · Lv " + tbLevel;
  }
  const scr = $("screen-touch-blast");
  if (scr) {
    /* in-game views hide the hub topbar — the floating arcade HUD takes over (v82) */
    scr.classList.toggle("in-game", name === "play" || name === "win" || name === "finale");
    scr.classList.toggle("calm", tbCalm());
  }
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
  if (btn) {
    /* v82: the pause control is an icon-only HUD button */
    btn.textContent = paused ? "▶" : "⏸";
    btn.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  }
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
  const menu = $("tb-menu"), win = $("tb-win"), fin = $("tb-finale");
  if (menu && !menu.hidden) return "menu";
  if (win && !win.hidden) return "win";
  if (fin && !fin.hidden) return "finale";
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
  /* v82: the pause card mirrors the same opts with data-tb-opt buttons */
  const setOpt = (key, on) => {
    const el = document.querySelector('[data-tb-opt="' + key + '"]');
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
  };
  set("tb-tgl-music", musicOn, "🎵 Music");
  set("tb-tgl-fx", tbStore.opts.sfx, "🔊 Sounds");
  set("tb-tgl-voice", tbStore.opts.voice, "🗣 Voice");
  set("tb-tgl-words", tbStore.opts.words, "📖 Words");
  set("tb-tgl-calm", tbCalm(), "🌙 Calm");
  setOpt("music", musicOn);
  setOpt("sfx", tbStore.opts.sfx);
  setOpt("voice", tbStore.opts.voice);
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
  /* v83: coin bank progress toward the 10,000-coin finale */
  const bn = $("tb-bank-num");
  if (bn) {
    bn.textContent = (tbStore.champions > 0 ? "🏆×" + tbStore.champions + " · " : "") +
      tbStore.coins.toLocaleString() + " / " + TB_COIN_GOAL.toLocaleString();
  }
  const bf = $("tb-bank-fill");
  if (bf) bf.style.width = Math.min(100, (tbStore.coins / TB_COIN_GOAL) * 100) + "%";
  /* v86: no level picker — progression rides the win card's Next Level button;
     the game simply remembers the level you reached */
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
  /* v82: PLAY is a real user gesture — enter the arcade fullscreen here
     (graceful fallback: the fixed shell keeps filling the viewport) */
  tbRequestFullscreen();
  const cfg = TB_MODES[tbMode];
  /* v86: every run rains from the WHOLE alphabet — distractors are all 26 letters */
  const pool = ALPHABET.slice();
  /* target sequence: Easy walks the alphabet in order; everything else random */
  let seq = cfg.sequential ? pool.slice() : shuffle(pool.slice());
  const targets = [];
  for (let i = 0; targets.length < cfg.q; i++) targets.push(seq[i % seq.length]);
  tbRun = {
    cfg, level: tbLevel, theme: tbTheme === "auto" ? tbPickUnlockedTheme() : tbTheme,
    pool, targets, tIndex: 0,
    target: null,
    score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, runStars: 0,
    tier: 0, speedMul: 1,             /* v83: score-milestone speed ramp */
    bubbles: [], particles: [],
    ready: false, waiting: false, done: false,
    spawnIn: 0.45, time: 0, fbUntil: 0,
  };
  const su = $("tb-speedup");
  if (su) su.classList.remove("show");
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
  /* v84: the rain never stops — keep every falling bubble and just re-aim the sky
     at the new letter; only the very first target of a run triggers a fresh entry */
  if (run.bubbles.length) {
    tbSyncExact();
  } else {
    run.ready = false;
    run.spawnIn = 0.45;
  }
  run.waiting = false;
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
  /* v83: every finished level banks +50 coins */
  const reachedGoal = tbGiveCoins(TB_COIN_LEVEL);
  tbSnd(sndFanfare);
  burstConfetti(tbCalm() ? 60 : 150);
  const runRef = run;
  /* v83: finales take priority over the ordinary win card */
  if (reachedGoal) {
    later(() => { if (tbRun === runRef) tbCoinFinale(); }, 650);
    return;
  }
  if (run.level >= 6) {
    later(() => { if (tbRun === runRef) tbShowFinale("superstar", run); }, 650);
    return;
  }
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("tb-win-score", run.score);
  set("tb-win-best", tbStore.best[tbMode]);
  set("tb-win-acc", acc + "%");
  set("tb-win-correct", run.correct);
  set("tb-win-wrong", run.wrong);
  set("tb-win-stars", "✨ " + run.runStars);
  set("tb-win-bonus", "+" + bonus);
  set("tb-win-coins", "+" + TB_COIN_LEVEL);
  set("tb-win-stars-big", "★".repeat(starN) + "☆".repeat(3 - starN));
  const nb = $("tb-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const un = $("tb-win-unlock");
  if (un) {
    un.hidden = newThemes.length === 0;
    un.textContent = newThemes.length ? "🎁 New theme" + (newThemes.length > 1 ? "s" : "") + " unlocked: " + newThemes.map(t => t.emoji + " " + t.label).join(", ") + "!" : "";
  }
  const nl = $("tb-next-level-btn");
  if (nl) nl.hidden = run.level >= 6;
  tbShowView("win");
  later(() => { if (tbRun === runRef) tbSay("Congratulations! You are an alphabet champion!"); }, 500);
}

/* ---------------- v83 finales: ABC Superstar 👑 + Coin Champion 🏆 ---------------- */
function tbShowFinale(kind, run, coinsShown) {
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  if (kind === "coins") {
    const total = coinsShown || TB_COIN_GOAL;
    set("tb-finale-emoji", "🏆");
    set("tb-finale-title", "COIN CHAMPION!");
    set("tb-finale-msg", "You collected " + total.toLocaleString() + " coins — the whole arcade cheers for you! Your coin bank resets for a new chase. 🪙");
    set("tb-finale-coins", total.toLocaleString() + " 🎉");
  } else {
    set("tb-finale-emoji", "👑");
    set("tb-finale-title", "ABC SUPERSTAR!");
    set("tb-finale-msg", "You finished all 6 levels — you know every letter of the alphabet!");
    set("tb-finale-coins", tbStore.coins.toLocaleString());
  }
  set("tb-finale-score", run ? run.score : 0);
  set("tb-finale-stars", "✨ " + (run ? run.runStars : 0));
  tbShowView("finale");
}
/* Coin Champion: the bank hit 10,000 — the game is over in glory, then a fresh chase. */
function tbCoinFinale() {
  const run = tbRun;
  if (run) { run.done = true; run.ready = false; }
  const achieved = tbStore.coins;
  tbStore.champions++;
  tbStore.coins = 0;                    /* a new chase begins at zero */
  tbSave();
  tbPaintCoins();
  tbSnd(sndFanfare);
  burstConfetti(tbCalm() ? 80 : 200);
  tbShowFinale("coins", run, achieved);
  later(() => { tbSay("Wow! You collected ten thousand coins! You are the Coin Champion!"); }, 500);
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
  if (l) l.textContent = "Lv " + run.level;
  const st = $("tb-streak");
  if (st) { st.hidden = run.streak < 2; st.textContent = "🔥 ×" + run.streak; }
  const rs = $("tb-run-stars");
  if (rs) rs.textContent = "✨ " + run.runStars;
  /* v83: coin bank + speed multiplier chips */
  const c = $("tb-coins");
  if (c) c.textContent = "🪙 " + tbStore.coins.toLocaleString();
  const sp = $("tb-speed");
  if (sp) { sp.hidden = run.tier < 1; sp.textContent = "⚡ ×" + (Math.round(run.speedMul * 100) / 100); }
}
/* v83: coin economy — every blast banks coins; hitting the goal is checked by callers */
function tbGiveCoins(n) {
  tbStore.coins = Math.max(0, tbStore.coins + n);
  tbSave();
  tbPaintCoins();
  return tbStore.coins >= TB_COIN_GOAL;
}
function tbPaintCoins() {
  const c = $("tb-coins");
  if (!c) return;
  c.textContent = "🪙 " + tbStore.coins.toLocaleString();
  tbBump(c);
}
/* v83: score-based speed — exactly like game 01: a tier up at every 100 points */
function tbUpdateSpeed() {
  const run = tbRun;
  if (!run) return;
  const tier = Math.floor(run.score / TB_MILESTONE);
  if (tier > run.tier) {
    run.tier = tier;
    run.speedMul = Math.min(3, 1 + tier * TB_SPEED_STEP);
    tbSpeedFx();
    tbSnd(sndYay);
    tbSay("Speed is increasing!");
  }
  const sp = $("tb-speed");
  if (sp) { sp.hidden = run.tier < 1; sp.textContent = "⚡ ×" + (Math.round(run.speedMul * 100) / 100); }
}
function tbSpeedFx() {
  const el = $("tb-speedup");
  if (!el) return;
  const runRef = tbRun;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  later(() => { if (tbRun === runRef) el.classList.remove("show"); }, 1600);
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

/* ---------------- bubbles (v83: they FALL from the sky · v85: a steady letter rain) ----------------
   Bubble count = level + 4 (Level 1 = five bubbles → Level 6 = ten) and the fall is paced so a
   letter streams in from the top every second or two — the sky rains continuously. Bubbles drift
   down with a gentle sway; one that slips past the bottom vanishes for good (the sky
   restocks from the top, so nothing piles up at the floor) and a
   blasted bubble is instantly replaced by the next letter's bubble — missing is never a failure. */
function tbSpawnBubbles() {
  const run = tbRun;
  const { W, H } = tbFieldSize();
  const n = run.level + 4;
  /* v84: a flat 10% size cut — more, smaller bubbles rain down at every level */
  const base = Math.min(W, H) * run.cfg.size * 0.9;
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
  list.forEach((item, idx) => {
    /* v88: every bubble is the SAME size — no random radius spread — and 5% smaller */
    const r = Math.max(26, Math.min(110, base * 0.95));
    /* staggered entry above the sky, spread across the width — placed apart
       where possible so the fall-in never starts with overlapping bubbles */
    const y = -r - 12 - idx * (base * 0.45) - Math.random() * base * 0.4;
    let x = r + 8 + Math.random() * Math.max(1, W - 2 * (r + 8));
    for (let t = 0; t < 300; t++) {
      const cx = r + 8 + Math.random() * Math.max(1, W - 2 * (r + 8));
      if (bubbles.every(b => Math.hypot(b.x - cx, b.y - y) >= b.r + r + 10)) { x = cx; break; }
    }
    const fall = run.cfg.speed * (H / 480) * (0.85 + Math.random() * 0.3) * (tbCalm() ? 0.35 : 1);
    bubbles.push({
      raw: item.ch, ch: item.lower ? item.ch.toLowerCase() : item.ch, lower: item.lower, exact: item.exact,
      x, baseX: x, y,
      vy: fall, r,
      wobAmp: 6 + Math.random() * 10, wobSpd: 0.7 + Math.random() * 0.9, phase: Math.random() * TAU,
      color: tbColorFor(item.ch), popT: 0, popping: false, shakeT: 0, dead: false,
    });
  });
  run.bubbles = bubbles;
  run.ready = true;
}
/* v84: the sky restocks — the moment a bubble is blasted, a replacement drifts in from above
   so the rain stays continuous. It carries the NEXT letter whenever the run already knows it. */
function tbRefillBubble() {
  const run = tbRun;
  const { W, H } = tbFieldSize();
  const base = Math.min(W, H) * run.cfg.size * 0.9;
  /* v86: refills pick a RANDOM letter from the whole-alphabet pool — the old
     "carry the current target" refill painted the whole sky with one letter */
  const ch = run.pool[(Math.random() * run.pool.length) | 0];
  const lower = run.cfg.mixedCase && Math.random() < 0.5;
  const shown = lower ? ch.toLowerCase() : ch;
  /* fairness: a refilled bubble that already SHOWS the current target is tappable —
     the same "tap what you see" rule the re-aimed rain uses */
  const show = run.target ? (run.target.lower ? run.target.ch.toLowerCase() : run.target.ch) : null;
  /* v88: identical radius to the spawn pass so refills never look a different size */
  const r = Math.max(26, Math.min(110, base * 0.95));
  const y = -r - 12 - Math.random() * 40;
  let x = r + 8 + Math.random() * Math.max(1, W - 2 * (r + 8));
  for (let t = 0; t < 300; t++) {
    const cx = r + 8 + Math.random() * Math.max(1, W - 2 * (r + 8));
    if (run.bubbles.every(b => b.dead || Math.hypot(b.x - cx, b.y - y) >= b.r + r + 10)) { x = cx; break; }
  }
  const fall = run.cfg.speed * (H / 480) * (0.85 + Math.random() * 0.3) * (tbCalm() ? 0.35 : 1);
  return {
    raw: ch, ch: shown, lower, exact: show !== null && shown === show,
    x, baseX: x, y,
    vy: fall, r,
    wobAmp: 6 + Math.random() * 10, wobSpd: 0.7 + Math.random() * 0.9, phase: Math.random() * TAU,
    color: tbColorFor(ch), popT: 0, popping: false, shakeT: 0, dead: false,
  };
}
/* v84: re-aim the persistent rain at the new letter — every bubble that SHOWS the target becomes
   a valid blast (fair: tap what you see), and if none shows it, one distractor morphs into it,
   so the round is always solvable without ever wiping the field. */
function tbSyncExact() {
  const run = tbRun;
  if (!run || !run.target || !run.bubbles.length) return;
  const show = run.target.lower ? run.target.ch.toLowerCase() : run.target.ch;
  let have = false;
  for (const b of run.bubbles) {
    if (b.popping || b.dead) continue;
    b.exact = b.ch === show;
    if (b.exact) have = true;
  }
  if (!have) {
    const cands = run.bubbles.filter(b => !b.popping && !b.dead);
    const b = cands[(Math.random() * cands.length) | 0];
    if (b) {
      b.raw = run.target.ch; b.ch = show; b.lower = run.target.lower;
      b.exact = true; b.color = tbColorFor(run.target.ch);
    }
  }
}
/* gentle horizontal sway (calm mode keeps bubbles on a straight, slow fall) */
function tbSway(b, run) { return tbCalm() ? 0 : Math.sin(run.time * b.wobSpd + b.phase) * b.wobAmp; }

/* ---------------- main loop ---------------- */
function tbLoop(t) {
  tbRAF = 0;
  const active = document.querySelector(".screen.active");
  if (!active || active.id !== "screen-touch-blast" || !tbRun || tbRun.done) {
    /* the player left the game — leave fullscreen too, but keep state intact (v82) */
    if (tbIsFs() && (!active || active.id !== "screen-touch-blast")) tbExitFs();
    return;
  }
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
      /* fall from the sky — the score-milestone multiplier speeds every bubble up */
      b.y += b.vy * run.speedMul * dt;
      if (b.shakeT > 0) b.shakeT -= dt;
      /* v87: slipped past the bottom → gone for good — the sky restocks from the top
         with a fresh bubble, so bubbles never cluster or accumulate at the bottom */
      if (b.y - b.r > H + 8) b.dead = true;
    }
    /* gentle separation — bubbles never overlap (3 passes resolve chains fast).
       Wall-aware: a bubble pinned at a wall lets its partner take the whole push,
       and pairs stacked at the same wall (nowhere to spread sideways) jostle apart
       vertically instead of tangling forever */
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < run.bubbles.length; i++) {
        for (let j = i + 1; j < run.bubbles.length; j++) {
          const a = run.bubbles[i], c = run.bubbles[j];
          if (a.popping || c.popping) continue;
          const dx = (c.baseX + tbSway(c, run)) - (a.baseX + tbSway(a, run));
          const dy = c.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const min = a.r + c.r + 6;
          if (d >= min || Math.abs(dy) >= min) continue;
          const need = min - d, ma = a.r + 4, mc = c.r + 4;
          /* sideways push only when both bubbles have room in the push directions */
          const roomX = dx > 0
            ? a.baseX - need / 2 >= ma && c.baseX + need / 2 <= W - mc
            : a.baseX + need / 2 <= W - mc && c.baseX - need / 2 >= ma;
          if (Math.abs(dx) > need * 0.3 && roomX) {
            const nx = dx / d, push = need / 2;
            a.baseX -= nx * push;
            c.baseX += nx * push;
          } else {
            /* stacked or wall-blocked: jostle apart vertically — gently (capped), so
               bubbles are never shoved down into the bottom edge */
            const lift = Math.min(need / 2, 20);
            if (a.y <= c.y) { a.y -= lift; c.y += lift; } else { c.y -= lift; a.y += lift; }
          }
        }
      }
    }
    /* final x = base + sway, kept inside the walls */
    for (const b of run.bubbles) {
      const m = b.r + 4;
      b.baseX = Math.min(Math.max(m, b.baseX), Math.max(m, W - m));
      b.x = Math.min(Math.max(m, b.baseX + tbSway(b, run)), Math.max(m, W - m));
    }
    let lost = 0;
    run.bubbles = run.bubbles.filter(b => { if (b.dead) lost++; return !b.dead; });
    /* v84: restock the sky instantly — a blasted bubble is replaced by the next
       letter's bubble drifting in, so the rain is continuous (never an empty field) */
    for (let i = 0; i < lost; i++) run.bubbles.push(tbRefillBubble());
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
  tbUpdateSpeed();                   /* v83: score milestones speed the fall up */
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
  tbFb(praise + "  +" + (10 + bonus) + " ⭐  +" + TB_COIN_CATCH + " 🪙");
  tbSay(praise + "! That's " + run.target.ch + (word ? " — " + run.target.ch + " for " + word : "") + "!");
  tbHud();
  run.tIndex++;
  /* v83: every blast banks +5 coins — 10,000 ends the game in glory */
  const reachedGoal = tbGiveCoins(TB_COIN_CATCH);
  const runRef = run;
  if (reachedGoal) {
    later(() => { if (tbRun === runRef) tbCoinFinale(); }, 750);
  } else if (run.tIndex >= run.targets.length) {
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
    const shake = b.shakeT > 0 ? Math.sin(b.shakeT * 42) * 6 * (b.shakeT / 0.5) : 0;
    const scale = b.popping ? 1 + (1 - b.popT / 0.22) * 0.35 : 1;
    ctx.save();
    ctx.translate(b.x + shake, b.y);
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
      /* v87: bubbles keep their sky entry; anything stranded below a shrunken field
         re-enters from the top — nothing ever rests along the bottom edge */
      b.baseX = Math.min(Math.max(b.r + 4, b.baseX), Math.max(b.r + 4, w - b.r - 4));
      b.x = b.baseX;
      if (b.y - b.r > h + 8) b.y = -b.r - 10 - Math.random() * 90;
    }
  }
}

function tbPlayVisible() {
  const p = $("tb-play");
  const a = document.querySelector(".screen.active");
  return !!p && !p.hidden && !!a && a.id === "screen-touch-blast";
}

/* ---------------- immersive fullscreen (Fullscreen API, graceful fallback) ----------------
   v82 — same arcade contract as Catch the Correct Alphabet: entering happens on the
   PLAY click (a real user gesture) or the HUD ⛶ button. If the browser refuses or
   doesn't support it, the game simply keeps filling the viewport via the fixed arcade
   shell — never a dead end. The win view never auto-exits fullscreen. */
function tbIsFs() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function tbRequestFullscreen() {
  if (tbIsFs()) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;                       /* unsupported → viewport-fill layout stays */
  try {
    const p = req.call(el);
    if (p && typeof p.catch === "function") p.catch(() => {});   /* denied → keep playing */
  } catch (e) { /* ignore */ }
}
function tbExitFs() {
  if (!tbIsFs()) return;
  const ex = document.exitFullscreen || document.webkitExitFullscreen;
  if (!ex) return;
  try {
    const p = ex.call(document);
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (e) { /* ignore */ }
}
function tbToggleFullscreen() {
  ensureAudio(); tbSnd(sndPop);
  if (tbIsFs()) tbExitFs(); else tbRequestFullscreen();
}
/* Exit the game: leave fullscreen only when the player chooses to leave. */
function tbExitGame() {
  ensureAudio(); tbSnd(sndPop);
  tbExitFs();
  goBack();
}
function tbPaintFsBtn() {
  const b = $("tb-fs-btn");
  if (!b) return;
  const on = tbIsFs();
  b.classList.toggle("on", on);
  b.setAttribute("aria-label", on ? "Exit fullscreen" : "Enter fullscreen");
}

function tbBind() {
  if (tbBound) return;
  tbBound = true;
  const field = $("tb-field");
  const hit = (e) => {
    const run = tbRun;
    if (!run || run.done || tbPaused || !run.ready || run.waiting || !tbPlayVisible()) return;
    /* v82: taps on the floating HUD / pause-card buttons never blast bubbles */
    if (e.target && e.target.closest && e.target.closest(".tb-hud button, .tb-pause-overlay button")) return;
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
  /* keep the ⛶ button in sync with real fullscreen state (both vendor events) */
  document.addEventListener("fullscreenchange", tbPaintFsBtn);
  document.addEventListener("webkitfullscreenchange", tbPaintFsBtn);
  /* auto-pause when the tab is hidden — bubbles keep floating unattended otherwise */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && tbRun && !tbRun.done && !tbPaused && tbPlayVisible()) tbSetPauseUI(true);
  });
}
