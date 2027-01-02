"use strict";

/* characterization.test.js — behaviour safety net for the game families
   (Phase 0 of docs/code-review-solid-optimization.md).
   One game per duplication family is played through the way a child plays —
   clicking real buttons — and its observable behaviour is pinned:
     1. quiz engine (113 games)      — numbers/quiz.js  "Count to 20"
     2. dedicated answer skeleton    — colors/dedicated.js "Color Fun" (full win)
     3. memory-flip mechanics        — dedicated-batch-a.js "Shape Memory"
     4. arcade DOM game              — arcade/find-the-letter.js
     5. arcade shell RAF loop        — shell.js makeLoop + touch-blast pause contract
   Plus cross-cutting guarantees: later()'s navigation guard, the
   save/restore progress round trip, and the first-run coach marks +
   mid-game exit confirmation.
   Expectations are derived from the DOM (counted objects, data-shape pairs,
   the shown word), so the tests stay valid under any internal refactor;
   game timers are faked for determinism and speed. */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM, VirtualConsole } = require("jsdom");
const { getManifest, renderIndex } = require("../server/render");
const { publicDir } = require("../server/config");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STORAGE_KEY = "littlemindgames-progress-v1";

/* Build the full app in jsdom exactly like prod-audit.mjs does: every app
   script inlined, vendor/external tags stripped, browser APIs stubbed. */
function buildDom({ storageSeed } = {}) {
  const manifest = getManifest();
  let page = renderIndex();
  for (const f of manifest.scripts.filter((f) => f.endsWith(".js") && !f.startsWith("vendor/"))) {
    const code = fs.readFileSync(path.join(publicDir, f), "utf8");
    const esc = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const tagRe = new RegExp('<script src="' + esc + '"></script>');
    assert.ok(tagRe.test(page), "missing script tag for " + f);
    page = page.replace(tagRe, () => "<script>\n" + code + "\n</script>");
  }
  page = page.replace(/<script src="vendor\/[^"]+"><\/script>/g, "");
  page = page.replace(/<script[^>]+src="https?:\/\/[^"]+"[^>]*><\/script>/g, "");

  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push("jsdomError: " + String((e && (e.stack || e.message)) || e)));
  vc.on("error", (...a) => errors.push("console.error: " + a.map(String).join(" ")));

  const dom = new JSDOM(page, {
    url: "http://localhost:8769/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      const ctxFor = (canvas) => new Proxy({ canvas }, {
        get(t, p) {
          if (p in t) return t[p];
          if (p === "measureText") return () => ({ width: 10 });
          if (p === "getImageData") return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
          if (p === "createLinearGradient" || p === "createRadialGradient" || p === "createPattern") return () => ({ addColorStop() {} });
          if (typeof p === "string") return function () {};
          return undefined;
        },
        set(t, p, v) { t[p] = v; return true; },
      });
      w.HTMLCanvasElement.prototype.getContext = function () { return ctxFor(this); };
      w.SpeechSynthesisUtterance = function (t) { this.text = t; };
      w.speechSynthesis = { speak() {}, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, getVoices() { return []; }, voice: null, utterance: null, speaking: false, paused: false, pending: false, onvoiceschanged: null };
      const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
      const node = () => new Proxy({ frequency: param(), gain: param(), detune: param(), Q: param(), pan: param(), playbackRate: param() }, {
        get(t, p) { if (p in t) return t[p]; return function () { return node(); }; },
        set(t, p, v) { t[p] = v; return true; },
      });
      class ACStub {
        constructor() { this.state = "running"; this.currentTime = 0; this.destination = node(); this.sampleRate = 44100; }
        createOscillator() { return node(); } createGain() { return node(); } createBiquadFilter() { return node(); }
        createBufferSource() { return node(); } createStereoPanner() { return node(); } createDynamicsCompressor() { return node(); }
        createConvolver() { return node(); } createDelay() { return node(); } createWaveShaper() { return node(); } createPeriodicWave() { return node(); }
        createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len), length: len, numberOfChannels: ch, sampleRate: 44100, duration: len / 44100 }; }
        resume() { this.state = "running"; return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); }
        addEventListener() {} removeEventListener() {}
      }
      w.AudioContext = ACStub; w.webkitAudioContext = ACStub;
      w.Audio = class { constructor() { this.volume = 1; this.loop = false; this.currentTime = 0; this.paused = true; } play() { return Promise.resolve(); } pause() {} load() {} addEventListener() {} removeEventListener() {} };
      w.scrollTo = () => {}; w.scrollBy = () => {};
      w.Element.prototype.scrollIntoView = function () {};
      w.navigator.vibrate = () => {};
      w.alert = () => {}; w.confirm = () => true; w.prompt = () => null; w.print = () => {};
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.CSS = w.CSS || {}; w.CSS.supports = w.CSS.supports || (() => true);
      w.addEventListener("error", (ev) => errors.push("window.onerror: " + (ev.message || "")));
      if (storageSeed !== undefined) w.localStorage.setItem(STORAGE_KEY, storageSeed);
    },
  });
  return { dom, errors };
}

