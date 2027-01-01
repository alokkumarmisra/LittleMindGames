/* 37-number-bubble-pop.js — Number Bubble Pop: pop the bubble with the
   right number. Underwater-themed identification game hosted on the More
   Games page. Load order matters: classic (non-module) scripts share one scope. */
/* ============================================================
   NUMBER BUBBLE POP  (v77 — GAME 06)
   A target number appears; the child pops the matching bubble
   among 3–10 floating numbered bubbles. Correct → the bubble
   pops with sparkles, a cheerful bloop, praise, points, next
   question. Wrong → gentle shake, soft boop, "Try again!",
   points are never deducted.
   4 learning modes: Find the Number (recognition), What Comes
   Next? (sequence: next / missing / before / after), Count &
   Pop (count the objects), Bigger or Smaller (compare).
   4 difficulties (Easy 3 bubbles 1–10 … Expert 10 bubbles
   1–100), progressively unlocked by winning. Genuinely
   different from Touch & Blast (letter bubbles): this is a
   NUMBER question engine with counting, sequences and compare.
   NOT part of the GAMES registry: no category card, serial or
   hub stars; progress lives in its own storage key.
   ============================================================ */

MUSIC_FOR_MODE["number-bubble-pop"] = "numbers";

const NBP_MODES = {
  recognize: { label: "Find the Number", emoji: "🔢", note: "Spot the number", prompt: "Find and pop the number!" },
  sequence:  { label: "What Comes Next?", emoji: "➡️", note: "Next · missing · before · after", prompt: "What number is missing?" },
  count:     { label: "Count & Pop", emoji: "🍎", note: "Count the objects", prompt: "How many do you see?" },
  compare:   { label: "Bigger or Smaller", emoji: "⚖️", note: "Compare two numbers", prompt: "Compare the numbers!" },
};
const NBP_LEVELS = [
  { key: "easy",   label: "Easy",   emoji: "🐢", ages: "Ages 3–4", bubbles: 3,  min: 1, max: 10,  questions: 8,  autoHint: 7000, note: "3 bubbles · numbers 1–10 · 8 questions · hints on" },
  { key: "medium", label: "Medium", emoji: "🐥", ages: "Ages 4–6", bubbles: 5,  min: 1, max: 20,  questions: 10, autoHint: 0, note: "5 bubbles · numbers 1–20 · 10 questions" },
  { key: "hard",   label: "Hard",   emoji: "🦉", ages: "Ages 5–7", bubbles: 7,  min: 1, max: 50,  questions: 12, autoHint: 0, note: "7 bubbles · numbers 1–50 · 12 questions" },
  { key: "expert", label: "Expert", emoji: "🐙", ages: "Ages 6–8", bubbles: 10, min: 1, max: 100, questions: 15, autoHint: 0, note: "10 bubbles · numbers 1–100 · 15 questions" },
];
const NBP_COUNT_KINDS = [
  { e: "🍎", w: "apple",     p: "apples" },
  { e: "🐠", w: "fish",      p: "fish" },
  { e: "🎈", w: "balloon",   p: "balloons" },
  { e: "⭐", w: "star",      p: "stars" },
  { e: "🐢", w: "turtle",    p: "turtles" },
  { e: "🦋", w: "butterfly", p: "butterflies" },
  { e: "🍓", w: "strawberry", p: "strawberries" },
  { e: "🚗", w: "car",       p: "cars" },
];
const NBP_PRAISE = ["Excellent!", "Amazing!", "Well done!", "Superstar!", "Great job!", "Pop-tastic!", "You did it!", "Hooray!"];
const NBP_STORE_KEY = "littlemindgames-number-bubble-pop-v1";
const NBP_NEXT_MS = 1400;   /* celebration pause before the next question */
const NBP_TRANS_MS = 260;   /* stage transition */

let nbpMode = "recognize";
let nbpLevel = 1;
let nbpStore = {
  best: { easy: 0, medium: 0, hard: 0, expert: 0 },
  unlockedLevel: 1, wins: 0,
  opts: { sfx: true, voice: true, calm: false },
};
let nbpRun = null;
let nbpPaused = false;
let nbpBound = false;
let nbpQToken = 0;
let nbpFbToken = 0;
let nbpHintToken = 0;

