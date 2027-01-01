/* 36-find-the-letter.js — Find the Letter: Picture Alphabet Challenge.
   Picture-based first-letter identification game hosted on the More Games
   page. Load order matters: classic (non-module) scripts share one scope. */
/* ============================================================
   FIND THE LETTER — PICTURE ALPHABET CHALLENGE  (v76 — GAME 05)
   A big picture appears (Apple, Dog, Carrot…). The child finds
   the letter its name starts with among 2–4 colourful letter
   buttons. Correct → glow, sparkles, happy voice, points, next
   picture. Wrong → gentle shake, soft boop, the picture pops
   again and another try is allowed; points are never deducted.
   120-item picture database: every letter A–Z has 3+ familiar
   words with child-friendly emoji illustrations. Categories
   (fruits / animals / veggies / birds / everyday / mixed),
   3 difficulty modes, 9 progressive levels (letter bands A–E…
   U–Z, then Fruits / Animals / Veggies challenges, then Mixed),
   optional small letters. Genuinely different from Catch the
   Correct Alphabet (falling letters), Touch & Blast (bubbles),
   Alphabet Match (pair matching) and Alphabet Train (sequencing):
   this is a picture → first-letter identification quiz.
   NOT part of the GAMES registry: no category card, serial or
   hub stars; progress lives in its own storage key.
   ============================================================ */

MUSIC_FOR_MODE["find-the-letter"] = "letters";

/* ---------------- question database ----------------
   w = word (first letter = the answer), e = emoji picture,
   c = category. Every letter A–Z has at least 3 entries and
   every word is checked: spelling, starting letter, familiar
   vocabulary, age-appropriate. */
