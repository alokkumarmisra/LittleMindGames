/* 35-alphabet-train.js — Alphabet Train: Complete the Letter Journey.
   Sequencing puzzle game hosted on the More Games page. Load order matters:
   classic (non-module) scripts share one global scope. */
/* ============================================================
   ALPHABET TRAIN — COMPLETE THE LETTER JOURNEY  (v75 — GAME 04)
   A cartoon train rides the tracks; some compartments are
   EMPTY. The child finds the missing letters and places them:
   drag a letter block into the empty compartment, or tap the
   block and then tap the compartment. Correct → the letter
   snaps in, the compartment lights up, the whistle toots and
   the train chuffs on to the next station. Wrong → gentle
   shake + soft boop + encouragement; points are never
   deducted. Variation "Arrange the Train": compartments ride
   mixed up — swap them into A→Z order. Station levels ask
   "which letter comes next / before?". 3 difficulty modes,
   8 progressive levels (A–E … A–Z Express, Random, Next &
   Prev), optional lowercase letters. Genuinely different from
   Catch the Correct Alphabet (falling letters), Touch & Blast
   (bubbles) and Alphabet Match (pair matching): this is a
   sequencing / fill-the-gap train puzzle.
   NOT part of the GAMES registry: no category card, serial or
   hub stars; progress lives in its own storage key.
   ============================================================ */

MUSIC_FOR_MODE["alphabet-train"] = "letters";

const ATRN_MODES = {
  easy:      { label: "Easy",      emoji: "🐢", ages: "Ages 3–4", gapMin: 1, gapMax: 1, choices: 3, autoHint: true,  gatedHint: 0, note: "1 missing · 3 choices · hints on" },
  medium:    { label: "Medium",    emoji: "🐥", ages: "Ages 4–5", gapMin: 2, gapMax: 3, choices: 4, autoHint: false, gatedHint: 0, note: "2–3 missing · 4 choices" },
  challenge: { label: "Challenge", emoji: "🦉", ages: "Ages 5–7", gapMin: 3, gapMax: 5, choices: 5, autoHint: false, gatedHint: 2, note: "3–5 missing · 5 choices · rare hints" },
};
const ATRN_LEVELS = [
  { label: "A–E",    letters: "ABCDE"   },
  { label: "F–J",    letters: "FGHIJ"   },
  { label: "K–O",    letters: "KLMNO"   },
  { label: "P–T",    letters: "PQRST"   },
  { label: "U–Z",    letters: "UVWXYZ"  },
  { label: "A–Z",    letters: null      },   /* level 6: the full Alphabet Express journey */
  { label: "Random", letters: "random"  },   /* level 7: random windows, random missing letters */
  { label: "Next+Prev", letters: "np"   },   /* level 8: station challenges — what comes next / before? */
];
const ATRN_PRAISE = ["Wonderful!", "Excellent!", "Great job!", "Amazing!", "Superstar!", "Well done!", "You did it!"];
const ATRN_OOPS = ["Almost! Try again!", "Not that one — you can do it!", "Keep going! Look at the letters around it!", "So close! Try another letter!"];
const ATRN_COLORS = ["#E8457F", "#F4693B", "#E8871E", "#3FB95C", "#0FA3A3", "#2E9BDD", "#8B5CF6", "#C2478F"];
const ATRN_WORDS = {
  A: "Apple", B: "Ball", C: "Cat", D: "Dog", E: "Elephant", F: "Fish", G: "Goat", H: "Hat",
  I: "Ice cream", J: "Jelly", K: "Kite", L: "Lion", M: "Moon", N: "Nest", O: "Orange",
  P: "Penguin", Q: "Queen", R: "Rainbow", S: "Sun", T: "Tree", U: "Umbrella", V: "Violin",
  W: "Watermelon", X: "Xylophone", Y: "Yo-yo", Z: "Zebra",
};
const ATRN_STORE_KEY = "littlemindgames-alphabet-train-v1";
const ATRN_HINT_MS = 6000;      /* easy-mode idle time before an automatic hint */
const ATRN_DEPART_MS = 950;     /* train departure animation before the next puzzle */

let atrnMode = "easy";
let atrnLevel = 1;
let atrnArrange = false;        /* variation B: swap mixed compartments into order */
let atrnLower = false;          /* optional lowercase letter recognition */
let atrnStore = {
  best: { easy: 0, medium: 0, challenge: 0 },
  unlockedLevel: 1, wins: 0,
  opts: { sfx: true, voice: true, words: true, calm: false },
};
let atrnRun = null;
let atrnPaused = false;
let atrnBound = false;
let atrnLastOops = 0;
let atrnDrag = null;            /* live drag: { kind, el, id, sx, sy, moved, hover, runRef, ... } */
let atrnFbToken = 0;
let atrnHintToken = 0;