/* ---------------- persistence ---------------- */
function nbpLoad() {
  try {
    const raw = localStorage.getItem(NBP_STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.best && typeof d.best === "object") {
          for (const m of Object.keys(nbpStore.best)) nbpStore.best[m] = Math.max(0, Math.floor(Number(d.best[m]) || 0));
        }
        nbpStore.unlockedLevel = Math.min(4, Math.max(1, Math.floor(Number(d.unlockedLevel) || 1)));
        nbpStore.wins = Math.max(0, Math.floor(Number(d.wins) || 0));
        if (NBP_MODES[d.mode]) nbpMode = d.mode;
        if (d.level >= 1 && d.level <= nbpStore.unlockedLevel) nbpLevel = d.level;
        if (d.opts && typeof d.opts === "object") {
          for (const k of Object.keys(nbpStore.opts)) nbpStore.opts[k] = d.opts[k] !== false;
        }
      }
    } else if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nbpStore.opts.calm = true;   /* fresh install + OS asks for calm → honour it */
    }
  } catch (e) { /* fresh start */ }
  nbpSave();
}
function nbpSave() {
  try {
    localStorage.setItem(NBP_STORE_KEY, JSON.stringify({
      best: nbpStore.best, unlockedLevel: nbpStore.unlockedLevel, wins: nbpStore.wins,
      mode: nbpMode, level: nbpLevel, opts: nbpStore.opts,
    }));
  } catch (e) { /* storage blocked — game still works */ }
}
function nbpCalm() { return nbpStore.opts.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function nbpSnd(fn) { if (nbpStore.opts.sfx) fn(); }
function nbpSay(text) { if (nbpStore.opts.voice) speak(text); }

/* ---------------- sound: one bespoke bubble bloop ----------------
   Downward sine sweep = the classic "bloop". Built on the shared
   audio context; honours the hub master sound switch. */
function nbpBloop() {
  if (!audioCtx || !soundOn) return;
  try {
    const t0 = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, t0);
    osc.frequency.exponentialRampToValueAtTime(150, t0 + 0.14);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.3, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.22);
  } catch (e) { /* audio hiccup — game still works */ }
}

/* ---------------- question generation ---------------- */
function nbpRandInt(min, max) { return min + ((Math.random() * (max - min + 1)) | 0); }

/* Distractors: near numbers first (plausible confusions), then random
   in range, then a deterministic filler — the choice set is ALWAYS
   exactly `count` distinct numbers, the answer included exactly once. */
function nbpDistractors(answer, count, min, max, exclude) {
  const taken = new Set([answer]);
  (exclude || []).forEach(x => taken.add(x));
  const out = [];
  for (let d = answer - 1; d >= min && out.length < count; d--) if (!taken.has(d)) { taken.add(d); out.push(d); }
  for (let d = answer + 1; d <= max && out.length < count; d++) if (!taken.has(d)) { taken.add(d); out.push(d); }
  let guard = 0;
  while (out.length < count && guard++ < 300) {
    const d = nbpRandInt(min, max);
    if (!taken.has(d)) { taken.add(d); out.push(d); }
  }
  let f = min;
  while (out.length < count && f <= max) { if (!taken.has(f)) { taken.add(f); out.push(f); } f++; }
  return out;
}

function nbpFinishQ(q, M) {
  const distract = nbpDistractors(q.answer, M.bubbles - 1, M.min, M.max, q.exclude || []);
  q.choices = shuffle([q.answer].concat(distract));
  return q;
}

/* One question for a mode + difficulty. `recent` keeps the round varied:
   the same target is avoided when the range allows it. */