const FLTR_DB = [
  /* A */ { w: "Apple", e: "🍎", c: "fruits" }, { w: "Ant", e: "🐜", c: "animals" }, { w: "Airplane", e: "✈️", c: "everyday" }, { w: "Avocado", e: "🥑", c: "fruits" },
  /* B */ { w: "Ball", e: "⚽", c: "everyday" }, { w: "Banana", e: "🍌", c: "fruits" }, { w: "Butterfly", e: "🦋", c: "animals" }, { w: "Book", e: "📖", c: "everyday" }, { w: "Bear", e: "🐻", c: "animals" }, { w: "Balloon", e: "🎈", c: "everyday" },
  /* C */ { w: "Cat", e: "🐱", c: "animals" }, { w: "Car", e: "🚗", c: "everyday" }, { w: "Cake", e: "🎂", c: "everyday" }, { w: "Carrot", e: "🥕", c: "vegetables" }, { w: "Cow", e: "🐮", c: "animals" }, { w: "Chair", e: "🪑", c: "everyday" }, { w: "Clock", e: "⏰", c: "everyday" }, { w: "Cucumber", e: "🥒", c: "vegetables" }, { w: "Corn", e: "🌽", c: "vegetables" }, { w: "Cherry", e: "🍒", c: "fruits" }, { w: "Chicken", e: "🐔", c: "birds" },
  /* D */ { w: "Dog", e: "🐶", c: "animals" }, { w: "Duck", e: "🦆", c: "birds" }, { w: "Drum", e: "🥁", c: "everyday" }, { w: "Door", e: "🚪", c: "everyday" }, { w: "Dolphin", e: "🐬", c: "animals" },
  /* E */ { w: "Elephant", e: "🐘", c: "animals" }, { w: "Egg", e: "🥚", c: "everyday" }, { w: "Eagle", e: "🦅", c: "birds" }, { w: "Eggplant", e: "🍆", c: "vegetables" },
  /* F */ { w: "Fish", e: "🐟", c: "animals" }, { w: "Frog", e: "🐸", c: "animals" }, { w: "Flower", e: "🌸", c: "everyday" }, { w: "Flamingo", e: "🦩", c: "birds" },
  /* G */ { w: "Grapes", e: "🍇", c: "fruits" }, { w: "Goat", e: "🐐", c: "animals" }, { w: "Guitar", e: "🎸", c: "everyday" }, { w: "Gift", e: "🎁", c: "everyday" }, { w: "Gorilla", e: "🦍", c: "animals" },
  /* H */ { w: "Horse", e: "🐴", c: "animals" }, { w: "Hat", e: "👒", c: "everyday" }, { w: "House", e: "🏠", c: "everyday" }, { w: "Helicopter", e: "🚁", c: "everyday" },
  /* I */ { w: "Ice cream", e: "🍦", c: "everyday" }, { w: "Igloo", e: "❄️", c: "everyday" }, { w: "Insect", e: "🐛", c: "animals" },
  /* J */ { w: "Juice", e: "🧃", c: "everyday" }, { w: "Jellyfish", e: "🪼", c: "animals" }, { w: "Jug", e: "🏺", c: "everyday" },
  /* K */ { w: "Kite", e: "🪁", c: "everyday" }, { w: "Key", e: "🗝️", c: "everyday" }, { w: "Kangaroo", e: "🦘", c: "animals" }, { w: "Koala", e: "🐨", c: "animals" },
  /* L */ { w: "Lion", e: "🦁", c: "animals" }, { w: "Lemon", e: "🍋", c: "fruits" }, { w: "Leaf", e: "🍃", c: "everyday" }, { w: "Lollipop", e: "🍭", c: "everyday" }, { w: "Lock", e: "🔒", c: "everyday" },
  /* M */ { w: "Mango", e: "🥭", c: "fruits" }, { w: "Monkey", e: "🐵", c: "animals" }, { w: "Moon", e: "🌙", c: "everyday" }, { w: "Melon", e: "🍈", c: "fruits" }, { w: "Mushroom", e: "🍄", c: "vegetables" }, { w: "Mouse", e: "🐭", c: "animals" }, { w: "Milk", e: "🥛", c: "everyday" },
  /* N */ { w: "Nest", e: "🪺", c: "animals" }, { w: "Nose", e: "👃", c: "everyday" }, { w: "Notebook", e: "📓", c: "everyday" }, { w: "Nut", e: "🥜", c: "everyday" },
  /* O */ { w: "Orange", e: "🍊", c: "fruits" }, { w: "Owl", e: "🦉", c: "birds" }, { w: "Octopus", e: "🐙", c: "animals" }, { w: "Onion", e: "🧅", c: "vegetables" },
  /* P */ { w: "Parrot", e: "🦜", c: "birds" }, { w: "Penguin", e: "🐧", c: "birds" }, { w: "Pencil", e: "✏️", c: "everyday" }, { w: "Pear", e: "🍐", c: "fruits" }, { w: "Peach", e: "🍑", c: "fruits" }, { w: "Pineapple", e: "🍍", c: "fruits" }, { w: "Potato", e: "🥔", c: "vegetables" }, { w: "Pumpkin", e: "🎃", c: "vegetables" }, { w: "Pepper", e: "🌶️", c: "vegetables" },
  /* Q */ { w: "Queen", e: "👑", c: "everyday" }, { w: "Quilt", e: "🛏️", c: "everyday" }, { w: "Quail", e: "🐦", c: "birds" },
  /* R */ { w: "Rabbit", e: "🐰", c: "animals" }, { w: "Rainbow", e: "🌈", c: "everyday" }, { w: "Robot", e: "🤖", c: "everyday" },
  /* S */ { w: "Sun", e: "☀️", c: "everyday" }, { w: "Star", e: "⭐", c: "everyday" }, { w: "Strawberry", e: "🍓", c: "fruits" }, { w: "Snake", e: "🐍", c: "animals" }, { w: "Sheep", e: "🐑", c: "animals" }, { w: "Sock", e: "🧦", c: "everyday" }, { w: "Spoon", e: "🥄", c: "everyday" },
  /* T */ { w: "Tiger", e: "🐯", c: "animals" }, { w: "Train", e: "🚂", c: "everyday" }, { w: "Tomato", e: "🍅", c: "vegetables" }, { w: "Tree", e: "🌳", c: "everyday" }, { w: "Turtle", e: "🐢", c: "animals" }, { w: "Tea", e: "🍵", c: "everyday" },
  /* U */ { w: "Umbrella", e: "☂️", c: "everyday" }, { w: "Unicorn", e: "🦄", c: "everyday" }, { w: "Uniform", e: "🦺", c: "everyday" },
  /* V */ { w: "Van", e: "🚐", c: "everyday" }, { w: "Violin", e: "🎻", c: "everyday" }, { w: "Volcano", e: "🌋", c: "everyday" },
  /* W */ { w: "Watermelon", e: "🍉", c: "fruits" }, { w: "Watch", e: "⌚", c: "everyday" }, { w: "Whale", e: "🐋", c: "animals" }, { w: "Wolf", e: "🐺", c: "animals" },
  /* X */ { w: "Xylophone", e: "🎹", c: "everyday" }, { w: "X-ray", e: "🩻", c: "everyday" }, { w: "Xmas tree", e: "🎄", c: "everyday" },
  /* Y */ { w: "Yak", e: "🐃", c: "animals" }, { w: "Yo-yo", e: "🪀", c: "everyday" }, { w: "Yacht", e: "🛥️", c: "everyday" },
  /* Z */ { w: "Zebra", e: "🦓", c: "animals" }, { w: "Zoo", e: "🎪", c: "everyday" }, { w: "Zipper", e: "🤐", c: "everyday" },
];
const FLTR_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const FLTR_MODES = {
  easy:      { label: "Easy",      emoji: "🐢", ages: "Ages 3–4", choices: 2, questions: 5,  autoHint: 7000, note: "2 choices · 5 pics · hints on" },
  medium:    { label: "Medium",    emoji: "🐥", ages: "Ages 4–5", choices: 3, questions: 10, autoHint: 0,    note: "3 choices · 10 pics · mixed" },
  challenge: { label: "Challenge", emoji: "🦉", ages: "Ages 5–7", choices: 4, questions: 15, autoHint: 0,    note: "4 choices · 15 pics · no auto hints" },
};
const FLTR_LEVELS = [
  { label: "A–E",    band: "ABCDE"   },
  { label: "F–J",    band: "FGHIJ"   },
  { label: "K–O",    band: "KLMNO"   },
  { label: "P–T",    band: "PQRST"   },
  { label: "U–Z",    band: "UVWXYZ"  },
  { label: "Fruits", cat: "fruits"     },
  { label: "Animals", cat: "animals"   },
  { label: "Veggies", cat: "vegetables" },
  { label: "Mixed", band: null, cat: null },
];
const FLTR_CATS = [
  { id: "mixed",      label: "Mixed",   emoji: "🌈" },
  { id: "fruits",     label: "Fruits",  emoji: "🍓" },
  { id: "animals",    label: "Animals", emoji: "🦁" },
  { id: "vegetables", label: "Veggies", emoji: "🥕" },
  { id: "birds",      label: "Birds",   emoji: "🦜" },
  { id: "everyday",   label: "Everyday", emoji: "🚗" },
];
const FLTR_PRAISE = ["Wonderful!", "Excellent!", "Great job!", "Amazing!", "Superstar!", "Well done!", "You did it!", "Hooray!"];
const FLTR_STORE_KEY = "littlemindgames-find-the-letter-v1";
const FLTR_NEXT_MS = 1500;   /* celebration pause before the next picture */
const FLTR_TRANS_MS = 260;   /* picture transition */