/* ---------------- persistence ---------------- */
function atrnLoad() {
  try {
    const raw = localStorage.getItem(ATRN_STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.best && typeof d.best === "object") {
          for (const m of Object.keys(ATRN_MODES)) atrnStore.best[m] = Math.max(0, Math.floor(Number(d.best[m]) || 0));
        }
        atrnStore.unlockedLevel = Math.min(8, Math.max(1, Math.floor(Number(d.unlockedLevel) || 1)));
        atrnStore.wins = Math.max(0, Math.floor(Number(d.wins) || 0));
        if (ATRN_MODES[d.mode]) atrnMode = d.mode;
        if (d.level >= 1 && d.level <= atrnStore.unlockedLevel) atrnLevel = d.level;
        atrnArrange = d.arrange === true;
        atrnLower = d.lower === true;
        if (d.opts && typeof d.opts === "object") {
          for (const k of Object.keys(atrnStore.opts)) atrnStore.opts[k] = d.opts[k] !== false;
        }
      }
    } else if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      atrnStore.opts.calm = true;   /* fresh install + OS asks for calm → honour it */
    }
  } catch (e) { /* fresh start */ }
  atrnSave();
}
function atrnSave() {
  try {
    localStorage.setItem(ATRN_STORE_KEY, JSON.stringify({
      best: atrnStore.best, unlockedLevel: atrnStore.unlockedLevel, wins: atrnStore.wins,
      mode: atrnMode, level: atrnLevel, arrange: atrnArrange, lower: atrnLower, opts: atrnStore.opts,
    }));
  } catch (e) { /* storage blocked — game still works */ }
}
function atrnCalm() { return atrnStore.opts.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function atrnSnd(fn) { if (atrnStore.opts.sfx) fn(); }
function atrnSay(text) { if (atrnStore.opts.voice) speak(text); }
function atrnShow(ch) { return atrnLower ? ch.toLowerCase() : ch; }

/* ---------------- synthesized train sounds (Web Audio, no files) ---------------- */
function atrnWhistle() {
  /* happy two-note train whistle: bright chord with a gentle lift */
  tone(659, 0, 0.42, "triangle", 0.13);
  tone(831, 0.02, 0.4, "triangle", 0.11);
  tone(988, 0.16, 0.34, "triangle", 0.1);
  tone(1319, 0.16, 0.3, "sine", 0.05);
}
function atrnChuff() {
  /* chugga-chugga: short low bursts + a little wheel rattle */
  for (let i = 0; i < 4; i++) {
    tone(126 - i * 9, i * 0.13, 0.08, "square", 0.06);
    tone(2100 + i * 90, i * 0.13 + 0.03, 0.025, "square", 0.02);
  }
}

/* ---------------- views ---------------- */
function atrnShowView(name) {
  const menu = $("at-menu"), play = $("at-play"), win = $("at-win");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  const chip = $("at-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose your setup";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else chip.textContent = ATRN_MODES[atrnMode].emoji + " " + ATRN_MODES[atrnMode].label + " · Lv " + atrnLevel;
  }
  const scr = $("screen-alphabet-train");
  if (scr) scr.classList.toggle("calm", atrnCalm());
  if (name !== "play") atrnPaused = false;
}

/* ---------------- entry points ---------------- */
function startAlphabetTrain() {
  ensureAudio(); atrnSnd(sndPop);
  atrnLoad();
  atrnRun = null;
  atrnDrag = null;
  atrnPaused = false;
  atrnPaintMenu();
  atrnShowView("menu");
  mode = "alphabet-train";
  show("screen-alphabet-train");
}

function atrnBegin() {
  ensureAudio(); atrnSnd(sndPop);
  atrnStartRun();
}

function atrnPlayAgain() { ensureAudio(); atrnSnd(sndPop); atrnStartRun(); }

function atrnNextLevel() {
  if (atrnLevel >= 8) return;
  ensureAudio(); atrnSnd(sndPop);
  atrnLevel = Math.min(atrnLevel + 1, atrnStore.unlockedLevel);
  atrnSave();
  atrnStartRun();
}

function atrnRestart() {
  if (!atrnRun) return;
  ensureAudio(); atrnSnd(sndPop);
  atrnSetPauseUI(false);
  atrnStartRun();
}

function atrnTogglePause() {
  if (!atrnRun || atrnRun.done) return;
  atrnPaused = !atrnPaused;
  atrnSetPauseUI(atrnPaused);
  if (atrnPaused) atrnSnd(sndFlip); else atrnSnd(sndPop);
}
function atrnSetPauseUI(paused) {
  atrnPaused = paused;
  const ov = $("at-pause-overlay");
  if (ov) ov.hidden = !paused;
  const btn = $("at-pause-btn");
  if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
}

function atrnShowHow() {
  ensureAudio(); atrnSnd(sndPop);
  const el = $("at-how");
  if (el) el.hidden = false;
  atrnSay("Welcome aboard the Alphabet Express! Some train compartments are empty. Drag the letter block into the empty compartment, or touch the block and then touch the compartment. Find the missing letters to complete the journey!");
}
function atrnHideHow() {
  atrnSnd(sndFlip);
  const el = $("at-how");
  if (el) el.hidden = true;
}

/* ---------------- menu pickers ---------------- */
function atrnPickMode(m) {
  if (!ATRN_MODES[m]) return;
  atrnSnd(sndFlip);
  atrnMode = m;
  atrnSave();
  atrnPaintMenu();
}
function atrnPickLevel(n) {
  if (n < 1 || n > 8 || n > atrnStore.unlockedLevel) return;
  atrnSnd(sndFlip);
  atrnLevel = n;
  atrnSave();
  atrnPaintMenu();
}
function atrnToggleArrange() {
  if (atrnLevel === 8) return;   /* station questions have no compartments to arrange */
  atrnArrange = !atrnArrange;
  atrnSnd(sndFlip);
  atrnSave();
  atrnPaintMenu();
}
function atrnToggleLower() {
  atrnLower = !atrnLower;
  atrnSnd(sndFlip);
  atrnSave();
  atrnPaintMenu();
}
function atrnToggleOpt(key) {
  if (!(key in atrnStore.opts)) return;
  atrnStore.opts[key] = !atrnStore.opts[key];
  atrnSnd(sndFlip);
  atrnSave();
  atrnPaintToggles();
  atrnShowView(currentAtrnView());
  const scr = $("screen-alphabet-train");
  if (scr) scr.classList.toggle("calm", atrnCalm());
}
function atrnToggleMusic() {
  toggleMusicBtn();       /* shared hub music state (musicOn + gain + saveProgress) */
  atrnPaintToggles();
}
function currentAtrnView() {
  const menu = $("at-menu"), win = $("at-win");
  if (menu && !menu.hidden) return "menu";
  if (win && !win.hidden) return "win";
  return "play";
}
function atrnPaintToggles() {
  const set = (id, on, label) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) el.innerHTML = label;
  };
  set("at-tgl-music", musicOn, "🎵 Music");
  set("at-tgl-fx", atrnStore.opts.sfx, "🔊 Sounds");
  set("at-tgl-voice", atrnStore.opts.voice, "🗣 Voice");
  set("at-tgl-words", atrnStore.opts.words, "📖 Words");
  set("at-tgl-calm", atrnCalm(), "🌙 Calm");
}
function atrnPaintMenu() {
  for (const m of Object.keys(ATRN_MODES)) {
    const el = $("at-mode-" + m);
    if (el) el.classList.toggle("on", atrnMode === m);
  }
  const lv = $("at-levels");
  if (lv) {
    lv.innerHTML = ATRN_LEVELS.map((L, i) => {
      const n = i + 1;
      const locked = n > atrnStore.unlockedLevel;
      return '<button type="button" class="at-lv' + (n === atrnLevel ? " on" : "") + (locked ? " locked" : "") + '"' +
        ' onclick="atrnPickLevel(' + n + ')"' + (locked ? " disabled" : "") + '><b>' + n + "</b><span>" + L.label + "</span></button>";
    }).join("");
  }
  const ar = $("at-arrange"), lo = $("at-lower");
  const arrangeUsable = atrnLevel !== 8;
  if (ar) {
    ar.classList.toggle("on", atrnArrange && arrangeUsable);
    ar.classList.toggle("locked", !arrangeUsable);
    ar.disabled = !arrangeUsable;
    ar.setAttribute("aria-pressed", atrnArrange && arrangeUsable ? "true" : "false");
  }
  if (lo) {
    lo.classList.toggle("on", atrnLower);
    lo.setAttribute("aria-pressed", atrnLower ? "true" : "false");
  }
  const b = $("at-best");
  if (b) {
    const v = atrnStore.best[atrnMode] || 0;
    b.hidden = v <= 0;
    b.textContent = v > 0 ? "🏆 Best (" + ATRN_MODES[atrnMode].label + "): " + v : "";
  }
  atrnPaintToggles();
}

