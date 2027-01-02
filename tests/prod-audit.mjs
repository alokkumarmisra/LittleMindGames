/* prod-audit.mjs — headless FULL-APP production audit (regression tool).
   Usage:  npm run test:audit        (or: node tests/prod-audit.mjs)
   Requires: jsdom (devDependency). No browser needed.

   Layer 1: static integrity — SW precache vs disk, index.html refs vs precache,
   orphan css/js, manifest icons, GAMES registry (186 unique keys, per-class
   serials, screens/cards/starters present for every game).
   Layer 2: dynamic play-through of ALL 186 games in jsdom — every game entered
   via its real category card click, every in-screen button clicked, bad-text
   (undefined/NaN/[object Object]) sweep after start/each click/settle/win,
   console+window error capture, chrome (back/home/music) exercised.
   Pass 2 re-runs every starter for fresh random branches.

   Writes tests/audit-report.txt and exits 1 if ANY issue/error is found,
   0 on a clean sweep — safe to use as a pre-release gate. Runtime ~1-2 min. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { JSDOM, VirtualConsole } from "jsdom";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { getManifest, renderIndex, renderServiceWorker } = require("../server/render");
const { publicDir: PUBLIC_DIR } = require("../server/config");

const ROOT = path.resolve(__dirname, "..");
const REPORT = path.join(__dirname, "audit-report.txt");
const out = [];
const staticIssues = [];
const gameIssues = []; /* { game, pass, issues[] } */
const errors = [];
const warns = [];

const log = (s) => { out.push(s); }; 
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- Layer 1: static integrity ---------------- */
const appManifest = getManifest();
const jsFiles = appManifest.scripts.filter((f) => f.endsWith(".js") && !f.startsWith("vendor/"));
const html = renderIndex();
const swSrc = renderServiceWorker();

const precache = [...swSrc.matchAll(/"(\.\/[^"]+)"/g)].map((m) => m[1]);
for (const a of precache) {
  if (a === "./" || a === "./index.html") continue;
  if (!fs.existsSync(path.join(PUBLIC_DIR, a.replace(/^\.\//, "")))) staticIssues.push("SW precache missing on disk: " + a);
}
const refs = [...html.matchAll(/(?:src|href)="((?:js|styles|vendor)\/[^"]+|manifest\.json|icon-[^"]+)"/g)].map((m) => m[1]);
for (const r of refs) {
  if (!fs.existsSync(path.join(PUBLIC_DIR, r))) staticIssues.push("index.html ref missing on disk: " + r);
  if (!precache.includes("./" + r)) staticIssues.push("index.html ref NOT precached: " + r);
}
/* every css/js on disk should be referenced (orphan check) */
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}
for (const f of walk(PUBLIC_DIR)) {
  if (!/\.(?:css|js)$/.test(f)) continue;
  const relative = path.relative(PUBLIC_DIR, f).split(path.sep).join("/");
  if (!refs.includes(relative)) staticIssues.push("orphan asset (not referenced): " + relative);
}
let manifest = null;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, "manifest.json"), "utf8"));
  for (const ic of manifest.icons || []) if (!fs.existsSync(path.join(PUBLIC_DIR, ic.src))) staticIssues.push("manifest icon missing: " + ic.src);
  if (!manifest.name || !manifest.start_url) staticIssues.push("manifest missing name/start_url");
} catch (e) { staticIssues.push("manifest.json invalid: " + e.message); }
const swMatch = /CACHE_NAME\s*=\s*"([^"]+)"/.exec(swSrc);
log("SW cache: " + (swMatch ? swMatch[1] : "??"));
log("precached assets: " + precache.length + " | index refs: " + refs.length + " | js files: " + jsFiles.length);

/* ---------------- Layer 2: DOM with inline scripts ---------------- */
let page = html;
for (const f of jsFiles) {
  const code = fs.readFileSync(path.join(PUBLIC_DIR, f), "utf8");
  const esc = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tagRe = new RegExp('<script src="' + esc + '"></script>');
  if (!tagRe.test(page)) { staticIssues.push("no <script src> tag for " + f); continue; }
  page = page.replace(tagRe, () => "<script>\n" + code + "\n</script>");
}
/* Vendor libraries (vendor/*.js — e.g. three.js powering the Hello Buddy)
   are local and precached, but deliberately NOT inlined: jsdom has no
   WebGL, so executing the real library there would only exercise error
   paths. Strip the tags so app scripts take their no-library fallback
   branches (the buddy falls back to its emoji). */