/* Replace window.setTimeout with a deterministic queue. The app routes every
   game delay through later(), which resolves setTimeout at call time, so
   flushing the queue advances the game state machine without real waiting. */
function installFakeTimers(win) {
  const pending = new Map();
  let nextId = 1;
  win.setTimeout = (fn, ms, ...args) => {
    const id = nextId++;
    pending.set(id, { fn, args });
    return id;
  };
  win.clearTimeout = (id) => { pending.delete(id); };
  return {
    get pendingCount() { return pending.size; },
    flush(maxRounds = 100) {
      let rounds = 0;
      while (pending.size && rounds++ < maxRounds) {
        const jobs = [...pending.values()];
        pending.clear();
        for (const job of jobs) job.fn(...job.args);
      }
    },
  };
}

const activeScreenId = (win) => {
  const el = win.document.querySelector(".screen.active");
  return el ? el.id : null;
};
const textOf = (win, id) => {
  const el = win.document.getElementById(id);
  return el ? el.textContent.trim() : null;
};
const starCount = (win) => win.document.querySelector(".star-count").textContent.trim();

/* Click options until the feedback element carries the wanted class
   (yay/oh). Returns the button that produced it, or null. */
function clickUntilFeedback(win, optionSelector, fbId, wantedClass) {
  const doc = win.document;
  const fb = doc.getElementById(fbId);
  for (const b of doc.querySelectorAll(optionSelector)) {
    if (b.disabled) continue;
    b.click();
    if (fb.classList.contains(wantedClass)) return b;
  }
  return null;
}

/* ============================================================
   1. Quiz engine family (113 games share quiz-engine.js)
   ============================================================ */
test("quiz game: count the objects, wrong answer retries, correct answer advances the round", async () => {
  const { dom, errors } = buildDom();
  const win = dom.window;
  try {
    await sleep(150); /* let boot finish (welcome screen, restored state) */
    const timers = installFakeTimers(win);
    const doc = win.document;

    const game = win.eval("GAMES.find((g) => g.mode === 'n-count20')");
    assert.ok(game, "registry contains the quiz game");
    win.eval(game.starter + "()");

    assert.equal(activeScreenId(win), "screen-quiz");
    assert.equal(textOf(win, "quiz-name"), "Count to 20");
    assert.equal(textOf(win, "quiz-round"), "Round 1 / 10");
    assert.match(textOf(win, "quiz-prompt"), /How many .+ can you see\?/);

    /* The question's truth is in the DOM: the stage shows n objects and the
       options include exactly one button labelled n. */
    const count = doc.querySelectorAll("#quiz-stage .qbig").length;
    assert.ok(count >= 11 && count <= 20, "stage shows 11-20 objects, got " + count);
    const options = [...doc.querySelectorAll("#quiz-options button")];
    assert.equal(options.length, 3);
    const wrong = options.find((b) => b.textContent.trim() !== String(count));
    const right = options.find((b) => b.textContent.trim() === String(count));
    assert.ok(wrong && right, "exactly one option matches the counted amount");

    /* Wrong answer: retry feedback, no star, no advance, shake on the button */
    wrong.click();
    assert.ok(doc.getElementById("quiz-fb").classList.contains("oh"));
    assert.match(textOf(win, "quiz-fb"), /Try again/);
    assert.ok(wrong.classList.contains("shake"));
    assert.equal(starCount(win), "0");
    assert.equal(textOf(win, "quiz-round"), "Round 1 / 10");

    /* Correct answer: praise + star immediately, round advances on timer */
    right.click();
    assert.ok(doc.getElementById("quiz-fb").classList.contains("yay"));
    assert.equal(starCount(win), "1");
    assert.equal(textOf(win, "quiz-round"), "Round 1 / 10", "round text waits for the advance timer");

    timers.flush();
    assert.equal(textOf(win, "quiz-round"), "Round 2 / 10");
    assert.equal(doc.querySelectorAll("#quiz-options button").length, 3, "round 2 renders fresh options");

    assert.deepEqual(errors, [], "no script errors");
  } finally {
    win.close();
  }
});

