"use strict";

/* analytics.test.js — proves the GTM dataLayer tracking works end to end:
   every screen view, game start, star, win and stay-time flush pushes the
   expected event. Runs the real app scripts in jsdom with the same stubs as
   prod-audit.mjs. */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM, VirtualConsole } = require("jsdom");
const { getManifest, renderIndex } = require("../server/render");
const { publicDir } = require("../server/config");

function buildDom() {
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
  vc.on("jsdomError", (e) => errors.push(String((e && e.stack) || e)));
  vc.on("error", (...a) => errors.push(a.map(String).join(" ")));

  const dom = new JSDOM(page, {
    url: "http://localhost:8768/",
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
      /* Consent-gated analytics (backlog fix): usage data is OPT-IN, so seed
         the grown-up consent flag — this test verifies tracking works once a
         grown-up has enabled it. The silent-when-absent test below builds its
         own DOM without the seed and asserts nothing is pushed. */
      w.localStorage.setItem("littlemindgames-progress-v1", JSON.stringify({ analyticsConsent: true }));
    },
  });
  return { dom, errors };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("GTM dataLayer tracking: views, games, stars, wins and stay time", async () => {
  const { dom, errors } = buildDom();
  const { window } = dom;
  const { document } = window;
  await sleep(120); /* let bootstrap finish (initHistory shows welcome) */

  const dl = () => window.dataLayer;
  assert.ok(Array.isArray(dl()) && dl().length, "dataLayer exists and received events");
  const events = (name) => dl().filter((e) => e && e.event === name);

  /* 1. boot view */
  const boot = events("page_view");
  assert.ok(boot.length >= 1, "page_view pushed on boot");
  assert.equal(boot[0].screen_id, "screen-welcome");
  assert.ok(boot[0].page_location.includes("#welcome"));

  /* 2. navigation pushes screen_exit (with stay time) + page_view */
  window.show("screen-home");
  await sleep(30);
  const exits = events("screen_exit");
  assert.ok(exits.length >= 1, "screen_exit pushed when leaving a screen");
  assert.equal(exits[0].screen_id, "screen-welcome");
  assert.equal(typeof exits[0].ms_on_screen, "number");
  const homeViews = events("page_view").filter((e) => e.screen_id === "screen-home");
  assert.ok(homeViews.length >= 1, "page_view pushed for screen-home");

  /* 3. category screen + game start via a real starter */
  window.show("screen-numbers");
  await sleep(20);
  /* GAMES is a const (lexical global, not a window property) — reach it and
     the starter through window.eval, same as prod-audit.mjs does. */
  const game = window.eval("GAMES.find((g) => g.category === 'numbers')");
  window.eval(game.starter + "()");
  await sleep(60);
  const starts = events("game_start");
  assert.ok(starts.length >= 1, "game_start pushed when a game begins");
  assert.equal(starts[0].game_key, game.key);
  assert.equal(starts[0].category, "numbers");
  assert.ok(document.getElementById(game.screen).classList.contains("active"));

  /* 4. a star pushes star_earned */
  const starsBefore = events("star_earned").length;
  window.addStar(null);
  await sleep(20);
  assert.ok(events("star_earned").length > starsBefore, "star_earned pushed");
  const lastStar = events("star_earned").slice(-1)[0];
  assert.equal(lastStar.game_key, game.key);

  /* 5. winning pushes game_win with the right game + duration */
  window.winGame("Great job!", "test");
  await sleep(30);
  const wins = events("game_win");
  assert.ok(wins.length >= 1, "game_win pushed");
  assert.equal(wins[0].game_key, game.key);
  assert.ok(wins[0].ms_in_game >= 0);

  /* 6. backgrounding the tab flushes stay time (page_hide) */
  Object.defineProperty(document, "hidden", { value: true, configurable: true });
  document.dispatchEvent(new window.Event("visibilitychange"));
  await sleep(20);
  const hides = events("page_hide");
  assert.ok(hides.length >= 1, "page_hide pushed when tab hidden");
  assert.equal(typeof hides[hides.length - 1].ms_on_screen, "number");

  /* 7. analytics never breaks the app: no script errors */
  assert.deepEqual(errors, [], "no script errors while analytics runs");

  dom.window.close();
});

test("analytics stays silent when the GTM snippet is absent", async () => {
  const manifest = getManifest();
  let page = renderIndex();
  /* strip the GTM tag + dataLayer bootstrap so dataLayer is undefined */
  page = page.replace(/<!-- Google Tag Manager -->[\s\S]*?<!-- End Google Tag Manager -->/, "");
  for (const f of manifest.scripts.filter((f) => f.endsWith(".js") && !f.startsWith("vendor/"))) {
    const code = fs.readFileSync(path.join(publicDir, f), "utf8");
    const esc = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    page = page.replace(new RegExp('<script src="' + esc + '"></script>'), () => "<script>\n" + code + "\n</script>");
  }
  page = page.replace(/<script src="vendor\/[^"]+"><\/script>/g, "");

  const dom = new JSDOM(page, {
    url: "http://localhost:8768/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      /* Real browsers always hand back a 2d context — stub one with no-op
         methods so effect code (confetti canvas etc.) runs without errors. */
      w.HTMLCanvasElement.prototype.getContext = function () {
        return new Proxy({}, {
          get(t, p) {
            if (p in t) return t[p];
            if (p === "measureText") return () => ({ width: 10 });
            if (typeof p === "string") return function () {};
            return undefined;
          },
          set(t, p, v) { t[p] = v; return true; },
        });
      };
      w.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
      w.SpeechSynthesisUtterance = function (t) { this.text = t; };
      w.confirm = () => true;
    },
  });
  await sleep(120);
  assert.equal(dom.window.dataLayer, undefined, "no dataLayer without GTM");
  /* the app itself must still boot and navigate fine */
  dom.window.show("screen-home");
  await sleep(20);
  assert.ok(dom.window.document.getElementById("screen-home").classList.contains("active"));
  dom.window.close();
});