/* 18-dedicated-class123.js — Class 1-3 dedicated games: sprint, tables, compare, clock, money, word builder, neighbors, even/odd, skip counting, bonds, place value. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 20: MATH SPRINT  (Class 1–3: quick +/− within 20/50/100)
   ============================================================ */
const SPRT_ROUNDS = 10;
let sprtRound = 0, sprtAnswer = 0;

function startSprint() {
  ensureAudio(); sndPop();
  mode = "sprint";
  sprtRound = 1;
  nextSprint();
  show("screen-sprint");
}

function nextSprint() {
  locked = false;
  clearFb("sprt-fb");
  $("sprt-round").textContent = `Round ${sprtRound} / ${SPRT_ROUNDS}`;

  // difficulty grows: within 20 → within 50 → within 100
  const max = sprtRound <= 3 ? 20 : sprtRound <= 6 ? 50 : 100;
  const isAdd = Math.random() < 0.6;

  let a, b, answer;
  if (isAdd) {
    a = 1 + ((Math.random() * (max - 2)) | 0);
    b = 1 + ((Math.random() * (max - a)) | 0);
    answer = a + b;
  } else {
    a = 2 + ((Math.random() * (max - 2)) | 0);
    b = 1 + ((Math.random() * (a - 1)) | 0);
    answer = a - b;
  }
  sprtAnswer = answer;

  const slot = $("sprt-hero-slot");
  slot.innerHTML = `<div class="calc-hero">${a} ${isAdd ? "+" : "−"} ${b} = ?</div>`;
  speak(`${a} ${isAdd ? "plus" : "minus"} ${b}. What is it?`);

  renderOptions("sprt-options", nearOptions(answer, max), answerSprint);
}

/* 3 unique answer options near the correct one (0 … max) */
function nearOptions(correct, max, count = 3) {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    const d = correct + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 4) | 0));
    if (d >= 0 && d <= max) set.add(d);
  }
  let f = 0;
  while (set.size < count && f <= max + 5) {
    if (!set.has(f)) set.add(f);
    f += 3;
  }
  return shuffle([...set]);
}

/* Money options must be totals a child could ACTUALLY make from the coins
   shown (multiples of the coin step), so no confusing impossible numbers. */
function coinOptions(total, step, count = 3) {
  const set = new Set([total]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    const d = total + (Math.random() < 0.5 ? -1 : 1) * step * (1 + ((Math.random() * 3) | 0));
    if (d >= step && d % step === 0) set.add(d);
  }
  let k = 1;
  while (set.size < count && k * step <= total + 30) {
    if (!set.has(k * step)) set.add(k * step);
    k++;
  }
  return shuffle([...set]);
}

