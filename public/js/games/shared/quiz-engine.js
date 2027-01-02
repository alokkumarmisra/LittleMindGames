/* 24-quiz-engine.js — Shared quiz engine (quizStart/quizAnswer) and option helpers. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   QUIZ ENGINE — powers 113 of the 180 games (30 per category)
   ------------------------------------------------------------
   All 113 quiz games run on one reusable quiz component
   (screen-quiz). Every game has its OWN starter function, mode,
   question generator, card and music track, so Play Again,
   star progress and category back-navigation all work per game.
   Generators return { prompt, stage, options, correct } where
   options is [{ label, value, style?, cls? }] and `correct`
   strictly equals one option's value.
   ============================================================ */
const QUIZ_ROUNDS = 10;
let quizCfg = null, quizRound = 0, quizQ = null;
let quizLevel = 1, quizStreak = 0, quizFirstTry = true, quizMisses = 0; // adaptive difficulty (1..3) + per-round miss count
let quizBtns = []; // current round's option buttons, parallel to quizQ.options (error-assist)

function quizStart(cfg) {
  ensureAudio(); sndPop();
  mode = cfg.mode;
  quizCfg = cfg; quizRound = 1; quizLevel = 1; quizStreak = 0; quizFirstTry = true;
  $("quiz-name").textContent = cfg.title;
  show("screen-quiz");
  quizNext();
}
function quizNext() {
  locked = false; quizFirstTry = true; quizMisses = 0; quizBtns = [];
  clearFb("quiz-fb");
  $("quiz-round").textContent = "Round " + quizRound + " / " + QUIZ_ROUNDS;
  /* Tier-2 fix: hints are teaching, not an adaptive-only perk. All 83
     non-adaptive quiz games define hand-written hints that the old `adaptive`
     gate silently dropped. The element is set EVERY round (not just when
     adaptive) so a hint can never leak across games; the Level readout stays
     adaptive-only. */
  const hintEl = $("quiz-hint");
  if (hintEl) hintEl.textContent = quizCfg.adaptive
    ? (quizCfg.hint || "") + "  \u2022  Level " + quizLevel + "/3"
    : (quizCfg.hint || "");
  quizQ = quizCfg.gen(quizRound, quizLevel);
  $("quiz-prompt").textContent = quizQ.prompt;
  $("quiz-stage").innerHTML = quizQ.stage || "";
  const box = $("quiz-options");
  box.innerHTML = "";
  quizQ.options.forEach((o, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt c" + i + (o.cls ? " " + o.cls : "");
    if (o.style) b.style.cssText = o.style;
    b.textContent = o.label;
    fitOptLabel(b);
    b.setAttribute("aria-label", o.label);
    b.onclick = (e) => quizAnswer(o.value, b, e);
    quizBtns.push(b);
    box.appendChild(b);
    fitOptText(b); /* v60: shrink-to-fit so "1400" never clips in the square */
    inkOn(b); /* v61: readable ink on inline-painted colour buttons */
  });
  if (quizQ.speak) speak(quizQ.speak);
}

/* Tier-4 fix: the shared quiz screen's "Hear it again" button. Re-speaks
   the current round's speech — the generator's speak string when defined,
   else the visible prompt — so pre-readers who missed it can replay it. */
function repeatQuizPrompt() {
  if (!quizQ) return;
  ensureAudio();
  speak(quizQ.speak || quizQ.prompt || "");
}

function quizAnswer(v, btn, e) {
  if (locked) return;
  if (v === quizQ.correct) {
    if (quizCfg.adaptive) {
      if (quizFirstTry) { quizStreak++; if (quizStreak >= 2 && quizLevel < 3) { quizLevel++; quizStreak = 0; } } else quizStreak = 0;
    }
    locked = true;
    sndYay();
    addStar(e);
    yayFb("quiz-fb", pick(PRAISE));
    later(() => {
      quizRound++;
      if (quizRound > QUIZ_ROUNDS) {
        winGame(quizCfg.winTitle || "Great job! 🎉", winSub("Superstar! 🌟"));
      } else quizNext();
    }, 900);
  } else {
    if (quizCfg.adaptive) { quizFirstTry = false; quizStreak = 0; if (quizLevel > 1) quizLevel--; }
    sndBoop();
    quizMisses++;
    btn.classList.add("shake", "opt-tapped");
    later(() => btn.classList.remove("shake"), 450);
    /* Reward economy (interim adaptive difficulty for the 113 non-adaptive
       generators): staged error-assist so a stuck child never dead-ends.
       Miss 1: plain retry. Miss 2: the question is re-spoken and one
       untouched wrong option fades out (2-option rounds skip the fade —
       removing the only wrong option would reveal the answer). Miss 3:
       the correct option gets a static glow. The child still taps the
       answer themselves — motor practice and the star are unchanged. */
    if (quizMisses === 2) {
      speak(quizQ.speak || quizQ.prompt || "");
      const isWrong = (b, i) => quizQ.options[i].value !== quizQ.correct;
      const fresh = quizBtns.filter((b, i) => isWrong(b, i) && !b.classList.contains("opt-tapped"));
      const pool = fresh.length ? fresh : quizBtns.filter(isWrong);
      if (quizQ.options.length > 2 && pool.length) {
        const dim = pick(pool);
        dim.disabled = true;
        dim.classList.add("opt-dim");
        ohFb("quiz-fb", "Take another look! 👀");
      } else {
        ohFb("quiz-fb", "Try again! 💪");
      }
    } else if (quizMisses >= 3) {
      const ci = quizQ.options.findIndex((o) => o.value === quizQ.correct);
      if (ci >= 0 && quizBtns[ci]) quizBtns[ci].classList.add("opt-glow");
      ohFb("quiz-fb", "Tap the glowing one! ⭐");
    } else {
      ohFb("quiz-fb", "Try again! 💪");
    }
  }
}