/* ============================================================
   2. Dedicated answer-skeleton family (~40 copy-pasted handlers)
   Full 10-round win + persistence, on Color Fun.
   ============================================================ */
test("Color Fun: name/find rounds alternate, 10 correct answers win and persist progress", async () => {
  const { dom, errors } = buildDom();
  const win = dom.window;
  try {
    await sleep(150);
    const timers = installFakeTimers(win);
    const doc = win.document;

    win.eval("startColors()");
    assert.equal(activeScreenId(win), "screen-colors");
    assert.equal(textOf(win, "cf-round"), "Round 1 / 10");
    assert.equal(textOf(win, "cf-prompt"), "What color is this? 👇", "odd rounds name the colour");

    for (let round = 1; round <= 10; round++) {
      if (round % 2 === 0) {
        assert.match(textOf(win, "cf-prompt"), /^Tap the .+ one! 👆$/, "round " + round + " finds the colour");
      } else {
        assert.equal(textOf(win, "cf-prompt"), "What color is this? 👇", "round " + round + " names the colour");
      }
      const found = clickUntilFeedback(win, "#cf-options button", "cf-fb", "yay");
      assert.ok(found, "round " + round + ": a correct option exists");
      timers.flush(); /* advances the round; on round 10 fires winGame */
    }

    assert.equal(activeScreenId(win), "screen-win");
    assert.equal(textOf(win, "win-title"), "Rainbow expert! 🎊");
    assert.equal(textOf(win, "win-sub"), "You earned 10 stars! Color champion! 🌟");
    assert.equal(starCount(win), "10");

    const saved = JSON.parse(win.localStorage.getItem(STORAGE_KEY));
    assert.equal(saved.stars, 10);
    assert.equal(saved.gameProgress["screen-colors"], 10, "dedicated games track progress by screen id");
    assert.ok(saved.gamesWon.includes("colors"));

    assert.deepEqual(errors, [], "no script errors");
  } finally {
    win.close();
  }
});

/* ============================================================
   3. Memory-flip family (Shape Memory ≈ Color Memory)
   ============================================================ */
test("Shape Memory: pairs match by data-shape, mismatches flip back, 3 pairs advance the round", async () => {
  const { dom, errors } = buildDom();
  const win = dom.window;
  try {
    await sleep(150);
    const timers = installFakeTimers(win);
    const doc = win.document;

    win.eval("startShapeMemory()");
    assert.equal(activeScreenId(win), "screen-shapemem");
    assert.equal(textOf(win, "shm-round"), "Round 1 / 10");

    const cards = [...doc.querySelectorAll("#shm-grid .shm-card")];
    assert.equal(cards.length, 6, "3 pairs = 6 cards");
    assert.ok(cards.every((c) => c.textContent === "❓"), "cards start face down");

    const groups = {};
    for (const c of cards) (groups[c.dataset.shape] ||= []).push(c);
    const groupList = Object.values(groups);
    assert.equal(groupList.length, 3);
    assert.ok(groupList.every((g) => g.length === 2), "every shape has exactly one match");
    const [g1, g2] = groupList;

    /* Mismatch: both reveal, then flip back after the compare timer */
    g1[0].click();
    g2[0].click();
    assert.ok(doc.getElementById("shm-fb").classList.contains("oh"));
    assert.match(textOf(win, "shm-fb"), /Not a match/);
    assert.notEqual(g1[0].textContent, "❓", "cards stay revealed while comparing");
    timers.flush();
    assert.equal(g1[0].textContent, "❓");
    assert.equal(g2[0].textContent, "❓");
    assert.equal(starCount(win), "0", "a mismatch earns nothing");

    /* Match all three pairs */
    for (const g of groupList) {
      g[0].click();
      g[1].click();
    }
    assert.ok(doc.getElementById("shm-fb").classList.contains("yay"));
    assert.match(textOf(win, "shm-fb"), /Match!/);
    assert.equal(starCount(win), "3", "each match earns a star");
    for (const g of groupList) {
      assert.ok(g[0].disabled && g[1].disabled, "matched cards lock face up");
      assert.equal(g[0].style.opacity, "0.5");
    }

    /* Completing the pairs advances the round with a fresh board */
    timers.flush();
    assert.equal(textOf(win, "shm-round"), "Round 2 / 10");
    const fresh = [...doc.querySelectorAll("#shm-grid .shm-card")];
    assert.equal(fresh.length, 6);
    assert.ok(fresh.every((c) => !c.disabled && c.textContent === "❓"));

    assert.deepEqual(errors, [], "no script errors");
  } finally {
    win.close();
  }
});

