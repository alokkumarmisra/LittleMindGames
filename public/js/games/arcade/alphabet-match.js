/* 34-alphabet-match.js — Alphabet Match: uppercase ↔ lowercase matching puzzle
   game hosted on the More Games page. Load order matters: classic (non-module)
   scripts share one global scope. */
/* ============================================================
   ALPHABET MATCH — UPPERCASE & LOWERCASE  (v74 — GAME 03)
   A matching-puzzle board: BIG letters on the left, little
   letters on the right. The child connects each pair — by
   tapping (select a big letter, then its little friend) or by
   dragging a big card onto its little friend. Correct pair →
   both cards glow, a connection line draws itself between
   them, stars fly, voice says "A matches a!". Wrong → gentle
   shake + soft boop + voice hint; points never deducted.
   Optional memory twist (little letters hide after a look),
   3 difficulty modes, 6 letter-band levels, 4 visual themes
   (cards / train / garden / puzzle). Genuinely different from
   Catch the Correct Alphabet (falling letters) and Touch &
   Blast (bubbles): this is a pair-matching puzzle with DOM
   cards, connection lines and drag-and-drop.
   NOT part of the GAMES registry: no category card, serial or
   hub stars; progress lives in its own storage key.
   ============================================================ */

MUSIC_FOR_MODE["alphabet-match"] = "letters";

const AM_MODES = {
  easy:      { label: "Easy",      emoji: "🐢", ages: "Ages 3–4", perRound: 3,  fixedOrder: true,  hint: true  },
  medium:    { label: "Medium",    emoji: "🐥", ages: "Ages 4–5", perRound: 6,  fixedOrder: false, hint: false },
  challenge: { label: "Challenge", emoji: "🦉", ages: "Ages 5–7", perRound: 12, fixedOrder: false, hint: false },
};
const AM_LEVELS = [
  { label: "A–E", letters: "ABCDE"   },
  { label: "F–J", letters: "FGHIJ"   },
  { label: "K–O", letters: "KLMNO"   },
  { label: "P–T", letters: "PQRST"   },
  { label: "U–Z", letters: "UVWXYZ"  },
  { label: "A–Z", letters: null      },   /* level 6: all 26 letters */
];
const AM_THEMES = [
  { id: "auto",   emoji: "🎲", label: "Auto" },
  { id: "cards",  emoji: "🃏", label: "Cards",  wins: 0 },
  { id: "train",  emoji: "🚂", label: "Train",  wins: 1 },
  { id: "garden", emoji: "🌸", label: "Garden", wins: 3 },
  { id: "puzzle", emoji: "🧩", label: "Puzzle", wins: 5 },
];
const AM_PRAISE = ["Amazing!", "Excellent!", "Great job!", "Wonderful matching!", "That's correct!", "You are doing amazing!", "Fantastic!"];
const AM_COLORS = ["#E8457F", "#F4693B", "#E8871E", "#3FB95C", "#0FA3A3", "#2E9BDD", "#8B5CF6", "#C2478F"];
const AM_WORDS = {
  A: "Apple", B: "Ball", C: "Cat", D: "Dog", E: "Elephant", F: "Fish", G: "Goat", H: "Hat",
  I: "Ice cream", J: "Jelly", K: "Kite", L: "Lion", M: "Moon", N: "Nest", O: "Orange",
  P: "Penguin", Q: "Queen", R: "Rainbow", S: "Sun", T: "Tree", U: "Umbrella", V: "Violin",
  W: "Watermelon", X: "Xylophone", Y: "Yo-yo", Z: "Zebra",
};
const AM_STORE_KEY = "littlemindgames-alphabet-match-v1";
const AM_STUDY_MS = 3000;

let amMode = "easy";
let amLevel = 1;
let amTheme = "auto";
let amMethod = "tap";            /* "tap" | "drag" */
let amMemory = false;
let amStore = {
  best: { easy: 0, medium: 0, challenge: 0 },
  unlockedLevel: 1, wins: 0, themes: ["cards"],
  opts: { sfx: true, voice: true, words: true, calm: false },
};
let amRun = null;
let amPaused = false;
let amBound = false;
let amLastOops = 0;
let amDrag = null;               /* live drag: { pair, el, id, sx, sy, moved, hover } */
let amFbToken = 0;

