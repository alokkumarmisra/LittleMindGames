/* 19-dedicated-letters2.js — Rhymes, missing letter, ABC train, vowel pop, letter hunt, case match, certificate. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 31: RHYME TIME  (which word rhymes?)
   ============================================================ */
const RT_ROUNDS = 10;
let rtRound = 0, rtPair = null, rtAnswer = null;

function startRhymes() {
  startGame({ mode: "rhymes", screen: "screen-rhymes", reset() { rtRound = 1; }, next: nextRhyme });
}

function rhymeEnding(word) {
  const w = word.toLowerCase();
  return w.length >= 5 ? w.slice(-3) : w.slice(-2);
}

function nextRhyme() {
  locked = false;
  clearFb("rt-fb");
  $("rt-round").textContent = `Round ${rtRound} / ${RT_ROUNDS}`;
  $("rt-prompt").textContent = "Which word sounds the same at the end? 👇";

  rtPair = pick(RHYME_PAIRS);
  // randomly make side A or side B the question word
  const flip = Math.random() < 0.5;
  const [emoA, wordA, emoB, wordB] = rtPair;
  const qEmoji = flip ? emoB : emoA;
  const qWord  = flip ? wordB : wordA;
  rtAnswer = flip ? [emoA, wordA] : [emoB, wordB];

  $("rt-word").innerHTML =
    `<span class="w-emoji">${qEmoji}</span><span class="w-text">${qWord}</span>`;
  speak(`Which word rhymes with ${qWord.toLowerCase()}?`);

  // 2 distractors: words whose ending does NOT rhyme with the question word
  const end = rhymeEnding(qWord);
  const pool = WORDS.map(w => w[1]).filter(w =>
    w.toLowerCase() !== qWord.toLowerCase() &&
    w.toLowerCase() !== rtAnswer[1].toLowerCase() && /* never duplicate the answer */
    rhymeEnding(w) !== end);
  const distractors = shuffle(pool).slice(0, 2);
  const opts = shuffle([[rtAnswer[0], rtAnswer[1]], ...distractors.map(w => [null, w])]);

  const box = $("rt-options");
  box.innerHTML = "";
  opts.forEach(([emo, word], i) => {
    const b = document.createElement("button");
    b.className = "rhyme-card c" + i;
    b.style.animationDelay = (i * 0.08) + "s";
    b.innerHTML = (emo ? `<span class="r-emoji">${emo}</span>` : "") +
                  `<span>${word}</span>`;
    b.onclick = (e) => answerRhyme(word, b, e);
    box.appendChild(b);
  });
}

function answerRhyme(word, btn, e) {
  answerTap({ fb: "rt-fb", okMsg: `${rtPair[1]} and ${rtPair[3]} rhyme! 🎵 ${pick(PRAISE)}`, wrongMsg: "Say both words out loud — do they sound the same? 😊", speakOk: `${rtPair[1]} and ${rtPair[3]} rhyme! Great job!`,
    reveal() { btn.style.transform = "scale(1.12)"; },
    delay: 1500,
    advance: () => { rtRound++; rtRound > RT_ROUNDS ? winGame("Rhyme master! 🎊", winSub("Rhyming champion! 🎵")) : nextRhyme(); } },
    word === rtAnswer[1], btn, e);
}

/* ============================================================
   GAME 32: MISSING LETTER  (finish the word!)
   ============================================================ */
const FL_ROUNDS = 10;
let flRound = 0, flWord = null, flHidden = 0, flAnswer = "";

function startFillIn() {
  startGame({ mode: "fillin", screen: "screen-fillin", reset() { flRound = 1; }, next: nextFillIn });
}

