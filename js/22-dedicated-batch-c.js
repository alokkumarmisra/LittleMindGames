/* 22-dedicated-batch-c.js — Batch C: 4 big kids games (logic grid, number grid, division, measurement, pattern finder, word scramble). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   NEW: 4 BIG KIDS GAMES (14 total)
   ============================================================ */

/* ---- BIG KIDS GAME 5: Division Dash ---- */
let dvRound = 0, dvAnswer = 0, dvQuotient = "", dvDividend = 0, dvDivisor = 0;
function startDivisionDash() { ensureAudio(); sndPop(); mode = "division"; dvRound = 1; nextDivisionDash(); show("screen-division"); }
function nextDivisionDash() {
  locked = false; clearFb("dv-fb");
  $("dv-round").textContent = `Round ${dvRound} / 10`;
  dvDivisor = 1 + ((Math.random()*4)|0) + 1; // 2-6
  dvAnswer = 1 + ((Math.random()*5)|0); // 1-6
  dvDividend = dvDivisor * dvAnswer;
  dvQuotient = `${dvDividend} ÷ ${dvDivisor}`;
  $("dv-hero-slot").innerHTML = `<div class="calc-hero">${dvQuotient} = ?</div>`;
  const opts = [dvAnswer];
  let g = 0;
  while (opts.length < 4 && g < 50) {
    const d = dvAnswer + (Math.random()<0.5?-1:1)*(1 + ((Math.random()*3)|0));
    if (d >= 1 && d <= 10 && !opts.includes(d)) opts.push(d);
    g++;
  }
  renderOptions("dv-options", shuffle(opts), (v, btn, e) => {
    if (locked) return;
    if (v === dvAnswer) { locked = true; sndYay(); addStar(e); yayFb("dv-fb", `${dvQuotient} = ${v}! ➗`); speak(`The answer is ${v}`);
      later(() => { dvRound++; dvRound > 10 ? winGame("Division Star! ➗", `You earned ${stars} star${stars===1?'s':''}!`) : nextDivisionDash(); }, 1400); }
    else { sndBoop(); ohFb("dv-fb", "Not quite!"); }
  }, (v, i) => { const b = document.createElement("button"); b.className = "opt c" + i; b.textContent = v; return b; });
  speak(`What is ${dvDividend} divided by ${dvDivisor}?`);
}

/* ---- BIG KIDS GAME 6: Measurement Magic ---- */
let mmgRound = 0, mmgLonger = 0;
function startMeasurementMagic() { ensureAudio(); sndPop(); mode = "measurement"; mmgRound = 1; nextMeasurementMagic(); show("screen-measure"); }
function nextMeasurementMagic() {
  locked = false; clearFb("mmg-fb");
  $("mmg-round").textContent = `Round ${mmgRound} / 10`;
  const lengths = [2,3,4,5,6,7,8];
  let l = lengths[(Math.random()*lengths.length)|0];
  let r = lengths[(Math.random()*lengths.length)|0];
  while (l === r) r = lengths[(Math.random()*lengths.length)|0];
  mmgLonger = l > r ? "left" : "right";
  const leftH = l * 18;
  const rightH = r * 18;
  $("mmg-row").innerHTML = `<div class="meas-group" id="mmg-left" onclick="mmgTap('left')" style="flex-direction:column;align-items:center;">
    <div class="meas-bar" style="width:40px;height:${leftH}px;">${l}</div>
    <div style="font-size:12px;margin-top:4px;">cm</div>
  </div>
  <div class="meas-group" id="mmg-right" onclick="mmgTap('right')" style="flex-direction:column;align-items:center;">
    <div class="meas-bar" style="width:40px;height:${rightH}px;">${r}</div>
    <div style="font-size:12px;margin-top:4px;">cm</div>
  </div>`;
  speak(`Which one is longer?`);
}
function mmgTap(side) {
  if (locked) return;
  if (side === mmgLonger) { locked = true; sndYay(); addStar();
    const el = $(`mmg-${side}`); el.classList.add("winner");
    yayFb("mmg-fb", `${side} is longer! 📏`); speak(`${side} is longer!`);
    later(() => { mmgRound++; mmgRound > 10 ? winGame("Measurement Master! 📏", `You earned ${stars} star${stars===1?'s':''}!`) : nextMeasurementMagic(); }, 1200); }
  else { sndBoop(); ohFb("mmg-fb", "That's not longer!"); }
}

