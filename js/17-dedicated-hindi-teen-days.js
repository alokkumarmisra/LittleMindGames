/* 17-dedicated-hindi-teen-days.js — Hindi letters, teen numbers, days and months. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 17: हिंदी अक्षर  (Hindi vowels & consonants)
   ============================================================ */
const HI_ROUNDS = 10;
let hiRound = 0, hiLetter = null, hiMode = "recognize";

function startHindi() {
  ensureAudio(); sndPop();
  mode = "hindi";
  hiRound = 1;
  nextHindi();
  show("screen-hindi");
}

function hindiPool() {
  // first 5 rounds: vowels only (easier), then mix in consonants
  return hiRound <= 5 ? HINDI_VOWELS : [...HINDI_VOWELS, ...HINDI_CONSONANTS];
}

function nextHindi() {
  locked = false;
  clearFb("hi-fb");
  $("hi-round").textContent = `Round ${hiRound} / ${HI_ROUNDS}`;

  const pool = hindiPool();
  hiLetter = pick(pool);
  hiMode = (hiRound % 2 === 1) ? "recognize" : "word";

  const slot = $("hi-hero-slot");
  slot.innerHTML = "";

  if (hiMode === "recognize") {
    $("hi-prompt").textContent = `Tap the letter ${hiLetter[0] }! 👆`;
    speakHindi(`वर्ण ${hiLetter[0]} ढूँढो`);
    /* Golden hero tile with the target अक्षर (Devanagari face) — the
       screen must never be blank between prompt and the letter buttons. */
    slot.innerHTML = `<div class="letter-hero hindi-hero">${hiLetter[0]}</div>`;
  } else {
    $("hi-prompt").textContent = `Which letter is for ${hiLetter[1]}? 👇`;
    slot.innerHTML =
      '<div class="word-row hindi-word">' +
        `<span class="w-emoji">${hiLetter[2]}</span>` +
        `<span class="w-text">${hiLetter[1]}</span>` +
      '</div>';
    speakHindi(`${hiLetter[1]}। यह किस अक्षर से शुरू होता है?`);
  }

  // 3 options: correct + 2 distinct random letters from the pool
  const others = shuffle(pool.filter(h => h[0] !== hiLetter[0]));
  const opts = shuffle([hiLetter, others[0], others[1]]);
  renderOptions("hi-options", opts, answerHindi, hindiOpt);
}

function speakHindi(text) {
  // prefer a young-sounding Hindi voice, fall back to default
  if (!soundOn || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const hiVoice = kidVoiceFor("hi-IN");
    if (hiVoice) u.voice = hiVoice;
    u.rate = 0.85;
    u.pitch = 1.6; /* child-like */
    u.lang = "hi-IN";
    window.speechSynthesis.speak(u);
  } catch (e) { /* ignore */ }
}

function hindiOpt(h, i) {
  const b = document.createElement("button");
  b.className = "opt hindi-opt";
  b.textContent = h[0];
  return b;
}

function answerHindi(h, btn, e) {
  if (locked) return;
  if (h[0] === hiLetter[0]) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("hi-fb", `${hiLetter[0]} — ${hiLetter[1] }! ${pick(PRAISE)}`);
    speakHindi(`${hiLetter[0]}। बहुत बढ़िया!`);
    later(() => {
      hiRound++;
      if (hiRound > HI_ROUNDS) {
        winGame("शाबाश! You know your हिंदी! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! हिंदी champion! 🌟`);
      } else nextHindi();
    }, 1400);
  } else {
    sndBoop();
    ohFb("hi-fb", `That's ${h[0]}. Try again! 😊`);
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 18: TEEN NUMBERS  (10 + more = 11..20, ten-frame)
   ============================================================ */
const TN_ROUNDS = 10;
let tnRound = 0, tnTotal = 0;

function startTeen() {
  ensureAudio(); sndPop();
  mode = "teen";
  tnRound = 1;
  nextTeen();
  show("screen-teen");
}

function nextTeen() {
  locked = false;
  clearFb("tn-fb");
  $("tn-round").textContent = `Round ${tnRound} / ${TN_ROUNDS}`;
  $("tn-prompt").textContent = "One full box means 10! How many in all? 👇";

  // extra = 1..10  →  total = 11..20
  const extra = 1 + ((Math.random() * 10) | 0); /* 1..10 → totals 11..20 */
  tnTotal = 10 + extra;
  const kind = pick(OBJECTS);

  // the ten-frame box: always 10 slots, all filled
  const box = $("tn-box");
  box.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("div");
    s.className = "ten-slot filled";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.05) + "s";
    box.appendChild(s);
  }

  // the extra objects
  const ex = $("tn-extra");
  ex.innerHTML = "";
  for (let i = 0; i < extra; i++) {
    const s = document.createElement("span");
    s.className = "obj";
    s.textContent = kind;
    s.style.animationDelay = (0.5 + i * 0.08) + "s";
    ex.appendChild(s);
  }

  // options in the 11..20 range
  const set = new Set([tnTotal]);
  let guard = 0;
  while (set.size < 3 && guard++ < 100) {
    const d = tnTotal + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 3) | 0));
    if (d >= 11 && d <= 20) set.add(d);
  }
  renderOptions("tn-options", shuffle([...set]), answerTeen);
}