page = page.replace(/<script src="vendor\/[^"]+"><\/script>/g, "");
/* External third-party tags (Google Tag Manager) are never fetched by jsdom
   and must not count as unresolved local scripts — strip them too. */
page = page.replace(/<script[^>]+src="https?:\/\/[^"]+"[^>]*><\/script>/g, "");
const leftover = (page.match(/<script src=/g) || []).length;
if (leftover) staticIssues.push(leftover + " external <script src> left unresolved");
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + String((e && (e.stack || e.message)) || e)));
vc.on("error", (...a) => errors.push("console.error: " + a.map(String).join(" ")));
vc.on("warn", (...a) => warns.push(a.map(String).join(" ")));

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
    w.addEventListener("error", (ev) => errors.push("window.onerror: " + (ev.message || "") + " @" + (ev.filename || "") + ":" + (ev.lineno || "")));
  },
});

const { window } = dom;
const { document } = window;
const ev = (code) => window.eval(code);

/* ---------------- GAMES data integrity ---------------- */
const GAMES = ev("GAMES");
const catScreen = (cat) => (cat === "color" ? "screen-color-cat" : cat === "shapes" ? "screen-shapes-cat" : cat === "arcade" ? "screen-more-games" : "screen-" + cat);
const seenKeys = new Set(); const seenSerials = new Set(); /* serial = position within a class band, unique per category */
const cats = new Set();
for (const g of GAMES) {
  cats.add(g.category);
  if (seenKeys.has(g.key)) staticIssues.push("duplicate game key: " + g.key);
  seenKeys.add(g.key);
  const sk = g.category + ":" + g.serial;
  if (seenSerials.has(sk)) staticIssues.push("duplicate serial in " + g.category + ": " + g.serial + " (" + g.key + ")");
  seenSerials.add(sk);
  if (!document.getElementById(g.screen)) staticIssues.push("missing screen #" + g.screen + " (" + g.key + ")");
  if (!document.getElementById(catScreen(g.category))) staticIssues.push("missing category screen #" + catScreen(g.category) + " (" + g.key + ")");
  if (ev("typeof " + g.starter) !== "function") staticIssues.push("missing starter " + g.starter + " (" + g.key + ")");
}
if (GAMES.length !== 186) staticIssues.push("GAMES length " + GAMES.length + " != 186");
log("games: " + GAMES.length + " | categories: " + [...cats].sort().join(", "));
/* every game must have a card on its category screen */
for (const cat of cats) { ev('show("' + catScreen(cat) + '")'); }
for (const g of GAMES) {
  const card = document.querySelector("#" + catScreen(g.category) + ' .game-card[data-progress-for="' + g.key + '"]');
  if (!card) staticIssues.push("no game card for " + g.key + " on #" + catScreen(g.category));
}

/* ---------------- helpers ---------------- */
const BAD = /undefined|NaN|\[object Object\]/;
const badText = (el) => { const m = (el && el.textContent || "").match(BAD); return m ? m[0] : null; };
const gameBtns = (scr) => [...scr.querySelectorAll("button")].filter((b) =>
  !b.closest(".topbar") && b.id !== "music-btn" && !b.closest(".sw-update-btn") && !b.closest(".footer-chips"));

function markIssues(game, pass, issues) { if (issues.length) gameIssues.push({ game, pass, issues }); }