let fltrMode = "easy";
let fltrLevel = 1;
let fltrCategory = "mixed";
let fltrLower = false;          /* optional lowercase answer letters */
let fltrStore = {
  best: { easy: 0, medium: 0, challenge: 0 },
  unlockedLevel: 1, wins: 0,
  opts: { sfx: true, voice: true, calm: false },
};
let fltrRun = null;
let fltrPaused = false;
let fltrBound = false;
let fltrQToken = 0;
let fltrFbToken = 0;
let fltrHintToken = 0;

/* ---------------- persistence ---------------- */
function fltrLoad() {
  try {
    const raw = localStorage.getItem(FLTR_STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.best && typeof d.best === "object") {
          for (const m of Object.keys(FLTR_MODES)) fltrStore.best[m] = Math.max(0, Math.floor(Number(d.best[m]) || 0));
        }
        fltrStore.unlockedLevel = Math.min(9, Math.max(1, Math.floor(Number(d.unlockedLevel) || 1)));
        fltrStore.wins = Math.max(0, Math.floor(Number(d.wins) || 0));
        if (FLTR_MODES[d.mode]) fltrMode = d.mode;
        if (d.level >= 1 && d.level <= fltrStore.unlockedLevel) fltrLevel = d.level;
        if (FLTR_CATS.some(x => x.id === d.category)) fltrCategory = d.category;
        fltrLower = d.lower === true;
        if (d.opts && typeof d.opts === "object") {
          for (const k of Object.keys(fltrStore.opts)) fltrStore.opts[k] = d.opts[k] !== false;
        }
      }
    } else if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fltrStore.opts.calm = true;   /* fresh install + OS asks for calm → honour it */
    }
  } catch (e) { /* fresh start */ }
  fltrSave();
}
function fltrSave() {
  try {
    localStorage.setItem(FLTR_STORE_KEY, JSON.stringify({
      best: fltrStore.best, unlockedLevel: fltrStore.unlockedLevel, wins: fltrStore.wins,
      mode: fltrMode, level: fltrLevel, category: fltrCategory, lower: fltrLower, opts: fltrStore.opts,
    }));
  } catch (e) { /* storage blocked — game still works */ }
}
function fltrCalm() { return fltrStore.opts.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function fltrSnd(fn) { if (fltrStore.opts.sfx) fn(); }
function fltrSay(text) { if (fltrStore.opts.voice) speak(text); }
function fltrShow(ch) { return fltrLower ? ch.toLowerCase() : ch; }
function fltrWord(item) { return item.w; }

/* ---------------- question generation ---------------- */
/* Pool for a level + category. Levels 1–5 filter a letter band by the
   chosen category; levels 6–8 are fixed category challenges; level 9 is
   every letter. If the strict pool cannot fill a round, the band is
   relaxed first, then the whole database — a round never runs short and
   never repeats a picture. */
function fltrPool(level, category, needed) {
  const lv = FLTR_LEVELS[level - 1] || FLTR_LEVELS[0];
  const cat = lv.cat || (category && category !== "mixed" ? category : null);
  let pool = FLTR_DB.filter(it => (!lv.band || lv.band.includes(it.w[0].toUpperCase())) && (!cat || it.c === cat));
  if (pool.length < needed && (lv.band || cat)) pool = FLTR_DB.filter(it => !cat || it.c === cat);
  if (pool.length < needed) pool = FLTR_DB.slice();
  return pool;
}
function fltrBuildQuestions(level, category, modeKey) {
  const M = FLTR_MODES[modeKey] || FLTR_MODES.easy;
  const pool = shuffle(fltrPool(level, category, M.questions).slice());
  const qs = [];
  for (let i = 0; i < M.questions; i++) {
    const item = pool[i % pool.length];
    const answer = item.w[0].toUpperCase();
    const others = shuffle(FLTR_LETTERS.split("").filter(ch => ch !== answer)).slice(0, M.choices - 1);
    qs.push({ item, answer, choices: shuffle([answer].concat(others)), hinted: false, ooped: false });
  }
  return qs;
}

/* ---------------- views ---------------- */
function fltrShowView(name) {
  const menu = $("fltr-menu"), play = $("fltr-play"), win = $("fltr-win");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  const chip = $("fltr-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose your setup";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else chip.textContent = FLTR_MODES[fltrMode].emoji + " " + FLTR_MODES[fltrMode].label + " · Lv " + fltrLevel;
  }
  const scr = $("screen-find-the-letter");
  if (scr) scr.classList.toggle("calm", fltrCalm());
  if (name !== "play") fltrPaused = false;
}
function currentFltrView() {
  const menu = $("fltr-menu"), win = $("fltr-win");
  if (menu && !menu.hidden) return "menu";
  if (win && !win.hidden) return "win";
  return "play";
}

/* ---------------- entry points ---------------- */
function startFindTheLetter() {
  ensureAudio(); fltrSnd(sndPop);
  fltrLoad();
  fltrRun = null;
  fltrPaused = false;
  fltrPaintMenu();
  fltrShowView("menu");
  mode = "find-the-letter";
  show("screen-find-the-letter");
}

function fltrBegin() {
  ensureAudio(); fltrSnd(sndPop);
  fltrStartRun();
}
function fltrPlayAgain() { ensureAudio(); fltrSnd(sndPop); fltrStartRun(); }
function fltrNextLevel() {
  if (fltrLevel >= 9) return;
  ensureAudio(); fltrSnd(sndPop);
  fltrLevel = Math.min(fltrLevel + 1, fltrStore.unlockedLevel);
  const lv = FLTR_LEVELS[fltrLevel - 1];
  if (lv.cat) fltrCategory = lv.cat;
  fltrSave();
  fltrStartRun();
}
function fltrRestart() {
  if (!fltrRun) return;
  ensureAudio(); fltrSnd(sndPop);
  fltrSetPauseUI(false);
  fltrStartRun();
}
function fltrTogglePause() {
  if (!fltrRun || fltrRun.done) return;
  fltrPaused = !fltrPaused;
  fltrSetPauseUI(fltrPaused);
  if (fltrPaused) fltrSnd(sndFlip); else fltrSnd(sndPop);
}
function fltrSetPauseUI(paused) {
  fltrPaused = paused;
  const ov = $("fltr-pause-overlay");
  if (ov) ov.hidden = !paused;
  const btn = $("fltr-pause-btn");
  if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
}
function fltrShowHow() {
  ensureAudio(); fltrSnd(sndPop);
  const el = $("fltr-how");
  if (el) el.hidden = false;
  fltrSay("Look at the big picture. Find the letter its name starts with and touch it! Need help? Touch Hint to hear the letter sound.");
}
function fltrHideHow() {
  fltrSnd(sndFlip);
  const el = $("fltr-how");
  if (el) el.hidden = true;
}

/* ---------------- menu pickers ---------------- */
function fltrPickMode(m) {
  if (!FLTR_MODES[m]) return;
  fltrSnd(sndFlip);
  fltrMode = m;
  fltrSave();
  fltrPaintMenu();
}
function fltrPickLevel(n) {
  if (n < 1 || n > 9 || n > fltrStore.unlockedLevel) return;
  const lv = FLTR_LEVELS[n - 1];
  if (lv.cat) fltrCategory = lv.cat;   /* category challenges lock the category */
  fltrSnd(sndFlip);
  fltrLevel = n;
  fltrSave();
  fltrPaintMenu();
}
function fltrPickCat(c) {
  if (!FLTR_CATS.some(x => x.id === c)) return;
  fltrSnd(sndFlip);
  fltrCategory = c;
  const lv = FLTR_LEVELS[fltrLevel - 1];
  if (lv.cat && lv.cat !== c) fltrLevel = 9;   /* a different category → mixed-letter play */
  fltrSave();
  fltrPaintMenu();
}
function fltrToggleLower() {
  fltrLower = !fltrLower;
  fltrSnd(sndFlip);
  fltrSave();
  fltrPaintMenu();
  /* keep the question on screen consistent if toggled mid-run */
  if (fltrRun && !fltrRun.done && currentFltrView() === "play") {
    const q = fltrRun.qs[fltrRun.qIdx];
    if (q) fltrRenderOpts(q);
  }
}
function fltrToggleOpt(key) {
  if (!(key in fltrStore.opts)) return;
  fltrStore.opts[key] = !fltrStore.opts[key];
  fltrSnd(sndFlip);
  fltrSave();
  fltrPaintToggles();
  fltrShowView(currentFltrView());
  const scr = $("screen-find-the-letter");
  if (scr) scr.classList.toggle("calm", fltrCalm());
}
function fltrToggleMusic() {
  toggleMusicBtn();       /* shared hub music state (musicOn + gain + saveProgress) */
  fltrPaintToggles();
}
function fltrPaintToggles() {
  const set = (id, on, label) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) el.innerHTML = label;
  };
  set("fltr-tgl-music", musicOn, "🎵 Music");
  set("fltr-tgl-fx", fltrStore.opts.sfx, "🔊 Sounds");
  set("fltr-tgl-voice", fltrStore.opts.voice, "🗣 Voice");
  set("fltr-tgl-calm", fltrStore.opts.calm, "🌙 Calm");
  set("fltr-tgl-lower", fltrLower, "🔡 Small letters");
}
function fltrPaintMenu() {
  /* mode buttons */
  document.querySelectorAll("#fltr-menu .fltr-mode").forEach(b => {
    b.classList.toggle("on", b.dataset.m === fltrMode);
  });
  /* category chips */
  const cats = $("fltr-cats");
  if (cats) {
    cats.innerHTML = "";
    FLTR_CATS.forEach(c => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "fltr-cat" + (c.id === fltrCategory ? " on" : "");
      b.textContent = c.emoji + " " + c.label;
      b.setAttribute("aria-pressed", c.id === fltrCategory ? "true" : "false");
      b.addEventListener("click", () => fltrPickCat(c.id));
      cats.appendChild(b);
    });
  }
  /* level chips */
  const lvs = $("fltr-levels");
  if (lvs) {
    lvs.innerHTML = "";
    FLTR_LEVELS.forEach((lv, i) => {
      const n = i + 1;
      const locked = n > fltrStore.unlockedLevel;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "fltr-lv" + (n === fltrLevel && !locked ? " on" : "") + (locked ? " locked" : "");
      b.disabled = locked;
      b.innerHTML = "<b>" + n + "</b><span>" + lv.label + "</span>" + (locked ? "<i>🔒</i>" : "");
      b.setAttribute("aria-label", "Level " + n + ": " + lv.label + (locked ? " (locked)" : ""));
      if (!locked) b.addEventListener("click", () => fltrPickLevel(n));
      lvs.appendChild(b);
    });
  }
  fltrPaintToggles();
  /* best chip */
  const best = $("fltr-best");
  if (best) {
    const v = fltrStore.best[fltrMode] || 0;
    best.hidden = v <= 0;
    if (v > 0) best.textContent = "🏆 Best (" + FLTR_MODES[fltrMode].label + "): " + v;
  }
}