function nextFillIn() {
  locked = false;
  clearFb("fl-fb");
  $("fl-round").textContent = `Round ${flRound} / ${FL_ROUNDS}`;
  $("fl-prompt").textContent = "One letter is hiding. Which one? 👇";

  flWord = pick(WORDS);
  const word = flWord[1];
  // hide one letter — never a space, never the last character
  const letterIdx = [...word].map((ch, i) => i)
    .filter(i => i < word.length - 1 && /[A-Za-z]/.test(word[i]));
  flHidden = pick(letterIdx);
  flAnswer = word[flHidden].toUpperCase();

  $("fl-word").innerHTML =
    `<span class="w-emoji">${flWord[0]}</span>` +
    `<span class="w-text">${word.slice(0, flHidden)}?${word.slice(flHidden + 1)}</span>`;
  speak(`What letter is missing? ${word.slice(0, flHidden)}, blank, ${word.slice(flHidden + 1)}`);

  // letter chips: one per letter, the hidden one blinks
  const row = $("fl-row");
  row.innerHTML = "";
  word.split("").forEach((ch, i) => {
    const c = document.createElement("div");
    c.className = "fill-chip" + (i === flHidden ? " gone" : "");
    c.textContent = ch;
    c.style.animationDelay = (i * 0.06) + "s";
    row.appendChild(c);
  });

  const opts = makeLetterOptions(flAnswer, 3);
  renderOptions("fl-options", opts, answerFillIn, letterOpt);
}

function answerFillIn(letter, btn, e) {
  answerTap({ fb: "fl-fb", okMsg: `${flWord[1]}! ${flAnswer} was missing! ${pick(PRAISE)}`, wrongMsg: "Look at the picture and say the word slowly! 😊", speakOk: `${flWord[1]}. Well done!`,
    reveal() { document.querySelectorAll("#fl-row .fill-chip.gone").forEach(c => { c.classList.remove("gone"); c.style.animation = "pop-in 0.4s ease"; }); },
    delay: 1400,
    advance: () => { flRound++; flRound > FL_ROUNDS ? winGame("Word detective! 🎊", winSub("Missing letter master! 🧩")) : nextFillIn(); } },
    letter === flAnswer, btn, e);
}

/* ============================================================
   GAME 33: ABC TRAIN  (tap A → Z in order)
   ============================================================ */
let aoExpecting = 0;   // index into ALPHABET of the next letter to tap

function startAbcOrder() {
  ensureAudio(); sndPop();
  mode = "abcorder";
  aoExpecting = 0;
  clearFb("ao-fb");
  $("ao-prompt").textContent = "Find letter A 👆";
  const grid = $("ao-grid");
  grid.innerHTML = "";
  shuffle([...ALPHABET]).forEach((L, i) => {
    const t = document.createElement("button");
    t.className = "tile";
    t.textContent = L;
    t.dataset.letter = L;
    t.style.animationDelay = (i * 0.03) + "s";
    t.onclick = (e) => tapAbcTile(L, t, e);
    grid.appendChild(t);
  });
  show("screen-abcorder");
  /* Tier-2 fix: the round-1 prompt was never spoken — the per-tap speech
     only starts after the first correct tile. Mirror Numbers in Order. */
  speak("Find letter A");
}

function tapAbcTile(letter, tile, e) {
  if (tile.classList.contains("done")) return;
  if (letter === ALPHABET[aoExpecting]) {
    sndStep(aoExpecting);
    tile.classList.add("done");
    tile.classList.remove("next-hint");
    aoExpecting++;
    addStar(e);
    if (aoExpecting >= ALPHABET.length) {
      winGame("You know your ABCs! 🎊", winSub("Alphabet conductor! 🚂"));
      return;
    }
    $("ao-prompt").textContent = `Find letter ${ALPHABET[aoExpecting]} 👆`;
    speak(ALPHABET[aoExpecting]);
    hintAbcNext();
  } else {
    sndBoop();
    ohFb("ao-fb", `That's ${letter}. Find ${ALPHABET[aoExpecting]}! 😊`);
    tile.classList.add("shake");
    later(() => tile.classList.remove("shake"), 450);
  }
}