/* ---- BIG KIDS GAME 7: Pattern Finder ---- */
const PF_PATTERNS = [
  {seq:["🔴","🔵","🔴","🔵","🔴"],ans:"🔵"},
  {seq:["⭐","🌙","⭐","🌙","⭐"],ans:"🌙"},
  {seq:["🟢","🟡","🟢","🟡","🟢"],ans:"🟡"},
  {seq:["❤️","💙","💛","❤️","💙"],ans:"💛"},
  {seq:["🔺","🔵","⭐","🔺","🔵"],ans:"⭐"},
  {seq:["🟣","🟢","🟣","🟢","🟣"],ans:"🟢"},
  {seq:["🟥","🟩","🟥","🟩","🟥"],ans:"🟩"},
  {seq:["💜","💚","💛","💜","💚"],ans:"💛"},
  {seq:["🔵","🔴","🟡","🔵","🔴"],ans:"🟡"},
  {seq:["💜","💚","💜","💚","💜"],ans:"💚"},
];
let pfRound = 0, pfAnswer = "";
function startPatternFinder() { ensureAudio(); sndPop(); mode = "patfinder"; pfRound = 1; nextPatternFinder(); show("screen-patfinder"); }
function nextPatternFinder() {
  locked = false; clearFb("pf-fb");
  $("pf-round").textContent = `Round ${pfRound} / 10`;
  const pat = PF_PATTERNS[pfRound - 1];
  pfAnswer = pat.ans;
  let rowHTML = pat.seq.map(s => `<div class="pf-item">${s}</div>`).join("");
  rowHTML += `<div class="pf-item q">?</div>`;
  $("pf-row").innerHTML = rowHTML;
  const allPatterns = PF_PATTERNS.map(p => p.ans);
  const wrongs = [...new Set(allPatterns.filter(a => a !== pfAnswer))].sort(() => Math.random()-0.5).slice(0, 3);
  renderOptions("pf-options", shuffle([pfAnswer, ...wrongs]), answerPatternFinder, (v, i) => {
    const b = document.createElement("button"); b.className = "opt c" + i; b.textContent = v; return b;
  });
  speak(`What comes next in the pattern?`);
}
function answerPatternFinder(name, btn, e) {
  if (locked) return;
  if (name === pfAnswer) { locked = true; sndYay(); addStar(e); yayFb("pf-fb", "Pattern found! 🔍"); speak("Yes!");
    later(() => { pfRound++; pfRound > 10 ? winGame("Pattern Pro! 🔍", `You earned ${stars} star${stars===1?'s':''}!`) : nextPatternFinder(); }, 1400); }
  else { sndBoop(); ohFb("pf-fb", "Wrong pattern!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 8: Word Scramble ---- */
let wsRound = 0, wsWord = "", wsLetters = [], wsPlaced = 0, wsPlacedTiles = [];
function startWordScramble() { ensureAudio(); sndPop(); mode = "wordscramble"; wsRound = 1; nextWordScramble(); show("screen-wscramble"); }
function nextWordScramble() {
  locked = false; clearFb("ws-fb"); wsPlaced = 0; wsPlacedTiles = [];
  $("ws-round").textContent = `Round ${wsRound} / 10`;
  const singleWords = WORDS.filter(w => !/\s/.test(w[1]));
  const w = pick(singleWords);
  wsWord = w[1].toUpperCase();
  wsLetters = shuffle(wsWord.split(""));
  let wg = 0;
  while (wsLetters.join("") === wsWord && wg++ < 40) wsLetters = shuffle(wsWord.split(""));
  /* show the picture + "?", never the word itself */
  $("ws-word").innerHTML = `<span class="w-emoji">${w[0]}</span><span class="w-text">?</span>`;
  $("ws-slots").innerHTML = wsWord.split("").map(() => `<div class="wb-slot" onclick="wsUndo()">_</div>`).join("");
  $("ws-tiles").innerHTML = wsLetters.map((l, i) => `<button class="wb-tile" onclick="wsTap(this,'${l}')" style="background:linear-gradient(180deg,#7ee081,#4cc85a 60%,#38ab48);">${l}</button>`).join("");
  speak(`Unscramble the word`);
}
/* tap a filled slot to take the last letter back */
function wsUndo() {
  if (locked || !wsPlaced) return;
  sndPop();
  const tile = wsPlacedTiles.pop();
  if (tile) tile.classList.remove("used");
  wsPlaced--;
  const slots = $("ws-slots").querySelectorAll(".wb-slot");
  slots[wsPlaced].textContent = "_";
  slots[wsPlaced].classList.remove("filled");
}
function wsTap(btn, letter) {
  if (locked) return;
  if (btn.classList.contains("used")) return;
  sndPop();
  const slotIdx = wsPlaced;
  const slots = $("ws-slots").querySelectorAll(".wb-slot");
  if (slotIdx < slots.length) {
    slots[slotIdx].textContent = letter;
    slots[slotIdx].classList.add("filled");
    btn.classList.add("used");
    wsPlacedTiles.push(btn);
    wsPlaced++;
    if (wsPlaced === wsWord.length) {
      const built = [...slots].map(s => s.textContent).join("");
      if (built === wsWord) {
        locked = true; sndYay(); addStar();
        yayFb("ws-fb", `${wsWord}! Correct! 🔤`); speak(wsWord);
        later(() => { wsRound++; wsRound > 10 ? winGame("Word Wizard! 🔤", `You earned ${stars} star${stars===1?'s':''}!`) : nextWordScramble(); }, 1400);
      } else {
        ohFb("ws-fb", "Not quite! Try again.");
        later(() => wsReset(), 1500);
      }
    }
  }
}
function wsReset() {
  wsPlaced = 0; wsPlacedTiles = []; locked = false;
  $("ws-slots").innerHTML = wsWord.split("").map(() => `<div class="wb-slot" onclick="wsUndo()">_</div>`).join("");
  $("ws-tiles").querySelectorAll(".wb-tile").forEach(t => t.classList.remove("used"));
  clearFb("ws-fb");
}