/* ============================================================
   4. Arcade DOM family (fltrAnswer ≈ nbpAnswer)
   ============================================================ */
test("Find the Letter: menu starts a run, first letter of the word wins, score/streak/progress update", async () => {
  const { dom, errors } = buildDom();
  const win = dom.window;
  try {
    await sleep(150);
    const timers = installFakeTimers(win);
    const doc = win.document;

    win.eval("startFindTheLetter()");
    assert.equal(activeScreenId(win), "screen-find-the-letter");
    const menu = doc.getElementById("fltr-menu");
    const play = doc.getElementById("fltr-play");
    assert.ok(menu && !menu.hidden, "the setup menu shows first");
    assert.ok(play && play.hidden);
    assert.equal(textOf(win, "fltr-round"), "Choose your setup");

    /* Defaults: easy mode = 2 choices, 5 pictures; level 1 = A–E band */
    doc.querySelector("#fltr-menu .fltr-play-big").click();
    assert.ok(menu.hidden, "menu hides after PLAY");
    assert.ok(!play.hidden);

    const word1 = textOf(win, "fltr-name");
    assert.ok(word1 && word1.length >= 2, "a word is shown");
    const answer1 = word1[0].toUpperCase();
    let opts = [...doc.querySelectorAll("#fltr-opts .fltr-opt")];
    assert.equal(opts.length, 2, "easy mode offers 2 choices");
    assert.ok(opts.some((b) => b.dataset.ch === answer1), "the word's first letter is offered");
    assert.equal(textOf(win, "fltr-progress"), "Q 1 / 5");
    assert.ok(doc.getElementById("fltr-streak").hidden, "streak chip hidden below ×2");

    /* Wrong letter: oops feedback, button disabled, score untouched */
    const wrongBtn = opts.find((b) => b.dataset.ch !== answer1);
    wrongBtn.click();
    assert.ok(doc.getElementById("fltr-fb").classList.contains("fb-oops"));
    assert.match(textOf(win, "fltr-fb"), /Almost!/);
    assert.ok(wrongBtn.disabled && wrongBtn.classList.contains("used"));
    assert.equal(textOf(win, "fltr-score"), "0");

    /* Correct letter: yay feedback with the points gained. The HUD score
       element only refreshes when the next question renders, so right after
       the click it still shows the old value (characterized as-is). */
    const rightBtn = [...doc.querySelectorAll("#fltr-opts .fltr-opt")].find((b) => b.dataset.ch === answer1);
    rightBtn.click();
    assert.ok(doc.getElementById("fltr-fb").classList.contains("fb-yay"));
    assert.match(textOf(win, "fltr-fb"), /\+10!/);
    assert.ok([...doc.querySelectorAll("#fltr-opts .fltr-opt")].every((b) => b.disabled));
    assert.equal(textOf(win, "fltr-score"), "0", "HUD score waits for the next question render");

    /* Celebration timer → question 2 with a fresh word and refreshed HUD */
    timers.flush();
    const word2 = textOf(win, "fltr-name");
    assert.notEqual(word2, word1, "question 2 shows a different picture");
    assert.equal(textOf(win, "fltr-progress"), "Q 2 / 5");
    assert.equal(textOf(win, "fltr-score"), "10", "HUD caught up on render");
    opts = [...doc.querySelectorAll("#fltr-opts .fltr-opt")];
    assert.equal(opts.length, 2);
    assert.ok(opts.every((b) => !b.disabled));
    assert.ok(doc.getElementById("fltr-streak").hidden, "streak chip hidden at ×1");

    /* Second consecutive correct: streak bonus (+15); the chip and banked
       score appear on the following render. */
    const answer2 = textOf(win, "fltr-name")[0].toUpperCase();
    [...doc.querySelectorAll("#fltr-opts .fltr-opt")].find((b) => b.dataset.ch === answer2).click();
    assert.match(textOf(win, "fltr-fb"), /\+15!/, "streak bonus: 10 + 5×1");
    timers.flush();
    assert.equal(textOf(win, "fltr-score"), "25", "10 + 15 banked on the next render");
    const streak = doc.getElementById("fltr-streak");
    assert.ok(!streak.hidden && streak.textContent.includes("×2"));

    assert.deepEqual(errors, [], "no script errors");
  } finally {
    win.close();
  }
});