/* ---------------- puzzle generation ---------------- */
/* Every puzzle is a contiguous slice of the alphabet. "Fill" puzzles blank
   1–N compartments; "arrange" puzzles ride the whole slice mixed up; station
   puzzles (level 8) ask for the letter after/before a short run. Guarantees:
   no duplicate answers (distinct slice positions), no impossible puzzles
   (at least 2 letters stay visible), choices always cover every answer. */
function atrnRandInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

function atrnSliceLetters(level, mode) {
  /* returns the list of puzzles for this level+mode; each puzzle:
     { kind: "fill"|"arrange"|"station", slice: [letters], gapIdx: [indices],
       type: "next"|"prev" (station), q: string } */
  const M = ATRN_MODES[mode];
  const puzzles = [];
  const gapCount = (maxLen) => {
    const g = atrnRandInt(M.gapMin, M.gapMax);
    return Math.max(1, Math.min(g, maxLen - 2));   /* keep >= 2 visible letters */
  };
  const pickGaps = (len) => {
    const n = gapCount(len);
    const idx = [];
    while (idx.length < n) {
      const k = atrnRandInt(0, len - 1);
      if (!idx.includes(k)) idx.push(k);
    }
    idx.sort((a, b) => a - b);
    return idx;
  };
  if (level <= 5) {
    const slice = ATRN_LEVELS[level - 1].letters.split("");
    puzzles.push({ kind: atrnArrange ? "arrange" : "fill", slice, gapIdx: pickGaps(slice.length), type: null });
  } else if (level === 6) {
    /* Alphabet Express: split A–Z into journey chunks sized by mode */
    const chunks = mode === "easy" ? 6 : mode === "medium" ? 5 : 4;
    const per = Math.floor(26 / chunks), extra = 26 % chunks;
    let pos = 0;
    for (let c = 0; c < chunks; c++) {
      const len = per + (c < extra ? 1 : 0);
      const slice = ALPHABET.slice(pos, pos + len);
      pos += len;
      puzzles.push({ kind: atrnArrange ? "arrange" : "fill", slice, gapIdx: pickGaps(len), type: null });
    }
  } else if (level === 7) {
    /* Random missing letters: 3 random windows of the alphabet */
    const winSize = mode === "easy" ? 5 : mode === "medium" ? 6 : 7;
    for (let p = 0; p < 3; p++) {
      const start = atrnRandInt(0, 26 - winSize);
      const slice = ALPHABET.slice(start, start + winSize);
      puzzles.push({ kind: atrnArrange ? "arrange" : "fill", slice, gapIdx: pickGaps(winSize), type: null });
    }
  } else {
    /* Level 8 — station challenges: which letter comes next / before? */
    for (let p = 0; p < 6; p++) {
      const type = Math.random() < 0.5 ? "next" : "prev";
      let slice, gapIdx, q;
      if (type === "next") {
        const s = atrnRandInt(0, 21);              /* run s..s+3, answer s+4 */
        slice = ALPHABET.slice(s, s + 4);
        gapIdx = [4];                               /* gap sits after the run */
        q = "Which letter comes after " + slice[slice.length - 1] + "?";
        puzzles.push({ kind: "station", slice, gapIdx, type, q });
      } else {
        const s = atrnRandInt(1, 22);              /* run s..s+3, answer s-1 */
        slice = ALPHABET.slice(s, s + 4);
        gapIdx = [-1];                              /* gap sits before the run */
        q = "Which letter comes before " + slice[0] + "?";
        puzzles.push({ kind: "station", slice, gapIdx, type, q });
      }
    }
  }
  return puzzles;
}

/* answer letter for a gap slot (works for fill, station and virtual slices) */
function atrnAnswerOf(puzzle, gapIdx) {
  const first = ALPHABET.indexOf(puzzle.slice[0]);
  if (gapIdx === -1) return first > 0 ? ALPHABET[first - 1] : null;   /* station "prev" */
  if (gapIdx < puzzle.slice.length) return puzzle.slice[gapIdx];      /* fill puzzle */
  const last = ALPHABET.indexOf(puzzle.slice[puzzle.slice.length - 1]);
  return last < 25 ? ALPHABET[last + 1] : null;                       /* station "next" */
}