/* ---------------- persistence ---------------- */
function amLoad() {
  try {
    const raw = localStorage.getItem(AM_STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.best && typeof d.best === "object") {
          for (const m of Object.keys(AM_MODES)) amStore.best[m] = Math.max(0, Math.floor(Number(d.best[m]) || 0));
        }
        amStore.unlockedLevel = Math.min(6, Math.max(1, Math.floor(Number(d.unlockedLevel) || 1)));
        amStore.wins = Math.max(0, Math.floor(Number(d.wins) || 0));
        if (Array.isArray(d.themes)) {
          const loaded = d.themes.filter(t => AM_THEMES.some(x => x.id === t && x.id !== "auto"));
          amStore.themes = loaded.includes("cards") ? loaded : ["cards"].concat(loaded);
        }
        if (AM_MODES[d.mode]) amMode = d.mode;
        if (d.level >= 1 && d.level <= amStore.unlockedLevel) amLevel = d.level;
        if (d.theme === "auto" || AM_THEMES.some(x => x.id === d.theme)) amTheme = d.theme;
        if (d.method === "tap" || d.method === "drag") amMethod = d.method;
        amMemory = d.memory === true;
        if (d.opts && typeof d.opts === "object") {
          for (const k of Object.keys(amStore.opts)) amStore.opts[k] = d.opts[k] !== false;
        }
      }
    } else if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      amStore.opts.calm = true;   /* fresh install + OS asks for calm → honour it */
    }
  } catch (e) { /* fresh start */ }
  amSave();
}
function amSave() {
  try {
    localStorage.setItem(AM_STORE_KEY, JSON.stringify({
      best: amStore.best, unlockedLevel: amStore.unlockedLevel, wins: amStore.wins,
      themes: amStore.themes, mode: amMode, level: amLevel, theme: amTheme,
      method: amMethod, memory: amMemory, opts: amStore.opts,
    }));
  } catch (e) { /* storage blocked — game still works */ }
}
function amCalm() { return amStore.opts.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function amSnd(fn) { if (amStore.opts.sfx) fn(); }
function amSay(text) { if (amStore.opts.voice) speak(text); }

/* ---------------- views ---------------- */
function amShowView(name) {
  const menu = $("am-menu"), play = $("am-play"), win = $("am-win");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  const chip = $("am-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose your setup";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else chip.textContent = AM_MODES[amMode].emoji + " " + AM_MODES[amMode].label + " · Lv " + amLevel;
  }
  const scr = $("screen-alphabet-match");
  if (scr) scr.classList.toggle("calm", amCalm());
  if (name !== "play") amPaused = false;
}

/* ---------------- entry points ---------------- */
function startAlphabetMatch() {
  ensureAudio(); amSnd(sndPop);
  amLoad();
  amRun = null;
  amDrag = null;
  amPaused = false;
  amPaintMenu();
  amShowView("menu");
  mode = "alphabet-match";
  show("screen-alphabet-match");
}

function amBegin() {
  ensureAudio(); amSnd(sndPop);
  amStartRun();
}

function amPlayAgain() { ensureAudio(); amSnd(sndPop); amStartRun(); }

function amNextLevel() {
  if (amLevel >= 6) return;
  ensureAudio(); amSnd(sndPop);
  amLevel = Math.min(amLevel + 1, amStore.unlockedLevel);
  amSave();
  amStartRun();
}

function amRestart() {
  if (!amRun) return;
  ensureAudio(); amSnd(sndPop);
  amSetPauseUI(false);
  amStartRun();
}

function amTogglePause() {
  if (!amRun || amRun.done) return;
  amPaused = !amPaused;
  amSetPauseUI(amPaused);
  if (amPaused) amSnd(sndFlip); else amSnd(sndPop);
}
function amSetPauseUI(paused) {
  amPaused = paused;
  const ov = $("am-pause-overlay");
  if (ov) ov.hidden = !paused;
  const btn = $("am-pause-btn");
  if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
}

function amShowHow() {
  ensureAudio(); amSnd(sndPop);
  const el = $("am-how");
  if (el) el.hidden = false;
  amSay("Touch a big letter, then touch its little friend to match them. You can also drag the big letter onto its little friend!");
}
function amHideHow() {
  amSnd(sndFlip);
  const el = $("am-how");
  if (el) el.hidden = true;
}

/* ---------------- menu pickers ---------------- */
function amPickMode(m) {
  if (!AM_MODES[m]) return;
  amSnd(sndFlip);
  amMode = m;
  amSave();
  amPaintMenu();
}
function amPickLevel(n) {
  if (n < 1 || n > 6 || n > amStore.unlockedLevel) return;
  amSnd(sndFlip);
  amLevel = n;
  amSave();
  amPaintMenu();
}
function amPickTheme(id) {
  if (id !== "auto" && !amStore.themes.includes(id)) return;
  amSnd(sndFlip);
  amTheme = id;
  amSave();
  amPaintMenu();
}
function amPickMethod(m) {
  if (m !== "tap" && m !== "drag") return;
  amSnd(sndFlip);
  amMethod = m;
  amSave();
  amPaintMenu();
}
function amToggleMemory() {
  amMemory = !amMemory;
  amSnd(sndFlip);
  amSave();
  amPaintMenu();
}
function amToggleOpt(key) {
  if (!(key in amStore.opts)) return;
  amStore.opts[key] = !amStore.opts[key];
  amSnd(sndFlip);
  amSave();
  amPaintToggles();
  amShowView(currentAmView());
  const scr = $("screen-alphabet-match");
  if (scr) scr.classList.toggle("calm", amCalm());
}
function amToggleMusic() {
  toggleMusicBtn();       /* shared hub music state (musicOn + gain + saveProgress) */
  amPaintToggles();
}
function currentAmView() {
  const menu = $("am-menu"), win = $("am-win");
  if (menu && !menu.hidden) return "menu";
  if (win && !win.hidden) return "win";
  return "play";
}
function amPaintToggles() {
  const set = (id, on, label) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) el.innerHTML = label;
  };
  set("am-tgl-music", musicOn, "🎵 Music");
  set("am-tgl-fx", amStore.opts.sfx, "🔊 Sounds");
  set("am-tgl-voice", amStore.opts.voice, "🗣 Voice");
  set("am-tgl-words", amStore.opts.words, "📖 Words");
  set("am-tgl-calm", amCalm(), "🌙 Calm");
}
function amPaintMenu() {
  for (const m of Object.keys(AM_MODES)) {
    const el = $("am-mode-" + m);
    if (el) el.classList.toggle("on", amMode === m);
  }
  const lv = $("am-levels");
  if (lv) {
    lv.innerHTML = AM_LEVELS.map((L, i) => {
      const n = i + 1;
      const locked = n > amStore.unlockedLevel;
      return '<button type="button" class="am-lv' + (n === amLevel ? " on" : "") + (locked ? " locked" : "") + '"' +
        ' onclick="amPickLevel(' + n + ')"' + (locked ? " disabled" : "") + '><b>' + n + "</b><span>" + L.label + "</span></button>";
    }).join("");
  }
  const th = $("am-themes");
  if (th) {
    th.innerHTML = AM_THEMES.map(t => {
      const locked = t.id !== "auto" && !amStore.themes.includes(t.id);
      return '<button type="button" class="am-th' + (amTheme === t.id ? " on" : "") + (locked ? " locked" : "") + '"' +
        ' onclick="amPickTheme(\'' + t.id + '\')"' + (locked ? " disabled" : "") + ">" +
        t.emoji + " " + t.label + (locked ? " 🔒" : "") + "</button>";
    }).join("");
  }
  const mt = $("am-method-tap"), md = $("am-method-drag"), mm = $("am-memory");
  if (mt) { mt.classList.toggle("on", amMethod === "tap"); mt.setAttribute("aria-pressed", amMethod === "tap" ? "true" : "false"); }
  if (md) { md.classList.toggle("on", amMethod === "drag"); md.setAttribute("aria-pressed", amMethod === "drag" ? "true" : "false"); }
  if (mm) { mm.classList.toggle("on", amMemory); mm.setAttribute("aria-pressed", amMemory ? "true" : "false"); }
  const b = $("am-best");
  if (b) {
    const v = amStore.best[amMode] || 0;
    b.hidden = v <= 0;
    b.textContent = v > 0 ? "🏆 Best (" + AM_MODES[amMode].label + "): " + v : "";
  }
  amPaintToggles();
}