/* ---------------- run ---------------- */
function fltrStartRun() {
  fltrQToken++; fltrFbToken++; fltrHintToken++;
  fltrRun = {
    mode: fltrMode, level: fltrLevel, category: fltrCategory,
    qs: fltrBuildQuestions(fltrLevel, fltrCategory, fltrMode),
    qIdx: 0,
    score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0,
    ready: false, waiting: false, done: false,
  };
  fltrSetPauseUI(false);
  fltrShowView("play");
  fltrBind();
  fltrShowQuestion();
}

function fltrShowQuestion() {
  const run = fltrRun;
  if (!run || run.done) return;
  const q = run.qs[run.qIdx];
  run.ready = false;
  run.waiting = false;
  const tok = ++fltrQToken;
  const paint = () => {
    if (fltrRun !== run || tok !== fltrQToken || run.done) return;
    const pic = $("fltr-pic");
    if (pic) {
      pic.textContent = q.item.e;
      pic.classList.remove("fltr-pop");
      void pic.offsetWidth;
      pic.classList.add("fltr-pop");
    }
    const name = $("fltr-name");
    if (name) name.textContent = fltrWord(q.item).toUpperCase();
    const prompt = $("fltr-prompt");
    if (prompt) prompt.textContent = "Find the first letter!";
    fltrRenderOpts(q);
    fltrFb("");
    fltrUpdateHud();
    run.ready = true;
    fltrSay(fltrWord(q.item));
    fltrResetHintTimer();
  };
  const stage = $("fltr-stage");
  if (run.qIdx === 0 || !stage || fltrCalm()) { paint(); return; }
  stage.classList.add("out");
  later(() => {
    if (fltrRun !== run || tok !== fltrQToken || run.done) return;
    stage.classList.remove("out");
    paint();
  }, FLTR_TRANS_MS);
}