function atrnBuildBlocks(puzzle) {
  /* correct answers + distractors, shuffled; never duplicates an answer */
  const M = ATRN_MODES[atrnMode];
  const answers = puzzle.gapIdx.map(g => atrnAnswerOf(puzzle, g)).filter(Boolean);
  const inSlice = new Set(puzzle.slice);
  const pool = ALPHABET.filter(ch => !inSlice.has(ch) && !answers.includes(ch));
  /* easy: prefer near-miss neighbours of the answers (more educational);
     medium/challenge: any letters outside the slice */
  let distract = [];
  if (atrnMode === "easy") {
    const near = [];
    for (const a of answers) {
      const i = ALPHABET.indexOf(a);
      for (const j of [i - 1, i + 1]) if (j >= 0 && j < 26 && !inSlice.has(ALPHABET[j]) && !answers.includes(ALPHABET[j])) near.push(ALPHABET[j]);
    }
    shuffle(near);
    distract = near.slice(0, M.choices - answers.length);
  }
  if (distract.length < M.choices - answers.length) {
    shuffle(pool);
    for (const ch of pool) {
      if (distract.length >= M.choices - answers.length) break;
      if (!distract.includes(ch)) distract.push(ch);
    }
  }
  const blocks = shuffle(answers.concat(distract).slice(0, M.choices));
  return blocks.map((ch, i) => ({ ch, used: false, el: null, color: ATRN_COLORS[i % ATRN_COLORS.length] }));
}

/* "C comes after B and before D" — the positional learning phrase.
   Pass ch = null for hint lines that point without naming. */
function atrnPosParts(idx, full) {
  const parts = [];
  if (idx > 0) parts.push("comes after " + atrnShow(full[idx - 1]));
  if (idx < full.length - 1) parts.push("comes before " + atrnShow(full[idx + 1]));
  return parts;
}
function atrnPosPhrase(ch, idx, full) {
  const parts = atrnPosParts(idx, full);
  return (ch !== null ? atrnShow(ch) + " " : "") + parts.join(" and ") + "!";
}
function atrnRelPhrase(ch, idx, full) { return atrnPosPhrase(ch, idx, full); }

/* the full virtual slice for a station gap slot (gap may sit outside the run) */
function atrnFullFor(puzzle, slotI, answer) {
  if (puzzle.kind !== "station") return puzzle.slice;
  return slotI === -1 ? [answer].concat(puzzle.slice) : puzzle.slice.concat([answer]);
}
function atrnIdxFor(puzzle, slotI) { return slotI === -1 ? 0 : slotI; }

/* ---------------- run lifecycle ---------------- */
function atrnStartRun() {
  atrnHintToken++;
  atrnRun = {
    mode: atrnMode, level: atrnLevel,
    puzzles: atrnSliceLetters(atrnLevel, atrnMode), pIdx: 0,
    puzzle: null, slots: [], blocks: [],
    gapsTotal: 0, gapsFilled: 0, inPlace: 0,
    score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, wrongsInPuzzle: 0,
    selected: null,          /* selected block (fill) */
    selComp: -1,             /* selected compartment index (arrange) */
    ready: false, waiting: false, done: false,
  };
  atrnSetPauseUI(false);
  atrnShowView("play");
  atrnBind();
  atrnStartPuzzle();
}

function atrnStartPuzzle() {
  const run = atrnRun;
  if (!run || run.done) return;
  const pz = run.puzzles[run.pIdx];
  run.puzzle = pz;
  run.selected = null;
  run.selComp = -1;
  run.ready = false;
  run.waiting = false;
  run.wrongsInPuzzle = 0;
  run.gapsFilled = 0;
  /* build slots */
  if (pz.kind === "arrange") {
    run.slots = pz.slice.map((ch, i) => ({ ch, i, locked: false, el: null }));
    /* shuffle — never start already solved */
    do { shuffle(run.slots); } while (run.slots.every((s, i) => s.ch === pz.slice[i]));
    run.slots.forEach((s, k) => { s.i = k; });
    run.inPlace = 0;
    run.gapsTotal = pz.slice.length;
  } else {
    run.slots = pz.slice.map((ch, i) => ({ ch: pz.gapIdx.includes(i) ? null : ch, i, locked: !pz.gapIdx.includes(i), el: null }));
    if (pz.kind === "station") {
      /* station puzzles have a virtual leading/trailing gap slot */
      const extra = pz.gapIdx[0] === -1
        ? { ch: null, i: -1, locked: false, el: null }
        : { ch: null, i: pz.slice.length, locked: false, el: null };
      run.slots = pz.gapIdx[0] === -1 ? [extra].concat(run.slots) : run.slots.concat([extra]);
    }
    run.gapsTotal = pz.gapIdx.length;
    run.blocks = atrnBuildBlocks(pz);
  }
  atrnRenderTrain();
  atrnRenderBlocks();
  atrnUpdateHud();
  atrnUpdateHintBtn();
  const multi = run.puzzles.length > 1 ? "Station " + (run.pIdx + 1) + " of " + run.puzzles.length + " — " : "";
  if (pz.kind === "arrange") {
    atrnSetInstr("🔀 Swap the compartments to put the letters in order!");
    atrnSay(multi + "The train compartments are mixed up! Swap them into ABC order!");
  } else if (pz.kind === "station") {
    atrnSetInstr("🚉 " + pz.q);
    atrnSay(pz.q);
  } else {
    atrnSetInstr("🚂 Find the missing letters!");
    atrnSay(multi + (run.pIdx === 0 && run.level <= 8 ? "Welcome aboard the Alphabet Express! " : "") + "Find the missing letters!");
  }
  atrnResetHintTimer();
  run.ready = true;
}

function atrnNextPuzzle() {
  const run = atrnRun;
  if (!run || run.done) return;
  run.pIdx++;
  if (run.pIdx >= run.puzzles.length) { atrnFinish(); return; }
  atrnStartPuzzle();
}

