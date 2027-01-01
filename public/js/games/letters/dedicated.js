/* 12-dedicated-letters.js — Dedicated letter games: alphabet ABC, word bug. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 7: ALPHABET ABC  (letters A–Z)
   ============================================================ */
const AB_ROUNDS = 10;
let abRound = 0, abLetter = "", abMode = "recognize";

function startAlphabet() {
  ensureAudio(); sndPop();
  mode = "alphabet";
  abRound = 1;
  nextAlphabet();
  show("screen-alphabet");
}

function nextAlphabet() {
  locked = false;
  clearFb("ab-fb");
  $("ab-round").textContent = `Round ${abRound} / ${AB_ROUNDS}`;

  abLetter = pick(ALPHABET);
  abMode = (abRound % 2 === 1) ? "recognize" : "sound";

  const slot = $("ab-hero-slot");
  slot.innerHTML = "";

  if (abMode === "recognize") {
    $("ab-prompt").textContent = `Tap the letter ${abLetter}! 👆`;
    speak(`Find the letter ${abLetter}`);
    /* Golden hero tile with the target letter — never leave the screen
       blank between the prompt and the letter buttons. */
    slot.innerHTML = `<div class="letter-hero">${abLetter}</div>`;
  } else {
    $("ab-prompt").textContent = `Which word starts with ${abLetter}? 👇`;
    const word = pickWordStartingWith(abLetter);
    slot.innerHTML =
      '<div class="word-row">' +
        `<span class="w-emoji">${word[0]}</span>` +
        `<span class="w-text">${word[1]}</span>` +
      '</div>';
    speak(`${word[1]}. Which letter starts this word?`);
  }

  const opts = makeLetterOptions(abLetter, 3);
  renderOptions("ab-options", opts, answerAlphabet, letterOpt);
}

function pickWordStartingWith(letter) {
  const match = WORDS.find(w => w[1][0].toUpperCase() === letter);
  return match || pick(WORDS);
}

function makeLetterOptions(correct, count) {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    const L = pick(ALPHABET);
    if (L !== correct) set.add(L);
  }
  return shuffle([...set]);
}

function letterOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt letter";
  b.textContent = v;
  return b;
}

function answerAlphabet(letter, btn, e) {
  if (locked) return;
  if (letter === abLetter) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("ab-fb", pick(PRAISE));
    speak(`${abLetter}! Yes!`);
    later(() => {
      abRound++;
      if (abRound > AB_ROUNDS) {
        winGame("You know your ABCs! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Alphabet champion! 🌟`);
      } else nextAlphabet();
    }, 1300);
  } else {
    sndBoop();
    ohFb("ab-fb", `That's ${letter}. Try again! 😊`);
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 8: WORD BUG  (word → starting letter)
   ============================================================ */
const WB_ROUNDS = 10;
let wbRound = 0, wbWord = null;

function startWords() {
  ensureAudio(); sndPop();
  mode = "words";
  wbRound = 1;
  nextWord();
  show("screen-words");
}

function nextWord() {
  locked = false;
  clearFb("wb-fb");
  $("wb-round").textContent = `Round ${wbRound} / ${WB_ROUNDS}`;
  $("wb-prompt").textContent = "Which letter does it start with? 👇";

  wbWord = pick(WORDS);
  $("wb-word").innerHTML =
    `<span class="w-emoji">${wbWord[0]}</span>` +
    `<span class="w-text">${wbWord[1]}</span>`;
  speak(wbWord[1]);

  const startL = wbWord[1][0].toUpperCase();
  const opts = makeLetterOptions(startL, 3);
  renderOptions("wb-options", opts, answerWord, letterOpt);
}

function answerWord(letter, btn, e) {
  if (locked) return;
  const startL = wbWord[1][0].toUpperCase();
  if (letter === startL) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("wb-fb", `${wbWord[1]} starts with ${startL}! 🎉`);
    speak(`${wbWord[1]} starts with ${startL}! Great job!`);
    later(() => {
      wbRound++;
      if (wbRound > WB_ROUNDS) {
        winGame("You're a word wizard! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Reading star! 🌟`);
      } else nextWord();
    }, 1500);
  } else {
    sndBoop();
    ohFb("wb-fb", "Say the word out loud and try again! 😊");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

