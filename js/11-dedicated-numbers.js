/* 11-dedicated-numbers.js — Dedicated number games: count, order, more/less, missing, add, sub. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 1: COUNT THE OBJECTS  (1 → 10)
   ============================================================ */
const COUNT_ROUNDS = 10;
let countRound = 0, targetCount = 0;

function startCount() {
  ensureAudio(); sndPop();
  mode = "count";
  countRound = 1;
  nextCountRound();
  show("screen-count");
}

function nextCountRound() {
  locked = false;
  clearFb("count-fb");
  $("count-round").textContent = `Round ${countRound} / ${COUNT_ROUNDS}`;
  targetCount = countRound;
  renderObjects("count-area", targetCount, pick(OBJECTS));
  renderOptions("count-options", makeOptions(targetCount), answerCount);
}

function answerCount(num, btn, e) {
  if (locked) return;
  if (num === targetCount) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("count-fb", pick(PRAISE));
    const objs = document.querySelectorAll("#count-area .obj");
    objs.forEach((o, i) => {
      setTimeout(() => {
        o.classList.add("counted");
        tone(400 + i * 60, 0, 0.12, "triangle", 0.18);
      }, i * 130);
    });
    later(() => {
      countRound++;
      if (countRound > COUNT_ROUNDS) {
        winGame("You counted to 10! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Counting superstar! 🌟`);
      } else nextCountRound();
    }, objs.length * 130 + 900);
  } else {
    sndBoop();
    ohFb("count-fb", "Try again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 2: NUMBERS IN ORDER  (tap 1 → 10)
   ============================================================ */
let expectingNext = 1;

function startOrder() {
  ensureAudio(); sndPop();
  mode = "order";
  expectingNext = 1;
  clearFb("order-fb");
  $("order-prompt").textContent = "Find number 1 👆";
  const grid = $("tile-grid");
  grid.innerHTML = "";
  shuffle([1,2,3,4,5,6,7,8,9,10]).forEach(n => {
    const t = document.createElement("button");
    t.className = "tile";
    t.textContent = n;
    t.onclick = (e) => tapTile(n, t, e);
    grid.appendChild(t);
  });
  show("screen-order");
}

function tapTile(n, tile, e) {
  if (tile.classList.contains("done")) return;
  if (n === expectingNext) {
    sndStep(n);
    tile.classList.add("done");
    tile.classList.remove("next-hint");
    expectingNext++;
    addStar(e);
    if (expectingNext > 10) {
      winGame("You counted to 10! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Number master! 🌟`);
      return;
    }
    $("order-prompt").textContent = `Find number ${expectingNext} 👆`;
    hintNext();
  } else {
    sndBoop();
    ohFb("order-fb", `That's ${n}. Find ${expectingNext}! 😊`);
    tile.classList.add("shake");
    later(() => tile.classList.remove("shake"), 450);
  }
}

function hintNext() {
  document.querySelectorAll("#tile-grid .tile").forEach(t => {
    t.classList.toggle("next-hint", !t.classList.contains("done") && +t.textContent === expectingNext);
  });
}

/* ============================================================
   GAME 3: MORE OR LESS  (compare two groups)
   ============================================================ */
const ML_ROUNDS = 10;
let mlRound = 0, mlCorrectSide = null;

function startMoreLess() {
  ensureAudio(); sndPop();
  mode = "moreless";
  mlRound = 1;
  nextMoreLess();
  show("screen-moreless");
}

function nextMoreLess() {
  locked = false;
  clearFb("ml-fb");
  $("ml-round").textContent = `Round ${mlRound} / ${ML_ROUNDS}`;

  let a = 1 + ((Math.random() * 9) | 0);
  let b = 1 + ((Math.random() * 9) | 0);
  while (b === a) b = 1 + ((Math.random() * 9) | 0);

  const leftN = Math.random() < 0.5 ? a : b;
  const rightN = a + b - leftN;
  mlCorrectSide = leftN > rightN ? "ml-left" : "ml-right";

  const kind = pick(OBJECTS);
  const left = $("ml-left"), right = $("ml-right");
  left.innerHTML = ""; right.innerHTML = "";
  left.classList.remove("winner"); right.classList.remove("winner");
  fillGroup(left, leftN, kind);
  fillGroup(right, rightN, kind);
}

function fillGroup(el, n, kind) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "obj";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.07) + "s";
    el.appendChild(s);
  }
}

function tapGroup(sideId, e) {
  if (locked) return;
  if (sideId === mlCorrectSide) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("ml-fb", pick(PRAISE));
    $(sideId).classList.add("winner");
    const objs = $(sideId).querySelectorAll(".obj");
    objs.forEach((o, i) => setTimeout(() => {
      o.classList.add("counted");
      tone(400 + i * 60, 0, 0.12, "triangle", 0.18);
    }, i * 110));
    later(() => {
      mlRound++;
      if (mlRound > ML_ROUNDS) {
        winGame("More or Less — you rock! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Comparison champ! 🌟`);
      } else nextMoreLess();
    }, objs.length * 110 + 900);
  } else {
    sndBoop();
    ohFb("ml-fb", "Count each side again 👀");
    $(sideId).classList.add("shake");
    later(() => $(sideId).classList.remove("shake"), 450);
  }
}

$("ml-left").onclick = (e) => tapGroup("ml-left", e);
$("ml-right").onclick = (e) => tapGroup("ml-right", e);

/* ============================================================
   GAME 4: MISSING NUMBER  (which number is hiding?)
   ============================================================ */
const MS_ROUNDS = 10;
let msRound = 0, msHidden = 0;

function startMissing() {
  ensureAudio(); sndPop();
  mode = "missing";
  msRound = 1;
  nextMissing();
  show("screen-missing");
}

function nextMissing() {
  locked = false;
  clearFb("ms-fb");
  $("ms-round").textContent = `Round ${msRound} / ${MS_ROUNDS}`;

  const len = 4 + Math.min(msRound, 4); // 5 → 8 numbers
  const seq = shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0, len).sort((x, y) => x - y);
  msHidden = pick(seq);

  const row = $("ms-seq");
  row.innerHTML = "";
  seq.forEach((n, i) => {
    const c = document.createElement("div");
    c.className = "chip" + (n === msHidden ? " gone" : "");
    c.textContent = n;
    c.style.animationDelay = (i * 0.07) + "s";
    row.appendChild(c);
  });

  renderOptions("ms-options", makeMissingOptions(msHidden, seq), answerMissing);
}