function fltrRenderOpts(q) {
  const wrap = $("fltr-opts");
  if (!wrap) return;
  wrap.innerHTML = "";
  wrap.className = "fltr-opts n" + q.choices.length;
  q.choices.forEach((ch, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "fltr-opt c" + (i % 4);
    b.dataset.ch = ch;
    b.textContent = fltrShow(ch);
    b.setAttribute("aria-label", "Letter " + ch);
    b.style.animationDelay = (i * 70) + "ms";
    wrap.appendChild(b);
  });
}

function fltrUpdateHud() {
  const run = fltrRun;
  if (!run) return;
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("fltr-score", run.score);
  set("fltr-progress", "Q " + Math.min(run.qIdx + 1, run.qs.length) + " / " + run.qs.length);
  const lv = FLTR_LEVELS[run.level - 1];
  set("fltr-level-chip", "Lv " + run.level + (lv && lv.band ? " · " + lv.band.charAt(0) + "–" + lv.band.charAt(lv.band.length - 1) : lv ? " · " + lv.label : ""));
  const st = $("fltr-streak");
  if (st) { st.hidden = run.streak < 2; if (run.streak >= 2) st.textContent = "🔥 ×" + run.streak; }
  set("fltr-stars", "✨ " + run.correct);
}

function fltrFb(msg, tone) {
  const el = $("fltr-fb");
  if (!el) return;
  const tok = ++fltrFbToken;
  el.textContent = msg || "";
  el.className = "fltr-fb" + (tone ? " fb-" + tone : "");
  if (!msg) return;
  later(() => {
    if (fltrFbToken !== tok) return;
    el.textContent = "";
    el.className = "fltr-fb";
  }, tone === "yay" ? 1600 : 2600);
}