/* ---------------- round lifecycle ---------------- */
function amBuildRounds() {
  let letters;
  if (amLevel === 6) letters = shuffle(ALPHABET.slice());
  else letters = AM_LEVELS[amLevel - 1].letters.split("");
  const per = AM_MODES[amMode].perRound;
  const rounds = [];
  for (let i = 0; i < letters.length; i += per) rounds.push(letters.slice(i, i + per));
  return rounds;
}

function amStartRun() {
  const themes = amStore.themes.length ? amStore.themes : ["cards"];
  const theme = amTheme === "auto" ? pick(themes) : amTheme;
  amRun = {
    mode: amMode, level: amLevel, theme,
    method: amMethod, memory: amMemory,
    rounds: amBuildRounds(), roundIdx: 0,
    pairs: [], matched: 0,
    score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0,
    selected: null, ready: false, waiting: false, done: false,
  };
  amSetPauseUI(false);
  amShowView("play");
  amBind();
  amStartRound();
}

function amStartRound() {
  const run = amRun;
  if (!run || run.done) return;
  run.pairs = [];
  run.matched = 0;
  run.selected = null;
  run.ready = false;
  run.waiting = false;
  amRenderBoard();
  amUpdateHud();
  const multi = run.rounds.length > 1 ? "Round " + (run.roundIdx + 1) + " of " + run.rounds.length + " — " : "";
  if (run.memory) {
    const study = $("am-study");
    if (study) study.hidden = false;
    amSetInstr("👀 Look carefully! Remember where the little letters are!");
    amSay("Look carefully! The little letters will hide soon.");
    const runRef = run;
    later(() => {
      if (amRun !== runRef || runRef.done) return;
      const st = $("am-study");
      if (st) st.hidden = true;
      runRef.ready = true;
      const cards = document.querySelectorAll("#am-col-l .am-card");
      cards.forEach(el => el.classList.add("covered"));
      amSetInstr("Tap a big letter, then tap where its little friend hides!");
      amSay("Now find the matching letters!");
    }, AM_STUDY_MS);
  } else {
    run.ready = true;
    amSetInstr(multi + "Match the letters! Touch a BIG letter, then its little friend.");
    amSay("Find the matching letters!");
    amHintNext();
  }
}