function nbpMakeQuestion(modeKey, M, recent) {
  const min = M.min, max = M.max;
  let q = null;
  for (let tries = 0; tries < 14; tries++) {
    if (modeKey === "sequence") {
      const kind = ["next", "missing", "before", "after"][nbpRandInt(0, 3)];
      if (kind === "next") {
        const start = nbpRandInt(min, max - 4);
        const seq = [start, start + 1, start + 2, start + 3];
        q = { kind: "sequence", sub: kind, seq: seq.map(String).concat("?"), answer: start + 4,
          promptText: "What number comes next?",
          voice: "What number comes next? " + seq.join(", ") + ", what comes after " + seq[3] + "?",
          hintVoice: "The next number after " + seq[3] + " is " + (start + 4) + ".",
          hintFb: "💡 The next number is " + (start + 4) + "!" };
      } else if (kind === "missing") {
        const start = nbpRandInt(min, max - 3);
        const vals = [start, start + 1, start + 2, start + 3];
        const hole = nbpRandInt(1, 2);
        const ans = vals[hole];
        q = { kind: "sequence", sub: kind, seq: vals.map((v, i) => (i === hole ? "?" : String(v))), answer: ans,
          promptText: "Which number is missing?",
          voice: "Which number is missing? " + vals.map((v, i) => (i === hole ? "blank" : v)).join(", "),
          hintVoice: "Look at the neighbours — the missing number is " + ans + ".",
          hintFb: "💡 The missing number is " + ans + "!" };
      } else if (kind === "before") {
        const a = nbpRandInt(min + 1, max);
        q = { kind: "sequence", sub: kind, seq: ["?", String(a)], answer: a - 1,
          promptText: "What number comes before " + a + "?",
          voice: "What number comes before " + a + "?",
          hintVoice: "One less than " + a + " is " + (a - 1) + ".",
          hintFb: "💡 One less than " + a + " is " + (a - 1) + "!" };
      } else {
        const a = nbpRandInt(min, max - 1);
        q = { kind: "sequence", sub: kind, seq: [String(a), "?"], answer: a + 1,
          promptText: "What number comes after " + a + "?",
          voice: "What number comes after " + a + "?",
          hintVoice: "One more than " + a + " is " + (a + 1) + ".",
          hintFb: "💡 One more than " + a + " is " + (a + 1) + "!" };
      }
    } else if (modeKey === "count") {
      const countMax = Math.min(max, 12);
      const n = nbpRandInt(1, countMax);
      const k = NBP_COUNT_KINDS[nbpRandInt(0, NBP_COUNT_KINDS.length - 1)];
      q = { kind: "count", count: n, kindInfo: k, answer: n,
        promptText: "How many " + k.p + "? Pop the number!",
        voice: "How many " + k.p + " do you see? Count them and pop the number!",
        hintVoice: n <= 10
          ? "Count with me: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 — there are " + n + " " + k.p + "!"
          : "There are " + n + " " + k.p + ". Pop the number " + n + "!",
        hintFb: "💡 There are " + n + " " + k.p + "!" };
    } else if (modeKey === "compare") {
      const a = nbpRandInt(min, max);
      let b = nbpRandInt(min, max);
      while (b === a) b = nbpRandInt(min, max);
      const ask = Math.random() < 0.5 ? "bigger" : "smaller";
      const answer = ask === "bigger" ? Math.max(a, b) : Math.min(a, b);
      const other = a === answer ? b : a;   /* the pair member that is NOT the answer */
      q = { kind: "compare", vs: [a, b], ask, answer, exclude: [other],
        promptText: ask === "bigger" ? "Which number is BIGGER? Pop it!" : "Which number is SMALLER? Pop it!",
        voice: Math.max(a, b) + " or " + Math.min(a, b) + " — which is " + ask + "? Pop the " + ask + " number!",
        hintVoice: Math.max(a, b) + " is " + (ask === "bigger" ? "bigger" : "smaller") + " than " + Math.min(a, b) + ". Pop " + answer + "!",
        hintFb: "💡 " + answer + " is the " + ask + " one!" };
    } else {
      const target = nbpRandInt(min, max);
      q = { kind: "recognize", answer: target,
        promptText: "Find and pop the number!",
        voice: "Find the number " + target + "!",
        hintVoice: "The number is " + target + ". Can you find and pop it?",
        hintFb: "💡 Find the number " + target + "!" };
    }
    if (!recent || !recent.has(q.answer) || recent.size >= max - min + 1 - M.bubbles) break;
  }
  return nbpFinishQ(q, M);
}