/* ---------------- answering ---------------- */
function fltrAnswer(ch, el) {
  const run = fltrRun;
  if (!run || run.done || !run.ready || run.waiting || fltrPaused) return;
  if (!el || el.disabled || el.classList.contains("used")) return;
  const q = run.qs[run.qIdx];
  if (!q) return;
  fltrResetHintTimer();
  if (ch === q.answer) {
    run.correct++;
    run.streak++;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const gained = 10 + Math.min(15, 5 * (run.streak - 1));
    run.score += gained;
    run.waiting = true;
    run.ready = false;
    el.style.animationDelay = "0ms";
    el.classList.add("correct");
    const wrap = $("fltr-opts");
    if (wrap) wrap.querySelectorAll(".fltr-opt").forEach(b => { b.disabled = true; if (b !== el) b.classList.add("dim"); });
    const r = el.getBoundingClientRect();
    burstSparkles(r.left + r.width / 2, r.top + r.height / 2, fltrCalm() ? 6 : 14);
    fltrSnd(sndMatch);
    fltrFb("⭐ +" + gained + "!", "yay");
    const scoreEl = $("fltr-score");
    if (scoreEl && scoreEl.parentElement) {
      scoreEl.parentElement.classList.remove("bump");
      void scoreEl.parentElement.offsetWidth;
      scoreEl.parentElement.classList.add("bump");
    }
    const praise = FLTR_PRAISE[Math.floor(Math.random() * FLTR_PRAISE.length)];
    fltrSay(praise + " You found " + q.answer + "! " + fltrWord(q.item) + " starts with " + q.answer + "!");
    const runRef = run;
    later(() => { if (fltrRun === runRef && !runRef.done) fltrNextQuestion(); }, FLTR_NEXT_MS);
  } else {
    run.wrong++;
    run.streak = 0;
    el.classList.add("shake");
    const badEl = el;
    later(() => badEl.classList.remove("shake"), 520);
    el.classList.add("used");
    el.disabled = true;
    fltrSnd(sndBoop);
    fltrFb("Almost! Look at the picture — try again! 💜", "oops");
    /* highlight the picture again so the child can reconnect it */
    const pic = $("fltr-pic");
    if (pic && !fltrCalm()) {
      pic.classList.remove("fltr-pop");
      void pic.offsetWidth;
      pic.classList.add("fltr-pop");
    }
    if (!q.ooped) { q.ooped = true; fltrSay("Listen! " + fltrWord(q.item) + ". Try again!"); }
  }
}