function answerMissing(num, btn, e) {
  if (locked) return;
  if (num === msHidden) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("ms-fb", pick(PRAISE));
    document.querySelectorAll("#ms-seq .chip.gone").forEach(c => {
      c.classList.remove("gone");
      c.style.animation = "pop-in 0.4s ease";
    });
    later(() => {
      msRound++;
      if (msRound > MS_ROUNDS) {
        winGame("All the numbers found! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Detective of numbers! 🌟`);
      } else nextMissing();
    }, 1200);
  } else {
    sndBoop();
    ohFb("ms-fb", "Look again! 🔍");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 5: HAPPY ADDING  (sums ≤ 10)
   ============================================================ */
const ADD_ROUNDS = 10;
let addRound = 0, addTotal = 0;

function startAdd() {
  ensureAudio(); sndPop();
  mode = "add";
  addRound = 1;
  nextAdd();
  show("screen-add");
}

function nextAdd() {
  locked = false;
  clearFb("add-fb");
  $("add-round").textContent = `Round ${addRound} / ${ADD_ROUNDS}`;

  const a = 1 + ((Math.random() * 4) | 0);
  const b = 1 + ((Math.random() * (9 - a)) | 0);
  addTotal = a + b;

  const kind = pick(OBJECTS);
  renderObjects("add-left", a, kind);
  renderObjects("add-right", b, kind);

  const box = $("add-box");
  box.textContent = "?";
  box.classList.remove("filled");

  renderOptions("add-options", makeOptions(addTotal), answerAdd);
}

function answerAdd(num, btn, e) {
  if (locked) return;
  if (num === addTotal) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("add-fb", pick(PRAISE));
    const box = $("add-box");
    box.textContent = addTotal;
    box.classList.add("filled");
    later(() => {
      addRound++;
      if (addRound > ADD_ROUNDS) {
        winGame("Adding is easy for you! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Math star! 🌟`);
      } else nextAdd();
    }, 1400);
  } else {
    sndBoop();
    ohFb("add-fb", "Count them all again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 6: TAKE AWAY  (subtraction)
   ============================================================ */
const SUB_ROUNDS = 10;
let subRound = 0, subLeft = 0;

function startSub() {
  ensureAudio(); sndPop();
  mode = "sub";
  subRound = 1;
  nextSub();
  show("screen-sub");
}

function nextSub() {
  locked = false;
  clearFb("sub-fb");
  $("sub-round").textContent = `Round ${subRound} / ${SUB_ROUNDS}`;

  const total = 3 + ((Math.random() * 8) | 0);
  const away = 1 + ((Math.random() * (total - 1)) | 0);
  subLeft = total - away;

  const kind = pick(OBJECTS);
  const area = $("sub-area");
  area.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const s = document.createElement("span");
    s.className = "obj";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.07) + "s";
    if (i >= subLeft) {
      setTimeout(() => s.classList.add("gone"), 500 + (i - subLeft) * 250);
    }
    area.appendChild(s);
  }

  renderOptions("sub-options", makeOptions(subLeft, [], 3, 10), answerSub);
}

function answerSub(num, btn, e) {
  if (locked) return;
  if (num === subLeft) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sub-fb", pick(PRAISE));
    later(() => {
      subRound++;
      if (subRound > SUB_ROUNDS) {
        winGame("Take Away — you did it! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Subtraction star! 🌟`);
      } else nextSub();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sub-fb", "Count the ones left! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