function atrnFinish() {
  const run = atrnRun;
  if (!run || run.done) return;
  run.done = true;
  run.ready = false;
  atrnHintToken++;
  run.score += 20;   /* level completion bonus */
  const total = run.correct + run.wrong;
  const acc = total ? Math.round((run.correct / total) * 100) : 100;
  const starN = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;   /* never zero — no failure screens */
  const isNewBest = run.score > (atrnStore.best[run.mode] || 0);
  if (isNewBest) atrnStore.best[run.mode] = run.score;
  atrnStore.wins++;
  let unlockMsg = "";
  if (run.level < 8 && atrnStore.unlockedLevel < run.level + 1) {
    atrnStore.unlockedLevel = run.level + 1;
    unlockMsg = "⏫ Level " + (run.level + 1) + " unlocked!";
  }
  atrnSave();
  atrnSnd(sndFanfare);
  atrnWhistle();
  burstConfetti(atrnCalm() ? 60 : 150);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("at-win-score", run.score);
  set("at-win-best", atrnStore.best[run.mode]);
  set("at-win-acc", acc + "%");
  set("at-win-correct", run.correct);
  set("at-win-wrong", run.wrong);
  set("at-win-stars", "✨ " + run.correct);
  set("at-win-bonus", "+20");
  set("at-win-stars-big", "★".repeat(starN) + "☆".repeat(3 - starN));
  const nb = $("at-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const ul = $("at-win-unlock");
  if (ul) { ul.hidden = !unlockMsg; ul.textContent = unlockMsg; }
  const ad = $("at-win-alldone");
  if (ad) ad.hidden = run.level !== 8;
  const nl = $("at-next-level-btn");
  if (nl) nl.hidden = run.level >= 8;
  atrnRenderWinTrain(run);
  atrnShowView("win");
  const runRef = run;
  later(() => { if (atrnRun === runRef) atrnSay("Congratulations! You completed the alphabet train!"); }, 500);
}

/* ---------------- train rendering ---------------- */
function atrnRenderTrain() {
  const run = atrnRun;
  if (!run) return;
  const train = $("at-train");
  if (!train) return;
  train.innerHTML = "";
  train.className = "at-train-row" + (run.puzzle && run.puzzle.kind === "arrange" ? " at-arrange" : "");
  /* locomotive */
  const loco = document.createElement("div");
  loco.className = "at-loco";
  loco.setAttribute("aria-hidden", "true");
  loco.innerHTML = '<span class="at-smoke"><i></i><i></i><i></i></span>' +
    '<span class="at-loco-top"><span class="at-chimney"></span><span class="at-cab"></span></span>' +
    '<span class="at-loco-body"><span class="at-loco-face">😊</span></span>' +
    '<span class="at-wheels"><span class="at-wheel"></span><span class="at-wheel"></span></span>';
  train.appendChild(loco);
  /* compartments */
  run.slots.forEach((slot, k) => {
    const d = document.createElement("div");
    d.className = "at-comp" + (slot.ch === null ? " empty" : "") + (slot.locked ? " locked" : "");
    d.dataset.i = String(k);
    d.style.setProperty("--cc", ATRN_COLORS[k % ATRN_COLORS.length]);
    d.setAttribute("role", "button");
    d.setAttribute("aria-label", slot.ch === null ? "Empty compartment " + (k + 1) : "Compartment " + (k + 1) + ": letter " + slot.ch);
    d.innerHTML = '<span class="at-box"><b class="at-letter"></b><span class="at-ghost" aria-hidden="true">?</span></span>' +
      '<span class="at-wheels" aria-hidden="true"><span class="at-wheel"></span><span class="at-wheel"></span></span>';
    atrnPaintSlot(d, slot);
    slot.el = d;
    train.appendChild(d);
  });
  /* the next train rolls in from the right (skip on the first puzzle / calm) */
  if (run.pIdx > 0 && !atrnCalm()) {
    train.classList.remove("arrive"); void train.offsetWidth; train.classList.add("arrive");
  }
}

function atrnPaintSlot(el, slot) {
  const letter = el.querySelector(".at-letter");
  if (letter) letter.textContent = slot.ch === null ? "" : atrnShow(slot.ch);
  el.classList.toggle("empty", slot.ch === null);
  el.classList.toggle("locked", slot.locked);
  el.classList.toggle("filled", slot.ch !== null);
}

function atrnRenderBlocks() {
  const run = atrnRun;
  const wrap = $("at-blocks");
  const label = $("at-blocks-label");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (label) label.hidden = run.puzzle.kind === "arrange";
  if (run.puzzle.kind === "arrange") return;
  run.blocks.forEach((b, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "at-block";
    btn.dataset.ch = b.ch;
    btn.style.setProperty("--cc", b.color);
    btn.setAttribute("aria-label", "Letter block " + atrnShow(b.ch));
    btn.textContent = atrnShow(b.ch);
    b.el = btn;
    wrap.appendChild(btn);
  });
}

function atrnUpdateHud() {
  const run = atrnRun;
  if (!run) return;
  const s = $("at-score");
  if (s) { s.textContent = run.score; const chip = s.parentElement; if (chip) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); } }
  const p = $("at-progress");
  if (p) {
    if (run.puzzle && run.puzzle.kind === "arrange") p.textContent = run.inPlace + " / " + run.gapsTotal + " in place";
    else p.textContent = run.gapsFilled + " / " + run.gapsTotal + " filled";
  }
  const lc = $("at-level-chip");
  if (lc) lc.textContent = "Lv " + run.level + " · " + ATRN_LEVELS[run.level - 1].label;
  const st = $("at-stars");
  if (st) st.textContent = "✨ " + run.correct;
  const stk = $("at-streak");
  if (stk) { stk.hidden = run.streak < 2; stk.textContent = "🔥 ×" + run.streak; }
  const stn = $("at-station");
  if (stn) {
    stn.hidden = run.puzzles.length <= 1;
    stn.textContent = "🚉 " + (run.pIdx + 1) + " / " + run.puzzles.length;
  }
}

function atrnSetInstr(text) {
  const el = $("at-instr");
  if (el) el.textContent = text;
}
function atrnFb(msg) {
  const el = $("at-fb");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  const token = ++atrnFbToken;
  const runRef = atrnRun;
  later(() => { if (token === atrnFbToken && atrnRun === runRef) el.classList.remove("show"); }, 1700);
}