function amNextRound() {
  const run = amRun;
  if (!run || run.done) return;
  run.roundIdx++;
  if (run.roundIdx >= run.rounds.length) { amFinish(); return; }
  amStartRound();
}

function amFinish() {
  const run = amRun;
  if (!run || run.done) return;
  run.done = true;
  run.ready = false;
  run.score += 20;   /* level completion bonus */
  const total = run.correct + run.wrong;
  const acc = total ? Math.round((run.correct / total) * 100) : 100;
  const starN = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;   /* never zero — no failure screens */
  const isNewBest = run.score > (amStore.best[run.mode] || 0);
  if (isNewBest) amStore.best[run.mode] = run.score;
  amStore.wins++;
  const unlockMsg = [];
  if (run.level < 6 && amStore.unlockedLevel < run.level + 1) {
    amStore.unlockedLevel = run.level + 1;
    unlockMsg.push("⏫ Level " + (run.level + 1) + " unlocked!");
  }
  for (const t of AM_THEMES) {
    if (t.id !== "auto" && t.wins > 0 && amStore.wins >= t.wins && !amStore.themes.includes(t.id)) {
      amStore.themes.push(t.id);
      unlockMsg.push(t.emoji + " New theme unlocked: " + t.label + "!");
    }
  }
  amSave();
  amSnd(sndFanfare);
  burstConfetti(amCalm() ? 60 : 150);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("am-win-score", run.score);
  set("am-win-best", amStore.best[run.mode]);
  set("am-win-acc", acc + "%");
  set("am-win-pairs", run.correct);
  set("am-win-wrong", run.wrong);
  set("am-win-stars", "✨ " + run.correct);
  set("am-win-bonus", "+20");
  set("am-win-stars-big", "★".repeat(starN) + "☆".repeat(3 - starN));
  const nb = $("am-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const ul = $("am-win-unlock");
  if (ul) { ul.hidden = unlockMsg.length === 0; ul.textContent = unlockMsg.join("  "); }
  const ad = $("am-win-alldone");
  if (ad) ad.hidden = run.level !== 6;
  const nl = $("am-next-level-btn");
  if (nl) nl.hidden = run.level >= 6;
  amShowView("win");
  const runRef = run;
  later(() => { if (amRun === runRef) amSay("Fantastic! You matched all the letters!"); }, 500);
}

/* ---------------- board rendering ---------------- */
function amRenderBoard() {
  const run = amRun;
  if (!run) return;
  const round = run.rounds[run.roundIdx];
  const colU = $("am-col-u"), colL = $("am-col-l");
  if (!colU || !colL) return;
  colU.innerHTML = "";
  colL.innerHTML = "";
  const uOrder = round.slice();
  if (run.mode === "challenge") shuffle(uOrder);
  const lOrder = run.mode === "easy" ? round.slice() : shuffle(round.slice());
  const pairBy = {};
  run.pairs = uOrder.map((ch, i) => {
    const p = { ch, lower: ch.toLowerCase(), uEl: null, lEl: null, matched: false, color: AM_COLORS[i % AM_COLORS.length], wasCovered: false };
    pairBy[ch] = p;
    return p;
  });
  const mk = (ch, lower, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "am-card " + (lower ? "am-card-l" : "am-card-u");
    b.dataset.ch = ch;
    b.style.setProperty("--cc", AM_COLORS[(lower ? (i * 3 + 2) : i) % AM_COLORS.length]);
    b.setAttribute("aria-label", lower ? "little " + ch.toLowerCase() : "Capital " + ch);
    b.innerHTML = '<span class="am-face">' + (lower ? ch.toLowerCase() : ch) + "</span>" +
      (lower ? '<span class="am-cover" aria-hidden="true"></span>' : "");
    return b;
  };
  uOrder.forEach((ch, i) => { const el = mk(ch, false, i); pairBy[ch].uEl = el; colU.appendChild(el); });
  lOrder.forEach((ch, i) => { const el = mk(ch, true, i); pairBy[ch].lEl = el; colL.appendChild(el); });
  const board = $("am-board");
  if (board) board.className = "am-board am-theme-" + run.theme + " am-method-" + run.method;
  amLayoutBoard();
}

function amPairOf(el) {
  const run = amRun;
  if (!run || !el) return null;
  return run.pairs.find(p => p.uEl === el || p.lEl === el) || null;
}

function amLayoutBoard() {
  const run = amRun;
  if (!run) return;
  const n = run.pairs.length;
  const cols = n > 6 ? 2 : 1;
  const rows = Math.ceil(n / cols);
  const colU = $("am-col-u"), colL = $("am-col-l");
  const fs = rows <= 3 ? "clamp(34px, 12vh, 68px)" : rows <= 6 ? "clamp(26px, 9vh, 50px)" : "clamp(20px, 7vh, 38px)";
  for (const c of [colU, colL]) {
    if (!c) continue;
    c.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
    c.style.fontSize = fs;
  }
  amSizeLinks();
  amRedrawLinks();
}

function amUpdateHud() {
  const run = amRun;
  if (!run) return;
  const s = $("am-score");
  if (s) { s.textContent = run.score; const chip = s.parentElement; if (chip) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); } }
  const p = $("am-progress");
  if (p) p.textContent = run.matched + " / " + run.pairs.length;
  const lc = $("am-level-chip");
  if (lc) lc.textContent = "Lv " + run.level + " · " + AM_LEVELS[run.level - 1].label;
  const st = $("am-stars");
  if (st) st.textContent = "✨ " + run.correct;
  const stk = $("am-streak");
  if (stk) { stk.hidden = run.streak < 2; stk.textContent = "🔥 ×" + run.streak; }
}

