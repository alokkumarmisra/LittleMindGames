/* 14-dedicated-shapes.js — Dedicated shape games: shape safari, pattern party, odd one out. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 10: SHAPE SAFARI  (identify shapes)
   ============================================================ */
const SH_ROUNDS = 10;
let shRound = 0, shShape = null;

function startShapes() {
  startGame({ mode: "shapes", screen: "screen-shapes", reset() { shRound = 1; }, next: nextShape });
}

function nextShape() {
  locked = false;
  clearFb("sh-fb");
  $("sh-round").textContent = `Round ${shRound} / ${SH_ROUNDS}`;

  shShape = pick(SHAPES);
  const stage = $("sh-stage");
  stage.innerHTML = "";
  const stageShape = shapeDiv(shShape[0]);
  /* .shape's blob-wobble animation drives border-radius to ~50%, which
     turns a Square into a blob indistinguishable from a Circle. The
     stage shape must keep its true geometry (as the options do). */
  stageShape.style.animation = "none";
  stage.appendChild(stageShape);
  const nameEl = document.createElement("div");
  nameEl.className = "shape-name";
  nameEl.id = "sh-name";
  nameEl.textContent = "?";
  stage.appendChild(nameEl);
  speak("Which shape is this?");

  const opts = [shShape[0]];
  let guard = 0;
  while (opts.length < 3 && guard++ < 100) {
    const s = pick(SHAPES);
    if (!opts.includes(s[0])) opts.push(s[0]);
  }
  renderOptions("sh-options", shuffle(opts), answerShape, shapeOpt);
}

function shapeOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(shapeDiv(v));
  return b;
}

function answerShape(name, btn, e) {
  answerTap({ fb: "sh-fb", okMsg: `A ${name}! ${pick(PRAISE)}`, wrongMsg: "That's a different shape! 😊", speakOk: `Yes! It's a ${name}`,
    reveal() { const nameEl = $("sh-name"); if (nameEl) { nameEl.textContent = shShape[0]; nameEl.style.color = shShape[2]; } },
    delay: 1400,
    advance: () => { shRound++; shRound > SH_ROUNDS ? winGame("Shape safari complete! 🎊", winSub("Shape expert! 🌟")) : nextShape(); } },
    name === shShape[0], btn, e);
}

/* ============================================================
   GAME 11: PATTERN PARTY  (what comes next?)
   ============================================================ */
const PP_ROUNDS = 10;
let ppRound = 0, ppAnswer = null;

function startPatterns() {
  startGame({ mode: "patterns", screen: "screen-patterns", reset() { ppRound = 1; }, next: nextPattern });
}

function nextPattern() {
  locked = false;
  clearFb("pp-fb");
  $("pp-round").textContent = `Round ${ppRound} / ${PP_ROUNDS}`;

  const two = [pick(OBJECTS), pick(OBJECTS)];
  while (two[1] === two[0]) two[1] = pick(OBJECTS);
  const isAAB = ppRound >= 5;
  const seq = [];
  const repeats = isAAB ? 3 : 4;
  for (let i = 0; i < repeats; i++) {
    if (isAAB) { seq.push(two[0], two[0], two[1]); }
    else { seq.push(two[0], two[1]); }
  }
  /* both ABAB and AAB end on two[1], so the next item is always two[0] */
  ppAnswer = two[0];

  const row = $("pp-row");
  row.innerHTML = "";
  seq.forEach((item, i) => {
    const d = document.createElement("div");
    d.className = "pat-item";
    d.textContent = item;
    d.style.background = "rgba(255,255,255,0.7)";
    d.style.animationDelay = (i * 0.08) + "s";
    row.appendChild(d);
  });
  const q = document.createElement("div");
  q.className = "pat-item q";
  q.textContent = "?";
  row.appendChild(q);

  const opts = [ppAnswer];
  let guard = 0;
  while (opts.length < 3 && guard++ < 100) {
    const o = pick(OBJECTS);
    if (!opts.includes(o)) opts.push(o);
  }
  renderOptions("pp-options", shuffle(opts), answerPattern, patOpt);
  /* Tier-2 fix: spoken prompts for pre-readers. The answers are emoji, so the
     confirmation stays generic (speech skips emoji glyphs). */
  speak("What comes next in the pattern?");
}

function patOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt";
  b.style.background = "rgba(255,255,255,0.85)";
  b.style.border = "5px solid #9457e8";
  /* light card style → dark grape ink so the label is readable */
  b.style.color = "#47265A";
  b.style.textShadow = "none";
  b.textContent = v;
  return b;
}

function answerPattern(item, btn, e) {
  answerTap({ fb: "pp-fb", okMsg: pick(PRAISE), wrongMsg: "Say the pattern out loud! 🗣️", speakOk: "Yes! Pattern complete!",
    reveal() { const q = document.querySelector("#pp-row .q"); if (q) { q.classList.remove("q"); q.textContent = ppAnswer; q.style.background = "rgba(255,255,255,0.7)"; q.style.border = "4px solid rgba(255,255,255,0.8)"; } },
    delay: 1400,
    advance: () => { ppRound++; ppRound > PP_ROUNDS ? winGame("Patterns are easy for you! 🎊", winSub("Pattern pro! 🌟")) : nextPattern(); } },
    item === ppAnswer, btn, e);
}

/* ============================================================
   GAME 12: ODD ONE OUT  (find the different one)
   ============================================================ */
const OO_ROUNDS = 10;
let ooRound = 0, ooOddEmoji = null;

function startOdd() {
  startGame({ mode: "odd", screen: "screen-odd", reset() { ooRound = 1; }, next: nextOdd });
}

function nextOdd() {
  locked = false;
  clearFb("oo-fb");
  $("oo-round").textContent = `Round ${ooRound} / ${OO_ROUNDS}`;

  const base = pick(OBJECTS);
  let odd = pick(OBJECTS);
  while (odd === base) odd = pick(OBJECTS);
  ooOddEmoji = odd;

  const grid = $("oo-grid");
  grid.innerHTML = "";
  const positions = shuffle([0,1,2,3,4,5,6,7,8]);
  const oddPos = positions[0];
  for (let i = 0; i < 9; i++) {
    const b = document.createElement("button");
    b.className = "odd-item";
    b.textContent = (i === oddPos) ? odd : base;
    b.style.animationDelay = (i * 0.05) + "s";
    b.onclick = (e) => tapOdd(i === oddPos, b, e);
    grid.appendChild(b);
  }
  speak("Find the one that is different!");
}

function tapOdd(isOdd, btn, e) {
  if (locked) return;
  if (isOdd) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("oo-fb", `Found it! ${pick(PRAISE)}`);
    speak("You found it! Great eyes!");
    btn.classList.add("found");
    later(() => {
      ooRound++;
      if (ooRound > OO_ROUNDS) {
        winGame("Sharp eyes! 🎊", winSub("Observation champion! 🌟"));
      } else nextOdd();
    }, 1300);
  } else {
    sndBoop();
    ohFb("oo-fb", "Look for the different one! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