/* ---------- small local helpers for generators ---------- */
const ri = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
const pickFrom = (arr, n) => shuffle([...arr]).slice(0, n);
/* shuffled option values: correct + (n-1) distinct values from pool */
function optsFrom(correct, pool, n) {
  n = n || 3;
  const others = shuffle(pool.filter((x) => x !== correct)).slice(0, n - 1);
  while (others.length < n - 1) others.push(correct + others.length + 1);
  return shuffle([correct, ...others]);
}
function qOpt(label, value, extra) { return Object.assign({ label: String(label), value }, extra || {}); }
function numOpts(correct, min, max, n) {
  const pool = [];
  for (let i = min; i <= max; i++) pool.push(i);
  return optsFrom(correct, pool, n).map((v) => qOpt(v, v));
}
function wordOpts(correct, pool, n) {
  return optsFrom(correct, pool, n).map((v) => qOpt(v, v));
}
function colorName(name) { return colorHex(name) || "#888"; }
function qShapeHTML(name, color, size) {
  const s = SHAPES.find((x) => x[0].toLowerCase() === String(name).toLowerCase());
  const clip = s && s[3] ? s[3].replace(/^clip-path:\s*/, "") : "";
  return '<div style="width:' + size + 'px;height:' + size + 'px;background:' + (color || (s ? s[2] : "#888")) +
    ';border-radius:' + (s ? s[1] : "0") + (clip ? ';clip-path:' + clip : "") + '"></div>';
}
function qObjs(kind, n, size) {
  let h = "";
  for (let i = 0; i < n; i++) h += '<span class="qbig" style="font-size:' + (size || 44) + 'px">' + kind + "</span>";
  return h;
}
function qDots(color, n) {
  let h = "";
  for (let i = 0; i < n; i++) h += '<span class="quiz-dot" style="background:' + color + '"></span>';
  return h;
}
const Q_WORDS = [["CAT", "🐱"], ["DOG", "🐶"], ["SUN", "☀️"], ["FISH", "🐟"], ["BIRD", "🐦"], ["CAKE", "🍰"], ["BALL", "⚽"], ["BOOK", "📖"], ["TREE", "🌳"], ["MILK", "🥛"], ["APPLE", "🍎"], ["BEAR", "🐻"]];
const Q_OPPOSITES = [["Hot", "Cold"], ["Big", "Small"], ["Fast", "Slow"], ["Up", "Down"], ["Day", "Night"], ["Wet", "Dry"], ["Heavy", "Light"], ["Open", "Close"], ["Tall", "Short"], ["Sunny", "Rainy"]];
const Q_ANIMALS = ["🐶 Dog", "🐱 Cat", "🐘 Elephant", "🦁 Lion", "🐸 Frog", "🦋 Butterfly", "🐠 Fish", "🐥 Bird"];
const Q_FOODS = ["🍎 Apple", "🍌 Banana", "🍕 Pizza", "🍦 Ice Cream", "🍰 Cake", "🥕 Carrot", "🍇 Grapes", "🥛 Milk"];
const Q_VEHICLES = ["🚗 Car", "✈️ Plane", "🚂 Train", "🚲 Bike", "🚢 Ship", "🚀 Rocket", "🚌 Bus", "🚁 Helicopter"];
const Q_BODY = ["👁️ Eye", "👂 Ear", "👃 Nose", "👄 Mouth", "🤲 Hand", "🦶 Foot", "🧠 Brain", "💪 Arm"];
const Q_COLOR_OBJECTS = [["Banana", "Yellow"], ["Apple", "Red"], ["Sky", "Blue"], ["Grass", "Green"], ["Sun", "Yellow"], ["Snow", "White"], ["Chocolate", "Brown"], ["Strawberry", "Red"], ["Ocean", "Blue"], ["Leaf", "Green"], ["Carrot", "Orange"], ["Grape", "Purple"]];
const Q_PLURALS = [["CAT", "CATS"], ["DOG", "DOGS"], ["BIRD", "BIRDS"], ["BOX", "BOXES"], ["BABY", "BABIES"], ["CHILD", "CHILDREN"], ["FOOT", "FEET"], ["MOUSE", "MICE"], ["TOOTH", "TEETH"], ["WOMAN", "WOMEN"]];
const Q_MIXES = [["Red", "Yellow", "Orange"], ["Red", "Blue", "Purple"], ["Blue", "Yellow", "Green"], ["Red", "White", "Pink"], ["Blue", "White", "Light Blue"], ["Yellow", "Black", "Brown"]];
const Q_RAINBOW = ["Red", "Orange", "Yellow", "Green", "Blue", "Indigo", "Violet"];