/* win screen: the completed train as a final achievement */
function atrnRenderWinTrain(run) {
  const el = $("at-win-train");
  if (!el) return;
  el.innerHTML = "";
  let letters;
  if (run.level === 6) letters = ALPHABET.slice();
  else if (run.level === 7) { const s = atrnRandInt(0, 20); letters = ALPHABET.slice(s, s + 6); }
  else if (run.level === 8) letters = ALPHABET.slice(0, 8);
  else letters = ATRN_LEVELS[run.level - 1].letters.split("");
  for (const ch of letters) {
    const w = document.createElement("span");
    w.className = "at-win-car";
    w.style.setProperty("--cc", ATRN_COLORS[ALPHABET.indexOf(ch) % ATRN_COLORS.length]);
    w.textContent = atrnShow(ch);
    el.appendChild(w);
  }
}

/* ---------------- hints ---------------- */
function atrnClearHints() {
  document.querySelectorAll("#at-train .hintglow, #at-blocks .hintglow").forEach(el => el.classList.remove("hintglow"));
}

function atrnResetHintTimer() {
  atrnHintToken++;
  const run = atrnRun;
  const M = ATRN_MODES[atrnMode];
  if (!run || run.done || !M.autoHint || atrnPaused) return;
  const token = atrnHintToken;
  later(() => {
    if (token !== atrnHintToken || atrnRun !== run || run.done || atrnPaused || !run.ready) return;
    atrnDoHint(true);
  }, ATRN_HINT_MS);
}

function atrnDoHint(auto) {
  const run = atrnRun;
  if (!run || run.done || run.waiting || !run.ready || atrnPaused) return;
  atrnClearHints();
  if (run.puzzle.kind === "arrange") {
    /* glow the first compartment that is out of place */
    const k = run.slots.findIndex((s, i) => s.ch !== run.puzzle.slice[i]);
    if (k < 0 || !run.slots[k].el) return;
    run.slots[k].el.classList.add("hintglow");
    atrnSay("Hint! This compartment needs the letter " + atrnShow(run.puzzle.slice[k]) + "!");
    const runRef = run;
    later(() => { if (atrnRun === runRef) atrnClearHints(); }, 2600);
    return;
  }
  const k = run.slots.findIndex(s => s.ch === null);
  if (k < 0) return;
  const slot = run.slots[k];
  const answer = atrnAnswerOf(run.puzzle, slot.i);
  if (slot.el) slot.el.classList.add("hintglow");
  const b = run.blocks.find(x => x.ch === answer && !x.used);
  if (b && b.el) b.el.classList.add("hintglow");
  const full = atrnFullFor(run.puzzle, slot.i, answer);
  const idx = atrnIdxFor(run.puzzle, slot.i);
  if (auto) atrnSay("Psst… the missing letter is " + atrnShow(answer) + "! " + atrnRelPhrase(answer, idx, full));
  else atrnSay("Hint! Look for the letter that " + atrnPosParts(idx, full).join(" and ") + "!");
  const runRef = run;
  later(() => { if (atrnRun === runRef) atrnClearHints(); }, 2600);
}

function atrnUpdateHintBtn() {
  const run = atrnRun;
  const btn = $("at-hint-btn");
  if (!btn) return;
  const M = ATRN_MODES[atrnMode];
  const gated = M.gatedHint > 0 && run && run.wrongsInPuzzle < M.gatedHint;
  btn.disabled = gated;
  btn.classList.toggle("locked", gated);
  btn.title = gated ? "Hint unlocks after " + M.gatedHint + " tries" : "Give a hint";
}

/* ---------------- placement / swap logic ---------------- */
function atrnSelectBlock(b) {
  const run = atrnRun;
  if (!run || run.done || run.waiting || !run.ready || atrnPaused || !b || b.used) return;
  atrnClearHints();
  if (run.selected === b) {
    b.el.classList.remove("selected");
    run.selected = null;
    atrnSay("Letter " + atrnShow(b.ch));
    atrnSetInstr("🚂 Find the missing letters!");
    return;
  }
  if (run.selected && run.selected.el) run.selected.el.classList.remove("selected");
  run.selected = b;
  b.el.classList.add("selected");
  atrnSnd(sndFlip);
  atrnSay("Letter " + atrnShow(b.ch) + ". Now touch the empty compartment!");
  atrnSetInstr("Now touch the empty compartment for letter " + atrnShow(b.ch) + "!");
}

function atrnTapComp(k) {
  const run = atrnRun;
  if (!run || run.done || run.waiting || !run.ready || atrnPaused) return;
  const slot = run.slots[k];
  if (!slot) return;
  if (run.puzzle.kind === "arrange") {
    if (run.selComp === k) {   /* tap again: put it down */
      slot.el.classList.remove("sel");
      run.selComp = -1;
      atrnSay("Letter " + atrnShow(slot.ch));
      return;
    }
    if (run.selComp >= 0) { atrnSwap(run.selComp, k); return; }
    slot.el.classList.add("sel");
    run.selComp = k;
    atrnSnd(sndFlip);
    atrnSay("Letter " + atrnShow(slot.ch) + ". Now touch the compartment where it should go!");
    return;
  }
  /* fill / station */
  if (slot.ch !== null) {
    /* locked compartment: hear the letter (learning, never mutating) */
    const word = atrnStore.opts.words ? ATRN_WORDS[slot.ch] : null;
    atrnSay(atrnShow(slot.ch) + (word ? " for " + word : ""));
    return;
  }
  if (run.selected) atrnPlace(run.selected, slot);
  else atrnSay("This compartment is empty. Pick a letter block below!");
}