function answerTeen(num, btn, e) {
  if (locked) return;
  if (num === tnTotal) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("tn-fb", `10 and ${num - 10} more is ${num}! ${pick(PRAISE)}`);
    speak(`Ten and ${num - 10} more makes ${num}!`);
    later(() => {
      tnRound++;
      if (tnRound > TN_ROUNDS) {
        winGame("Teen numbers are easy! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Teen number hero! 🌟`);
      } else nextTeen();
    }, 1500);
  } else {
    sndBoop();
    ohFb("tn-fb", "Count the big box first — it's 10! Then add the rest 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 19: DAYS & MONTHS  (find the missing day/month)
   ============================================================ */
const DM_ROUNDS = 10;
const DAYS = [
  ["Sunday","☀️"],["Monday","🌙"],["Tuesday","🔥"],["Wednesday","💧"],
  ["Thursday","🌳"],["Friday","⭐"],["Saturday","🎈"],
];
const MONTHS = [
  ["January","🎆"],["February","💝"],["March","🐰"],["April","🌸"],
  ["May","🌿"],["June","☀️"],["July","🏖️"],["August","🌞"],
  ["September","🎒"],["October","🎃"],["November","🍂"],["December","🎄"],
];
let dmRound = 0, dmMissing = null, dmIsMonth = false;

function startDaysMonths() {
  ensureAudio(); sndPop();
  mode = "daysmonths";
  dmRound = 1;
  nextDaysMonths();
  show("screen-daysmonths");
}

function nextDaysMonths() {
  locked = false;
  clearFb("dm-fb");
  $("dm-round").textContent = `Round ${dmRound} / ${DM_ROUNDS}`;

  // alternate: odd rounds = days of week, even rounds = months
  dmIsMonth = (dmRound % 2 === 0);
  const list = dmIsMonth ? MONTHS : DAYS;
  const idx = (Math.random() * list.length) | 0;
  dmMissing = list[idx];

  const strip = $("dm-strip");
  strip.className = "strip-grid " + (dmIsMonth ? "strip-months" : "strip-days");
  strip.innerHTML = "";
  list.forEach((item, i) => {
    const cell = document.createElement("div");
    if (i === idx) {
      cell.className = "strip-cell missing";
      cell.textContent = "?";
    } else {
      cell.className = "strip-cell";
      cell.innerHTML = `<span class="s-emoji">${item[1]}</span><span>${item[0]}</span>`;
      cell.style.animationDelay = (i * 0.04) + "s";
    }
    strip.appendChild(cell);
  });

  $("dm-prompt").textContent = dmIsMonth
    ? "Which MONTH is missing? 👇"
    : "Which DAY is missing? 👇";
  speak(dmIsMonth ? "Which month is missing?" : "Which day is missing?");

  // 3 name options: missing + 2 others
  const others = shuffle(list.filter((_, i) => i !== idx)).slice(0, 2);
  renderOptions("dm-options", shuffle([dmMissing, ...others]), answerDaysMonths, dmOpt);
}

function dmOpt(item, i) {
  const b = document.createElement("button");
  b.className = "opt dm-opt";
  b.textContent = item[0];
  return b;
}

function answerDaysMonths(item, btn, e) {
  if (locked) return;
  if (item[0] === dmMissing[0]) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("dm-fb", `${item[0]}! ${pick(PRAISE)}`);
    speak(`Yes! ${item[0]}`);
    // fill the missing cell
    const cell = document.querySelector("#dm-strip .missing");
    if (cell) {
      cell.classList.remove("missing");
      cell.classList.add("filled-cell");
      cell.innerHTML = `<span class="s-emoji">${item[1]}</span><span>${item[0]}</span>`;
    }
    later(() => {
      dmRound++;
      if (dmRound > DM_ROUNDS) {
        winGame("You know your calendar! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Days and months master! 🌟`);
      } else nextDaysMonths();
    }, 1400);
  } else {
    sndBoop();
    ohFb("dm-fb", "Look at the days in order! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