function amSetInstr(text) {
  const el = $("am-instr");
  if (el) el.textContent = text;
}
function amBaseInstr() {
  const run = amRun;
  if (!run) return "";
  if (run.memory && run.ready) return "Tap a big letter, then tap where its little friend hides!";
  return "Match the letters! Touch a BIG letter, then its little friend.";
}
function amFb(msg) {
  const el = $("am-fb");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  const token = ++amFbToken;
  const runRef = amRun;
  later(() => { if (token === amFbToken && amRun === runRef) el.classList.remove("show"); }, 1700);
}

/* ---------------- matching logic ---------------- */
function amClearHints() {
  document.querySelectorAll("#am-board .hintpulse, #am-board .hintglow").forEach(el => el.classList.remove("hintpulse", "hintglow"));
}

function amHintNext() {
  const run = amRun;
  if (!run || !AM_MODES[run.mode].hint || run.selected || run.done || !run.ready) return;
  const p = run.pairs.find(x => !x.matched);
  if (!p) return;
  if (p.lEl && p.lEl.classList.contains("covered")) return;   /* memory mode: never reveal a hidden card */
  amClearHints();
  if (p.uEl) p.uEl.classList.add("hintglow");
  if (p.lEl) p.lEl.classList.add("hintglow");
  const runRef = run;
  later(() => {
    if (amRun === runRef && !runRef.selected && p.uEl && !p.matched) {
      if (p.uEl) p.uEl.classList.remove("hintglow");
      if (p.lEl) p.lEl.classList.remove("hintglow");
    }
  }, 2200);
}

