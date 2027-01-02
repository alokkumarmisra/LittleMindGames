/* 15-dedicated-boards-memory.js — Memory match, count-to-100 board, logic trains. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 13: MEMORY MATCH  (8 pairs of animals)
   ============================================================ */
let memFirst = null, memLock = false, memPairs = 0;
const MEM_PAIRS = 8;
/* Tier-2 fix: name the matched animal out loud — vocabulary building for
   pre-readers, same pattern as the colour memory game ("Yes! Red matches!"). */
const MEM_NAMES = { "🐶": "Dog", "🐱": "Cat", "🐰": "Rabbit", "🦊": "Fox", "🐼": "Panda", "🐸": "Frog", "🦁": "Lion", "🐷": "Pig" };

function startMemory() {
  ensureAudio(); sndPop();
  mode = "memory";
  memFirst = null; memLock = false; memPairs = 0;
  clearFb("mem-fb");
  $("mem-label").textContent = "Find the pairs!";

  const grid = $("mem-grid");
  grid.innerHTML = "";
  const deck = shuffle([...MEM_EMOJI, ...MEM_EMOJI]);
  deck.forEach(emoji => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.emoji = emoji;
    card.innerHTML =
      '<div class="card-inner">' +
        '<div class="card-face card-front">❓</div>' +
        '<div class="card-face card-back">' + emoji + '</div>' +
      '</div>';
    card.onclick = () => flipCard(card);
    grid.appendChild(card);
  });
  show("screen-memory");
  speak("Find the matching pairs!");
}

function flipCard(card) {
  if (memLock || card.classList.contains("flipped") || card.classList.contains("matched")) return;
  sndFlip();
  card.classList.add("flipped");

  if (!memFirst) {
    memFirst = card;
    return;
  }

  const second = card;
  memLock = true;

  const first = memFirst;
  memFirst = null;
  if (first.dataset.emoji === second.dataset.emoji) {
    later(() => {
      sndMatch();
      first.classList.add("matched");
      second.classList.add("matched");
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      addStar();
      memPairs++;
      yayFb("mem-fb", pick(["A pair! 💕","Match! 🎉","Great eyes! 👀","You found it! ⭐"]));
      speak(`Match! ${MEM_NAMES[first.dataset.emoji] || "Great eyes!"}`);
      memLock = false;
      if (memPairs === MEM_PAIRS) {
        later(() => {
          winGame("You found all the pairs! 🎊", winSub("Memory champion! 🌟"));
        }, 600);
      }
    }, 350);
  } else {
    later(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      memLock = false;
    }, 900);
    speak("No match! Try again!");
  }
}

/* ============================================================
   GAME 14: COUNT TO 100  (hundred board — find hidden numbers)
   ============================================================ */
const HD_TARGETS = 10;
let hdFound = 0, hdHidden = [], hdCurrent = null, hdWrongTries = 0;

function startHundred() {
  startGame({ mode: "hundred", screen: "screen-hundred", reset() { hdFound = 0; }, next: buildBoard });
}

function buildBoard() {
  const grid = $("board-grid");
  grid.innerHTML = "";
  // pick 8 random numbers between 11 and 98 to hide
  const pool = [];
  for (let n = 11; n <= 98; n++) pool.push(n);
  hdHidden = shuffle(pool).slice(0, HD_TARGETS).sort((a, b) => a - b);

  for (let n = 1; n <= 100; n++) {
    const cell = document.createElement("button");
    cell.className = "board-cell";
    cell.dataset.num = n;
    cell.textContent = n;
    cell.style.animationDelay = (Math.min(n, 40) * 0.008) + "s";
    if (hdHidden.includes(n)) {
      cell.classList.add("hidden-cell");
      cell.textContent = "?";
    }
    cell.onclick = (e) => tapBoardCell(n, cell, e);
    grid.appendChild(cell);
  }
  nextHunt();
}

function nextHunt() {
  hdWrongTries = 0;
  // next hidden number not yet revealed
  hdCurrent = hdHidden.find(n => !document.querySelector(`.board-cell[data-num="${n}"].revealed`));
  if (!hdCurrent) {
    winGame("You found all the hidden numbers! 🎊",
      winSub("Hundred board hero! 🌟"));
    return;
  }
  $("hd-round").textContent = `Found ${hdFound} / ${HD_TARGETS}`;
  $("hd-prompt").textContent = `🔎 Tap the number ${hdCurrent} on the board!`;
  clearFb("hd-fb");
  speak(`Find the number ${hdCurrent}`);
}