function atrnPlace(b, slot) {
  const run = atrnRun;
  if (!run || run.done || run.waiting || !run.ready || atrnPaused || !b || b.used) return;
  if (!slot || slot.ch !== null || slot.locked) return;
  const answer = atrnAnswerOf(run.puzzle, slot.i);
  if (b.ch === answer) {
    /* ---- correct placement ---- */
    b.used = true;
    if (b.el) { b.el.classList.remove("selected"); b.el.classList.add("used"); }
    slot.ch = b.ch;
    slot.locked = true;
    if (slot.el) {
      atrnPaintSlot(slot.el, slot);
      slot.el.classList.remove("pop"); void slot.el.offsetWidth; slot.el.classList.add("pop", "lit");
    }
    run.correct++;
    run.streak++;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const bonus = Math.min(15, 5 * (run.streak - 1));
    run.score += 10 + bonus;
    run.gapsFilled++;
    atrnSnd(sndMatch);
    const runRef = run;
    later(() => { if (atrnRun === runRef && !runRef.done) atrnSnd(atrnWhistle); }, 140);
    if (slot.el) {
      const r = slot.el.getBoundingClientRect();
      burstSparkles(r.left + r.width / 2, r.top + r.height / 2, atrnCalm() ? 6 : 14);
      flyStar(r.left + r.width / 2, r.top + r.height / 2);
    }
    const praise = pick(ATRN_PRAISE);
    const full = atrnFullFor(run.puzzle, slot.i, answer);
    const idx = atrnIdxFor(run.puzzle, slot.i);
    const word = atrnStore.opts.words ? ATRN_WORDS[answer] : null;
    atrnSay(praise + " " + atrnRelPhrase(answer, idx, full) + (word ? " " + answer + " for " + word + "!" : ""));
    atrnFb(praise + "  +" + (10 + bonus) + " ⭐");
    run.selected = null;
    atrnResetHintTimer();
    atrnUpdateHud();
    if (run.gapsFilled >= run.gapsTotal) atrnPuzzleDone();
  } else {
    /* ---- wrong placement: gentle feedback only ---- */
    run.wrong++;
    run.wrongsInPuzzle++;
    run.streak = 0;
    atrnSnd(sndBoop);
    if (b.el) {
      b.el.classList.remove("selected", "shake"); void b.el.offsetWidth; b.el.classList.add("shake");
      later(() => { if (b.el) b.el.classList.remove("shake"); }, 650);
    }
    if (slot.el) {
      slot.el.classList.remove("shake"); void slot.el.offsetWidth; slot.el.classList.add("shake");
      later(() => { if (slot.el) slot.el.classList.remove("shake"); }, 650);
    }
    const now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (now - atrnLastOops > 1400) {
      atrnLastOops = now;
      atrnSay(pick(ATRN_OOPS));
    }
    atrnFb("Almost! Look at the letters around it 💜");
    run.selected = null;
    atrnUpdateHintBtn();
    atrnUpdateHud();
  }
}

function atrnSwap(i, j) {
  const run = atrnRun;
  if (!run || run.done || run.waiting || !run.ready || atrnPaused) return;
  if (run.puzzle.kind !== "arrange" || i === j || i < 0 || j < 0) return;
  const a = run.slots[i], b = run.slots[j];
  if (!a || !b || !a.el || !b.el) return;
  if (run.selComp >= 0 && run.slots[run.selComp] && run.slots[run.selComp].el) run.slots[run.selComp].el.classList.remove("sel");
  run.selComp = -1;
  const before = run.slots.map((s, k) => s.ch === run.puzzle.slice[k]);
  if (before[i] && before[j]) {
    /* both already in place — touch nothing (swapping them would BREAK two
       correct compartments; neutral means the board stays exactly as it was) */
    atrnSnd(sndFlip);
    atrnFb("Those are already in place! 💜");
    return;
  }
  const scoreBefore = run.score;
  /* swap contents */
  const tmp = a.ch; a.ch = b.ch; b.ch = tmp;
  atrnPaintSlot(a.el, a);
  atrnPaintSlot(b.el, b);
  [a.el, b.el].forEach(el => { el.classList.remove("swap-pop"); void el.offsetWidth; el.classList.add("swap-pop"); });
  const gained = run.slots.reduce((n, s, k) => n + (s.ch === run.puzzle.slice[k] && !before[k] ? 1 : 0), 0);
  if (gained > 0) {
    for (let g = 0; g < gained; g++) {
      run.correct++;
      run.streak++;
      run.bestStreak = Math.max(run.bestStreak, run.streak);
      run.score += 10 + Math.min(15, 5 * (run.streak - 1));
    }
    run.inPlace = run.slots.filter((s, k) => s.ch === run.puzzle.slice[k]).length;
    atrnSnd(sndMatch);
    const landedK = run.slots.map((s, k) => (s.ch === run.puzzle.slice[k] && !before[k]) ? k : -1).filter(k => k >= 0);
    const landedCh = run.slots[landedK[landedK.length - 1]].ch;
    const praise = pick(ATRN_PRAISE);
    atrnSay(praise + " The letter " + atrnShow(landedCh) + " is in place!");
    atrnFb(praise + "  +" + (run.score - scoreBefore) + " ⭐");
    const sparkSlot = run.slots[landedK[0]];
    if (sparkSlot && sparkSlot.el) {
      const r = sparkSlot.el.getBoundingClientRect();
      burstSparkles(r.left + r.width / 2, r.top + r.height / 2, atrnCalm() ? 5 : 10);
    }
    atrnResetHintTimer();
    atrnUpdateHud();
    if (run.inPlace >= run.puzzle.slice.length) atrnPuzzleDone();
  } else {
    run.wrong++;
    run.wrongsInPuzzle++;
    run.streak = 0;
    atrnSnd(sndBoop);
    const now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (now - atrnLastOops > 1400) {
      atrnLastOops = now;
      atrnSay(pick(ATRN_OOPS));
    }
    atrnFb("Not quite — swap them the other way! 💜");
    atrnUpdateHintBtn();
    atrnUpdateHud();
  }
}