function nbpBuildQuestions(level, modeKey) {
  const M = NBP_LEVELS[level - 1] || NBP_LEVELS[0];
  const recent = new Set();
  const qs = [];
  for (let i = 0; i < M.questions; i++) {
    const q = nbpMakeQuestion(modeKey, M, recent);
    recent.add(q.answer);
    q.asked = false;
    q.ooped = false;
    qs.push(q);
  }
  return qs;
}

/* ---------------- views ---------------- */
function nbpShowView(name) {
  const menu = $("nbp-menu"), play = $("nbp-play"), win = $("nbp-win");
  if (menu) menu.hidden = name !== "menu";
  if (play) play.hidden = name !== "play";
  if (win) win.hidden = name !== "win";
  const chip = $("nbp-round");
  if (chip) {
    if (name === "menu") chip.textContent = "Choose your setup";
    else if (name === "win") chip.textContent = "Complete! 🎉";
    else chip.textContent = NBP_MODES[nbpMode].emoji + " " + NBP_MODES[nbpMode].label + " · Lv " + nbpLevel;
  }
  const scr = $("screen-number-bubble-pop");
  if (scr) scr.classList.toggle("calm", nbpCalm());
  if (name !== "play") nbpPaused = false;
}
function currentNbpView() {
  const menu = $("nbp-menu"), win = $("nbp-win");
  if (menu && !menu.hidden) return "menu";
  if (win && !win.hidden) return "win";
  return "play";
}

/* ---------------- entry points ---------------- */
function startNumberBubblePop() {
  ensureAudio(); nbpSnd(sndPop);
  nbpLoad();
  nbpRun = null;
  nbpPaused = false;
  nbpPaintMenu();
  nbpShowView("menu");
  mode = "number-bubble-pop";
  show("screen-number-bubble-pop");
}

function nbpBegin() {
  ensureAudio(); nbpSnd(sndPop);
  nbpStartRun();
}
function nbpPlayAgain() { ensureAudio(); nbpSnd(sndPop); nbpStartRun(); }
function nbpNextLevel() {
  if (nbpLevel >= 4) return;
  ensureAudio(); nbpSnd(sndPop);
  nbpLevel = Math.min(nbpLevel + 1, nbpStore.unlockedLevel);
  nbpSave();
  nbpStartRun();
}
function nbpRestart() {
  if (!nbpRun) return;
  ensureAudio(); nbpSnd(sndPop);
  nbpSetPauseUI(false);
  nbpStartRun();
}
function nbpTogglePause() {
  if (!nbpRun || nbpRun.done) return;
  nbpPaused = !nbpPaused;
  nbpSetPauseUI(nbpPaused);
  if (nbpPaused) nbpSnd(sndFlip); else nbpSnd(sndPop);
}
function nbpSetPauseUI(paused) {
  nbpPaused = paused;
  const ov = $("nbp-pause-overlay");
  if (ov) ov.hidden = !paused;
  const btn = $("nbp-pause-btn");
  if (btn) btn.textContent = paused ? "▶ Resume" : "⏸ Pause";
}
function nbpShowHow() {
  ensureAudio(); nbpSnd(sndPop);
  const el = $("nbp-how");
  if (el) el.hidden = false;
  nbpSay("Look at the number question. Pop the bubble with the right number! Need help? Touch Hint for a clue.");
}
function nbpHideHow() {
  nbpSnd(sndFlip);
  const el = $("nbp-how");
  if (el) el.hidden = true;
}