function amTapUpper(pair) {
  const run = amRun;
  if (!run || run.done || run.waiting || !run.ready || amPaused || !pair || pair.matched) return;
  if (run.selected === pair) {
    /* touching the selected card again: hear the letter once more */
    if (pair.uEl) pair.uEl.classList.remove("selected");
    amClearHints();
    run.selected = null;
    amSay("Capital " + pair.ch);
    amSetInstr(amBaseInstr());
    return;
  }
  amClearHints();
  if (run.selected && run.selected.uEl) run.selected.uEl.classList.remove("selected");
  run.selected = pair;
  if (pair.uEl) pair.uEl.classList.add("selected");
  amSnd(sndFlip);
  amSay("Capital " + pair.ch + ". Can you find little " + pair.lower + "?");
  amSetInstr("Can you find little " + pair.lower + "?");
  if (AM_MODES[run.mode].hint && pair.lEl && !pair.lEl.classList.contains("covered")) pair.lEl.classList.add("hintpulse");
}

function amTapLower(pair) {
  const run = amRun;
  if (!run || run.done || run.waiting || !run.ready || amPaused || !pair || pair.matched) return;
  const el = pair.lEl;
  if (!el) return;
  if (run.memory && el.classList.contains("covered")) {
    /* memory reveal */
    el.classList.remove("covered");
    el.classList.remove("flip");
    void el.offsetWidth;
    el.classList.add("flip");
    amSnd(sndFlip);
    if (!run.selected) {
      amSay("Little " + pair.lower);
      const runRef = run;
      pair.wasCovered = true;
      later(() => {
        if (amRun === runRef && !pair.matched && pair.lEl && !pair.lEl.classList.contains("covered")) pair.lEl.classList.add("covered");
        pair.wasCovered = false;
      }, 1200);
      return;
    }
    pair.wasCovered = true;
    amTryMatch(run.selected, pair);
    return;
  }
  if (run.selected) {
    amTryMatch(run.selected, pair);
  } else {
    amSay("Little " + pair.lower);   /* free exploration: hear the letter, no penalty */
  }
}