/* ---------------- Pass 1: full play-through via real card clicks ---------------- */
const clickedScreens = new Set();
let pass1Done = 0;
for (const g of GAMES) {
  const issues = [];
  const mark = errors.length;
  const errMark = mark;
  try {
    /* enter through the REAL path: category screen → card click */
    ev('show("' + catScreen(g.category) + '")');
    await sleep(10);
    const card = document.querySelector("#" + catScreen(g.category) + ' .game-card[data-progress-for="' + g.key + '"]');
    if (!card) { issues.push("card missing (static already flagged)"); }
    else {
      card.click();
      await sleep(60);
      const scr = document.getElementById(g.screen);
      if (!scr || !scr.classList.contains("active")) issues.push("card click did not activate #" + g.screen + " (active: " + [...document.querySelectorAll(".screen.active")].map((s) => s.id).join(",") + ")");
      if (scr) {
        const bt = badText(scr); if (bt) issues.push("bad text after start: '" + bt + "'");
        /* click EVERY in-screen button (fresh query each time, skip clicked/detached) */
        const clickedEls = new Set();
        for (let k = 0; k < 12; k++) {
          if (!scr.classList.contains("active")) break; /* game ended → win screen */
          const btns = gameBtns(scr).filter((b) => b.isConnected && !clickedEls.has(b));
          if (!btns.length) break;
          const b = btns[0];
          clickedEls.add(b);
          b.click();
          await sleep(70);
          const bt2 = badText(scr); if (bt2) issues.push("bad text after click " + k + ": '" + bt2 + "'");
        }
        await sleep(1600); /* let yay auto-advance / later() timers fire */
        if (scr.classList.contains("active")) { const bt3 = badText(scr); if (bt3) issues.push("bad text after settle: '" + bt3 + "'"); }
        const win = document.getElementById("screen-win");
        if (win && win.classList.contains("active")) { const bt4 = badText(win); if (bt4) issues.push("bad text on win screen: '" + bt4 + "'"); }
        /* options sanity while screen still active */
        const optBox = scr.querySelector(".options");
        if (optBox && optBox.querySelectorAll("button").length === 1) issues.push("only 1 option button rendered");
      }
    }
    /* chrome once per screen: music toggle + back + home */
    if (!clickedScreens.has(g.screen)) {
      clickedScreens.add(g.screen);
      const music = document.getElementById("music-btn");
      if (music) { music.click(); await sleep(20); }
      const scr = document.getElementById(g.screen);
      if (scr && scr.classList.contains("active")) {
        const topBtns = [...scr.querySelectorAll(".topbar button")];
        for (const tb of topBtns) { tb.click(); await sleep(30); }
      }
    }
  } catch (e) {
    issues.push("THREW: " + (e && e.message));
  }
  const newErrs = errors.slice(errMark);
  if (newErrs.length) issues.push("ERRORS: " + newErrs.slice(0, 3).map((s) => s.slice(0, 220)).join(" | "));
  markIssues(g.key, 1, issues);
  pass1Done++;
  if (pass1Done % 20 === 0) log("pass1: " + pass1Done + "/" + GAMES.length + " games, " + gameIssues.length + " with issues");
}

/* ---------------- Pass 2: fresh random branches (start + one click) ---------------- */
for (const g of GAMES) {
  const issues = [];
  const errMark = errors.length;
  try {
    ev('show("' + g.screen + '")');
    await sleep(10);
    ev(g.starter + "()");
    await sleep(50);
    const scr = document.getElementById(g.screen);
    const bt = badText(scr); if (bt) issues.push("bad text: '" + bt + "'");
    const btns = gameBtns(scr).filter((b) => b.isConnected);
    if (btns.length) { btns[0].click(); await sleep(80); const bt2 = badText(scr); if (bt2) issues.push("bad text after click: '" + bt2 + "'"); }
    await sleep(300);
  } catch (e) { issues.push("THREW: " + (e && e.message)); }
  const newErrs = errors.slice(errMark);
  if (newErrs.length) issues.push("ERRORS: " + newErrs.slice(0, 2).map((s) => s.slice(0, 200)).join(" | "));
  markIssues(g.key, 2, issues);
}

/* ---------------- persistence + summary ---------------- */
let lsKeys = [];
try { lsKeys = Object.keys(window.localStorage); } catch (e) {}
const starText = (document.querySelector(".star-count") || {}).textContent || "?";

log("");
log("=== STATIC ISSUES: " + staticIssues.length + " ===");
for (const s of staticIssues) log("  STATIC: " + s);
log("=== GAME ISSUES: " + gameIssues.length + " entries across " + new Set(gameIssues.map((x) => x.game)).size + " games ===");
for (const gi of gameIssues) log("  [" + gi.pass + "] " + gi.game + ": " + gi.issues.join(" ;; ").slice(0, 500));
log("=== TOTAL CAPTURED ERRORS: " + errors.length + " | WARNS: " + warns.length + " ===");
for (const e of errors.slice(0, 12)) log("  ERR: " + e.slice(0, 300));
log("localStorage keys: " + lsKeys.length + (lsKeys.length ? " (" + lsKeys.slice(0, 6).join(", ") + "…)" : "") + " | star-count text: " + starText);
log("RESULT: " + (staticIssues.length === 0 && gameIssues.length === 0 && errors.length === 0 ? "CLEAN" : "ISSUES FOUND"));

fs.writeFileSync(REPORT, out.join("\n"));
try { dom.window.close(); } catch (e) {}
console.log(out.slice(-80).join("\n"));
const clean = staticIssues.length === 0 && gameIssues.length === 0 && errors.length === 0;
process.exitCode = clean ? 0 : 1;
console.log(clean ? "AUDIT: CLEAN — " + GAMES.length + " games, 0 issues" : "AUDIT: ISSUES FOUND — see tests/audit-report.txt");