/* ---------------- menu pickers ---------------- */
function nbpPickMode(m) {
  if (!NBP_MODES[m]) return;
  nbpSnd(sndFlip);
  nbpMode = m;
  nbpSave();
  nbpPaintMenu();
}
function nbpPickLevel(n) {
  if (n < 1 || n > 4 || n > nbpStore.unlockedLevel) return;
  nbpSnd(sndFlip);
  nbpLevel = n;
  nbpSave();
  nbpPaintMenu();
}
function nbpToggleOpt(key) {
  if (!(key in nbpStore.opts)) return;
  nbpStore.opts[key] = !nbpStore.opts[key];
  nbpSnd(sndFlip);
  nbpSave();
  nbpPaintToggles();
  nbpShowView(currentNbpView());
  const scr = $("screen-number-bubble-pop");
  if (scr) scr.classList.toggle("calm", nbpCalm());
}
function nbpToggleMusic() {
  toggleMusicBtn();       /* shared hub music state (musicOn + gain + saveProgress) */
  nbpPaintToggles();
}
function nbpPaintToggles() {
  const set = (id, on, label) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle("off", !on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) el.innerHTML = label;
  };
  set("nbp-tgl-music", musicOn, "🎵 Music");
  set("nbp-tgl-fx", nbpStore.opts.sfx, "🔊 Sounds");
  set("nbp-tgl-voice", nbpStore.opts.voice, "🗣 Voice");
  set("nbp-tgl-calm", nbpStore.opts.calm, "🌙 Calm");
}
function nbpPaintMenu() {
  /* mode buttons (static markup) */
  document.querySelectorAll("#nbp-menu .nbp-mode").forEach(b => {
    b.classList.toggle("on", b.dataset.m === nbpMode);
  });
  /* difficulty chips */
  const lvs = $("nbp-levels");
  if (lvs) {
    lvs.innerHTML = "";
    NBP_LEVELS.forEach((lv, i) => {
      const n = i + 1;
      const locked = n > nbpStore.unlockedLevel;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nbp-lv" + (n === nbpLevel && !locked ? " on" : "") + (locked ? " locked" : "");
      b.disabled = locked;
      b.innerHTML = "<b>" + lv.emoji + "</b><span>" + lv.label + "</span>" + (locked ? "<i>🔒</i>" : "");
      b.setAttribute("aria-label", "Level " + n + ": " + lv.label + " — " + lv.note + (locked ? " (locked)" : ""));
      if (!locked) b.addEventListener("click", () => nbpPickLevel(n));
      lvs.appendChild(b);
    });
  }
  const note = $("nbp-level-note");
  if (note) note.textContent = (NBP_LEVELS[nbpLevel - 1] || NBP_LEVELS[0]).note;
  nbpPaintToggles();
  /* best chip */
  const best = $("nbp-best");
  if (best) {
    const lv = NBP_LEVELS[nbpLevel - 1] || NBP_LEVELS[0];
    const v = nbpStore.best[lv.key] || 0;
    best.hidden = v <= 0;
    if (v > 0) best.textContent = "🏆 Best (" + lv.label + "): " + v;
  }
}

/* ---------------- run ---------------- */
function nbpStartRun() {
  nbpQToken++; nbpFbToken++; nbpHintToken++;
  nbpRun = {
    mode: nbpMode, level: nbpLevel,
    qs: nbpBuildQuestions(nbpLevel, nbpMode),
    qIdx: 0,
    score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0,
    ready: false, waiting: false, done: false,
  };
  nbpSetPauseUI(false);
  nbpShowView("play");
  nbpBind();
  nbpShowQuestion();
}

function nbpShowQuestion() {
  const run = nbpRun;
  if (!run || run.done) return;
  const q = run.qs[run.qIdx];
  run.ready = false;
  run.waiting = false;
  const tok = ++nbpQToken;
  const paint = () => {
    if (nbpRun !== run || tok !== nbpQToken || run.done) return;
    nbpPaintStage(q);
    nbpRenderBubbles(q);
    nbpFb("");
    nbpUpdateHud();
    run.ready = true;
    nbpSay(q.voice);
    nbpResetHintTimer();
  };
  const stage = $("nbp-stage");
  if (run.qIdx === 0 || !stage || nbpCalm()) { paint(); return; }
  stage.classList.add("out");
  later(() => {
    if (nbpRun !== run || tok !== nbpQToken || run.done) return;
    stage.classList.remove("out");
    paint();
  }, NBP_TRANS_MS);
}