function tapBoardCell(n, cell, e) {
  if (locked || cell.classList.contains("revealed")) return;

  if (n === hdCurrent) {
    locked = true;
    sndYay();
    addStar(e);
    cell.classList.remove("hidden-cell");
    cell.classList.add("revealed");
    cell.textContent = n;
    hdFound++;
    yayFb("hd-fb", `Yes! ${n}! ${pick(PRAISE)}`);
    later(() => {
      locked = false;
      nextHunt();
    }, 1100);
  } else {
    sndBoop();
    hdWrongTries++;
    cell.classList.add("shake");
    later(() => cell.classList.remove("shake"), 450);
    if (hdWrongTries >= 2) {
      // hint: pulse one of the still-hidden "?" cells so the child
      // knows the target is still out there (the old code pointed at
      // hdCurrent-1, which is usually a plain visible number)
      const hintCell = document.querySelector(`.board-cell.hidden-cell:not(.revealed)[data-num="${hdCurrent}"]`);
      if (hintCell) {
        hintCell.classList.add("target-hint");
        later(() => hintCell.classList.remove("target-hint"), 2500);
      }
      ohFb("hd-fb", `Keep looking! ${hdCurrent} is hiding somewhere on the board! 🔍`);
    } else {
      ohFb("hd-fb", "Not that one! Keep looking! 👀");
    }
  }
}

/* ============================================================
   GAME 15: LOGIC TRAINS  (number sequences — what comes next?)
   ============================================================ */
const LG_ROUNDS = 10;
let lgRound = 0, lgAnswer = 0;

function startLogic() {
  startGame({ mode: "logic", screen: "screen-logic", reset() { lgRound = 1; }, next: nextLogic });
}

function nextLogic() {
  locked = false;
  clearFb("lg-fb");
  $("lg-round").textContent = `Round ${lgRound} / ${LG_ROUNDS}`;

  // difficulty ramps: +1 → +2 → +5 → +10 → countdown
  let step, start, len, down = false;
  if (lgRound <= 2)      { step = 1;  start = 1 + ((Math.random() * 8) | 0);   len = 4; }
  else if (lgRound <= 4) { step = 2;  start = 1 + ((Math.random() * 6) | 0);   len = 4; }
  else if (lgRound <= 6) { step = 5;  start = ((Math.random() * 4) | 0);       len = 4; }
  else if (lgRound <= 8) { step = 10; start = 10 + ((Math.random() * 5) | 0);  len = 4; }
  else                   { step = 5;  start = 25 + ((Math.random() * 20) | 0); len = 4; down = true; }

  const seq = [];
  for (let i = 0; i < len; i++) seq.push(down ? start - i * step : start + i * step);
  lgAnswer = down ? start - len * step : start + len * step;

  const row = $("lg-row");
  row.innerHTML = "";
  seq.forEach((v, i) => {
    const c = document.createElement("div");
    c.className = "logic-chip";
    c.textContent = v;
    c.style.animationDelay = (i * 0.1) + "s";
    row.appendChild(c);
  });
  const q = document.createElement("div");
  q.className = "logic-chip q";
  q.textContent = "?";
  row.appendChild(q);

  $("lg-prompt").textContent = down
    ? "The train is going DOWN. What comes next? 🚂"
    : lgRound >= 7
      ? "The train is going UP. What comes next? 🚂"
      : "What comes next in the train? 🚂";
  speak(down ? "The train is going down. What comes next?" : "What comes next in the train?");

  // distractors: nearby numbers that are NOT already on the train and
  // NOT the answer (a distractor equal to a train number confuses kids)
  const shown = new Set(seq);
  const opts = [lgAnswer];
  const pool = [];
  for (let d = Math.max(1, lgAnswer - 12); d <= Math.min(120, lgAnswer + 12); d++) {
    if (d !== lgAnswer && !shown.has(d)) pool.push(d);
  }
  shuffle(pool);
  for (const d of pool) {
    if (opts.length >= 3) break;
    opts.push(d);
  }
  renderOptions("lg-options", shuffle(opts), answerLogic);
}

function answerLogic(num, btn, e) {
  answerTap({ fb: "lg-fb", okMsg: pick(PRAISE), wrongMsg: "Say the numbers out loud. How much does each hop add? 🗣️", speakOk: `${lgAnswer}!`,
    reveal() { const q = document.querySelector("#lg-row .q"); if (q) { q.classList.remove("q"); q.textContent = lgAnswer; } },
    delay: 1300,
    advance: () => { lgRound++; lgRound > LG_ROUNDS ? winGame("Logic train completed! 🎊", winSub("Big brain alert! 🧠")) : nextLogic(); } },
    num === lgAnswer, btn, e);
}