function atrnPuzzleDone() {
  const run = atrnRun;
  if (!run || run.done || run.waiting) return;
  run.waiting = true;
  atrnHintToken++;
  atrnClearHints();
  atrnSnd(atrnWhistle);
  atrnChuff();
  const train = $("at-train");
  if (train && !atrnCalm()) {
    train.classList.remove("depart"); void train.offsetWidth; train.classList.add("depart");
  }
  const last = run.pIdx >= run.puzzles.length - 1;
  atrnSay(last ? "Wow! The journey is complete!" : "The train moves on! Next station!");
  const runRef = run;
  later(() => { if (atrnRun === runRef && !runRef.done) atrnNextPuzzle(); }, ATRN_DEPART_MS);
}

/* ---------------- input (pointer events, delegated) ---------------- */
function atrnBind() {
  if (atrnBound) return;
  atrnBound = true;
  const scene = $("at-scene");
  const blocks = $("at-blocks");
  if (scene) {
    scene.addEventListener("pointerdown", atrnOnDown);
    scene.addEventListener("pointermove", atrnOnMove);
    scene.addEventListener("pointerup", atrnOnUp);
    scene.addEventListener("pointercancel", atrnOnCancel);
  }
  if (blocks) {
    blocks.addEventListener("pointerdown", atrnOnDown);
    blocks.addEventListener("pointermove", atrnOnMove);
    blocks.addEventListener("pointerup", atrnOnUp);
    blocks.addEventListener("pointercancel", atrnOnCancel);
  }
  document.addEventListener("visibilitychange", atrnOnVisibility);
}

function atrnOnDown(e) {
  const run = atrnRun;
  if (!run || run.done || run.waiting || !run.ready || atrnPaused || atrnDrag) return;
  atrnResetHintTimer();
  const blockEl = e.target.closest ? e.target.closest(".at-block") : null;
  const compEl = e.target.closest ? e.target.closest(".at-comp") : null;
  if (blockEl && !blockEl.classList.contains("used") && run.puzzle.kind !== "arrange") {
    const b = run.blocks.find(x => x.el === blockEl);
    if (!b) return;
    atrnDrag = { kind: "block", b, el: blockEl, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, hover: null, runRef: run };
    try { blockEl.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    return;
  }
  if (compEl) {
    const k = Number(compEl.dataset.i);
    const slot = run.slots[k];
    if (!slot) return;
    if (run.puzzle.kind === "arrange") {
      atrnDrag = { kind: "comp", i: k, el: compEl, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, hover: null, runRef: run };
      try { compEl.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      return;
    }
    atrnTapComp(k);   /* fill / station: compartment taps resolve immediately */
  }
}

function atrnOnMove(e) {
  if (!atrnDrag || e.pointerId !== atrnDrag.id) return;
  if (atrnDrag.runRef !== atrnRun || atrnPaused) { atrnOnCancel(); return; }   /* board rebuilt / paused mid-drag */
  const dx = e.clientX - atrnDrag.sx, dy = e.clientY - atrnDrag.sy;
  if (!atrnDrag.moved && Math.hypot(dx, dy) > 8) {
    atrnDrag.moved = true;
    atrnDrag.el.classList.add("dragging");
    atrnSnd(sndFlip);
  }
  if (atrnDrag.moved) {
    atrnDrag.el.style.transform = "translate(" + dx + "px, " + dy + "px) scale(1.08)";
    const t = document.elementFromPoint(e.clientX, e.clientY);
    let target = null;
    if (atrnDrag.kind === "block") {
      const c = t && t.closest ? t.closest(".at-comp.empty") : null;
      if (c && !c.classList.contains("locked")) target = c;
    } else {
      const c = t && t.closest ? t.closest(".at-comp") : null;
      if (c && Number(c.dataset.i) !== atrnDrag.i) target = c;
    }
    if (atrnDrag.hover && atrnDrag.hover !== target) atrnDrag.hover.classList.remove("drop-hover");
    if (target) { target.classList.add("drop-hover"); atrnDrag.hover = target; }
    else atrnDrag.hover = null;
  }
}

function atrnOnUp(e) {
  if (!atrnDrag || e.pointerId !== atrnDrag.id) return;
  const d = atrnDrag;
  atrnDrag = null;
  try { d.el.releasePointerCapture(d.id); } catch (err) { /* ignore */ }
  if (d.runRef !== atrnRun) {   /* board was rebuilt mid-drag — drop the stale element */
    d.el.classList.remove("dragging");
    if (d.hover) d.hover.classList.remove("drop-hover");
    return;
  }
  /* hit-test BEFORE dropping the .dragging class so the dragged element
     (pointer-events:none while dragging) doesn't mask the target */
  const t = d.moved ? document.elementFromPoint(e.clientX, e.clientY) : null;
  if (d.hover) d.hover.classList.remove("drop-hover");
  d.el.classList.remove("dragging");
  d.el.style.transform = "";
  if (d.moved) {
    if (d.kind === "block") {
      const c = t && t.closest ? t.closest(".at-comp.empty") : null;
      if (c) {
        const k = Number(c.dataset.i);
        const slot = atrnRun.slots[k];
        if (slot && slot.ch === null && !slot.locked) { atrnPlace(d.b, slot); return; }
      }
      /* dropped on nothing — the block glides back home on its own */
    } else {
      const c = t && t.closest ? t.closest(".at-comp") : null;
      if (c) {
        const j = Number(c.dataset.i);
        if (j !== d.i) { atrnSwap(d.i, j); return; }
      }
    }
  } else {
    /* no movement → tap semantics */
    if (d.kind === "block") atrnSelectBlock(d.b);
    else atrnTapComp(d.i);
  }
}

function atrnOnCancel() {
  if (!atrnDrag) return;
  const d = atrnDrag;
  atrnDrag = null;
  if (d.hover) d.hover.classList.remove("drop-hover");
  d.el.classList.remove("dragging");
  d.el.style.transform = "";
}

function atrnOnVisibility() {
  const scr = document.querySelector(".screen.active");
  if (scr && scr.id === "screen-alphabet-train" && atrnRun && !atrnRun.done && document.hidden && !atrnPaused) {
    atrnSetPauseUI(true);
  }
}