function hintAbcNext() {
  document.querySelectorAll("#ao-grid .tile").forEach(t => {
    t.classList.toggle("next-hint", !t.classList.contains("done") && t.dataset.letter === ALPHABET[aoExpecting]);
  });
}

/* ============================================================
   GAME 34: VOWEL POP  (pop the hidden vowels!)
   ============================================================ */
const VP_ROUNDS = 10;
let vpRound = 0, vpVowelsLeft = 0;

function startVowels() {
  startGame({ mode: "vowels", screen: "screen-vowels", reset() { vpRound = 1; }, next: nextVowels });
}

function nextVowels() {
  locked = false;
  clearFb("vp-fb");
  $("vp-round").textContent = `Round ${vpRound} / ${VP_ROUNDS}`;

  // 8 letters per round: 2–4 vowels hidden among consonants
  const nVowels = 2 + ((Math.random() * 3) | 0);
  const nCons = 8 - nVowels;
  const consPool = ALPHABET.filter(L => !VOWELS.includes(L));
  const letters = shuffle([
    ...shuffle([...VOWELS]).slice(0, nVowels),
    ...shuffle(consPool).slice(0, nCons),
  ]);
  vpVowelsLeft = nVowels;

  $("vp-prompt").textContent = `Pop all ${nVowels} vowels hiding in the garden! 🎈`;
  speak(`Pop the vowels! There are ${nVowels} hiding.`);

  const grid = $("vp-grid");
  grid.innerHTML = "";
  letters.forEach((L, i) => {
    const b = document.createElement("button");
    b.className = "vpop";
    b.textContent = L;
    b.dataset.letter = L;
    b.style.animationDelay = (i * 0.09) + "s";
    b.onclick = (e) => popVowel(L, b, e);
    grid.appendChild(b);
  });
}