function amTryMatch(up, lp) {
  const run = amRun;
  if (!run || run.done || run.waiting || !run.ready || amPaused) return;
  if (!up || !lp || up.matched || lp.matched) return;
  if (up === lp) {
    /* ---- correct pair ---- */
    run.correct++;
    run.streak++;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const bonus = Math.min(15, 5 * (run.streak - 1));
    run.score += 10 + bonus;
    up.matched = true;
    lp.matched = true;
    run.matched++;
    for (const pr of [up, lp]) {
      if (pr.uEl) { pr.uEl.classList.remove("selected", "hintpulse", "hintglow"); pr.uEl.classList.add("matched"); pr.uEl.style.setProperty("--cc", pr.color); }
      if (pr.lEl) { pr.lEl.classList.remove("selected", "hintpulse", "hintglow", "covered"); pr.lEl.classList.add("matched"); pr.lEl.style.setProperty("--cc", pr.color); }
    }
    amDrawLink(up, true);
    const mid = amPairMid(up);
    if (mid) {
      const fr = $("am-board-wrap");
      if (fr) {
        const frRect = fr.getBoundingClientRect();
        burstSparkles(frRect.left + mid.x, frRect.top + mid.y, amCalm() ? 6 : 14);
        flyStar(frRect.left + mid.x, frRect.top + mid.y);
      }
    }
    amSnd(sndYay);
    const praise = pick(AM_PRAISE);
    const word = amStore.opts.words ? AM_WORDS[up.ch] : null;
    amSay(praise + " " + up.ch + " matches " + up.lower + (word ? " — " + up.ch + " for " + word + "!" : "!"));
    amFb(praise + "  +" + (10 + bonus) + " ⭐");
    run.selected = null;
    amUpdateHud();
    if (run.matched >= run.pairs.length) {
      run.waiting = true;
      const runRef = run;
      later(() => { if (amRun === runRef && !runRef.done) amNextRound(); }, 1250);
    } else {
      amHintNext();
    }
  } else {
    /* ---- wrong pair: gentle feedback only ---- */
    run.wrong++;
    run.streak = 0;
    amSnd(sndBoop);
    if (lp.lEl) {
      lp.lEl.classList.remove("shake");
      void lp.lEl.offsetWidth;
      lp.lEl.classList.add("shake");
      const el = lp.lEl;
      const runRef = run;
      later(() => { if (amRun === runRef && el) el.classList.remove("shake"); }, 650);
    }
    if (run.memory && lp.wasCovered && lp.lEl) {
      const el = lp.lEl;
      const runRef = run;
      later(() => { if (amRun === runRef && el && !el.classList.contains("matched")) el.classList.add("covered"); lp.wasCovered = false; }, 800);
    } else {
      lp.wasCovered = false;
    }
    const now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (now - amLastOops > 1400) {
      amLastOops = now;
      amSay("Oops! That's little " + lp.lower + ". Can you find little " + up.lower + "?");
    }
    amFb("Almost! Look for little " + up.lower + " 💜");
    amUpdateHud();
  }
}