/* The stage shows ONE of: target number / sequence chips / object grid /
   number pair — exactly the pieces the question mode needs. */
function nbpPaintStage(q) {
  const target = $("nbp-target"), seq = $("nbp-seq"), objs = $("nbp-objects"), vs = $("nbp-vs");
  if (target) target.hidden = true;
  if (seq) { seq.hidden = true; seq.innerHTML = ""; }
  if (objs) { objs.hidden = true; objs.innerHTML = ""; }
  if (vs) { vs.hidden = true; vs.innerHTML = ""; }
  if (q.kind === "recognize" && target) {
    target.textContent = q.answer;
    target.hidden = false;
    target.classList.remove("nbp-pop");
    void target.offsetWidth;
    target.classList.add("nbp-pop");
  } else if (q.kind === "sequence" && seq) {
    q.seq.forEach((s, i) => {
      const c = document.createElement("span");
      c.className = "nbp-seq-chip" + (s === "?" ? " nbp-seq-q" : "");
      c.textContent = s;
      c.style.animationDelay = (i * 60) + "ms";
      seq.appendChild(c);
    });
    seq.hidden = false;
  } else if (q.kind === "count" && objs) {
    for (let i = 0; i < q.count; i++) {
      const s = document.createElement("span");
      s.className = "nbp-obj";
      s.textContent = q.kindInfo.e;
      s.style.animationDelay = (i * 45) + "ms";
      objs.appendChild(s);
    }
    objs.hidden = false;
  } else if (q.kind === "compare" && vs) {
    q.vs.forEach((v, i) => {
      if (i === 1) {
        const zap = document.createElement("span");
        zap.className = "nbp-vs-zap";
        zap.textContent = "⚡";
        zap.setAttribute("aria-hidden", "true");
        vs.appendChild(zap);
      }
      const b = document.createElement("b");
      b.className = "nbp-vs-num";
      b.textContent = v;
      vs.appendChild(b);
    });
    vs.hidden = false;
  }
  const prompt = $("nbp-prompt");
  if (prompt) prompt.textContent = q.promptText;
  const instr = $("nbp-instr");
  if (instr && nbpRun) instr.textContent = NBP_MODES[nbpRun.mode].label + " — " + q.promptText;
}

function nbpRenderBubbles(q) {
  const wrap = $("nbp-bubbles");
  if (!wrap) return;
  wrap.innerHTML = "";
  wrap.className = "nbp-bubbles n" + q.choices.length;
  q.choices.forEach((v, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nbp-bub c" + (i % 8);
    b.dataset.n = v;
    b.textContent = v;
    b.setAttribute("aria-label", "Number " + v);
    /* staggered entrance + desynced gentle float (two animation lists) */
    b.style.animationDelay = (i * 60) + "ms, " + (-Math.random() * 2).toFixed(2) + "s";
    b.style.animationDuration = ".45s, " + (2.6 + Math.random() * 1.6).toFixed(2) + "s";
    wrap.appendChild(b);
  });
}

function nbpUpdateHud() {
  const run = nbpRun;
  if (!run) return;
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("nbp-score", run.score);
  set("nbp-progress", "Q " + Math.min(run.qIdx + 1, run.qs.length) + " / " + run.qs.length);
  const M = NBP_LEVELS[run.level - 1] || NBP_LEVELS[0];
  set("nbp-level-chip", "Lv " + run.level + " · " + M.min + "–" + M.max);
  const st = $("nbp-streak");
  if (st) { st.hidden = run.streak < 2; if (run.streak >= 2) st.textContent = "🔥 ×" + run.streak; }
  set("nbp-correct", "✨ " + run.correct);
  const bar = $("nbp-bar-fill");
  if (bar) bar.style.width = Math.round((run.qIdx / run.qs.length) * 100) + "%";
}

function nbpFb(msg, tone) {
  const el = $("nbp-fb");
  if (!el) return;
  const tok = ++nbpFbToken;
  el.textContent = msg || "";
  el.className = "nbp-fb" + (tone ? " fb-" + tone : "");
  if (!msg) return;
  later(() => {
    if (nbpFbToken !== tok) return;
    el.textContent = "";
    el.className = "nbp-fb";
  }, tone === "yay" ? 1600 : 2600);
}