/* ============================================================
   5. Cross-cutting: later()'s navigation guard
   ============================================================ */
test("navigation guard: pending game timers are cancelled when the child navigates away", async () => {
  const { dom, errors } = buildDom();
  const win = dom.window;
  try {
    await sleep(150);
    const timers = installFakeTimers(win);
    const doc = win.document;

    win.eval("startNCount20()");
    const count = doc.querySelectorAll("#quiz-stage .qbig").length;
    const right = [...doc.querySelectorAll("#quiz-options button")]
      .find((b) => b.textContent.trim() === String(count));
    right.click();
    assert.equal(starCount(win), "1", "the star counts immediately");
    assert.ok(timers.pendingCount > 0, "a round-advance timer is pending");

    win.show("screen-home"); /* show() bumps navGeneration → guards fire */
    timers.flush();

    assert.equal(activeScreenId(win), "screen-home");
    assert.equal(textOf(win, "quiz-round"), "Round 1 / 10", "the guarded callback never ran");
    assert.equal(starCount(win), "1");
    assert.deepEqual(errors, [], "no script errors");
  } finally {
    win.close();
  }
});

/* ============================================================
   6. Cross-cutting: progress save/restore round trip
   ============================================================ */
test("progress persistence: playing saves state, a fresh load restores the UI", async () => {
  /* Part A — play one Color Fun round, then inspect what was saved */
  const a = buildDom();
  let saved;
  try {
    const win = a.dom.window;
    await sleep(150);
    const timers = installFakeTimers(win);
    win.eval("startColors()");
    const found = clickUntilFeedback(win, "#cf-options button", "cf-fb", "yay");
    assert.ok(found, "a correct option exists");
    timers.flush();
    saved = win.localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(saved);
    assert.equal(parsed.stars, 1);
    assert.equal(parsed.gameProgress["screen-colors"], 1);
  } finally {
    a.dom.window.close();
  }

  /* Part B — fresh load seeded with that storage (sound off) restores UI */
  const seed = JSON.stringify({ ...JSON.parse(saved), soundOn: false });
  const b = buildDom({ storageSeed: seed });
  try {
    const win = b.dom.window;
    await sleep(150);
    const doc = win.document;
    assert.equal(starCount(win), "1", "stars restored");
    const prog = doc.querySelector('[data-progress-for="screen-colors"] .g-progress');
    assert.ok(prog && prog.textContent === "1/10", "per-game progress restored on the card");
    const soundBtn = doc.querySelector(".sound-btn");
    assert.ok(soundBtn.classList.contains("off"), "sound toggle restored off");
    assert.equal(soundBtn.getAttribute("aria-pressed"), "false");
    assert.deepEqual(b.errors, [], "no script errors");
  } finally {
    b.dom.window.close();
  }
});

/* ============================================================
   5. Arcade shell — makeLoop contract (Phase 3d).
   Unit-pin the RAF helper with a manual frame pump (the shell owns the dt
   clamp and the screen-leave / run-done stop logic; games own pause inside
   their onFrame), then pin touch-blast's observable pause contract through
   jsdom's real RAF.
   ============================================================ */