function answerSprint(num, btn, e) {
  if (locked) return;
  if (num === sprtAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sprt-fb", `${sprtAnswer}! ${pick(PRAISE)}`);
    speak(`${sprtAnswer}. Correct!`);
    later(() => {
      sprtRound++;
      if (sprtRound > SPRT_ROUNDS) {
        winGame("Math Sprint champion! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Quick math star! ⚡`);
      } else nextSprint();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sprt-fb", "Try again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 21: TABLE TIME  (Class 1–3: multiplication as arrays)
   ============================================================ */
const TBL_ROUNDS = 10;
let tblRound = 0, tblAnswer = 0;

function startTables() {
  ensureAudio(); sndPop();
  mode = "tables";
  tblRound = 1;
  nextTables();
  show("screen-tables");
}

function nextTables() {
  locked = false;
  clearFb("tbl-fb");
  $("tbl-round").textContent = `Round ${tblRound} / ${TBL_ROUNDS}`;

  // times tables grow: 2s & 5s first, then 3s, 4s, 10s
  const tables = tblRound <= 3 ? [2, 5] : tblRound <= 6 ? [2, 3, 4, 5] : [2, 3, 4, 5, 10];
  const t = pick(tables);
  // 10s use fewer groups so the array never overflows small phone screens
  const n = t === 10 ? 2 + ((Math.random() * 3) | 0)   // 2 … 4 groups
                     : 2 + ((Math.random() * 5) | 0);  // 2 … 6 groups
  tblAnswer = t * n;
  const kind = pick(OBJECTS);

  $("tbl-prompt").textContent = `${n} groups of ${t} — what is ${t} × ${n}? 👇`;
  speak(`${n} groups of ${t}. What is ${t} times ${n}?`);

  // visual: n rows of t emojis
  const slot = $("tbl-array-slot");
  slot.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "math-array";
  grid.style.gridTemplateColumns = `repeat(${t}, auto)`;
  for (let i = 0; i < t * n; i++) {
    const s = document.createElement("span");
    s.className = "m-emoji";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.03) + "s";
    grid.appendChild(s);
  }
  slot.appendChild(grid);

  renderOptions("tbl-options", nearOptions(tblAnswer, Math.max(20, tblAnswer + 10)), answerTables);
}

function answerTables(num, btn, e) {
  if (locked) return;
  if (num === tblAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("tbl-fb", `${tblAnswer}! ${pick(PRAISE)}`);
    speak(`${tblAnswer}. Yes!`);
    later(() => {
      tblRound++;
      if (tblRound > TBL_ROUNDS) {
        winGame("Tables master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Multiplication champ! ✖️`);
      } else nextTables();
    }, 1400);
  } else {
    sndBoop();
    ohFb("tbl-fb", "Count the groups again! 🔢");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 22: BIG OR SMALL  (Class 1–3: compare 2 & 3 digit numbers)
   ============================================================ */
const CMP_ROUNDS = 10;
let cmpRound = 0, cmpBig = null;

function startCompare() {
  ensureAudio(); sndPop();
  mode = "compare";
  cmpRound = 1;
  nextCompare();
  show("screen-compare");
}

function nextCompare() {
  locked = false;
  clearFb("cmp-fb");
  $("cmp-round").textContent = `Round ${cmpRound} / ${CMP_ROUNDS}`;

  // 2-digit numbers first, then 3-digit
  const is3 = cmpRound > 4;
  const lo = is3 ? 100 : 10, hi = is3 ? 999 : 99;
  let a = lo + ((Math.random() * (hi - lo + 1)) | 0);
  let b = lo + ((Math.random() * (hi - lo + 1)) | 0);
  while (b === a) b = lo + ((Math.random() * (hi - lo + 1)) | 0);

  cmpBig = a > b ? "cmp-a" : "cmp-b";
  $("cmp-a").textContent = a;
  $("cmp-b").textContent = b;
  $("cmp-prompt").textContent = "Which number is BIGGER? Tap it! 👆";
  speak(`Which number is bigger? ${a}, or ${b}?`);
}

$("cmp-a").onclick = (e) => tapCompare("cmp-a", e);
$("cmp-b").onclick = (e) => tapCompare("cmp-b", e);

function tapCompare(side, e) {
  if (locked) return;
  if (side === cmpBig) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("cmp-fb", `${$(side).textContent} is bigger! ${pick(PRAISE)}`);
    $(side).style.filter = "saturate(1.3) brightness(1.1)";
    later(() => { $(side).style.filter = ""; }, 1200);
    later(() => {
      cmpRound++;
      if (cmpRound > CMP_ROUNDS) {
        winGame("Number comparison champ! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Big number boss! 🐘`);
      } else nextCompare();
    }, 1400);
  } else {
    sndBoop();
    ohFb("cmp-fb", "Look at the digits — which is bigger? 👀");
    $(side).classList.add("shake");
    later(() => $(side).classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 23: CLOCK SMART  (Class 1–3: o'clock & half past)
   ============================================================ */
const CLK_ROUNDS = 10;
let clkRound = 0, clkHour = 0, clkMinute = 0;

function startClock() {
  ensureAudio(); sndPop();
  mode = "clock";
  clkRound = 1;
  buildClockFace();
  nextClock();
  show("screen-clock");
}

function buildClockFace() {
  const face = $("clock-face");
  face.querySelectorAll(".clock-num").forEach(n => n.remove());
  for (let h = 1; h <= 12; h++) {
    const n = document.createElement("span");
    n.className = "clock-num";
    n.textContent = h;
    const ang = (h * 30 - 90) * Math.PI / 180;
    n.style.left = (50 + 38 * Math.cos(ang)) + "%";
    n.style.top = (50 + 38 * Math.sin(ang)) + "%";
    face.appendChild(n);
  }
}

function clockText(h, m) {
  return m === 0 ? `${h} o'clock` : `half past ${h}`;
}

function nextClock() {
  locked = false;
  clearFb("clk-fb");
  $("clk-round").textContent = `Round ${clkRound} / ${CLK_ROUNDS}`;

  clkHour = 1 + ((Math.random() * 12) | 0);
  clkMinute = clkRound <= 4 ? 0 : (Math.random() < 0.5 ? 0 : 30); // first 4 rounds: o'clock only

  // move the hands — snap instantly (no spring-back from the old time),
  // then re-enable the smooth transition for the next round
  const minAng = clkMinute * 6;
  const hrAng = (clkHour % 12) * 30 + clkMinute * 0.5;
  const minEl = $("clock-minute"), hrEl = $("clock-hour");
  minEl.style.transition = "none";
  hrEl.style.transition = "none";
  minEl.style.transform = `rotate(${minAng}deg)`;
  hrEl.style.transform = `rotate(${hrAng}deg)`;
  void minEl.offsetWidth; /* force reflow so the snap applies */
  minEl.style.transition = "";
  hrEl.style.transition = "";

  $("clk-prompt").textContent = "What time does the clock show? 👇";
  speak(`What time is it?`);

  // options: correct + 2 nearby wrong times
  const wrong = new Set();
  let guard = 0;
  while (wrong.size < 2 && guard++ < 60) {
    const wh = 1 + ((Math.random() * 12) | 0);
    const wm = Math.random() < 0.5 ? 0 : 30;
    const txt = clockText(wh, wm);
    if (txt !== clockText(clkHour, clkMinute)) wrong.add(txt);
  }
  const opts = shuffle([clockText(clkHour, clkMinute), ...wrong]);
  renderOptions("clk-options", opts, answerClock, clkOpt);
}

function clkOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt clock-opt";
  b.textContent = v;
  return b;
}

function answerClock(v, btn, e) {
  if (locked) return;
  if (v === clockText(clkHour, clkMinute)) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("clk-fb", `${v}! ${pick(PRAISE)}`);
    speak(`Yes! ${v}`);
    later(() => {
      clkRound++;
      if (clkRound > CLK_ROUNDS) {
        winGame("Time expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Clock master! 🕐`);
      } else nextClock();
    }, 1400);
  } else {
    sndBoop();
    ohFb("clk-fb", "Look at the short hand for the hour! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 24: MONEY MONEY  (Class 1–3: count Indian coins)
   ============================================================ */
const MNY_ROUNDS = 10;
let mnyRound = 0, mnyTotal = 0;
const COINS = [1, 2, 5, 10];

function startMoney() {
  ensureAudio(); sndPop();
  mode = "money";
  mnyRound = 1;
  nextMoney();
  show("screen-money");
}

function nextMoney() {
  locked = false;
  clearFb("mny-fb");
  $("mny-round").textContent = `Round ${mnyRound} / ${MNY_ROUNDS}`;
  $("mny-total").textContent = "";

  // 3–6 coins; later rounds may include bigger coins
  const pool = mnyRound <= 4 ? [1, 2, 5] : COINS;
  const count = 3 + ((Math.random() * 4) | 0);
  const coins = [];
  for (let i = 0; i < count; i++) coins.push(pick(pool));
  mnyTotal = coins.reduce((s, c) => s + c, 0);

  const row = $("mny-coins");
  row.innerHTML = "";
  coins.forEach((c, i) => {
    const el = document.createElement("div");
    el.className = "coin" + (c >= 10 ? " silver" : "");
    el.textContent = `₹${c}`;
    el.style.animationDelay = (i * 0.08) + "s";
    row.appendChild(el);
  });

  $("mny-prompt").textContent = "How much money is this? Count the coins! 👇";
  speak("How much money is this? Count the coins.");

  renderOptions("mny-options", coinOptions(mnyTotal, 1), answerMoney);
}

function answerMoney(num, btn, e) {
  if (locked) return;
  if (num === mnyTotal) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("mny-fb", `₹${mnyTotal}! ${pick(PRAISE)}`);
    speak(`Yes! ${mnyTotal} rupees.`);
    $("mny-total").textContent = `Total = ₹${mnyTotal} 💰`;
    later(() => {
      mnyRound++;
      if (mnyRound > MNY_ROUNDS) {
        winGame("Money smart! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Rupee expert! 🪙`);
      } else nextMoney();
    }, 1600);
  } else {
    sndBoop();
    ohFb("mny-fb", "Count one by one: 1, 2, 5… 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 25: WORD BUILDER  (Class 1–3: spell the word)
   ============================================================ */
const SPL_WORDS = [
  ["🏫","SCHOOL"],["🌳","GARDEN"],["🐒","MONKEY"],["🌸","FLOWER"],["🪟","WINDOW"],
  ["✏️","PENCIL"],["🍌","BANANA"],["🍊","ORANGE"],["👨‍👩‍👧","FAMILY"],["💧","WATER"],
  ["🌈","RAINBOW"],["🎉","PARTY"],["👸","PRINCESS"],["🚀","ROCKET"],
];
const SPL_ROUNDS = 10;
let splRound = 0, splWord = "", splTyped = [];   // splTyped: [{L, tile}]

function startSpell() {
  ensureAudio(); sndPop();
  mode = "spell";
  splRound = 1;
  nextSpell();
  show("screen-spell");
}

function nextSpell() {
  locked = false;
  splTyped = [];
  clearFb("spl-fb");
  $("spl-round").textContent = `Round ${splRound} / ${SPL_ROUNDS}`;

  const [emoji, word] = pick(SPL_WORDS);
  splWord = word;

  $("spl-word").innerHTML =
    `<span class="w-emoji">${emoji}</span><span class="w-text">${word}</span>`;
  $("spl-prompt").textContent = `Spell "${word.toLowerCase()}"! Tap the letters in order. 👇`;
  speak(`Spell the word ${word.toLowerCase()}`);

  // empty slots — one per letter
  const slots = $("spl-slots");
  slots.innerHTML = "";
  for (let i = 0; i < word.length; i++) {
    const s = document.createElement("div");
    s.className = "wb-slot";
    s.onclick = () => splUndo();
    slots.appendChild(s);
  }

  // shuffled letter tiles (never the correct order)
  let letters = shuffle(word.split(""));
  let guard = 0;
  while (letters.join("") === word && guard++ < 40) letters = shuffle(word.split(""));
  const tiles = $("spl-tiles");
  tiles.innerHTML = "";
  letters.forEach((L, i) => {
    const t = document.createElement("button");
    t.className = "wb-tile";
    t.textContent = L;
    t.dataset.letter = L;
    t.style.animationDelay = (i * 0.05) + "s";
    t.onclick = () => splPick(t);
    tiles.appendChild(t);
  });
}

function splPick(tile) {
  if (locked || tile.classList.contains("used")) return;
  if (splTyped.length >= splWord.length) return;
  sndStep(splTyped.length);
  tile.classList.add("used");
  const L = tile.dataset.letter;
  splTyped.push({ L, tile });
  const slot = $("spl-slots").children[splTyped.length - 1];
  slot.textContent = L;
  slot.classList.add("filled");
  if (splTyped.length === splWord.length) checkSpell();
}

/* tap a filled slot to take the last letter back (frees its exact tile) */
function splUndo() {
  if (locked || !splTyped.length) return;
  sndPop();
  const last = splTyped.pop();
  last.tile.classList.remove("used");
  const slot = $("spl-slots").children[splTyped.length];
  slot.textContent = "";
  slot.classList.remove("filled");
}

function splReset() {
  if (locked) return;
  sndPop();
  splTyped.forEach(({ tile }) => tile.classList.remove("used"));
  splTyped = [];
  document.querySelectorAll("#spl-slots .wb-slot").forEach(s => {
    s.textContent = "";
    s.classList.remove("filled");
  });
  clearFb("spl-fb");
}

function checkSpell() {
  const typed = splTyped.map(t => t.L).join("");
  if (typed === splWord) {
    locked = true;
    sndYay();
    addStar();
    yayFb("spl-fb", `${splWord}! ${pick(PRAISE)}`);
    speak(`${splWord.toLowerCase()}. Well done!`);
    later(() => {
      splRound++;
      if (splRound > SPL_ROUNDS) {
        winGame("Word builder superstar! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Spelling champion! 🔡`);
      } else nextSpell();
    }, 1500);
  } else {
    sndBoop();
    /* Don't wipe the board — let the child fix it: tap a letter box to
       take a letter back, or press Clear to start over. */
    ohFb("spl-fb", "Almost! Tap a letter box to take it back, or press Clear 🧽");
    document.querySelectorAll("#spl-slots .wb-slot").forEach(s => {
      s.classList.add("shake");
      later(() => s.classList.remove("shake"), 450);
    });
  }
}

/* ============================================================
   GAME 26: NUMBER NEIGHBORS  (before / after / between)
   ============================================================ */
const NB_ROUNDS = 10;
let nbRound = 0, nbAnswer = 0, nbKind = "";

function startNeighbors() {
  ensureAudio(); sndPop();
  mode = "neighbors";
  nbRound = 1;
  nextNeighbors();
  show("screen-neighbors");
}

function nextNeighbors() {
  locked = false;
  clearFb("nb-fb");
  $("nb-round").textContent = `Round ${nbRound} / ${NB_ROUNDS}`;

  // range grows: 1–10 first, then 1–50, then 1–100
  const max = nbRound <= 4 ? 10 : nbRound <= 7 ? 50 : 100;
  const kinds = ["before", "after", "between"];
  nbKind = pick(kinds);
  // keep "between" answers inside 1…max
  const n = 2 + ((Math.random() * (max - 2)) | 0);   // 2 … max-1

  const slot = $("nb-hero-slot");
  if (nbKind === "before") {
    nbAnswer = n - 1;
    slot.innerHTML = `<div class="calc-hero">? , ${n}</div>`;
    $("nb-prompt").textContent = "Which number comes BEFORE this one? 👇";
    speak(`Which number comes before ${n}?`);
  } else if (nbKind === "after") {
    nbAnswer = n + 1;
    slot.innerHTML = `<div class="calc-hero">${n} , ?</div>`;
    $("nb-prompt").textContent = "Which number comes AFTER this one? 👇";
    speak(`Which number comes after ${n}?`);
  } else {
    nbAnswer = n;
    slot.innerHTML = `<div class="calc-hero">${n - 1} , ? , ${n + 1}</div>`;
    $("nb-prompt").textContent = "Which number is BETWEEN these two? 👇";
    speak(`Which number is between ${n - 1} and ${n + 1}?`);
  }

  renderOptions("nb-options", nearOptions(nbAnswer, Math.max(10, nbAnswer + 10)), answerNeighbors);
}

function answerNeighbors(num, btn, e) {
  if (locked) return;
  if (num === nbAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("nb-fb", `${nbAnswer}! ${pick(PRAISE)}`);
    speak(`${nbAnswer}. Yes!`);
    later(() => {
      nbRound++;
      if (nbRound > NB_ROUNDS) {
        winGame("Neighbor expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Number street champion! 🏠`);
      } else nextNeighbors();
    }, 1400);
  } else {
    sndBoop();
    ohFb("nb-fb", "Count on your fingers! 1, 2, 3… 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 27: EVEN OR ODD
   ============================================================ */
const EO_ROUNDS = 10;
let eoRound = 0, eoNum = 0;

function startEvenOdd() {
  ensureAudio(); sndPop();
  mode = "evenodd";
  eoRound = 1;
  $("eo-even-btn").onclick = (e) => tapEvenOdd("even", e);
  $("eo-odd-btn").onclick = (e) => tapEvenOdd("odd", e);
  nextEvenOdd();
  show("screen-evenodd");
}

function nextEvenOdd() {
  locked = false;
  clearFb("eo-fb");
  $("eo-round").textContent = `Round ${eoRound} / ${EO_ROUNDS}`;

  // small numbers first, then up to 50, then up to 100
  const max = eoRound <= 4 ? 20 : eoRound <= 7 ? 50 : 100;
  eoNum = 1 + ((Math.random() * max) | 0);

  const slot = $("eo-hero-slot");
  slot.innerHTML = `<div class="calc-hero">${eoNum}</div>`;
  $("eo-prompt").textContent = "Is this number EVEN or ODD? 👇";
  speak(`Is ${eoNum} even or odd?`);
}

function tapEvenOdd(guess, e) {
  if (locked) return;
  const correct = eoNum % 2 === 0 ? "even" : "odd";
  const btn = guess === "even" ? $("eo-even-btn") : $("eo-odd-btn");
  if (guess === correct) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("eo-fb", `${eoNum} is ${correct === "even" ? "EVEN" : "ODD"}! ${pick(PRAISE)}`);
    speak(`${eoNum} is ${correct}. Yes!`);
    later(() => {
      eoRound++;
      if (eoRound > EO_ROUNDS) {
        winGame("Even–odd expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Sorting superstar! ⚖️`);
      } else nextEvenOdd();
    }, 1400);
  } else {
    sndBoop();
    ohFb("eo-fb", "Can you pair it up? Try again! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 28: SKIP COUNTING  (count by 2s, 5s, 10s)
   ============================================================ */
const SK_ROUNDS = 10;
let skRound = 0, skAnswer = 0, skStep = 2;

function startSkip() {
  ensureAudio(); sndPop();
  mode = "skip";
  skRound = 1;
  nextSkip();
  show("screen-skip");
}

function nextSkip() {
  locked = false;
  clearFb("sk-fb");
  $("sk-round").textContent = `Round ${skRound} / ${SK_ROUNDS}`;

  // steps grow: 2s and 10s first, then 5s join
  const steps = skRound <= 4 ? [2, 10] : skRound <= 7 ? [2, 5, 10] : [2, 3, 4, 5, 10];
  skStep = pick(steps);
  const start = skStep * (1 + ((Math.random() * 3) | 0));   // skStep × 1…3
  const len = 5;
  const seq = [];
  for (let i = 0; i < len; i++) seq.push(start + i * skStep);
  // hide one middle number (never the first or last)
  const hideAt = 1 + ((Math.random() * (len - 2)) | 0);
  skAnswer = seq[hideAt];

  const row = $("sk-row");
  row.innerHTML = "";
  seq.forEach((v, i) => {
    const c = document.createElement("div");
    c.className = "chip" + (i === hideAt ? " gone" : "");
    c.textContent = i === hideAt ? "?" : v;
    c.style.animationDelay = (i * 0.07) + "s";
    row.appendChild(c);
  });

  $("sk-prompt").textContent = `Count by ${skStep}s! What is the hidden number? 👇`;
  speak(`Count by ${skStep}s. What is the hidden number?`);

  renderOptions("sk-options", nearOptions(skAnswer, skAnswer + skStep * 3 + 5), answerSkip);
}

function answerSkip(num, btn, e) {
  if (locked) return;
  if (num === skAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sk-fb", `${skAnswer}! ${pick(PRAISE)}`);
    speak(`${skAnswer}. Well done!`);
    later(() => {
      skRound++;
      if (skRound > SK_ROUNDS) {
        winGame("Skip counting star! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Jumping number champ! 🐸`);
      } else nextSkip();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sk-fb", `Jump by ${skStep}s again! 🔢`);
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 29: NUMBER BONDS  (part + ? = whole)
   ============================================================ */
const BD_ROUNDS = 10;
let bdRound = 0, bdWhole = 0, bdMissingSide = "bd-left", bdMissing = 0;

function startBonds() {
  ensureAudio(); sndPop();
  mode = "bonds";
  bdRound = 1;
  nextBonds();
  show("screen-bonds");
}

function nextBonds() {
  locked = false;
  clearFb("bd-fb");
  $("bd-round").textContent = `Round ${bdRound} / ${BD_ROUNDS}`;

  // wholes grow: up to 10 first, then up to 20
  const maxWhole = bdRound <= 5 ? 10 : 20;
  bdWhole = 2 + ((Math.random() * (maxWhole - 1)) | 0);   // 2 … maxWhole
  const known = 1 + ((Math.random() * (bdWhole - 1)) | 0); // 1 … whole-1
  bdMissing = bdWhole - known;

  // which side is hidden?
  bdMissingSide = Math.random() < 0.5 ? "bd-left" : "bd-right";
  const kind = pick(OBJECTS);
  const left = $("bd-left"), right = $("bd-right");
  left.innerHTML = ""; right.innerHTML = "";

  const showSide = bdMissingSide === "bd-left" ? right : left;
  const hideSide = bdMissingSide === "bd-left" ? left : right;
  fillGroup(showSide, known, kind);
  // hidden side shows a big "?" placeholder
  const q = document.createElement("span");
  q.className = "obj";
  q.textContent = "❓";
  hideSide.appendChild(q);

  const box = $("bd-box");
  box.textContent = bdWhole;
  box.classList.add("filled");

  if (bdMissingSide === "bd-left") {
    $("bd-prompt").textContent = `❓ + ${known} = ${bdWhole}. Which part is missing? 👇`;
    speak(`What plus ${known} makes ${bdWhole}?`);
  } else {
    $("bd-prompt").textContent = `${known} + ❓ = ${bdWhole}. Which part is missing? 👇`;
    speak(`${known} plus what makes ${bdWhole}?`);
  }

  renderOptions("bd-options", nearOptions(bdMissing, Math.max(10, bdWhole)), answerBonds);
}

function answerBonds(num, btn, e) {
  if (locked) return;
  if (num === bdMissing) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("bd-fb", pick(PRAISE));
    // reveal the missing part with real objects
    const hideSide = $(bdMissingSide);
    hideSide.innerHTML = "";
    fillGroup(hideSide, bdMissing, pick(OBJECTS));
    later(() => {
      bdRound++;
      if (bdRound > BD_ROUNDS) {
        winGame("Bond master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Parts and wholes champion! 🧩`);
      } else nextBonds();
    }, 1600);
  } else {
    sndBoop();
    ohFb("bd-fb", "Count the visible part, then think! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 30: PLACE VALUE  (tens & ones)
   ============================================================ */
const PV_ROUNDS = 10;
let pvRound = 0, pvAnswer = 0;

function startPlace() {
  ensureAudio(); sndPop();
  mode = "place";
  pvRound = 1;
  nextPlace();
  show("screen-place");
}

function nextPlace() {
  locked = false;
  clearFb("pv-fb");
  $("pv-round").textContent = `Round ${pvRound} / ${PV_ROUNDS}`;

  // 1–9 tens & ones first, then up to 99
  const maxTens = pvRound <= 5 ? 5 : 9;
  const tens = 1 + ((Math.random() * maxTens) | 0);
  const ones = (Math.random() * 10) | 0;
  pvAnswer = tens * 10 + ones;

  const row = $("pv-row");
  row.innerHTML = "";

  // tens column: one stick per ten
  const tCol = document.createElement("div");
  tCol.className = "pv-col tens-col";
  tCol.innerHTML = `<h3>TENS (${tens})</h3>`;
  for (let i = 0; i < tens; i++) {
    const s = document.createElement("div");
    s.className = "pv-stick";
    s.innerHTML = '<span class="bar"></span>';
    s.style.animationDelay = (i * 0.05) + "s";
    tCol.appendChild(s);
  }
  row.appendChild(tCol);

  const eq = document.createElement("div");
  eq.className = "pv-eq";
  eq.textContent = "+";
  row.appendChild(eq);

  // ones column: one cube per one
  const oCol = document.createElement("div");
  oCol.className = "pv-col ones-col";
  oCol.innerHTML = `<h3>ONES (${ones})</h3>`;
  for (let i = 0; i < ones; i++) {
    const s = document.createElement("div");
    s.className = "pv-stick";
    s.innerHTML = '<span class="cube"></span>';
    s.style.animationDelay = ((tens + i) * 0.05) + "s";
    oCol.appendChild(s);
  }
  row.appendChild(oCol);

  $("pv-prompt").textContent = "Count the tens and ones. Which number is it? 👇";
  speak(`${tens} tens and ${ones} ones. Which number is it?`);

  // options: correct + digit-swapped + near numbers
  const set = new Set([pvAnswer]);
  const swapped = ones * 10 + tens;
  if (swapped >= 10 && swapped !== pvAnswer) set.add(swapped);
  let guard = 0;
  while (set.size < 3 && guard++ < 100) {
    const d = pvAnswer + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 9) | 0));
    if (d >= 10 && d <= 99) set.add(d);
  }
  let f = 11;
  while (set.size < 3 && f <= 99) { if (!set.has(f)) set.add(f); f += 7; }
  renderOptions("pv-options", shuffle([...set]), answerPlace);
}

function answerPlace(num, btn, e) {
  if (locked) return;
  if (num === pvAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("pv-fb", `${pvAnswer}! ${pick(PRAISE)}`);
    speak(`${pvAnswer}. Correct!`);
    later(() => {
      pvRound++;
      if (pvRound > PV_ROUNDS) {
        winGame("Place value pro! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Tens and ones master! 🏗️`);
      } else nextPlace();
    }, 1400);
  } else {
    sndBoop();
    ohFb("pv-fb", "Count the blue sticks (tens) first, then the pink cubes! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