/* ---------------- answering ---------------- */
function nbpAnswer(n, el) {
  const run = nbpRun;
  if (!run || run.done || !run.ready || run.waiting || nbpPaused) return;
  if (!el || el.disabled || el.classList.contains("used") || el.classList.contains("pop")) return;
  const q = run.qs[run.qIdx];
  if (!q) return;
  nbpResetHintTimer();
  if (n === q.answer) {
    run.correct++;
    run.streak++;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const gained = 10 + Math.min(15, 5 * (run.streak - 1));
    run.score += gained;
    run.waiting = true;
    run.ready = false;
    /* the popped bubble: clear entrance/float timings, then burst */
    el.style.animationDelay = "0ms";
    el.style.animationDuration = "";
    el.classList.add("pop");
    const wrap = $("nbp-bubbles");
    if (wrap) wrap.querySelectorAll(".nbp-bub").forEach(b => { b.disabled = true; if (b !== el) b.classList.add("dim"); });
    const r = el.getBoundingClientRect();
    burstSparkles(r.left + r.width / 2, r.top + r.height / 2, nbpCalm() ? 6 : 14);
    nbpSnd(nbpBloop);
    nbpSnd(sndMatch);
    nbpFb("⭐ +" + gained + "!", "yay");
    const scoreEl = $("nbp-score");
    if (scoreEl && scoreEl.parentElement) {
      scoreEl.parentElement.classList.remove("bump");
      void scoreEl.parentElement.offsetWidth;
      scoreEl.parentElement.classList.add("bump");
    }
    const praise = NBP_PRAISE[Math.floor(Math.random() * NBP_PRAISE.length)];
    nbpSay(praise + " You popped " + q.answer + "!");
    const runRef = run;
    later(() => { if (nbpRun === runRef && !runRef.done) nbpNextQuestion(); }, NBP_NEXT_MS);
  } else {
    run.wrong++;
    run.streak = 0;
    el.style.animationDelay = "0ms";
    el.classList.add("shake");
    const badEl = el;
    later(() => badEl.classList.remove("shake"), 520);
    el.classList.add("used");
    el.disabled = true;
    nbpSnd(sndBoop);
    nbpFb("Try again! Look at the question. 💙", "oops");
    /* re-speak the question once so the child can reconnect */
    if (!q.ooped) { q.ooped = true; nbpSay("Try again! " + q.voice); }
  }
}

function nbpNextQuestion() {
  const run = nbpRun;
  if (!run || run.done) return;
  run.qIdx++;
  if (run.qIdx >= run.qs.length) { nbpFinish(); return; }
  nbpShowQuestion();
}

function nbpFinish() {
  const run = nbpRun;
  if (!run || run.done) return;
  run.done = true;
  run.ready = false;
  nbpQToken++; nbpHintToken++;
  run.score += 20;   /* round completion bonus */
  const total = run.correct + run.wrong;
  const acc = total ? Math.round((run.correct / total) * 100) : 100;
  const starN = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;   /* never zero — no failure screens */
  const M = NBP_LEVELS[run.level - 1] || NBP_LEVELS[0];
  const isNewBest = run.score > (nbpStore.best[M.key] || 0);
  if (isNewBest) nbpStore.best[M.key] = run.score;
  nbpStore.wins++;
  let unlockMsg = "";
  if (run.level < 4 && nbpStore.unlockedLevel < run.level + 1) {
    nbpStore.unlockedLevel = run.level + 1;
    unlockMsg = "⏫ " + NBP_LEVELS[run.level].label + " unlocked!";
  }
  nbpSave();
  nbpSnd(sndFanfare);
  burstConfetti(nbpCalm() ? 60 : 150);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("nbp-win-score", run.score);
  set("nbp-win-best", nbpStore.best[M.key]);
  set("nbp-win-acc", acc + "%");
  set("nbp-win-correct", run.correct);
  set("nbp-win-wrong", run.wrong);
  set("nbp-win-count", run.correct + " / " + run.qs.length);
  set("nbp-win-streak", run.bestStreak);
  set("nbp-win-bonus", "+20");
  set("nbp-win-stars-big", "★".repeat(starN) + "☆".repeat(3 - starN));
  const nb = $("nbp-win-newbest");
  if (nb) nb.hidden = !isNewBest;
  const ul = $("nbp-win-unlock");
  if (ul) { ul.hidden = !unlockMsg; ul.textContent = unlockMsg; }
  const ad = $("nbp-win-alldone");
  if (ad) ad.hidden = run.level !== 4;
  const nl = $("nbp-next-level-btn");
  if (nl) nl.hidden = run.level >= 4;
  nbpRenderWinBubbles(run);
  nbpShowView("win");
  const runRef = run;
  later(() => { if (nbpRun === runRef) nbpSay("Bubbletastic! You popped every number!"); }, 500);
}