test("arcade shell makeLoop: dt clamp, single start, silent terminate, exit-on-leave ordering, stop()", () => {
  const a = buildDom();
  const win = a.dom.window;
  try {
    /* Manual frame pump — makeLoop resolves requestAnimationFrame at call time */
    const q = new Map();
    let rafN = 1;
    win.requestAnimationFrame = (fn) => { const id = rafN++; q.set(id, fn); return id; };
    win.cancelAnimationFrame = (id) => { q.delete(id); };
    const pump = (t) => { const jobs = [...q.values()]; q.clear(); for (const fn of jobs) fn(t); };

    win.eval('show("screen-touch-blast")');
    const makeLoop = win.eval("ARCADE_SHELL.makeLoop");
    assert.equal(typeof makeLoop, "function", "shell exposes makeLoop");
    const frames = [];
    let exits = 0;
    let term = false;
    const ctl = makeLoop({
      screenId: "screen-touch-blast",
      onFrame: (dt) => frames.push(dt),
      shouldTerminate: () => term,
      onExit: () => { exits++; },
    });

    ctl.start(); ctl.start();
    assert.equal(q.size, 1, "start() never double-schedules");
    pump(100);
    assert.deepEqual(frames, [0], "first frame dt is 0 (clock reset)");
    pump(116);
    assert.ok(Math.abs(frames[1] - 0.016) < 1e-9, "steady frame dt in seconds");
    pump(2100);
    assert.equal(frames[2], 0.05, "dt clamped to 0.05s");

    term = true;
    pump(2116);
    assert.equal(q.size, 0, "shouldTerminate stops the loop");
    assert.equal(exits, 0, "terminate is silent — no onExit");
    assert.equal(frames.length, 3, "no frame runs after terminate");

    term = false;
    ctl.start();
    pump(2132);
    assert.equal(frames.length, 4, "start() restarts after terminate");
    assert.equal(frames[3], 0, "restart resets the clock");

    win.eval('show("screen-colors")');
    pump(2148);
    assert.equal(exits, 1, "leaving the screen fires onExit");
    assert.equal(q.size, 0, "loop stops on screen-leave");
    assert.equal(frames.length, 4, "onFrame skipped on the exit frame");

    /* ordering pin: the active-check runs BEFORE shouldTerminate —
       onExit wins when the player leaves on a finished run */
    win.eval('show("screen-touch-blast")');
    ctl.start();
    pump(2164);
    term = true;
    win.eval('show("screen-colors")');
    pump(2180);
    assert.equal(exits, 2, "active-check beats shouldTerminate — onExit wins");
    assert.equal(q.size, 0);

    win.eval('show("screen-touch-blast")');
    ctl.start();
    assert.equal(q.size, 1, "scheduled again");
    ctl.stop();
    assert.equal(q.size, 0, "stop() cancels the pending frame");
    pump(2196);
    assert.equal(exits, 2, "a stopped loop fires nothing");
    assert.deepEqual(a.errors, [], "no script errors");
  } finally {
    win.close();
  }
});