function fltrNextQuestion() {
  const run = fltrRun;
  if (!run || run.done) return;
  run.qIdx++;
  if (run.qIdx >= run.qs.length) { fltrFinish(); return; }
  fltrShowQuestion();
}

function fltrFinish() {
  const run = fltrRun;
  if (!run || run.done) return;
  run.done = true;
  run.ready = false;
  fltrQToken++; fltrHintToken++;
  run.score += 20;   /* round completion bonus */
  const total = run.correct + run.wrong;
  const acc = total ? Math.round((run.correct / total) * 100) : 100;
  const starN = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;   /* never zero — no failure screens */
  const isNewBest = run.score > (fltrStore.best[run.mode] || 0);
  if (isNewBest) fltrStore.best[run.mode] = run.score;
  fltrStore.wins++;
  let unlockMsg = "";
  if (run.level < 9 && fltrStore.unlockedLevel < run.level + 1) {
    fltrStore.unlockedLevel = run.level + 1;
    unlockMsg = "⏫ Level " + (run.level + 1) + " unlocked!";
  }
  fltrSave();
  fltrSnd(sndFanfare);
  burstConfetti(fltrCalm() ? 60 : 150);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("fltr-win-score", run.score);
  set("fltr-win-best", fltrStore.best[run.mode]);
  set("fltr-win-acc", acc + "%");
  set("fltr-win-correct", run.correct);
  set("fltr-win-wrong", run.wrong);
  set("fltr-win-count", run.correct + " / " + run.qs.length);
  set("fltr-win-bonus", "+20");
  set("fltr-win-stars", "✨ " + run.correct);
  set("fltr-win-stars-big", "★".repeat(starN) + "☆".repeat(3 - starN));
  const nb = $("fltr-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const ul = $("fltr-win-unlock");
  if (ul) { ul.hidden = !unlockMsg; ul.textContent = unlockMsg; }
  const ad = $("fltr-win-alldone");
  if (ad) ad.hidden = run.level !== 9;
  const nl = $("fltr-next-level-btn");
  if (nl) nl.hidden = run.level >= 9;
  fltrRenderWinPics(run);
  fltrShowView("win");
  const runRef = run;
  later(() => { if (fltrRun === runRef) fltrSay("Fantastic! You found all the letters!"); }, 500);
}

function fltrRenderWinPics(run) {
  const wrap = $("fltr-win-pics");
  if (!wrap) return;
  wrap.innerHTML = "";
  run.qs.forEach((q, i) => {
    const s = document.createElement("span");
    s.className = "fltr-win-pic";
    s.textContent = q.item.e;
    s.title = fltrWord(q.item);
    s.style.animationDelay = (i * 60) + "ms";
    wrap.appendChild(s);
  });
}

/* ---------------- hints ---------------- */
function fltrResetHintTimer() {
  const run = fltrRun;
  const tok = ++fltrHintToken;
  if (!run || run.done || fltrPaused || !run.ready) return;
  const M = FLTR_MODES[run.mode];
  if (!M.autoHint || !fltrStore.opts.voice) return;
  later(() => {
    if (fltrHintToken !== tok || fltrRun !== run || run.done || fltrPaused || !run.ready) return;
    const q = run.qs[run.qIdx];
    if (!q || q.hinted) return;
    q.hinted = true;
    fltrFb("💡 " + fltrWord(q.item) + " starts with " + q.answer + "!", "info");
    fltrSay(fltrWord(q.item) + ". " + q.answer + " for " + fltrWord(q.item) + "! Find the letter " + q.answer + ".");
  }, M.autoHint);
}
function fltrDoHint() {
  const run = fltrRun;
  if (!run || run.done || fltrPaused || !run.ready) return;
  const q = run.qs[run.qIdx];
  if (!q) return;
  fltrSnd(sndFlip);
  fltrFb("Listen closely… 👂", "info");
  fltrSay(fltrWord(q.item) + ". " + q.answer + " for " + fltrWord(q.item) + "! Find the letter " + q.answer + ".");
  const pic = $("fltr-pic");
  if (pic && !fltrCalm()) {
    pic.classList.remove("fltr-pop");
    void pic.offsetWidth;
    pic.classList.add("fltr-pop");
  }
  fltrResetHintTimer();
}

/* touch the picture again to hear the word */
function fltrReplayPic() {
  const run = fltrRun;
  if (!run || run.done || fltrPaused || !run.ready) return;
  const q = run.qs[run.qIdx];
  if (!q) return;
  const pic = $("fltr-pic");
  if (pic && !fltrCalm()) {
    pic.classList.remove("fltr-pop");
    void pic.offsetWidth;
    pic.classList.add("fltr-pop");
  }
  fltrSay(fltrWord(q.item));
}

/* ---------------- input (delegated, bound once) ---------------- */
function fltrBind() {
  if (fltrBound) return;
  fltrBound = true;
  const opts = $("fltr-opts");
  if (opts) opts.addEventListener("click", fltrOnOptClick);
  const stage = $("fltr-stage");
  if (stage) stage.addEventListener("click", fltrReplayPic);
  document.addEventListener("visibilitychange", fltrOnVisibility);
}
function fltrOnOptClick(e) {
  const b = e.target.closest ? e.target.closest(".fltr-opt") : null;
  if (!b) return;
  fltrAnswer(b.dataset.ch, b);
}
function fltrOnVisibility() {
  const scr = document.querySelector(".screen.active");
  if (scr && scr.id === "screen-find-the-letter" && fltrRun && !fltrRun.done && document.hidden && !fltrPaused) {
    fltrSetPauseUI(true);
  }
}