function nbpRenderWinBubbles(run) {
  const wrap = $("nbp-win-bubbles");
  if (!wrap) return;
  wrap.innerHTML = "";
  run.qs.forEach((q, i) => {
    const s = document.createElement("span");
    s.className = "nbp-win-bub";
    s.textContent = q.answer;
    s.title = "Number " + q.answer;
    s.style.animationDelay = (i * 50) + "ms";
    wrap.appendChild(s);
  });
}

/* ---------------- hints ---------------- */
function nbpResetHintTimer() {
  const run = nbpRun;
  const tok = ++nbpHintToken;
  if (!run || run.done || nbpPaused || !run.ready) return;
  const M = NBP_LEVELS[run.level - 1] || NBP_LEVELS[0];
  if (!M.autoHint || !nbpStore.opts.voice) return;
  later(() => {
    if (nbpHintToken !== tok || nbpRun !== run || run.done || nbpPaused || !run.ready) return;
    const q = run.qs[run.qIdx];
    if (!q || q.hinted) return;
    q.hinted = true;
    nbpFb(q.hintFb, "info");
    nbpSay(q.hintVoice);
  }, M.autoHint);
}
function nbpDoHint() {
  const run = nbpRun;
  if (!run || run.done || nbpPaused || !run.ready) return;
  const q = run.qs[run.qIdx];
  if (!q) return;
  nbpSnd(sndFlip);
  nbpFb(q.hintFb, "info");
  nbpSay(q.hintVoice);
  /* pulse the question so the child looks back at it */
  const stage = $("nbp-stage");
  if (stage && !nbpCalm()) {
    stage.classList.remove("nbp-nudge");
    void stage.offsetWidth;
    stage.classList.add("nbp-nudge");
  }
  nbpResetHintTimer();
}

/* touch the question again to hear it */
function nbpReplayQuestion() {
  const run = nbpRun;
  if (!run || run.done || nbpPaused || !run.ready) return;
  const q = run.qs[run.qIdx];
  if (!q) return;
  const target = $("nbp-target");
  if (target && !nbpCalm() && !target.hidden) {
    target.classList.remove("nbp-pop");
    void target.offsetWidth;
    target.classList.add("nbp-pop");
  }
  nbpSay(q.voice);
}

/* ---------------- input (delegated, bound once) ---------------- */
function nbpBind() {
  if (nbpBound) return;
  nbpBound = true;
  const bubbles = $("nbp-bubbles");
  if (bubbles) bubbles.addEventListener("click", nbpOnBubbleClick);
  const stage = $("nbp-stage");
  if (stage) stage.addEventListener("click", nbpReplayQuestion);
  document.addEventListener("visibilitychange", nbpOnVisibility);
}
function nbpOnBubbleClick(e) {
  const b = e.target.closest ? e.target.closest(".nbp-bub") : null;
  if (!b) return;
  nbpAnswer(Number(b.dataset.n), b);
}
function nbpOnVisibility() {
  const scr = document.querySelector(".screen.active");
  if (scr && scr.id === "screen-number-bubble-pop" && nbpRun && !nbpRun.done && document.hidden && !nbpPaused) {
    nbpSetPauseUI(true);
  }
}