function popVowel(letter, btn, e) {
  if (locked || btn.classList.contains("popped")) return;
  if (VOWELS.includes(letter)) {
    sndStep(5 - vpVowelsLeft);
    btn.classList.add("popped");
    burstSparkles(e.clientX, e.clientY, 8);
    vpVowelsLeft--;
    if (vpVowelsLeft === 0) {
      locked = true;
      sndYay();
      addStar(e);
      yayFb("vp-fb", `All the vowels popped! ${pick(PRAISE)}`);
      speak("All the vowels popped! Great job!");
      later(() => {
        vpRound++;
        if (vpRound > VP_ROUNDS) {
          winGame("Vowel popper! 🎊", winSub("A E I O U champion! 🎈"));
        } else {
          locked = false;
          nextVowels();
        }
      }, 1300);
    } else {
      ohFb("vp-fb", `${vpVowelsLeft} more to go! Keep popping! 🎈`);
    }
  } else {
    sndBoop();
    ohFb("vp-fb", `${letter} is a consonant — find A, E, I, O or U! 😊`);
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 35: LETTER HUNT  (find all the hidden copies!)
   ============================================================ */
const LH_ROUNDS = 10;
let lhRound = 0, lhTarget = "", lhLeft = 0;

function startHunt() {
  startGame({ mode: "hunt", screen: "screen-hunt", reset() { lhRound = 1; }, next: nextLetterHunt });
}

function nextLetterHunt() {
  locked = false;
  clearFb("lh-fb");
  $("lh-round").textContent = `Round ${lhRound} / ${LH_ROUNDS}`;

  lhTarget = pick(ALPHABET);
  const nTarget = 3 + ((Math.random() * 2) | 0);   // 3–4 hidden copies
  const others = shuffle(ALPHABET.filter(L => L !== lhTarget)).slice(0, 15 - nTarget);
  lhLeft = nTarget;

  $("lh-prompt").textContent = `Find all ${nTarget} hidden ${lhTarget}'s! Tap them! 👆`;
  speak(`Find all the letter ${lhTarget} letters!`);

  const grid = $("lh-grid");
  grid.innerHTML = "";
  shuffle([
    ...Array(nTarget).fill(lhTarget),
    ...others,
  ]).forEach((L, i) => {
    const t = document.createElement("button");
    t.className = "tile";
    t.textContent = L;
    t.dataset.letter = L;
    t.style.animationDelay = (i * 0.04) + "s";
    t.onclick = (e) => tapHuntTile(L, t, e);
    grid.appendChild(t);
  });
}

function tapHuntTile(letter, tile, e) {
  if (locked || tile.classList.contains("done")) return;
  if (letter === lhTarget) {
    sndStep(4 - lhLeft);
    tile.classList.add("done");
    burstSparkles(e.clientX, e.clientY, 6);
    lhLeft--;
    addStar(e);
    if (lhLeft === 0) {
      locked = true;
      sndYay();
      yayFb("lh-fb", `You found all the ${lhTarget}'s! ${pick(PRAISE)}`);
      speak(`All the letter ${lhTarget} letters found! Great job!`);
      later(() => {
        lhRound++;
        if (lhRound > LH_ROUNDS) {
          winGame("Letter detective! 🎊", winSub("Hidden letter hunter! 🔍"));
        } else {
          locked = false;
          nextLetterHunt();       }
      }, 1400);
    } else {
      ohFb("lh-fb", `${lhLeft} more ${lhTarget}${lhLeft === 1 ? "" : "'s"} to find! Keep looking! 👀`);
    }
  } else {
    sndBoop();
    ohFb("lh-fb", `That's a ${letter}. Look for ${lhTarget}! 😊`);
    tile.classList.add("shake");
    later(() => tile.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 36: BIG & SMALL  (match upper & lowercase letters)
   ============================================================ */
const CS_ROUNDS = 10;
let csMatchRound = 0, csLetter = "", csHeroUpper = true;

function startCaseMatch() {
  startGame({ mode: "case", screen: "screen-case", reset() { csMatchRound = 1; }, next: nextCase });
}

function nextCase() {
  locked = false;
  clearFb("case-fb");
  $("case-round").textContent = `Round ${csMatchRound} / ${CS_ROUNDS}`;

  csLetter = pick(ALPHABET);
  csHeroUpper = Math.random() < 0.5;
  const hero = csHeroUpper ? csLetter : csLetter.toLowerCase();
  const answer = csHeroUpper ? csLetter.toLowerCase() : csLetter;

  $("case-prompt").textContent = csHeroUpper
    ? "Find the SMALL letter that matches the BIG one! 👇"
    : "Find the BIG letter that matches the small one! 👇";
  speak(csHeroUpper
    ? `Find the small letter ${answer}`
    : `Find the big letter ${csLetter}`);

  $("case-hero").innerHTML = `<div class="letter-hero case-hero">${hero}</div>`;

  // 3 options in the opposite case: correct + 2 distractors
  const set = new Set([answer]);
  let guard = 0;
  while (set.size < 3 && guard++ < 200) {
    const L = pick(ALPHABET);
    const v = csHeroUpper ? L.toLowerCase() : L;
    if (v !== answer) set.add(v);
  }
  renderOptions("case-options", shuffle([...set]), answerCase, caseOpt);
}

function caseOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt letter case-opt";
  b.textContent = v;
  return b;
}

function answerCase(letter, btn, e) {
  const answer = csHeroUpper ? csLetter.toLowerCase() : csLetter;
  answerTap({ fb: "case-fb", okMsg: `${csLetter} and ${answer} match! ${pick(PRAISE)}`, wrongMsg: "That one doesn't match. Look for the same letter! 😊", speakOk: `${csLetter}! Yes, they match!`, delay: 1400,
    advance: () => { csMatchRound++; csMatchRound > CS_ROUNDS ? winGame("Case match champion! 🎊", winSub("Big and small expert! 🔠")) : nextCase(); } },
    letter === answer, btn, e);
}

/* ============================================================
   CERTIFICATE  (unlocks at 50 stars — printable)
   ============================================================ */
const CERT_STAR_GOAL = 50;

/* Reward economy: a rank ladder over the one-time 50-star unlock, so the
   lifetime star total keeps meaning something long after the certificate.
   The daily hero bonus (+3/day) and the welcome 200-star track feed it. */
const CERT_RANKS = [
  { min: 50, name: "Bronze Star", emoji: "\u{1F949}" },
  { min: 150, name: "Silver Star", emoji: "\u{1F948}" },
  { min: 300, name: "Gold Star", emoji: "\u{1F947}" },
];
function certRank() {
  let cur = null, next = null;
  for (const r of CERT_RANKS) { if (stars >= r.min) cur = r; else { next = r; break; } }
  return { cur, next };
}

function openCertificate() {
  ensureAudio(); sndPop();
  mode = "cert";
  const unlocked = stars >= CERT_STAR_GOAL;

  $("cert-lock-msg").style.display = unlocked ? "none" : "block";
  $("cert-name-row").style.display = unlocked ? "flex" : "none";
  $("certificate").style.display = unlocked ? "block" : "none";

  if (!unlocked) {
    $("cert-lock-text").innerHTML =
      `🔒 Collect <b>${CERT_STAR_GOAL - stars}</b> more star${CERT_STAR_GOAL - stars === 1 ? "" : "s"} to unlock your certificate!<br>` +
      `You have ⭐ ${stars} so far. You've completed ${gamesWon.size} game${gamesWon.size === 1 ? "" : "s"}. Keep playing! 💪<br>` +
      `Rank ladder: ` + CERT_RANKS.map(r => r.emoji + " " + r.name.split(" ")[0] + " " + r.min).join(" • ");
  } else {
    // restore the child's previously saved name without inserting HTML
    $("cert-name").value = certName;
    updateCertName();
  }
  show("screen-cert");
}

function updateCertName() {
  const name = $("cert-name").value.trim().slice(0, 24);
  certName = name;
  saveProgress();
  $("cert-name-display").textContent = name || "Superstar";
  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  $("cert-date").textContent = today;
  /* Reward economy: the printable keepsake carries the child's current rank */
  const rk = certRank();
  const rankEl = $("cert-rank");
  if (rankEl) rankEl.textContent = rk.cur ? rk.cur.emoji + " " + rk.cur.name + " Champion" : "";
  $("cert-stars-row").textContent = "⭐".repeat(Math.min(10, Math.max(5, Math.round(stars / 10))));
  $("cert-body-text").innerHTML =
    `for playing <b>${gamesWon.size}</b> learning game${gamesWon.size === 1 ? "" : "s"}, earning <b>${stars}</b> star${stars === 1 ? "" : "s"}, ` +
    `and becoming a <b>counting, letters &amp; logic champion!</b> 🌟`;
}

function printCertificate() {
  if (stars < CERT_STAR_GOAL) return;
  sndPop();
  // ensure the print layout shows only the certificate
  show("screen-cert");
  later(() => window.print(), 150);
}

// wake up audio on the very first touch/click anywhere
document.addEventListener("pointerdown", ensureAudio, { once: true });

// preload voices (some browsers load them asynchronously)
if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

/* ---------------- 3D tilt on game cards ---------------- */
(function initCardTilt() {
  const MAX_TILT = 10; // degrees
  document.querySelectorAll(".game-card").forEach(card => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return; // taps shouldn't tilt
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        `perspective(700px) rotateX(${(-py * MAX_TILT).toFixed(2)}deg) ` +
        `rotateY(${(px * MAX_TILT).toFixed(2)}deg) translateZ(24px) scale(1.05)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    card.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        `perspective(700px) rotateX(${(-py * MAX_TILT).toFixed(2)}deg) ` +
        `rotateY(${(px * MAX_TILT).toFixed(2)}deg) translateZ(4px) scale(0.96)`;
    });
    card.addEventListener("pointerup", () => {
      later(() => { card.style.transform = ""; }, 120);
    });
  });
})();