function amPairMid(pair) {
  if (!pair.uEl || !pair.lEl) return null;
  const a = amCardCenter(pair.uEl), b = amCardCenter(pair.lEl);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/* ---------------- connection lines (SVG) ---------------- */
function amCardCenter(el) {
  const board = $("am-board");
  const r = el.getBoundingClientRect();
  const br = board.getBoundingClientRect();
  return { x: r.left - br.left + r.width / 2, y: r.top - br.top + r.height / 2 };
}

function amSizeLinks() {
  const board = $("am-board"), svg = $("am-links");
  if (!board || !svg) return;
  const w = board.scrollWidth || 1, h = board.scrollHeight || 1;
  svg.setAttribute("width", w);
  svg.setAttribute("height", h);
  svg.setAttribute("viewBox", "0 0 " + w + " " + h);
}

function amDrawLink(pair, animate) {
  const svg = $("am-links");
  if (!svg || !pair.uEl || !pair.lEl) return;
  const a = amCardCenter(pair.uEl), b = amCardCenter(pair.lEl);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const mx = (a.x + b.x) / 2;
  path.setAttribute("d", "M " + a.x.toFixed(1) + " " + a.y.toFixed(1) + " C " + mx.toFixed(1) + " " + a.y.toFixed(1) + ", " + mx.toFixed(1) + " " + b.y.toFixed(1) + ", " + b.x.toFixed(1) + " " + b.y.toFixed(1));
  path.setAttribute("class", "am-link");
  path.style.stroke = pair.color;
  svg.appendChild(path);
  pair.lineEl = path;
  if (animate && !amCalm() && path.getTotalLength) {
    const L = path.getTotalLength();
    if (L) {
      path.style.strokeDasharray = String(L);
      path.style.strokeDashoffset = String(L);
      path.getBoundingClientRect();
      path.style.transition = "stroke-dashoffset .5s ease";
      path.style.strokeDashoffset = "0";
    }
  }
}

function amRedrawLinks() {
  const run = amRun;
  const svg = $("am-links");
  if (!svg) return;
  svg.innerHTML = "";
  if (!run) return;
  for (const p of run.pairs) {
    if (p.matched) {
      amDrawLink(p, false);
      if (p.lineEl) p.lineEl.classList.add("locked");
    }
  }
}

/* ---------------- input (pointer events, delegated) ---------------- */
function amBind() {
  if (amBound) return;
  amBound = true;
  const board = $("am-board");
  if (board) {
    board.addEventListener("pointerdown", amOnDown);
    board.addEventListener("pointermove", amOnMove);
    board.addEventListener("pointerup", amOnUp);
    board.addEventListener("pointercancel", amOnCancel);
  }
  window.addEventListener("resize", amOnResize);
  document.addEventListener("visibilitychange", amOnVisibility);
}

function amOnDown(e) {
  const run = amRun;
  if (!run || run.done || run.waiting || !run.ready || amPaused) return;
  const uEl = e.target.closest ? e.target.closest(".am-card-u") : null;
  const lEl = e.target.closest ? e.target.closest(".am-card-l") : null;
  if (uEl) {
    const pair = amPairOf(uEl);
    if (!pair || pair.matched) return;
    if (run.method === "drag" && !run.memory) {
      amDrag = { pair, el: uEl, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, hover: null, runRef: run };
      try { uEl.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    } else {
      amTapUpper(pair);   /* tap method (and memory mode): selecting happens on press */
    }
  } else if (lEl) {
    const pair = amPairOf(lEl);
    if (!pair || pair.matched) return;
    amTapLower(pair);
  }
}

function amOnMove(e) {
  if (!amDrag || e.pointerId !== amDrag.id) return;
  if (amDrag.runRef !== amRun) { amOnCancel(); return; }   /* board was rebuilt mid-drag */
  const dx = e.clientX - amDrag.sx, dy = e.clientY - amDrag.sy;
  if (!amDrag.moved && Math.hypot(dx, dy) > 8) {
    amDrag.moved = true;
    amDrag.el.classList.add("dragging");
    amSnd(sndFlip);
  }
  if (amDrag.moved) {
    amDrag.el.style.transform = "translate(" + dx + "px, " + dy + "px) scale(1.08)";
    const t = document.elementFromPoint(e.clientX, e.clientY);
    const lEl = t && t.closest ? t.closest(".am-card-l") : null;
    if (amDrag.hover && amDrag.hover !== lEl) amDrag.hover.classList.remove("drop-hover");
    if (lEl && !lEl.classList.contains("matched")) {
      lEl.classList.add("drop-hover");
      amDrag.hover = lEl;
    } else {
      amDrag.hover = null;
    }
  }
}

function amOnUp(e) {
  if (!amDrag || e.pointerId !== amDrag.id) return;
  const d = amDrag;
  amDrag = null;
  try { d.el.releasePointerCapture(d.id); } catch (err) { /* ignore */ }
  if (d.runRef !== amRun) {   /* board was rebuilt mid-drag — drop the stale card */
    d.el.classList.remove("dragging");
    if (d.hover) d.hover.classList.remove("drop-hover");
    return;
  }
  /* hit-test BEFORE dropping the .dragging class so the dragged card
     (pointer-events:none while dragging) doesn't mask the target */
  const t = d.moved ? document.elementFromPoint(e.clientX, e.clientY) : null;
  const lEl = t && t.closest ? t.closest(".am-card-l") : null;
  if (d.hover) d.hover.classList.remove("drop-hover");
  d.el.classList.remove("dragging");
  d.el.style.transform = "";
  if (d.moved) {
    if (lEl) {
      const lp = amPairOf(lEl);
      if (lp && !lp.matched) { amTryMatch(d.pair, lp); return; }
    }
    /* dropped on nothing — the card glides back home on its own */
  } else {
    amTapUpper(d.pair);
  }
}

function amOnCancel() {
  if (!amDrag) return;
  const d = amDrag;
  amDrag = null;
  if (d.hover) d.hover.classList.remove("drop-hover");
  d.el.classList.remove("dragging");
  d.el.style.transform = "";
}

let amResizeRaf = 0;
function amOnResize() {
  if (amResizeRaf) return;
  amResizeRaf = requestAnimationFrame(() => {
    amResizeRaf = 0;
    const scr = document.querySelector(".screen.active");
    if (scr && scr.id === "screen-alphabet-match" && amRun && !amRun.done) {
      amSizeLinks();
      amRedrawLinks();
    }
  });
}

function amOnVisibility() {
  const scr = document.querySelector(".screen.active");
  if (scr && scr.id === "screen-alphabet-match" && amRun && !amRun.done && document.hidden && !amPaused) {
    amSetPauseUI(true);
  }
}