test("touch-blast: PLAY starts the rain loop, pause freezes updates but keeps drawing, leaving stops it", async () => {
  const a = buildDom();
  const win = a.dom.window;
  const doc = win.document;
  try {
    await sleep(150);
    /* canvas translate() is the only per-frame observable: tbDraw calls
       ctx.translate(b.x + shake, b.y) once per bubble — y is the bubble height */
    const origGet = win.HTMLCanvasElement.prototype.getContext;
    const ys = [];
    win.HTMLCanvasElement.prototype.getContext = function () {
      const base = origGet.call(this);
      return new Proxy(base, {
        get(t, p) { if (p === "translate") return (x, y) => { ys.push(y); }; return t[p]; },
        set(t, p, v) { t[p] = v; return true; },
      });
    };
    win.eval("startTouchBlast()");                       /* hub card → menu (activates the screen) */
    doc.querySelector(".tb-play-big").click();           /* tbBegin */
    const canvas = doc.getElementById("tb-canvas");
    assert.ok(canvas && canvas.width >= 1, "canvas sized on start (sizeCanvas)");
    assert.ok(/^[A-Za-z]$/.test(textOf(win, "tb-target") || ""), "a target letter is shown");
    assert.equal(doc.getElementById("tb-play").hidden, false, "play view visible");
    await sleep(700);                                    /* 0.45s spawn delay + frames */
    assert.ok(ys.length >= 5, "bubbles are drawn (" + ys.length + " translates)");
    const runMark = ys.length;
    await sleep(120);
    const runningWindow = ys.slice(runMark);
    assert.ok(new Set(runningWindow).size > 5, "bubble heights move while running");
    doc.getElementById("tb-pause-btn").click();          /* tbTogglePause */
    assert.equal(doc.getElementById("tb-pause-overlay").hidden, false, "pause overlay shows");
    assert.equal(doc.getElementById("tb-pause-btn").textContent, "▶", "icon-only pause button (v82)");
    assert.equal(doc.getElementById("tb-pause-btn").getAttribute("aria-label"), "Resume game");
    const pauseMark = ys.length;
    await sleep(150);
    const pausedWindow = ys.slice(pauseMark);
    assert.ok(pausedWindow.length >= 5, "draw keeps running while paused");
    assert.ok(new Set(pausedWindow).size <= 5, "updates frozen while paused (level 1 = 5 bubbles)");
    doc.getElementById("tb-pause-btn").click();          /* resume */
    assert.equal(doc.getElementById("tb-pause-overlay").hidden, true, "overlay hides on resume");
    await sleep(120);
    assert.ok(ys.length > pauseMark + pausedWindow.length, "updates resume after unpausing");
    win.eval("tbRestart()");                             /* start() must not double-schedule */
    await sleep(700);                                    /* fresh run: 0.45s spawn delay */
    const restartMark = ys.length;
    await sleep(120);
    assert.ok(ys.length > restartMark, "loop alive after mid-run restart");
    win.eval('show("screen-colors")');                   /* leave: loop auto-stops */
    await sleep(100);
    const leaveMark = ys.length;
    await sleep(150);
    assert.equal(ys.length, leaveMark, "loop stopped after leaving the screen");
    assert.deepEqual(a.errors, [], "no script errors");
  } finally {
    win.close();
  }
});

/* ============================================================
   7. Cross-cutting: first-run coach marks + mid-game exit
      confirmation (the two "first-run & safety" backlog fixes)
   ============================================================ */
test("coach marks show once on a fresh device; goHome mid-game asks before leaving", async () => {
  const { dom, errors } = buildDom();
  const win = dom.window;
  try {
    await sleep(950); /* the coach's one-shot launch timer fires at 700ms */
    const doc = win.document;

    /* --- first-run coach marks --- */
    const coach = doc.getElementById("coach-overlay");
    assert.ok(coach, "a first-time family gets the coach marks");
    assert.equal(doc.getElementById("coach-title").textContent, "Let's play!");
    win.eval("coachNext()");
    assert.equal(doc.getElementById("coach-title").textContent, "Collect stars");
    win.eval("coachNext()");
    assert.equal(doc.getElementById("coach-title").textContent, "Come back daily");
    assert.match(doc.querySelector(".coach-next").textContent, /Got it/, "last step offers to finish");
    win.eval("coachDone()");
    assert.equal(doc.getElementById("coach-overlay"), null, "coach dismissed");
    const saved = JSON.parse(win.localStorage.getItem(STORAGE_KEY));
    assert.equal(saved.coachSeen, true, "coachSeen persisted — never shown again");

    /* --- mid-game exit confirmation --- */
    win.eval("startNCount20()");
    assert.equal(activeScreenId(win), "screen-quiz");
    win.eval("goHome()");
    assert.ok(doc.getElementById("exit-confirm"), "goHome mid-game asks first");
    assert.equal(activeScreenId(win), "screen-quiz", "the child stays put until they choose");
    win.eval("exitStay()");
    assert.equal(doc.getElementById("exit-confirm"), null, "Keep Playing dismisses the card");
    assert.equal(activeScreenId(win), "screen-quiz", "and the game continues");
    win.eval("goHome()");
    assert.ok(doc.getElementById("exit-confirm"), "it asks again next time");
    win.eval("exitLeave()");
    assert.equal(doc.getElementById("exit-confirm"), null, "Leave game dismisses the card");
    /* goHomeNow ran underneath (history rewind or a sync show — jsdom makes
       the final resting screen timing-dependent, so only the card is pinned) */
    assert.deepEqual(errors, [], "no script errors");
  } finally {
    win.close();
  }
});