
"use strict";
/* ============================================================
   LITTLE MIND GAMES — 180 games (67 dedicated screens + 113 shared-quiz games) for Nursery to Class 5.
   Single file, no internet needed. Mouse + touch friendly.
   Responsive for phones and tablets.
   ============================================================ */

const $ = (id) => document.getElementById(id);
const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];
const OBJECTS  = ["🍎","🎈","⭐","🐤","🍓","🚗","🦋","🐟","🌸","⚽","🧁","🐢"];
const MEM_EMOJI = ["🐶","🐱","🐰","🦊","🐼","🐸","🦁","🐷"];
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const WORDS = [
  ["🍎","Apple"],["🐶","Dog"],["🐱","Cat"],["🐘","Elephant"],["🍌","Banana"],
  ["🌙","Moon"],["🐢","Turtle"],["🦁","Lion"],["🐟","Fish"],["🎈","Balloon"],
  ["🚗","Car"],["🌳","Tree"],["🐤","Duck"],["🍇","Grapes"],["🦋","Butterfly"],
  ["👑","Crown"],["🏠","House"],["🥕","Carrot"],["🐷","Pig"],["⭐","Star"],
  ["🎩","Hat"],["🍕","Pizza"],["🐝","Bee"],["🚀","Rocket"],["🧀","Cheese"],
  ["🍦","Ice cream"],["🍯","Jam"],["🪁","Kite"],["📓","Notebook"],["🦉","Owl"],
  ["👸","Queen"],["☂️","Umbrella"],["🎻","Violin"],["🍉","Watermelon"],
  ["🎼","Xylophone"],["🧘","Yoga"],["🦓","Zebra"],
];

/* Rhyming pairs for Rhyme Time: [emojiA, wordA, emojiB, wordB] — both words rhyme! */
const RHYME_PAIRS = [
  ["🐱","Cat","🎩","Hat"],
  ["🐶","Dog","🐸","Frog"],
  ["☀️","Sun","🎉","Fun"],
  ["⭐","Star","🚗","Car"],
  ["🌙","Moon","🥄","Spoon"],
  ["🐝","Bee","🌳","Tree"],
  ["🐟","Fish","🍽️","Dish"],
  ["🐭","Mouse","🏠","House"],
  ["🌧️","Rain","🚂","Train"],
  ["🐻","Bear","🪑","Chair"],
  ["🛏️","Bed","🔴","Red"],
  ["🌹","Rose","👃","Nose"],
  ["🥕","Carrot","🦜","Parrot"],
  ["👑","Crown","🏘️","Town"],
];

/* The five vowels for Vowel Pop */
const VOWELS = ["A", "E", "I", "O", "U"];

const COLORS = [
  ["Red","#e84545"],["Blue","#3aa0e8"],["Yellow","#f5c518"],["Green","#4cc85a"],
  ["Orange","#ff9532"],["Purple","#9457e8"],["Pink","#ff7ba9"],["Brown","#a0673e"],
  ["Black","#3a3a3a"],["White","#f2f2f2"],
];

const SHAPES = [
  ["Circle","50%","#ff5d8f",""],
  ["Square","10px","#3aa0e8",""],
  ["Triangle","0","#4cc85a","clip-path:polygon(50% 0,100% 100%,0 100%)"],
  ["Star","0","#f5c518","clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)"],
  ["Heart","0","#e84545","clip-path:polygon(50% 88%,8% 48%,0% 26%,8% 8%,26% 4%,50% 20%,74% 4%,92% 8%,100% 26%,92% 48%)"],
  ["Rectangle","10px","#9457e8","clip-path:inset(22% 0 22% 0 round 10px)"],
  ["Diamond","0","#ff9532","clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)"],
  ["Oval","50%","#2bb8a0","clip-path:inset(18% 0 18% 0 round 50%)"],
];

/* Hindi vowels (स्वर) with example words for kids */
const HINDI_VOWELS = [
  ["अ","अंगूर","🍇"],["आ","आम","🥭"],["इ","इमली","🌳"],["ई","ईख","🌱"],
  ["उ","उल्लू","🦉"],["ऊ","ऊन","🐑"],["ए","एक","1️⃣"],["ऐ","ऐनक","👓"],
  ["ओ","ओठ","👄"],["औ","औरत","👩"],["अं","अंक","🔢"],["ऋ","ऋषि","🧘"],
];
/* Hindi consonants (व्यंजन) — first few, kid-friendly */
const HINDI_CONSONANTS = [
  ["क","कमल","🪷"],["ख","खरगोश","🐰"],["ग","गाजर","🥕"],["घ","घड़ी","⏰"],
  ["च","चम्मच","🥄"],["छ","छत","🏠"],["ज","जहाज़","⛵"],["झ","झंडा","🚩"],
  ["ट","टमाटर","🍅"],["ठ","ठेला","🛒"],["ड","ड्रम","🥁"],["ढ","ढोल","🥁"],
  ["त","तरबूज़","🍉"],["थ","थैला","🛍️"],["द","दवा","💊"],["ध","धनुष","🏹"],
  ["न","नाक","👃"],["प","पतंग","🪁"],["फ","फूल","🌸"],["ब","बंदर","🐒"],
  ["भ","भीड़","👥"],["म","मछली","🐟"],["य","योग","🧘"],["र","रथ","🛺"],
  ["ल","लड्डू","🟠"],["व","वन","🌳"],["श","शेर","🦁"],["ष","षट्कोण","⬡"],
  ["स","सूरज","☀️"],["ह","हाथी","🐘"],
];

let mode = null;      // which game is running
let stars = 0;        // total stars across the hub
let locked = false;   // block taps during animations
let soundOn = true;   // voice (speech synthesis) toggle
let certName = "";    // remembered name on the certificate
let musicOn = true;   // music preference (independent of voice toggle)
let selectedBand = null; // My Class band (0-4) chosen by the child/parent
let dailyDone = {};      // "YYYY-MM-DD" -> number of Daily Adventure games finished that day
let dailyLaunchedKey = null; // date key of the Daily Adventure game currently playing
let dailyLaunchedGame = null; // GAMES key of the Daily Adventure game launched (only this game's win counts)
const dailyRecorded = new Set(); // "date|gameKey" already counted, so replays do not double-count
let gamesWon = new Set(); // which games the child has completed
let gameProgress = {};     // game screen id -> stars earned in that game (max 10)
const GAME_PROGRESS_MAX = 10;

/* ---------------- local progress persistence ---------------- */
const STORAGE_KEY = "littlemindgames-progress-v1";
const prefersReducedMotion = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : { matches: false };

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && typeof data === "object") {
      stars = Number.isFinite(data.stars) ? Math.max(0, Math.floor(data.stars)) : 0;
      gamesWon = new Set(Array.isArray(data.gamesWon) ? data.gamesWon.filter(x => typeof x === "string") : []);
      gameProgress = {};
      if (data.gameProgress && typeof data.gameProgress === "object") {
        for (const [key, value] of Object.entries(data.gameProgress)) {
          if (typeof key === "string" && Number.isFinite(value)) {
            gameProgress[key] = Math.max(0, Math.min(GAME_PROGRESS_MAX, Math.floor(value)));
          }
        }
      }
      soundOn = data.soundOn !== false;
      musicOn = data.musicOn !== false;
      certName = typeof data.certName === "string" ? data.certName.slice(0, 24) : "";
      selectedBand = Number.isInteger(data.selectedBand) && data.selectedBand >= 0 && data.selectedBand <= 4 ? data.selectedBand : null;
      if (data.dailyDone && typeof data.dailyDone === "object") { dailyDone = {}; for (const [k, v] of Object.entries(data.dailyDone)) if (typeof k === "string" && Number.isFinite(v) && v > 0) dailyDone[k] = Math.min(3, Math.floor(v)); }
    }
  } catch (e) { /* storage unavailable or corrupted — start fresh */ }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      stars,
      gamesWon: [...gamesWon],
      gameProgress,
      soundOn,
      musicOn,
      certName,
      selectedBand,
      dailyDone,
    }));
  } catch (e) { /* private mode / quota — game still works in memory */ }
}

/* Parent-accessible reset with confirmation */
function resetProgress() {
  if (!window.confirm("Reset all stars, completed games and certificate progress? This cannot be undone.")) return;
  stars = 0;
  gamesWon = new Set();
  gameProgress = {};
  certName = "";
  selectedBand = null;
  currentBand = null;
  currentSubject = null;
  lastPathContext = null;
  pathNextKey = null;
  dailyDone = {};
  dailyLaunchedKey = null;
  dailyLaunchedGame = null;
  dailyRecorded.clear();
  soundOn = true;
  musicOn = true;
  locked = false;
  saveProgress();
  syncSoundBtns();
  syncMusicBtns();
  ensureMusicBus();
  if (musicGain) musicGain.gain.value = 1;
  updateMusicForScreen();
  updateStars();
  updateMyClassBanner();
  updateDailyBanner();
  if (mode === "cert") openCertificate();
  sndPop();
}

/* ---------------- sound effects (Web Audio, no files) ---------------- */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    const p = audioCtx.resume();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }
}

function tone(freq, start, dur, type = "sine", vol = 0.25) {
  if (!audioCtx || !soundOn) return;
  const t0 = audioCtx.currentTime + start;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function sndPop()     { tone(600, 0, 0.09, "triangle", 0.2); }
function sndYay()     { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.25)); }
function sndBoop()    { tone(180, 0, 0.25, "sawtooth", 0.12); tone(140, 0.05, 0.2, "sawtooth", 0.1); }
function sndStep(n)   { tone(330 + n * 55, 0, 0.15, "triangle", 0.25); }
function sndFlip()    { tone(500, 0, 0.07, "triangle", 0.18); tone(700, 0.05, 0.07, "triangle", 0.15); }
function sndMatch()   { [660, 880].forEach((f, i) => tone(f, i * 0.1, 0.18, "triangle", 0.25)); }
function sndFanfare() {
  [523, 523, 523, 659, 784, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.25, "triangle", 0.28));
}

/* ---------------- background music (generated, no files) ----------------
   Slow, gentle looping music per game type. Kept at low volume so the
   game sound effects (sndPop/sndYay/sndStep...) always stay on top. */
let musicTimer = null;     // lookahead scheduler interval
let musicGain = null;      // dedicated bus so music never ducks the effects
let musicTrack = null;     // currently playing track
let musicStep = 0;         // next step index to schedule
let musicNextTime = 0;     // audio-clock time of the next step

const MUSIC_TRACKS = {
  /*  bpm | melody notes (0 = rest) over an 8-note bar | pad chord per bar
      wave = lead timbre. Home music is the slowest & softest.            */
  home:    { bpm: 52,  wave: "sine",     vol: 0.045,
             melody: [262, 0, 330, 0, 392, 0, 330, 0],
             pad: [131, 165, 196], padWave: "sine", padVol: 0.03 },
  numbers: { bpm: 66,  wave: "triangle", vol: 0.05,
             melody: [262, 294, 330, 349, 392, 349, 330, 294],
             pad: [131, 165, 196], padWave: "sine", padVol: 0.028 },
  letters: { bpm: 72,  wave: "sine",     vol: 0.05,
             melody: [392, 0, 440, 494, 0, 523, 494, 440],
             pad: [196, 247, 294], padWave: "triangle", padVol: 0.024 },
  fun:     { bpm: 80,  wave: "triangle", vol: 0.05,
             melody: [330, 392, 440, 494, 440, 392, 330, 294],
             pad: [165, 196, 247], padWave: "sine", padVol: 0.024 },
};

function ensureMusicBus() {
  if (!audioCtx) return;
  if (!musicGain) {
    musicGain = audioCtx.createGain();
    musicGain.gain.value = musicOn ? 1 : 0;
    musicGain.connect(audioCtx.destination);
  }
}

/* one soft note of the music bus (separate from the effect `tone()`) */
function musicNote(freq, when, dur, type, vol) {
  if (!audioCtx || !musicGain) return;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g).connect(musicGain);
  osc.start(when);
  osc.stop(when + dur + 0.1);
}

/* scheduler: runs every 120ms and queues notes ~0.35s ahead */
function musicSchedule() {
  if (!musicTrack || !audioCtx) return;
  if (document.hidden) { musicNextTime = audioCtx.currentTime + 0.1; return; }
  const t = MUSIC_TRACKS[musicTrack] || MUSIC_TRACKS.home;
  const stepDur = 60 / t.bpm;                       // seconds per step
  while (musicNextTime < audioCtx.currentTime + 0.35) {
    const m = t.melody[musicStep % t.melody.length];
    if (m > 0) musicNote(m, musicNextTime, stepDur * 1.6, t.wave, t.vol);
    if (musicStep % 8 === 0) {
      // gentle pad chord at the start of every bar
      const padDur = stepDur * 8;
      t.pad.forEach(f => musicNote(f, musicNextTime, padDur * 0.95, t.padWave, t.padVol));
    }
    musicStep++;
    musicNextTime += stepDur;
  }
}

function startMusic(trackName) {
  ensureAudio();
  ensureMusicBus();
  if (!audioCtx) return;               // no Web Audio -> no music, game still works
  const safeTrack = MUSIC_TRACKS[trackName] ? trackName : "home";
  if (!musicOn || musicTrack === safeTrack) return;
  stopMusic();
  musicTrack = safeTrack;
  musicStep = 0;
  musicNextTime = audioCtx.currentTime + 0.1;
  musicTimer = setInterval(musicSchedule, 120);
  musicSchedule();
}

function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  musicTrack = null;
}

function syncMusicBtns() {
  const mb = $("music-btn");
  if (mb) {
    mb.textContent = musicOn ? "🎵" : "🔕";
    mb.classList.toggle("off", !musicOn);
    mb.setAttribute("aria-pressed", musicOn ? "true" : "false");
  }
  document.querySelectorAll(".music-toggle-btn").forEach(b => {
    const ic = b.querySelector(".nav-ic");
    if (ic) ic.textContent = musicOn ? "🎵" : "🔕";
    b.classList.toggle("off", !musicOn);
    b.setAttribute("aria-pressed", musicOn ? "true" : "false");
  });
}

function toggleMusicBtn() {
  musicOn = !musicOn;
  syncMusicBtns();
  ensureMusicBus();
  if (musicGain) musicGain.gain.value = musicOn ? 1 : 0;
  if (musicOn) updateMusicForScreen();  // resume current screen's track
  else stopMusic();
  saveProgress();
}

/* Background-music tracks are derived from the GAMES registry (see below). */

function updateMusicForScreen() {
  if (!musicOn) return;
  ensureAudio();
  ensureMusicBus();
  const track = (mode && MUSIC_FOR_MODE[mode]) || "home";
  startMusic(track);
}

/* browsers block audio until the first user gesture — start music on it */
window.addEventListener("pointerdown", function firstTap() {
  window.removeEventListener("pointerdown", firstTap);
  updateMusicForScreen();
});


/* ---------------- voice (speech synthesis) ----------------
   Kids' voice: pick a young-sounding (female) voice when the device
   offers one, and pitch it up so it sounds childlike, not adult. */
const FEMALE_VOICE_HINTS = ["female", "samantha", "zira", "aria", "jenny", "karen", "moira", "tessa", "veena", "fiona", "susan", "allison", "ava", "serena", "lekha", "swara"];
const MALE_VOICE_HINTS = ["male", "david", "daniel", "george", "alex", "fred", "james", "mark", "matthew", "paul", "ryan"];

function scoreVoice(v, lang) {
  let score = 0;
  const name = (v.name || "").toLowerCase();
  const vLang = (v.lang || "").toLowerCase();
  if (vLang === lang.toLowerCase()) score += 10;
  else if (vLang.startsWith(lang.slice(0, 2))) score += 4;
  if (FEMALE_VOICE_HINTS.some(h => name.includes(h))) score += 6;
  if (MALE_VOICE_HINTS.some(h => name.includes(h))) score -= 10;
  if (name.includes("google")) score += 2;
  if (v.localService) score += 1;
  if (v.default) score += 1;
  return score;
}
function kidVoiceFor(lang) {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return voices
    .filter(v => (v.lang || "").toLowerCase().startsWith(lang.slice(0, 2)))
    .sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0] || null;
}

function speak(text, rate = 0.95, lang = "en-US") {
  if (!soundOn || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = kidVoiceFor(lang);
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = 1.7; /* child-like */
    u.lang = lang;
    window.speechSynthesis.speak(u);
  } catch (e) { /* voice not available — game still works */ }
}

function syncSoundBtns() {
  /* swap only the icon span — the "Sound" label must stay visible */
  document.querySelectorAll(".sound-btn").forEach(b => {
    const ic = b.querySelector(".nav-ic");
    if (ic) ic.textContent = soundOn ? "🔊" : "🔇";
    b.classList.toggle("off", !soundOn);
    b.setAttribute("aria-pressed", soundOn ? "true" : "false");
  });
}

function toggleSound() {
  soundOn = !soundOn;
  if (!soundOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
  syncSoundBtns();
  if (soundOn) { ensureAudio(); sndPop(); }
  saveProgress();
}

/* ---------------- screens + stars + history navigation ---------------- */
let navGeneration = 0; // guards delayed callbacks after navigation
let currentViewIndex = 0;
let historyReady = false;
let renderingFromHistory = false;
let lastHistoryView = "screen-welcome";
let moreReturnView = "screen-welcome";

const VIEW_HASH = {
  "screen-welcome": "#welcome",
  "screen-home": "#categories",
  "screen-numbers": "#category/numbers",
  "screen-letters": "#category/letters",
  "screen-color-cat": "#category/color",
  "screen-shapes-cat": "#category/shapes",
  "screen-bigkids": "#category/bigkids",
  "screen-superstars": "#category/superstars",
  "screen-daily": "#daily",
  "screen-class": "#class",
  "screen-subject": "#subjects",
  "screen-path": "#path",
  "screen-more": "#more",
  "screen-cert": "#certificate",
};

function viewHash(id) {
  if (id === "screen-win") return "#win";
  if (id === "screen-quiz") return "#game/" + (mode || "");
  if (typeof GAME_CATEGORY !== "undefined" && GAME_CATEGORY[id]) return "#game/" + (mode || "");
  return VIEW_HASH[id] || "#welcome";
}

/* keep browser history in sync with app navigation: every view change pushes
   an entry (the win screen replaces its game entry instead) so the browser's
   Back/Forward buttons walk the app exactly like the in-app Back button. */
function syncHistory(id) {
  if (!historyReady || renderingFromHistory) { lastHistoryView = id; return; }
  const prev = lastHistoryView;
  let replace = false;
  if (id === "screen-win") replace = true;              // game entry becomes the win screen
  else if (prev === "screen-win") replace = true;       // leaving the win screen never goes "forward" to it
  else if (id === prev) replace = true;
  const nextIdx = replace ? currentViewIndex : currentViewIndex + 1;
  const state = { view: id, mode: mode || null, cat: lastCategory || null, band: currentBand ?? selectedBand ?? null, subject: currentSubject || null, idx: nextIdx };
  if (replace) history.replaceState(state, "", viewHash(id));
  else history.pushState(state, "", viewHash(id));
  currentViewIndex = nextIdx;
  lastHistoryView = id;
}

/* Park the small music button inside the active screen's topbar so it can
   never cover game controls; it floats only on screens without a topbar. */
function mountMusicBtn(id) {
  const mb = $("music-btn");
  if (!mb) return;
  const screenEl = $(id);
  let slot = null;
  if (screenEl) {
    if (id === "screen-home") slot = screenEl.querySelector(".hub-topbar");
    else slot = screenEl.querySelector(".topbar-right");
  }
  if (slot) {
    if (mb.parentElement !== slot) {
      const before = slot.classList.contains("hub-topbar")
        ? slot.querySelector(".more-chip")
        : slot.querySelector(".sound-btn");
      slot.insertBefore(mb, before && before.parentElement === slot ? before : null);
    }
    mb.classList.add("in-bar");
  } else {
    if (mb.parentElement !== document.body) document.body.appendChild(mb);
    mb.classList.remove("in-bar");
  }
}

/* Game serials are derived from the GAMES registry (see below). */
function updateSerialBadge(id) {
  const badge = $("serial-badge");
  if (!badge) return;
  const target = $(id);
  if (target && target.classList.contains("game")) {
    const n = id === "screen-quiz" ? QUIZ_SERIAL[mode] : GAME_SERIAL[id];
    if (n) { badge.textContent = "Game #" + n; badge.hidden = false; return; }
  }
  badge.hidden = true;
}

function show(id, opts) {
  const target = $(id);
  if (!target) return;
  const fromHistory = !!(opts && opts.fromHistory);
  navGeneration++;
  locked = false;
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  target.classList.add("active");
  mountMusicBtn(id);
  document.body.classList.toggle("playing", target.classList.contains("game") || id === "screen-win");
  // clear transient reward particles so nothing floats over the next screen
  qsa(".fly-star, .sparkle").forEach(el => el.remove());
  if (id !== "screen-win") { stopConfetti(); stopStarPop(); }
  if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  window.scrollTo(0, 0);
  updateSerialBadge(id);
  updateMusicForScreen(); /* swap background music per game type */
  if (fromHistory) lastHistoryView = id;
  else syncHistory(id);
}

/* Delayed game callbacks are cancelled automatically if the child navigates
   away or restarts the game before the timer fires. */
function later(fn, ms) {
  const gen = navGeneration;
  return setTimeout(() => { if (gen === navGeneration) fn(); }, ms);
}

function updateStars() {
  document.querySelectorAll(".star-count").forEach(el => {
    el.textContent = stars;
    el.classList.remove("bump");
    void el.offsetWidth; /* restart the animation */
    el.classList.add("bump");
  });
  /* Welcome screen: small star total + progress bar (200-star track) */
  const ws = $("welcome-stars");
  if (ws) ws.textContent = stars;
  const wf = $("welcome-star-fill");
  if (wf) wf.style.width = Math.min(100, (stars / 200) * 100) + "%";
  /* Per-game star progress shown on the category game cards (x/10) */
  document.querySelectorAll(".g-progress").forEach(el => {
    const gid = el.getAttribute("data-progress-for");
    const n = Math.min(GAME_PROGRESS_MAX, gameProgress[gid] || 0);
    el.textContent = n + "/" + GAME_PROGRESS_MAX;
  });
  /* More screen: certificate progress (goal is CERT_STAR_GOAL, 50 stars) */
  const fill = $("cert-progress-fill");
  if (fill) fill.style.width = Math.min(100, (stars / CERT_STAR_GOAL) * 100) + "%";
  const label = $("cert-progress-label");
  if (label) label.textContent = stars >= CERT_STAR_GOAL
    ? "🎉 Your certificate is ready — tap My Certificate!"
    : `${stars} / ${CERT_STAR_GOAL} stars — ${CERT_STAR_GOAL - stars} more for your certificate!`;
}

/* Home = the Welcome screen (top of the app). LET'S START goes to Categories.
   Jumping home rewinds the app history back to the base entry so the browser
   Back button never walks forward into an old game. */
function goHome() {
  mode = null;
  lastCategory = null;
  if (historyReady && currentViewIndex > 0) {
    history.go(-currentViewIndex);
    return;
  }
  show("screen-welcome");
}

function startAdventure() {
  ensureAudio(); sndPop();
  mode = null;
  lastCategory = null;
  if (selectedBand != null) showSubjectPicker();
  else showClassPicker();
}

function openMore() {
  const active = document.querySelector(".screen.active");
  const id = active ? active.id : null;
  moreReturnView = (id === "screen-home" || id === "screen-welcome") ? id : "screen-home";
  ensureAudio(); sndPop();
  mode = null;
  show("screen-more");
}

/* ---------------- category navigation ---------------- */
const CATEGORY_SCREENS = {
  numbers: "screen-numbers",
  letters: "screen-letters",
  color:   "screen-color-cat",
  shapes:  "screen-shapes-cat",
  bigkids: "screen-bigkids",
  superstars: "screen-superstars"
};
let lastCategory = null;    /* category most recently opened from Home */
let lastGameCategory = null; /* category of the game that just finished (for screen-win) */
let lastPlayedKey = null;    /* progress key (mode or screen id) of the game that just finished */
let currentBand = null;      /* band of the subject/path currently being viewed */
let currentSubject = null;   /* subject of the path currently being viewed */
let lastPathContext = null;  /* {band, subject} when the last game was launched from a skill path */

/* Every game screen belongs to exactly one category (from the GAMES registry). */

function showCategory(cat) {
  if (!CATEGORY_SCREENS[cat]) { show("screen-home"); return; }
  lastCategory = cat;
  mode = null;
  show(CATEGORY_SCREENS[cat]);
}

/* Parent view used only when there is no history entry to go back to
   (e.g. the app was opened directly on a view). */
function parentView(id) {
  if (id === "screen-win") {
    if (lastPathContext) return "screen-path";
    return lastGameCategory ? CATEGORY_SCREENS[lastGameCategory] : "screen-home";
  }
  if (id === "screen-path") return "screen-subject";
  if (id === "screen-subject") return "screen-class";
  if (id === "screen-class") return "screen-welcome";
  if (lastPathContext && (id === "screen-quiz" || GAME_CATEGORY[id])) return "screen-path";
  if (id === "screen-quiz") return mode && QUIZ_CATEGORY[mode] ? CATEGORY_SCREENS[QUIZ_CATEGORY[mode]] : "screen-home";
  if (GAME_CATEGORY[id]) return CATEGORY_SCREENS[GAME_CATEGORY[id]] || "screen-home";
  if (id === "screen-daily") return "screen-home";
  if (id === "screen-home") return "screen-welcome";
  if (id === "screen-cert") return "screen-more";
  if (id === "screen-more") return moreReturnView || "screen-welcome";
  if (Object.values(CATEGORY_SCREENS).includes(id)) return "screen-home";
  return null;
}

/* Back = one level up: game -> its category, category -> categories,
   categories -> welcome, certificate -> more. Uses browser history so the
   browser Back button and the in-app Back button always agree. */
function goBack() {
  const active = document.querySelector(".screen.active");
  const id = active ? active.id : null;
  if (!id || id === "screen-welcome") return;
  if (historyReady && currentViewIndex > 0) {
    history.back();
    return;
  }
  const parent = parentView(id);
  mode = null;
  if (parent === "screen-path") renderPath();
  if (parent) show(parent);
  else goHome();
}

/* Re-render a view when the browser Back/Forward button (or our goBack via
   history.back()) navigates to a history entry. */
function restoreViewFromState(state) {
  const id = state && state.view;
  if (!id || !$(id)) { show("screen-welcome", { fromHistory: true }); return; }
  lastCategory = state.cat || null;
  currentViewIndex = Number.isFinite(state.idx) ? state.idx : 0;
  renderingFromHistory = true;
  try {
    if (id === "screen-win") {
      mode = state.mode || null;
      show("screen-win", { fromHistory: true });
      startStarPop(); // re-open the pop-the-stars mini game on Forward navigation
    } else if (id === "screen-quiz") {
      const m = state.mode;
      if (m && GAME_STARTERS[m]) GAME_STARTERS[m]();
      else { mode = null; show(id, { fromHistory: true }); }
    } else if (GAME_CATEGORY[id]) {
      const m = state.mode;
      if (m && GAME_STARTERS[m]) {
        GAME_STARTERS[m](); // re-opens the game (mode set inside the starter); history push is suppressed
      } else {
        mode = null;
        show(id, { fromHistory: true });
      }
    } else if (id === "screen-class") {
      renderClassCards(); show(id, { fromHistory: true });
    } else if (id === "screen-subject") {
      currentBand = Number.isInteger(state.band) ? state.band : selectedBand;
      if (currentBand == null) { show("screen-class", { fromHistory: true }); }
      else { renderSubjects(); show(id, { fromHistory: true }); }
    } else if (id === "screen-path") {
      currentBand = Number.isInteger(state.band) ? state.band : selectedBand;
      currentSubject = typeof state.subject === "string" ? state.subject : null;
      if (currentBand == null || !currentSubject) { show("screen-class", { fromHistory: true }); }
      else { renderPath(); show(id, { fromHistory: true }); }
    } else if (id === "screen-daily") {
      mode = null;
      renderDaily(); // re-render for the current band, not the stale launch state
      show(id, { fromHistory: true });
    } else if (id === "screen-cert") {
      openCertificate(); // sets mode = "cert" and shows the certificate
    } else {
      mode = state.mode || null;
      show(id, { fromHistory: true });
    }
  } finally {
    renderingFromHistory = false;
    lastHistoryView = id;
  }
}

function initHistory() {
  if (historyReady) return;
  historyReady = true;
  const state = { view: "screen-welcome", mode: null, cat: null, idx: 0 };
  history.replaceState(state, "", "#welcome");
  currentViewIndex = 0;
  lastHistoryView = "screen-welcome";
  window.addEventListener("popstate", (e) => restoreViewFromState(e.state));
  show("screen-welcome", { fromHistory: true });
}

/* ---------------- reward effects ---------------- */
function flyStar(x, y) {
  const el = document.createElement("div");
  el.className = "fly-star";
  el.textContent = "⭐";
  el.style.left = ((x || window.innerWidth / 2) - 22) + "px";
  el.style.top = ((y || window.innerHeight / 2) - 22) + "px";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

/* burst of little sparkles flying outward from a point */
const SPARKLE_CHARS = ["✦", "✧", "⭐", "✨", "💛", "🩷", "💙"];
function burstSparkles(x, y, n = 12) {
  if (prefersReducedMotion.matches) return;
  x = Number.isFinite(x) ? x : window.innerWidth / 2;
  y = Number.isFinite(y) ? y : window.innerHeight / 2;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    s.textContent = pick(SPARKLE_CHARS);
    const ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const dist = 55 + Math.random() * 75;
    s.style.setProperty("--sx", Math.cos(ang) * dist + "px");
    s.style.setProperty("--sy", Math.sin(ang) * dist - 25 + "px");
    s.style.setProperty("--sr", (Math.random() * 260 - 130) + "deg");
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.style.fontSize = (14 + Math.random() * 16) + "px";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

function addStar(e) {
  stars++;
  const activeScreen = document.querySelector(".screen.active");
  if (activeScreen && activeScreen.classList.contains("game")) {
    /* Quiz games share screen-quiz: track progress by mode, not screen id */
    const gid = (mode && typeof QUIZ_CATEGORY !== "undefined" && QUIZ_CATEGORY[mode]) ? mode : activeScreen.id;
    gameProgress[gid] = Math.min(GAME_PROGRESS_MAX, (gameProgress[gid] || 0) + 1);
  }
  updateStars();
  saveProgress();
  if (e && typeof e.clientX === "number" && e.clientX > 0) {
    flyStar(e.clientX, e.clientY);
    burstSparkles(e.clientX, e.clientY);
  }
}

/* ambient glitter twinkling across the sky (paused when hidden or reduced-motion) */
function ambientSparkle() {
  if (document.hidden || prefersReducedMotion.matches) return;
  if (qsa(".ambient-sparkle").length > 8) return; // cap DOM nodes on low-end devices
  const s = document.createElement("div");
  s.className = "ambient-sparkle";
  s.textContent = pick(["✦", "✧", "⋆", "✨"]);
  s.style.left = (Math.random() * 100) + "vw";
  s.style.top = (Math.random() * 100) + "vh";
  s.style.color = pick(["#ffd76e", "#ff9ad5", "#7ed6ff", "#b98bff", "#7ee081"]);
  s.style.fontSize = (10 + Math.random() * 16) + "px";
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 3300);
}
setInterval(() => { if (Math.random() < 0.8) ambientSparkle(); }, 900);

/* glossy 3D bubbles drifting up the screen */
const BUBBLE_COLORS = [
  ["rgba(255,154,213,0.55)", "rgba(255,93,143,0.30)"],
  ["rgba(126,214,255,0.55)", "rgba(58,160,232,0.30)"],
  ["rgba(185,139,255,0.50)", "rgba(148,87,232,0.28)"],
  ["rgba(126,224,129,0.50)", "rgba(76,200,90,0.28)"],
  ["rgba(255,215,110,0.55)", "rgba(255,171,46,0.30)"],
];
function spawnBubble() {
  if (document.hidden || prefersReducedMotion.matches) return;
  if (qsa(".bubble").length > 5) return; // cap DOM nodes
  const b = document.createElement("div");
  b.className = "bubble";
  const size = 18 + Math.random() * 52;
  const [c1, c2] = pick(BUBBLE_COLORS);
  b.style.width = b.style.height = size + "px";
  b.style.left = (Math.random() * 96) + "vw";
  b.style.setProperty("--bub-c1", c1);
  b.style.setProperty("--bub-c2", c2);
  b.style.setProperty("--bub-drift", ((Math.random() * 2 - 1) * 60).toFixed(0) + "px");
  b.style.animationDuration = (7 + Math.random() * 7).toFixed(1) + "s";
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 15000);
}
setInterval(() => { if (Math.random() < 0.75) spawnBubble(); }, 1400);

function placeFbAboveControls(fb) {
  if (!fb || !fb.parentElement) return;
  const screen = fb.closest(".screen") || fb.parentElement;
  const selectors = [
    ".options", ".cmp-row", ".eo-row", ".compare-row", ".tile-grid", ".board-grid",
    ".mem-grid", ".odd-grid", ".maze-grid", ".bingo-grid", ".vowel-grid",
    ".shape-maze-grid", ".shape-mem-grid", ".sort-area", ".rm-picks", ".rm-slots",
    ".trace-controls", ".trace-letter-row"
  ];
  for (const sel of selectors) {
    const target = screen.querySelector(sel);
    if (target && target.parentElement === fb.parentElement && target !== fb) {
      const pos = fb.compareDocumentPosition(target);
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) {
        // already above target
      } else {
        fb.parentElement.insertBefore(fb, target);
      }
      return;
    }
  }
}
function clearFb(id) {
  const fb = $(id);
  fb.textContent = "";
  fb.className = "feedback";
}
function yayFb(id, msg) {
  const fb = $(id);
  placeFbAboveControls(fb);
  fb.textContent = msg;
  fb.className = "feedback yay";
}
function ohFb(id, msg) {
  const fb = $(id);
  placeFbAboveControls(fb);
  fb.textContent = msg;
  fb.className = "feedback oh";
}

const PRAISE = ["Yes! 🎉","Amazing! 🌟","Great job! 🥳","You got it! 💖","Super! 🚀","Woohoo! 🎈"];
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

/* ---------------- confetti ---------------- */
const canvas = $("confetti");
const ctx = canvas.getContext("2d");
let confettiBits = [];
let confettiRunning = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 200));
resizeCanvas();

function stopConfetti() {
  if (confettiBits.length) confettiBits = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function burstConfetti(n = 120) {
  if (prefersReducedMotion.matches) return;
  const colors = ["#ff5d8f","#ffb45d","#ffe066","#7ee081","#6ec6ff","#b98bff"];
  for (let i = 0; i < n; i++) {
    confettiBits.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.3,
      w: 6 + Math.random() * 8,
      h: 10 + Math.random() * 10,
      vy: 2 + Math.random() * 3.5,
      vx: -1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vr: -0.15 + Math.random() * 0.3,
      color: pick(colors),
    });
  }
  if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(confettiLoop); }
}

function confettiLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiBits.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  confettiBits = confettiBits.filter(p => p.y < canvas.height + 30);
  if (confettiBits.length) requestAnimationFrame(confettiLoop);
  else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

/* ---------------- shared helpers ---------------- */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeOptions(correct, exclude = [], count = 3, max = 10) {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    let d;
    if (Math.random() < 0.7) {
      d = correct + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 3) | 0));
    } else {
      d = 1 + ((Math.random() * max) | 0);
    }
    if (d >= 1 && d <= max && d !== correct && !exclude.includes(d)) set.add(d);
  }
  let filler = 1;
  while (set.size < count) {
    if (filler !== correct && !exclude.includes(filler) && !set.has(filler)) set.add(filler);
    filler++;
    if (filler > max + 5) break;
  }
  return shuffle([...set]);
}

/* option helpers that let games pass a custom range + exclude list */
function inRange(d, min, max) { return d >= min && d <= max; }
function nearby(correct, exclude, min, max) {
  for (let t = 0; t < 80; t++) {
    const d = correct + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 3) | 0));
    if (inRange(d, min, max) && d !== correct && !exclude.includes(d)) return d;
  }
  return null;
}

/* Missing Number: wrong answers must stay 1–10 AND never be a number
   already visible on the board (otherwise the 3rd option could fall
   outside 1–10 and be unreachable). */
function makeMissingOptions(correct, exclude, count = 3) {
  const opts = [correct];
  const taken = [...exclude, correct];
  let guard = 0;
  while (opts.length < count && guard++ < 200) {
    const d = nearby(correct, taken, 1, 10);
    if (d !== null) { opts.push(d); taken.push(d); }
  }
  let f = 1; // safety net — should never be needed (only ≤9 numbers excluded)
  while (opts.length < count) {
    if (!taken.includes(f)) { opts.push(f); taken.push(f); }
    f++;
    if (f > 10) break;
  }
  return shuffle(opts);
}

/* Long word / shape-name answers get a smaller wrappable label class so
   they stay readable inside the round option tiles on narrow phones.
   Auto-width pill options (days/months, clock) already size to their text. */
function fitOptLabel(b) {
  if (!b || b.classList.contains("dm-opt") || b.classList.contains("clock-opt")) return;
  const label = (b.textContent || "").replace(/\s+/g, " ").trim();
  const letters = (label.match(/\p{L}/gu) || []).length;
  if (letters >= 4) {
    b.classList.add("opt-word", letters <= 5 ? "opt-w2" : letters <= 8 ? "opt-w3" : "opt-w4");
  }
}

function renderOptions(boxId, values, handler, builder) {
  const box = $(boxId);
  box.innerHTML = "";
  values.forEach((v, i) => {
    const b = builder ? builder(v, i) : defaultOpt(v, i);
    const label = typeof v === "object" && v !== null ? (v.name || v[0] || String(v)) : String(v);
    fitOptLabel(b);
    if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", label);
    b.setAttribute("type", "button");
    b.onclick = (e) => handler(v, b, e);
    box.appendChild(b);
  });
}

function defaultOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt c" + i;
  b.textContent = v;
  return b;
}

function renderObjects(areaId, n, kind) {
  const area = $(areaId);
  area.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "obj";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.07) + "s";
    area.appendChild(s);
  }
}

/* SHAPES entries store the clip as a full CSS declaration
   ("clip-path:polygon(...)") — strip the prefix before using it as a value. */
function shapeClip(entry) {
  return entry[3] ? entry[3].replace(/^clip-path:\s*/, "") : "";
}
function shapeEntry(name) {
  return SHAPES.find(x => x[0].toLowerCase() === String(name).toLowerCase());
}
function shapeDiv(name, color) {
  const d = document.createElement("div");
  d.className = "shape";
  const s = shapeEntry(name);
  if (!s) return d;
  d.style.background = color || s[2];
  d.style.borderRadius = s[1];
  const clip = shapeClip(s);
  if (clip) d.style.clipPath = clip;
  return d;
}

/* ============================================================
   GAMES — the single source of truth for every game.
   One entry per playable card (150). Category grids, music,
   serials, starters and back-navigation are all derived from
   this list, so adding a game is one line here + one starter.
   bands: 0 = Class 0 (Nursery), 1, 2, 3, 4 = Class 4–5.
   ============================================================ */
const GAMES = [
  { key: "screen-count", mode: "count", screen: "screen-count", starter: "startCount", title: "Count Stuff", emoji: "🔢", color: "gc-pink", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 1 },
  { key: "screen-order", mode: "order", screen: "screen-order", starter: "startOrder", title: "Numbers in Order", emoji: "🧩", color: "gc-purple", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 2 },
  { key: "screen-moreless", mode: "moreless", screen: "screen-moreless", starter: "startMoreLess", title: "More or Less?", emoji: "⚖️", color: "gc-orange", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 3 },
  { key: "screen-missing", mode: "missing", screen: "screen-missing", starter: "startMissing", title: "Missing Number", emoji: "🔍", color: "gc-blue", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 4 },
  { key: "screen-add", mode: "add", screen: "screen-add", starter: "startAdd", title: "Happy Adding", emoji: "➕", color: "gc-green", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 5 },
  { key: "screen-sub", mode: "sub", screen: "screen-sub", starter: "startSub", title: "Take Away", emoji: "➖", color: "gc-red", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 6 },
  { key: "screen-hundred", mode: "hundred", screen: "screen-hundred", starter: "startHundred", title: "Count to 100", emoji: "💯", color: "gc-navy", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Counting & Number Sense", difficulty: 1, music: "numbers", serial: 7 },
  { key: "screen-logic", mode: "logic", screen: "screen-logic", starter: "startLogic", title: "Logic Trains", emoji: "🧠", color: "gc-mint", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 8 },
  { key: "screen-teen", mode: "teen", screen: "screen-teen", starter: "startTeen", title: "Teen Numbers", emoji: "🔟", color: "gc-peach", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 9 },
  { key: "screen-neighbors", mode: "neighbors", screen: "screen-neighbors", starter: "startNeighbors", title: "Number Neighbors", emoji: "🏠", color: "gc-teal", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 10 },
  { key: "screen-evenodd", mode: "evenodd", screen: "screen-evenodd", starter: "startEvenOdd", title: "Even or Odd", emoji: "⚖️", color: "gc-gold", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 11 },
  { key: "screen-skip", mode: "skip", screen: "screen-skip", starter: "startSkip", title: "Skip Counting", emoji: "🐸", color: "gc-lime", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 12 },
  { key: "screen-bonds", mode: "bonds", screen: "screen-bonds", starter: "startBonds", title: "Number Bonds", emoji: "🧩", color: "gc-indigo", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 13 },
  { key: "screen-place", mode: "place", screen: "screen-place", starter: "startPlace", title: "Place Value", emoji: "🏗️", color: "gc-navy", category: "numbers", subject: "maths", bands: [0, 1, 2], skill: "Operations & Place Value", difficulty: 1, music: "numbers", serial: 14 },
  { key: "n-count20", mode: "n-count20", screen: "screen-quiz", starter: "startNCount20", title: "Count to 20", emoji: "🔢", color: "gc-pink", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 15 },
  { key: "n-add20", mode: "n-add20", screen: "screen-quiz", starter: "startNAdd20", title: "Add to 20", emoji: "➕", color: "gc-purple", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 16 },
  { key: "n-sub20", mode: "n-sub20", screen: "screen-quiz", starter: "startNSub20", title: "Take Away 20", emoji: "➖", color: "gc-orange", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 17 },
  { key: "n-mul3", mode: "n-mul3", screen: "screen-quiz", starter: "startNMul3", title: "Times Tables 2 & 3", emoji: "✖️", color: "gc-blue", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 18 },
  { key: "n-div2", mode: "n-div2", screen: "screen-quiz", starter: "startNDiv2", title: "Division by 2", emoji: "➗", color: "gc-green", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 19 },
  { key: "n-tens", mode: "n-tens", screen: "screen-quiz", starter: "startNTens", title: "Tens & Ones", emoji: "🔟", color: "gc-red", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 20 },
  { key: "n-hundreds", mode: "n-hundreds", screen: "screen-quiz", starter: "startNHundreds", title: "Count by 10s", emoji: "💯", color: "gc-navy", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 21 },
  { key: "n-odd20", mode: "n-odd20", screen: "screen-quiz", starter: "startNOdd20", title: "Odd or Even 20", emoji: "⚖️", color: "gc-mint", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 22 },
  { key: "n-greater", mode: "n-greater", screen: "screen-quiz", starter: "startNGreater", title: "Greater Than", emoji: "🏆", color: "gc-peach", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 23 },
  { key: "n-less", mode: "n-less", screen: "screen-quiz", starter: "startNLess", title: "Less Than", emoji: "🐭", color: "gc-teal", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 24 },
  { key: "n-round", mode: "n-round", screen: "screen-quiz", starter: "startNRound", title: "Round to 10", emoji: "🧙", color: "gc-gold", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 25 },
  { key: "n-money10", mode: "n-money10", screen: "screen-quiz", starter: "startNMoney10", title: "Money 10s", emoji: "🪙", color: "gc-lime", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 26 },
  { key: "n-measure", mode: "n-measure", screen: "screen-quiz", starter: "startNMeasure", title: "Length Challenge", emoji: "📏", color: "gc-indigo", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 27 },
  { key: "n-pattern123", mode: "n-pattern123", screen: "screen-quiz", starter: "startNPattern123", title: "Number Pattern", emoji: "🔍", color: "gc-pink", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 28 },
  { key: "n-missing20", mode: "n-missing20", screen: "screen-quiz", starter: "startNMissing20", title: "Missing Number 20", emoji: "🔎", color: "gc-purple", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 29 },
  { key: "n-compare20", mode: "n-compare20", screen: "screen-quiz", starter: "startNCompare20", title: "Big or Small 20", emoji: "🐘", color: "gc-orange", category: "numbers", subject: "maths", bands: [1, 2, 3], skill: "Operations & Place Value", difficulty: 2, music: "numbers", serial: 30 },
  { key: "screen-alphabet", mode: "alphabet", screen: "screen-alphabet", starter: "startAlphabet", title: "Alphabet ABC", emoji: "🔤", color: "gc-gold", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Phonics & Alphabet", difficulty: 1, music: "letters", serial: 1 },
  { key: "screen-words", mode: "words", screen: "screen-words", starter: "startWords", title: "Word Bug", emoji: "🍎", color: "gc-rose", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Phonics & Alphabet", difficulty: 1, music: "letters", serial: 2 },
  { key: "screen-tracing", mode: "tracing", screen: "screen-tracing", starter: "startTracing", title: "Letter Tracing", emoji: "✏️", color: "gc-peach", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Phonics & Alphabet", difficulty: 1, music: "letters", serial: 3 },
  { key: "screen-hindi", mode: "hindi", screen: "screen-hindi", starter: "startHindi", title: "हिंदी अक्षर", emoji: "🕉️", color: "gc-pink", category: "letters", subject: "hindi", bands: [0, 1, 2], skill: "Hindi Letters & Sounds", difficulty: 1, music: "letters", serial: 4 },
  { key: "screen-hindi-trace", mode: "hinditrace", screen: "screen-hindi-trace", starter: "startHindiTrace", title: "हिंदी लेखन", emoji: "✍️", color: "gc-mint", category: "letters", subject: "hindi", bands: [0, 1, 2], skill: "Hindi Letters & Sounds", difficulty: 1, music: "letters", serial: 5 },
  { key: "screen-rhymes", mode: "rhymes", screen: "screen-rhymes", starter: "startRhymes", title: "Rhyme Time", emoji: "🎵", color: "gc-blue", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Phonics & Alphabet", difficulty: 1, music: "letters", serial: 6 },
  { key: "screen-fillin", mode: "fillin", screen: "screen-fillin", starter: "startFillIn", title: "Missing Letter", emoji: "🧩", color: "gc-lime", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Phonics & Alphabet", difficulty: 1, music: "letters", serial: 7 },
  { key: "screen-abcorder", mode: "abcorder", screen: "screen-abcorder", starter: "startAbcOrder", title: "ABC Train", emoji: "🚂", color: "gc-rose", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Words & Reading", difficulty: 1, music: "letters", serial: 8 },
  { key: "screen-vowels", mode: "vowels", screen: "screen-vowels", starter: "startVowels", title: "Vowel Pop", emoji: "🎈", color: "gc-peach", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Words & Reading", difficulty: 1, music: "letters", serial: 9 },
  { key: "screen-hunt", mode: "hunt", screen: "screen-hunt", starter: "startHunt", title: "Letter Hunt", emoji: "🔍", color: "gc-indigo", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Words & Reading", difficulty: 1, music: "letters", serial: 10 },
  { key: "screen-case", mode: "case", screen: "screen-case", starter: "startCaseMatch", title: "Big & Small", emoji: "🔠", color: "gc-teal", category: "letters", subject: "english", bands: [0, 1, 2], skill: "Words & Reading", difficulty: 1, music: "letters", serial: 11 },
  { key: "l-first", mode: "l-first", screen: "screen-quiz", starter: "startLFirst", title: "First Letter", emoji: "🔤", color: "gc-pink", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 12 },
  { key: "l-last", mode: "l-last", screen: "screen-quiz", starter: "startLLast", title: "Last Letter", emoji: "🔡", color: "gc-purple", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 13 },
  { key: "l-vowelword", mode: "l-vowelword", screen: "screen-quiz", starter: "startLVowelWord", title: "Vowel in Word", emoji: "🎈", color: "gc-orange", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 14 },
  { key: "l-rhyme2", mode: "l-rhyme2", screen: "screen-quiz", starter: "startLRhyme2", title: "Rhyme Match", emoji: "🎵", color: "gc-blue", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 15 },
  { key: "l-opposite", mode: "l-opposite", screen: "screen-quiz", starter: "startLOpposite", title: "Opposites", emoji: "🔄", color: "gc-green", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 16 },
  { key: "l-animal", mode: "l-animal", screen: "screen-quiz", starter: "startLAnimal", title: "Animal Words", emoji: "🐾", color: "gc-red", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 17 },
  { key: "l-food", mode: "l-food", screen: "screen-quiz", starter: "startLFood", title: "Food Words", emoji: "🍽️", color: "gc-navy", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 18 },
  { key: "l-vehicle", mode: "l-vehicle", screen: "screen-quiz", starter: "startLVehicle", title: "Vehicles", emoji: "🚗", color: "gc-mint", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 19 },
  { key: "l-abc2", mode: "l-abc2", screen: "screen-quiz", starter: "startLABC2", title: "ABC Order 2", emoji: "🔡", color: "gc-peach", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 20 },
  { key: "l-before", mode: "l-before", screen: "screen-quiz", starter: "startLBefore", title: "Before Letter", emoji: "⏮️", color: "gc-teal", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 21 },
  { key: "l-wordlen", mode: "l-wordlen", screen: "screen-quiz", starter: "startLWordLen", title: "Word Length", emoji: "📏", color: "gc-gold", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 22 },
  { key: "l-sentence", mode: "l-sentence", screen: "screen-quiz", starter: "startLSentence", title: "Sentence Start", emoji: "✍️", color: "gc-lime", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 23 },
  { key: "l-hindi2", mode: "l-hindi2", screen: "screen-quiz", starter: "startLHindi2", title: "Hindi Vowels 2", emoji: "🕉️", color: "gc-indigo", category: "letters", subject: "hindi", bands: [1, 2, 3], skill: "Hindi Letters & Sounds", difficulty: 2, music: "letters", serial: 24 },
  { key: "l-hindiword", mode: "l-hindiword", screen: "screen-quiz", starter: "startLHindiWord", title: "Hindi Words", emoji: "📖", color: "gc-pink", category: "letters", subject: "hindi", bands: [1, 2, 3], skill: "Hindi Letters & Sounds", difficulty: 2, music: "letters", serial: 25 },
  { key: "l-sound", mode: "l-sound", screen: "screen-quiz", starter: "startLSound", title: "Sound Start", emoji: "👂", color: "gc-purple", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 26 },
  { key: "l-plural", mode: "l-plural", screen: "screen-quiz", starter: "startLPlural", title: "Plurals", emoji: "👯", color: "gc-orange", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 27 },
  { key: "l-bigword", mode: "l-bigword", screen: "screen-quiz", starter: "startLBigWord", title: "Biggest Word", emoji: "📚", color: "gc-blue", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 28 },
  { key: "l-colorword", mode: "l-colorword", screen: "screen-quiz", starter: "startLColorWord", title: "Color Words", emoji: "🎨", color: "gc-green", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 29 },
  { key: "l-body", mode: "l-body", screen: "screen-quiz", starter: "startLBody", title: "Body Parts", emoji: "🧍", color: "gc-red", category: "letters", subject: "english", bands: [1, 2, 3], skill: "Words & Reading", difficulty: 2, music: "letters", serial: 30 },
  { key: "screen-colors", mode: "colors", screen: "screen-colors", starter: "startColors", title: "Color Fun", emoji: "🎨", color: "gc-indigo", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 1 },
  { key: "screen-colorsplash", mode: "csplash", screen: "screen-colorsplash", starter: "startColorSplash", title: "Color Splash", emoji: "🖌️", color: "gc-orange", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 2 },
  { key: "screen-mixedmatch", mode: "mmatch", screen: "screen-mixedmatch", starter: "startMixedMatch", title: "Mixed Match", emoji: "🔀", color: "gc-lime", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 3 },
  { key: "screen-shadow", mode: "shadow", screen: "screen-shadow", starter: "startShadowColors", title: "Shadow Colors", emoji: "👤", color: "gc-slate", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 4 },
  { key: "screen-rainbow", mode: "rainbow", screen: "screen-rainbow", starter: "startRainbowOrder", title: "Rainbow Order", emoji: "🌈", color: "gc-red", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 5 },
  { key: "screen-csort", mode: "csort", screen: "screen-csort", starter: "startColorSort", title: "Color Sort", emoji: "🗂️", color: "gc-rose", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 6 },
  { key: "screen-cmaze", mode: "cmaze", screen: "screen-cmaze", starter: "startColorMaze", title: "Color Maze", emoji: "🔴", color: "gc-blue", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 7 },
  { key: "screen-cbingo", mode: "cbingo", screen: "screen-cbingo", starter: "startColorBingo", title: "Color Bingo", emoji: "🎯", color: "gc-gold", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 8 },
  { key: "screen-cwheel", mode: "cwheel", screen: "screen-cwheel", starter: "startColorWheel", title: "Color Wheel", emoji: "🎨", color: "gc-navy", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 9 },
  { key: "screen-cpattern", mode: "cpattern", screen: "screen-cpattern", starter: "startColorPattern", title: "Color Pattern", emoji: "🔁", color: "gc-teal", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 10 },
  { key: "screen-cguess", mode: "colorguess", screen: "screen-cguess", starter: "startColorGuess", title: "Color Guess", emoji: "🤔", color: "gc-purple", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 11 },
  { key: "screen-cmix", mode: "colormix", screen: "screen-cmix", starter: "startColorMix", title: "Color Mix", emoji: "🎨", color: "gc-gold", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 12 },
  { key: "screen-cmemory", mode: "colormemory", screen: "screen-cmemory", starter: "startColorMemory", title: "Color Memory", emoji: "🧠", color: "gc-lime", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 13 },
  { key: "screen-cspeed", mode: "colorspeed", screen: "screen-cspeed", starter: "startColorSpeed", title: "Color Speed", emoji: "⚡", color: "gc-peach", category: "color", subject: "art", bands: [0, 1, 2], skill: "Colours & Mixing", difficulty: 1, music: "fun", serial: 14 },
  { key: "c2-name", mode: "c2-name", screen: "screen-quiz", starter: "startC2Name", title: "Color Name", emoji: "🎨", color: "gc-pink", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 15 },
  { key: "c2-what", mode: "c2-what", screen: "screen-quiz", starter: "startC2What", title: "What Color?", emoji: "👀", color: "gc-purple", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 16 },
  { key: "c2-mix2", mode: "c2-mix2", screen: "screen-quiz", starter: "startC2Mix2", title: "Mix It Up", emoji: "🖌️", color: "gc-orange", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 17 },
  { key: "c2-rainbow2", mode: "c2-rainbow2", screen: "screen-quiz", starter: "startC2Rainbow2", title: "Rainbow Colors", emoji: "🌈", color: "gc-blue", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 18 },
  { key: "c2-warm", mode: "c2-warm", screen: "screen-quiz", starter: "startCWarm", title: "Warm Colors", emoji: "☀️", color: "gc-green", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 19 },
  { key: "c2-cool", mode: "c2-cool", screen: "screen-quiz", starter: "startCCool", title: "Cool Colors", emoji: "❄️", color: "gc-red", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 20 },
  { key: "c2-bright", mode: "c2-bright", screen: "screen-quiz", starter: "startCBright", title: "Bright or Dark", emoji: "💡", color: "gc-navy", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 21 },
  { key: "c2-object", mode: "c2-object", screen: "screen-quiz", starter: "startC2Object", title: "Object Colors", emoji: "🎯", color: "gc-mint", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 22 },
  { key: "c2-animal", mode: "c2-animal", screen: "screen-quiz", starter: "startC2Animal", title: "Animal Colors", emoji: "🦁", color: "gc-peach", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 23 },
  { key: "c2-nature", mode: "c2-nature", screen: "screen-quiz", starter: "startCNature", title: "Nature Colors", emoji: "🌿", color: "gc-teal", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 24 },
  { key: "c2-clothing", mode: "c2-clothing", screen: "screen-quiz", starter: "startCClothing", title: "Clothing Colors", emoji: "👕", color: "gc-gold", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 25 },
  { key: "c2-foodc", mode: "c2-foodc", screen: "screen-quiz", starter: "startCFoodColor", title: "Food Colors", emoji: "🍎", color: "gc-lime", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 26 },
  { key: "c2-shape", mode: "c2-shape", screen: "screen-quiz", starter: "startCShapeColor", title: "Shape Colors", emoji: "🔶", color: "gc-indigo", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 27 },
  { key: "c2-count", mode: "c2-count", screen: "screen-quiz", starter: "startCCountColors", title: "Count the Colors", emoji: "🔢", color: "gc-pink", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 28 },
  { key: "c2-sort2", mode: "c2-sort2", screen: "screen-quiz", starter: "startCSort2", title: "Color Sort 2", emoji: "🗂️", color: "gc-purple", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 29 },
  { key: "c2-memory2", mode: "c2-memory2", screen: "screen-quiz", starter: "startCMemory2", title: "Color Memory 2", emoji: "🧠", color: "gc-orange", category: "color", subject: "art", bands: [1, 2, 3], skill: "Colours & Mixing", difficulty: 2, music: "fun", serial: 30 },
  { key: "screen-shapes", mode: "shapes", screen: "screen-shapes", starter: "startShapes", title: "Shape Safari", emoji: "🔺", color: "gc-lime", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 1 },
  { key: "screen-patterns", mode: "patterns", screen: "screen-patterns", starter: "startPatterns", title: "Pattern Party", emoji: "🧵", color: "gc-teal", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 2 },
  { key: "screen-odd", mode: "odd", screen: "screen-odd", starter: "startOdd", title: "Odd One Out", emoji: "👀", color: "gc-slate", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 3 },
  { key: "screen-memory", mode: "memory", screen: "screen-memory", starter: "startMemory", title: "Memory Match", emoji: "🐾", color: "gc-teal", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 4 },
  { key: "screen-daysmonths", mode: "daysmonths", screen: "screen-daysmonths", starter: "startDaysMonths", title: "Days & Months", emoji: "📅", color: "gc-indigo", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 5 },
  { key: "screen-shapebuild", mode: "shapebuild", screen: "screen-shapebuild", starter: "startShapeBuilder", title: "Shape Builder", emoji: "🔧", color: "gc-indigo", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 6 },
  { key: "screen-symmetry", mode: "symmetry", screen: "screen-symmetry", starter: "startSymmetry", title: "Symmetry Match", emoji: "🪞", color: "gc-rose", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 7 },
  { key: "screen-shapemem", mode: "shapememory", screen: "screen-shapemem", starter: "startShapeMemory", title: "Shape Memory", emoji: "🔷", color: "gc-red", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 8 },
  { key: "screen-buildpat", mode: "buildpattern", screen: "screen-buildpat", starter: "startBuildPattern", title: "Build Pattern", emoji: "🔺", color: "gc-orange", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 9 },
  { key: "screen-shapesort", mode: "shapesort", screen: "screen-shapesort", starter: "startShapeSort", title: "Shape Sort", emoji: "📦", color: "gc-lime", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 10 },
  { key: "screen-shtracing", mode: "shapetracing", screen: "screen-shtracing", starter: "startShapeTracing", title: "Shape Tracing", emoji: "✏️", color: "gc-purple", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 11 },
  { key: "screen-shcount", mode: "shapecount", screen: "screen-shcount", starter: "startShapeCount", title: "Shape Count", emoji: "🔢", color: "gc-gold", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 12 },
  { key: "screen-shmaze", mode: "shapemaze", screen: "screen-shmaze", starter: "startShapeMaze", title: "Shape Maze", emoji: "🔀", color: "gc-red", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 13 },
  { key: "screen-halveshape", mode: "halveshape", screen: "screen-halveshape", starter: "startShapeSymmetry", title: "Half Shape", emoji: "🪞", color: "gc-teal", category: "shapes", subject: "shapes", bands: [0, 1, 2], skill: "Shapes & Patterns", difficulty: 1, music: "fun", serial: 14 },
  { key: "s-tri", mode: "s-tri", screen: "screen-quiz", starter: "startSTri", title: "Triangle Hunt", emoji: "🔺", color: "gc-pink", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 15 },
  { key: "s-circ", mode: "s-circ", screen: "screen-quiz", starter: "startSCirc", title: "Circle Hunt", emoji: "⭕", color: "gc-purple", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 16 },
  { key: "s-square", mode: "s-square", screen: "screen-quiz", starter: "startSSquare", title: "Square Hunt", emoji: "🟦", color: "gc-orange", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 17 },
  { key: "s-star", mode: "s-star", screen: "screen-quiz", starter: "startSStar", title: "Star Hunt", emoji: "⭐", color: "gc-blue", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 18 },
  { key: "s-heart", mode: "s-heart", screen: "screen-quiz", starter: "startSHeart", title: "Heart Hunt", emoji: "❤️", color: "gc-green", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 19 },
  { key: "s-names", mode: "s-names", screen: "screen-quiz", starter: "startSNames", title: "Shape Names", emoji: "🏷️", color: "gc-red", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 20 },
  { key: "s-sides", mode: "s-sides", screen: "screen-quiz", starter: "startSSides", title: "Count Sides", emoji: "📐", color: "gc-navy", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 21 },
  { key: "s-corners", mode: "s-corners", screen: "screen-quiz", starter: "startSCorners", title: "Count Corners", emoji: "🔲", color: "gc-mint", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 22 },
  { key: "s-count2", mode: "s-count2", screen: "screen-quiz", starter: "startSCount2", title: "Shape Count 2", emoji: "🔢", color: "gc-peach", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 23 },
  { key: "s-pattern2", mode: "s-pattern2", screen: "screen-quiz", starter: "startSPattern2", title: "Pattern Shapes", emoji: "🔁", color: "gc-teal", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 24 },
  { key: "s-shadow", mode: "s-shadow", screen: "screen-quiz", starter: "startSShadow", title: "Shape Shadows", emoji: "👤", color: "gc-gold", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 25 },
  { key: "s-3d", mode: "s-3d", screen: "screen-quiz", starter: "startS3D", title: "3D Shapes", emoji: "🧊", color: "gc-lime", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 26 },
  { key: "s-half2", mode: "s-half2", screen: "screen-quiz", starter: "startSHalf2", title: "Half Shapes", emoji: "🪵", color: "gc-indigo", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 27 },
  { key: "s-house", mode: "s-house", screen: "screen-quiz", starter: "startSHouse", title: "Build a House", emoji: "🏠", color: "gc-pink", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 28 },
  { key: "s-sort2", mode: "s-sort2", screen: "screen-quiz", starter: "startSSort2", title: "Shape Sort 2", emoji: "📦", color: "gc-purple", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 29 },
  { key: "s-big", mode: "s-big", screen: "screen-quiz", starter: "startSBig", title: "Big or Small", emoji: "🐘", color: "gc-teal", category: "shapes", subject: "shapes", bands: [1, 2, 3], skill: "Shapes & Patterns", difficulty: 2, music: "fun", serial: 30 },
  { key: "screen-sprint", mode: "sprint", screen: "screen-sprint", starter: "startSprint", title: "Math Sprint", emoji: "⚡", color: "gc-red", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 1 },
  { key: "screen-tables", mode: "tables", screen: "screen-tables", starter: "startTables", title: "Table Time", emoji: "✖️", color: "gc-navy", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 2 },
  { key: "screen-compare", mode: "compare", screen: "screen-compare", starter: "startCompare", title: "Big or Small", emoji: "🐘", color: "gc-blue", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 3 },
  { key: "screen-clock", mode: "clock", screen: "screen-clock", starter: "startClock", title: "Clock Smart", emoji: "🕐", color: "gc-gold", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 4 },
  { key: "screen-money", mode: "money", screen: "screen-money", starter: "startMoney", title: "Money Money", emoji: "🪙", color: "gc-mint", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 5 },
  { key: "screen-spell", mode: "spell", screen: "screen-spell", starter: "startSpell", title: "Word Builder", emoji: "🔡", color: "gc-rose", category: "bigkids", subject: "english", bands: [2, 3, 4], skill: "Spelling & Word Play", difficulty: 3, music: "letters", serial: 6 },
  { key: "screen-fraction", mode: "fraction", screen: "screen-fraction", starter: "startFractionFun", title: "Fraction Fun", emoji: "🍰", color: "gc-mint", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 7 },
  { key: "screen-shapepuz", mode: "shapepuzzle", screen: "screen-shapepuz", starter: "startShapePuzzles", title: "Shape Puzzles", emoji: "🧩", color: "gc-navy", category: "bigkids", subject: "logic", bands: [2, 3, 4], skill: "Logic & Puzzles", difficulty: 3, music: "fun", serial: 8 },
  { key: "screen-logicgrid", mode: "logicgrid", screen: "screen-logicgrid", starter: "startLogicGrid", title: "Logic Grid", emoji: "🔍", color: "gc-gold", category: "bigkids", subject: "logic", bands: [2, 3, 4], skill: "Logic & Puzzles", difficulty: 3, music: "fun", serial: 9 },
  { key: "screen-numgrid", mode: "numgrid", screen: "screen-numgrid", starter: "startNumberGrid", title: "Number Grid", emoji: "🔢", color: "gc-red", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 10 },
  { key: "screen-division", mode: "division", screen: "screen-division", starter: "startDivisionDash", title: "Division Dash", emoji: "➗", color: "gc-mint", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 11 },
  { key: "screen-measure", mode: "measurement", screen: "screen-measure", starter: "startMeasurementMagic", title: "Measurement", emoji: "📏", color: "gc-indigo", category: "bigkids", subject: "maths", bands: [2, 3, 4], skill: "Maths Challenge", difficulty: 3, music: "numbers", serial: 12 },
  { key: "screen-patfinder", mode: "patfinder", screen: "screen-patfinder", starter: "startPatternFinder", title: "Pattern Finder", emoji: "🔍", color: "gc-peach", category: "bigkids", subject: "logic", bands: [2, 3, 4], skill: "Logic & Puzzles", difficulty: 3, music: "fun", serial: 13 },
  { key: "screen-wscramble", mode: "wordscramble", screen: "screen-wscramble", starter: "startWordScramble", title: "Word Scramble", emoji: "🔤", color: "gc-lime", category: "bigkids", subject: "english", bands: [2, 3, 4], skill: "Spelling & Word Play", difficulty: 3, music: "letters", serial: 14 },
  { key: "b-mul45", mode: "b-mul45", screen: "screen-quiz", starter: "startBMul45", title: "Times 4 & 5", emoji: "✖️", color: "gc-pink", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 15 },
  { key: "b-div3", mode: "b-div3", screen: "screen-quiz", starter: "startBDiv3", title: "Division by 3", emoji: "➗", color: "gc-purple", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 16 },
  { key: "b-add100", mode: "b-add100", screen: "screen-quiz", starter: "startBAdd100", title: "Add Hundreds", emoji: "💯", color: "gc-orange", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 17 },
  { key: "b-sub100", mode: "b-sub100", screen: "screen-quiz", starter: "startBSub100", title: "Subtract Hundreds", emoji: "🧮", color: "gc-blue", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 18 },
  { key: "b-money2", mode: "b-money2", screen: "screen-quiz", starter: "startBMoney2", title: "Money Change", emoji: "💰", color: "gc-green", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 19 },
  { key: "b-clock2", mode: "b-clock2", screen: "screen-quiz", starter: "startBClock2", title: "Clock Minutes", emoji: "🕐", color: "gc-red", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 20 },
  { key: "b-frac2", mode: "b-frac2", screen: "screen-quiz", starter: "startBFrac2", title: "Fraction Halves", emoji: "🍰", color: "gc-navy", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 21 },
  { key: "b-frac3", mode: "b-frac3", screen: "screen-quiz", starter: "startBFrac3", title: "Fraction Quarters", emoji: "🍕", color: "gc-mint", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 22 },
  { key: "b-word", mode: "b-word", screen: "screen-quiz", starter: "startBWordProb", title: "Word Problems", emoji: "📖", color: "gc-peach", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 23 },
  { key: "b-measure2", mode: "b-measure2", screen: "screen-quiz", starter: "startBMeasure2", title: "Measure cm", emoji: "📐", color: "gc-teal", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 24 },
  { key: "b-area", mode: "b-area", screen: "screen-quiz", starter: "startBArea", title: "Area Explorer", emoji: "🟦", color: "gc-gold", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 25 },
  { key: "b-perim", mode: "b-perim", screen: "screen-quiz", starter: "startBPerim", title: "Perimeter", emoji: "🔲", color: "gc-lime", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "numbers", serial: 26 },
  { key: "b-data", mode: "b-data", screen: "screen-quiz", starter: "startBData", title: "Data Chart", emoji: "📊", color: "gc-indigo", category: "bigkids", subject: "maths", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, music: "fun", serial: 27 },
  { key: "b-logic2", mode: "b-logic2", screen: "screen-quiz", starter: "startBLogic2", title: "Logic Puzzle", emoji: "🧩", color: "gc-pink", category: "bigkids", subject: "logic", bands: [3, 4], skill: "Logic & Puzzles", difficulty: 4, music: "fun", serial: 28 },
  { key: "b-spell2", mode: "b-spell2", screen: "screen-quiz", starter: "startBSpell2", title: "Spell It Right", emoji: "✏️", color: "gc-purple", category: "bigkids", subject: "english", bands: [3, 4], skill: "Spelling & Word Play", difficulty: 4, music: "letters", serial: 29 },
  { key: "b-scramble2", mode: "b-scramble2", screen: "screen-quiz", starter: "startBScramble2", title: "Scramble 2", emoji: "🔤", color: "gc-orange", category: "bigkids", subject: "english", bands: [3, 4], skill: "Spelling & Word Play", difficulty: 4, music: "letters", serial: 30 },
  { key: "s-mul67", mode: "s-mul67", screen: "screen-quiz", starter: "startSMul67", title: "Times 6 & 7", emoji: "✖️", color: "gc-pink", category: "superstars", subject: "maths", bands: [4], skill: "Times Tables Challenge", difficulty: 5, music: "numbers", serial: 1 },
  { key: "s-mul89", mode: "s-mul89", screen: "screen-quiz", starter: "startSMul89", title: "Times 8 & 9", emoji: "✖️", color: "gc-purple", category: "superstars", subject: "maths", bands: [4], skill: "Times Tables Challenge", difficulty: 5, music: "numbers", serial: 2 },
  { key: "s-div45", mode: "s-div45", screen: "screen-quiz", starter: "startSDiv45", title: "Division 4 & 5", emoji: "➗", color: "gc-orange", category: "superstars", subject: "maths", bands: [4], skill: "Division Challenge", difficulty: 5, music: "numbers", serial: 3 },
  { key: "s-add3", mode: "s-add3", screen: "screen-quiz", starter: "startSAdd3", title: "Add 3-Digit Numbers", emoji: "➕", color: "gc-blue", category: "superstars", subject: "maths", bands: [4], skill: "Big Number Operations", difficulty: 5, music: "numbers", serial: 4 },
  { key: "s-sub3", mode: "s-sub3", screen: "screen-quiz", starter: "startSSub3", title: "Subtract 3-Digit", emoji: "➖", color: "gc-green", category: "superstars", subject: "maths", bands: [4], skill: "Big Number Operations", difficulty: 5, music: "numbers", serial: 5 },
  { key: "s-mul2d", mode: "s-mul2d", screen: "screen-quiz", starter: "startSMul2D", title: "Multiply 2-Digit", emoji: "✖️", color: "gc-red", category: "superstars", subject: "maths", bands: [4], skill: "Times Tables Challenge", difficulty: 5, music: "numbers", serial: 6 },
  { key: "s-frac5", mode: "s-frac5", screen: "screen-quiz", starter: "startSFrac5", title: "Fractions in Fifths", emoji: "🍕", color: "gc-navy", category: "superstars", subject: "maths", bands: [4], skill: "Fractions Challenge", difficulty: 5, music: "numbers", serial: 7 },
  { key: "s-decimal", mode: "s-decimal", screen: "screen-quiz", starter: "startSDecimal", title: "Tenths & Decimals", emoji: "🔟", color: "gc-mint", category: "superstars", subject: "maths", bands: [4], skill: "Fractions Challenge", difficulty: 5, music: "numbers", serial: 8 },
  { key: "s-round100", mode: "s-round100", screen: "screen-quiz", starter: "startSRound100", title: "Round to 100", emoji: "💯", color: "gc-peach", category: "superstars", subject: "maths", bands: [4], skill: "Big Number Operations", difficulty: 5, music: "numbers", serial: 9 },
  { key: "s-word2", mode: "s-word2", screen: "screen-quiz", starter: "startSWord2", title: "2-Step Word Problems", emoji: "📖", color: "gc-teal", category: "superstars", subject: "maths", bands: [4], skill: "Word Problems Challenge", difficulty: 5, music: "numbers", serial: 10 },
  { key: "s-syn", mode: "s-syn", screen: "screen-quiz", starter: "startSSyn", title: "Synonyms", emoji: "🔄", color: "gc-gold", category: "superstars", subject: "english", bands: [4], skill: "Word Power Challenge", difficulty: 5, music: "letters", serial: 11 },
  { key: "s-ant", mode: "s-ant", screen: "screen-quiz", starter: "startSAnt", title: "Opposites Challenge", emoji: "↔️", color: "gc-lime", category: "superstars", subject: "english", bands: [4], skill: "Word Power Challenge", difficulty: 5, music: "letters", serial: 12 },
  { key: "s-sentence", mode: "s-sentence", screen: "screen-quiz", starter: "startSSentence", title: "Punctuation Pro", emoji: "✍️", color: "gc-indigo", category: "superstars", subject: "english", bands: [4], skill: "Reading Challenge", difficulty: 5, music: "letters", serial: 13 },
  { key: "s-plural2", mode: "s-plural2", screen: "screen-quiz", starter: "startSPlural2", title: "Plurals Challenge", emoji: "👯", color: "gc-pink", category: "superstars", subject: "english", bands: [4], skill: "Word Power Challenge", difficulty: 5, music: "letters", serial: 14 },
  { key: "s-spell3", mode: "s-spell3", screen: "screen-quiz", starter: "startSSpell3", title: "Spell It Perfect", emoji: "✏️", color: "gc-purple", category: "superstars", subject: "english", bands: [4], skill: "Spelling Challenge", difficulty: 5, music: "letters", serial: 15 },
  { key: "s-hindi3", mode: "s-hindi3", screen: "screen-quiz", starter: "startSHindi3", title: "Hindi Consonants", emoji: "🕉️", color: "gc-orange", category: "superstars", subject: "hindi", bands: [4], skill: "Hindi Letters Challenge", difficulty: 5, music: "letters", serial: 16 },
  { key: "s-hindiword2", mode: "s-hindiword2", screen: "screen-quiz", starter: "startSHindiWord2", title: "Hindi Word Meanings", emoji: "📖", color: "gc-blue", category: "superstars", subject: "hindi", bands: [4], skill: "Hindi Reading Challenge", difficulty: 5, music: "letters", serial: 17 },
  { key: "s-hindigram", mode: "s-hindigram", screen: "screen-quiz", starter: "startSHindiGram", title: "Hindi Grammar", emoji: "✍️", color: "gc-green", category: "superstars", subject: "hindi", bands: [4], skill: "Hindi Reading Challenge", difficulty: 5, music: "letters", serial: 18 },
  { key: "s-hindinums", mode: "s-hindinums", screen: "screen-quiz", starter: "startSHindiNums", title: "Hindi Numbers", emoji: "🔢", color: "gc-red", category: "superstars", subject: "hindi", bands: [4], skill: "Hindi Numbers Challenge", difficulty: 5, music: "letters", serial: 19 },
  { key: "s-hindisent", mode: "s-hindisent", screen: "screen-quiz", starter: "startSHindiSent", title: "Hindi Sentences", emoji: "💬", color: "gc-navy", category: "superstars", subject: "hindi", bands: [4], skill: "Hindi Reading Challenge", difficulty: 5, music: "letters", serial: 20 },
  { key: "s-mix3", mode: "s-mix3", screen: "screen-quiz", starter: "startSMix3", title: "Colour Mixing Master", emoji: "🎨", color: "gc-mint", category: "superstars", subject: "art", bands: [4], skill: "Colours Challenge", difficulty: 5, music: "fun", serial: 21 },
  { key: "s-shade", mode: "s-shade", screen: "screen-quiz", starter: "startSShade", title: "Light & Shade", emoji: "🌗", color: "gc-peach", category: "superstars", subject: "art", bands: [4], skill: "Colours Challenge", difficulty: 5, music: "fun", serial: 22 },
  { key: "s-patternc", mode: "s-patternc", screen: "screen-quiz", starter: "startSPatternC", title: "Colour Patterns", emoji: "🔁", color: "gc-teal", category: "superstars", subject: "art", bands: [4], skill: "Colours Challenge", difficulty: 5, music: "fun", serial: 23 },
  { key: "s-perim2", mode: "s-perim2", screen: "screen-quiz", starter: "startSPerim2", title: "Perimeter Challenge", emoji: "🔲", color: "gc-gold", category: "superstars", subject: "shapes", bands: [4], skill: "Space & Measurement Challenge", difficulty: 5, music: "fun", serial: 24 },
  { key: "s-area2", mode: "s-area2", screen: "screen-quiz", starter: "startSArea2", title: "Area Challenge", emoji: "🟦", color: "gc-lime", category: "superstars", subject: "shapes", bands: [4], skill: "Space & Measurement Challenge", difficulty: 5, music: "fun", serial: 25 },
  { key: "s-3d2", mode: "s-3d2", screen: "screen-quiz", starter: "startS3D2", title: "3D Shapes Challenge", emoji: "🧊", color: "gc-indigo", category: "superstars", subject: "shapes", bands: [4], skill: "Shapes Challenge", difficulty: 5, music: "fun", serial: 26 },
  { key: "s-angle", mode: "s-angle", screen: "screen-quiz", starter: "startSAngle", title: "Angle Types", emoji: "📐", color: "gc-pink", category: "superstars", subject: "shapes", bands: [4], skill: "Shapes Challenge", difficulty: 5, music: "fun", serial: 27 },
  { key: "s-seq", mode: "s-seq", screen: "screen-quiz", starter: "startSSeq", title: "Number Sequences", emoji: "🔢", color: "gc-purple", category: "superstars", subject: "logic", bands: [4], skill: "Logic Challenge", difficulty: 5, music: "fun", serial: 28 },
  { key: "s-odd2", mode: "s-odd2", screen: "screen-quiz", starter: "startSOdd2", title: "Odd One Out Pro", emoji: "👀", color: "gc-orange", category: "superstars", subject: "logic", bands: [4], skill: "Logic Challenge", difficulty: 5, music: "fun", serial: 29 },
  { key: "s-reason", mode: "s-reason", screen: "screen-quiz", starter: "startSReason", title: "Reasoning Riddles", emoji: "🧠", color: "gc-blue", category: "superstars", subject: "logic", bands: [4], skill: "Logic Challenge", difficulty: 5, music: "fun", serial: 30 },
];

/* Derived lookup maps (built once, after all starter functions
   are hoisted — globalThis lookup works even for later defs). */
const GAME_STARTERS = {};   /* mode -> starter function */
const MUSIC_FOR_MODE = { cert: "home" };
const GAME_CATEGORY = {};   /* dedicated screen id -> category */
const QUIZ_CATEGORY = {};   /* quiz mode -> category */
const GAME_SERIAL = {};     /* dedicated screen id -> serial */
const QUIZ_SERIAL = {};     /* quiz mode -> serial */
for (const g of GAMES) {
  const fn = globalThis[g.starter];
  if (typeof fn === "function") GAME_STARTERS[g.mode] = fn;
  MUSIC_FOR_MODE[g.mode] = g.music;
  if (g.screen === "screen-quiz") { QUIZ_CATEGORY[g.mode] = g.category; QUIZ_SERIAL[g.mode] = g.serial; }
  else { GAME_CATEGORY[g.screen] = g.category; GAME_SERIAL[g.screen] = g.serial; }
}

/* Build one game card. onStart (optional) runs before the starter so
   callers can record where the game was launched from (path vs category). */
function makeGameCard(g, opts) {
  opts = opts || {};
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "game-card " + g.color + (opts.next ? " next-up" : "");
  btn.dataset.game = g.screen;
  btn.dataset.progressFor = g.key;
  btn.setAttribute("aria-label", g.title + (opts.next ? " (recommended next)" : ""));
  const art = document.createElement("span"); art.className = "g-art"; art.setAttribute("aria-hidden", "true"); art.textContent = g.emoji;
  const info = document.createElement("span"); info.className = "g-info";
  const name = document.createElement("span"); name.className = "g-name"; name.textContent = g.title;
  const meta = document.createElement("span"); meta.className = "g-meta";
  const star = document.createElement("span"); star.className = "g-star"; star.setAttribute("aria-hidden", "true"); star.textContent = "⭐";
  const prog = document.createElement("span"); prog.className = "g-progress"; prog.dataset.progressFor = g.key; prog.textContent = "0/10";
  meta.append(star, prog); info.append(name, meta);
  const play = document.createElement("span"); play.className = "g-play"; play.setAttribute("aria-hidden", "true"); play.textContent = "▶";
  const serial = document.createElement("span"); serial.className = "g-serial"; serial.setAttribute("aria-hidden", "true"); serial.textContent = "#" + g.serial;
  btn.append(art, info, play, serial);
  if (opts.next) {
    const badge = document.createElement("span"); badge.className = "g-next"; badge.setAttribute("aria-hidden", "true"); badge.textContent = "▶ Next";
    btn.appendChild(badge);
  }
  const fn = globalThis[g.starter];
  if (typeof fn === "function") btn.addEventListener("click", () => { if (typeof opts.onStart === "function") opts.onStart(); fn(); });
  return btn;
}

/* Render every category grid from GAMES (free-play browse). */
function renderGameCards() {
  const byCategory = {};
  for (const g of GAMES) (byCategory[g.category] ||= []).push(g);
  for (const [cat, list] of Object.entries(byCategory)) {
    const grid = document.querySelector('[data-grid="' + cat + '"]');
    if (!grid) continue;
    for (const g of list) grid.appendChild(makeGameCard(g, { onStart: () => { lastPathContext = null; dailyLaunchedKey = null; dailyLaunchedGame = null; } }));
  }
}
renderGameCards();

/* ============================================================
   PHASE 2 — My Class -> Subject -> Skill Path (guided flow).
   Free-play categories above are unchanged; this layer only
   filters the same GAMES by class band + subject and orders
   them Easy -> Challenge. No game engine code is touched.
   ============================================================ */
const CLASSES = [
  { band: 0, label: "Class 0", name: "Nursery", emoji: "🌱", desc: "First steps: counting, colours & letters" },
  { band: 1, label: "Class 1", name: "Class 1", emoji: "🧒", desc: "Numbers to 20, first words & tracing" },
  { band: 2, label: "Class 2", name: "Class 2", emoji: "🚀", desc: "Tens & hundreds, reading & patterns" },
  { band: 3, label: "Class 3", name: "Class 3", emoji: "⭐", desc: "Multiplication, money, time & fractions" },
  { band: 4, label: "Class 4–5", name: "Class 4–5", emoji: "🏆", desc: "Challenge: hundreds, area, word problems" },
];
const SUBJECTS = [
  { key: "maths", name: "Maths", emoji: "🔢", css: "subj-maths" },
  { key: "english", name: "English", emoji: "🔤", css: "subj-english" },
  { key: "hindi", name: "Hindi", emoji: "🕉️", css: "subj-hindi" },
  { key: "art", name: "Colours & Art", emoji: "🎨", css: "subj-art" },
  { key: "shapes", name: "Shapes & Space", emoji: "🔺", css: "subj-shapes" },
  { key: "logic", name: "Logic & Puzzles", emoji: "🧩", css: "subj-logic" },
];
const DIFF_LABELS = { 1: "Easy 🌟", 2: "Getting Tricky", 3: "Harder", 4: "Challenge 🏆" };
let pathNextKey = null;

function gamesForBand(band) { return GAMES.filter(g => g.bands.includes(band)); }
function gamesForSubject(band, subject) {
  return gamesForBand(band).filter(g => g.subject === subject)
    .sort((a, b) => a.difficulty - b.difficulty || GAMES.indexOf(a) - GAMES.indexOf(b));
}
function subjectsForBand(band) {
  return SUBJECTS.map(s => ({ ...s, count: gamesForBand(band).filter(g => g.subject === s.key).length }))
    .filter(s => s.count > 0);
}
function classInfo(band) { return CLASSES.find(c => c.band === band) || null; }
function subjectInfo(key) { return SUBJECTS.find(s => s.key === key) || null; }

function showClassPicker() { mode = null; renderClassCards(); show("screen-class"); }
function chooseClass(band) {
  if (!classInfo(band)) return;
  selectedBand = band; currentBand = band; currentSubject = null;
  saveProgress(); updateMyClassBanner(); sndPop();
  showSubjectPicker();
}
function showSubjectPicker() {
  if (selectedBand == null) { showClassPicker(); return; }
  mode = null;
  currentBand = selectedBand; renderSubjects(); show("screen-subject");
}
function openSubject(subject) {
  if (selectedBand == null || !subjectInfo(subject) || !gamesForBand(selectedBand).some(g => g.subject === subject)) return;
  mode = null;
  currentBand = selectedBand; currentSubject = subject;
  renderPath(); show("screen-path");
}
function launchPathNext() {
  const g = GAMES.find(x => x.key === pathNextKey);
  if (g && typeof globalThis[g.starter] === "function") {
    lastPathContext = { band: currentBand, subject: currentSubject };
    dailyLaunchedKey = null; dailyLaunchedGame = null;
    globalThis[g.starter]();
  }
}

function renderClassCards() {
  const grid = $("class-grid"); if (!grid) return;
  grid.innerHTML = "";
  for (const c of CLASSES) {
    const count = gamesForBand(c.band).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "class-card" + (c.band === selectedBand ? " selected" : "");
    btn.setAttribute("aria-label", c.label + " " + c.name + ", " + count + " games");
    const emoji = document.createElement("span"); emoji.className = "class-emoji"; emoji.setAttribute("aria-hidden", "true"); emoji.textContent = c.emoji;
    const label = document.createElement("span"); label.className = "class-label"; label.textContent = c.label;
    const name = document.createElement("span"); name.className = "class-name"; name.textContent = c.name;
    const desc = document.createElement("span"); desc.className = "class-desc"; desc.textContent = c.desc;
    const countEl = document.createElement("span"); countEl.className = "class-count"; countEl.textContent = "🎮 " + count + " games";
    btn.append(emoji, label, name, desc, countEl);
    btn.addEventListener("click", () => chooseClass(c.band));
    grid.appendChild(btn);
  }
}

function renderSubjects() {
  const grid = $("subject-grid"); if (!grid) return;
  const label = $("subject-class-label");
  const info = classInfo(currentBand);
  if (label) label.textContent = info ? info.label + " • " + info.name : "";
  grid.innerHTML = "";
  for (const s of subjectsForBand(currentBand)) {
    const games = gamesForBand(currentBand).filter(g => g.subject === s.key);
    const done = games.filter(g => (gameProgress[g.key] || 0) >= GAME_PROGRESS_MAX).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "subject-card " + s.css;
    btn.setAttribute("aria-label", s.name + ", " + s.count + " games, " + done + " finished");
    const emoji = document.createElement("span"); emoji.className = "subject-emoji"; emoji.setAttribute("aria-hidden", "true"); emoji.textContent = s.emoji;
    const name = document.createElement("span"); name.className = "subject-name"; name.textContent = s.name;
    const meta = document.createElement("span"); meta.className = "subject-meta"; meta.textContent = "🎮 " + s.count + " games" + (done ? " • ⭐ " + done + " finished" : "");
    btn.append(emoji, name, meta);
    btn.addEventListener("click", () => openSubject(s.key));
    grid.appendChild(btn);
  }
}

function renderPath() {
  const body = $("path-body"), head = $("path-head");
  if (!body || !head || currentBand == null || !currentSubject) return;
  const info = classInfo(currentBand), subj = subjectInfo(currentSubject);
  const list = gamesForSubject(currentBand, currentSubject);
  const next = list.find(g => (gameProgress[g.key] || 0) < GAME_PROGRESS_MAX) || list[0] || null;
  pathNextKey = next ? next.key : null;
  head.innerHTML = "";
  const title = document.createElement("h2"); title.className = "path-title";
  title.textContent = (info ? info.label : "") + " • " + (subj ? subj.name : "");
  const count = document.createElement("span"); count.className = "path-count";
  count.textContent = "🎮 " + list.length + " games • Easy → Challenge";
  head.append(title, count);
  if (next) {
    const nb = document.createElement("button");
    nb.type = "button"; nb.className = "path-next-btn";
    nb.textContent = (gameProgress[next.key] || 0) >= GAME_PROGRESS_MAX ? "🎉 All done! Replay: " + next.title : "▶ Next: " + next.title;
    nb.addEventListener("click", launchPathNext);
    head.appendChild(nb);
  }
  body.innerHTML = "";
  let lastSkill = null;
  for (const g of list) {
    if (g.skill !== lastSkill) {
      lastSkill = g.skill;
      const sec = document.createElement("section"); sec.className = "path-section";
      const h = document.createElement("h3"); h.className = "path-skill";
      h.textContent = g.skill + "  •  " + (DIFF_LABELS[g.difficulty] || "");
      const grid = document.createElement("div"); grid.className = "hub-grid path-grid";
      sec.append(h, grid); body.appendChild(sec);
    }
    body.lastElementChild.lastElementChild.appendChild(makeGameCard(g, {
      next: next && g.key === next.key,
      onStart: () => { lastPathContext = { band: currentBand, subject: currentSubject }; dailyLaunchedKey = null; dailyLaunchedGame = null; },
    }));
  }
}

function updateMyClassBanner() {
  const title = $("myclass-title"), desc = $("myclass-desc"), cont = $("myclass-continue");
  if (!title || !desc) return;
  if (selectedBand == null) {
    title.textContent = "🎓 My Class";
    desc.textContent = "Pick your class to follow an Easy → Challenge skill path.";
    if (cont) cont.textContent = "Choose class ▶";
    return;
  }
  const info = classInfo(selectedBand);
  const games = gamesForBand(selectedBand);
  const done = games.filter(g => (gameProgress[g.key] || 0) >= GAME_PROGRESS_MAX).length;
  title.textContent = "🎓 My Class: " + (info ? info.label : "");
  desc.textContent = games.length + " games • " + done + " finished • Easy → Challenge";
  if (cont) cont.textContent = "Continue ▶";
}


/* ============================================================
   PHASE 3 — Daily Adventure: 3 seeded games per day for the
   child's class, plus a streak. Deterministic per date+band,
   so the same games appear all day and refresh tomorrow.
   ============================================================ */
function dailyKey(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function hashSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 16777619); } return h >>> 0; }
function seededShuffle(arr, seed) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function dailyGames() {
  const band = selectedBand == null ? 4 : selectedBand;
  return seededShuffle(gamesForBand(band), hashSeed(dailyKey() + "|" + band)).slice(0, 3);
}
function dailyStreak() {
  let streak = 0; const d = new Date();
  if (!dailyDone[dailyKey(d)]) { d.setDate(d.getDate() - 1); if (!dailyDone[dailyKey(d)]) return 0; }
  while (dailyDone[dailyKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}
function startDaily() { mode = null; renderDaily(); show("screen-daily"); }
function renderDaily() {
  const body = $("daily-body"), info = $("daily-info");
  if (!body) return;
  const list = dailyGames();
  const streak = dailyStreak();
  if (info) info.textContent = "Today's 3 games for " + (classInfo(selectedBand == null ? 4 : selectedBand) || {}).label + (streak ? "  •  \u{1F525} " + streak + "-day streak" : "  •  Start your streak today!");
  body.innerHTML = "";
  for (const g of list) body.appendChild(makeGameCard(g, { onStart: () => { dailyLaunchedKey = dailyKey(); dailyLaunchedGame = g.key; lastPathContext = null; } }));
}
function recordDailyCompletion() {
  if (!dailyLaunchedKey || dailyLaunchedKey !== dailyKey() || !lastPlayedKey || !dailyLaunchedGame) return;
  /* Only the exact game launched from Daily counts — winning another of
     today's seeded games from the category grid or a skill path must not
     leak credit. lastPlayedKey is the mode (quiz) or screen id (dedicated). */
  const launched = GAMES.find((g) => g.key === dailyLaunchedGame);
  if (!launched || ![launched.key, launched.mode, launched.screen].includes(lastPlayedKey)) return;
  const key = dailyLaunchedKey + "|" + lastPlayedKey;
  if (dailyRecorded.has(key)) return;
  dailyRecorded.add(key);
  dailyDone[dailyLaunchedKey] = Math.min(3, (dailyDone[dailyLaunchedKey] || 0) + 1);
  saveProgress();
  dailyLaunchedKey = null; dailyLaunchedGame = null;
}
function updateDailyBanner() {
  const streakEl = $("daily-streak-label");
  if (streakEl) streakEl.textContent = dailyStreak() > 0 ? "\u{1F525} " + dailyStreak() + "-day streak" : "Start your streak!";
  const doneEl = $("daily-done-label");
  if (doneEl) doneEl.textContent = (dailyDone[dailyKey()] || 0) + "/3 done today";
}

function replay() {
  if (mode && GAME_STARTERS[mode]) GAME_STARTERS[mode]();
  else goHome();
}

/* Play Next: the next game card in the same category as the one just
   finished (wraps to the first card). Shown on the win screen, which is
   only reached after completing a game (10/10). */
function nextGameCard() {
  if (lastPathContext && lastPlayedKey) {
    const list = gamesForSubject(lastPathContext.band, lastPathContext.subject);
    const idx = list.findIndex(g => g.key === lastPlayedKey);
    if (idx >= 0 && list.length >= 2) {
      const nextEl = document.querySelector('#path-body .game-card[data-progress-for="' + list[(idx + 1) % list.length].key + '"]');
      if (nextEl) return nextEl;
    }
  }
  if (!lastPlayedKey || !lastGameCategory || !CATEGORY_SCREENS[lastGameCategory]) return null;
  const catEl = $(CATEGORY_SCREENS[lastGameCategory]);
  if (!catEl) return null;
  const cards = [...catEl.querySelectorAll(".game-card")];
  const idx = cards.findIndex(c => c.getAttribute("data-progress-for") === lastPlayedKey);
  if (idx < 0 || cards.length < 2) return null;
  return cards[(idx + 1) % cards.length];
}
function updateWinNext() {
  const btn = $("win-next");
  if (btn) btn.hidden = !nextGameCard();
}
function playNext() {
  const next = nextGameCard();
  if (!next) return;
  ensureAudio(); sndPop();
  next.click(); /* runs the card's inline starter for the next game */
}

function winGame(title, sub) {
  const active = document.querySelector(".screen.active");
  lastGameCategory = (mode && typeof QUIZ_CATEGORY !== "undefined" && QUIZ_CATEGORY[mode]) || (active && GAME_CATEGORY[active.id]) || lastCategory || null;
  /* Progress key for the finished game: quiz modes track by mode, dedicated
     games by screen id — the same key the category cards use. */
  lastPlayedKey = (mode && typeof QUIZ_CATEGORY !== "undefined" && QUIZ_CATEGORY[mode]) ? mode : (active ? active.id : null);
  updateWinNext();
  if (mode) { gamesWon.add(mode); saveProgress(); }
  recordDailyCompletion(); updateDailyBanner();
  sndFanfare();
  burstConfetti(160);
  speak("Hooray! You did it!");
  $("win-title").textContent = title;
  $("win-sub").textContent = sub;
  const gen = navGeneration;
  later(() => { if (gen === navGeneration) { show("screen-win"); startStarPop(); } }, 500);
}

/* ---------- win-screen mini game: Pop the Stars! ---------- */
let starPopTimer = null, starPopScore = 0, starPopActive = false;
function stopStarPop() {
  starPopActive = false;
  if (starPopTimer) { clearInterval(starPopTimer); starPopTimer = null; }
}
function startStarPop() {
  stopStarPop();
  starPopScore = 0; starPopActive = true;
  const area = $("star-pop-area");
  if (!area) return;
  area.innerHTML = "";
  $("star-pop-score").textContent = "⭐ Pop the stars! ⭐";
  starPopTimer = setInterval(spawnStarPop, 850);
}
function spawnStarPop() {
  if (!starPopActive || document.hidden) return;
  const area = $("star-pop-area");
  if (!area || !document.querySelector(".screen.active") || document.querySelector(".screen.active").id !== "screen-win") return;
  const star = document.createElement("button");
  star.type = "button";
  star.className = "pop-star";
  star.textContent = pick(["⭐", "🌟", "✨", "💛", "🫧"]);
  star.style.left = (5 + Math.random() * 85) + "%";
  star.style.animationDuration = (2.4 + Math.random() * 1.6).toFixed(1) + "s";
  star.onclick = (e) => {
    sndYay(); addStar(e);
    burstSparkles(e.clientX, e.clientY, 8);
    starPopScore++;
    $("star-pop-score").textContent = `⭐ You popped ${starPopScore} star${starPopScore === 1 ? "" : "s"}! ⭐`;
    star.remove();
    if (starPopScore >= 10) {
      stopStarPop();
      $("star-pop-score").textContent = "🎉 Superstar! You popped 10 stars! 🎉";
      speak("Superstar! You popped ten stars!");
    }
  };
  area.appendChild(star);
  setTimeout(() => star.remove(), 4000);
}

/* ============================================================
   GAME 1: COUNT THE OBJECTS  (1 → 10)
   ============================================================ */
const COUNT_ROUNDS = 10;
let countRound = 0, targetCount = 0;

function startCount() {
  ensureAudio(); sndPop();
  mode = "count";
  countRound = 1;
  nextCountRound();
  show("screen-count");
}

function nextCountRound() {
  locked = false;
  clearFb("count-fb");
  $("count-round").textContent = `Round ${countRound} / ${COUNT_ROUNDS}`;
  targetCount = countRound;
  renderObjects("count-area", targetCount, pick(OBJECTS));
  renderOptions("count-options", makeOptions(targetCount), answerCount);
}

function answerCount(num, btn, e) {
  if (locked) return;
  if (num === targetCount) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("count-fb", pick(PRAISE));
    const objs = document.querySelectorAll("#count-area .obj");
    objs.forEach((o, i) => {
      setTimeout(() => {
        o.classList.add("counted");
        tone(400 + i * 60, 0, 0.12, "triangle", 0.18);
      }, i * 130);
    });
    later(() => {
      countRound++;
      if (countRound > COUNT_ROUNDS) {
        winGame("You counted to 10! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Counting superstar! 🌟`);
      } else nextCountRound();
    }, objs.length * 130 + 900);
  } else {
    sndBoop();
    ohFb("count-fb", "Try again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 2: NUMBERS IN ORDER  (tap 1 → 10)
   ============================================================ */
let expectingNext = 1;

function startOrder() {
  ensureAudio(); sndPop();
  mode = "order";
  expectingNext = 1;
  clearFb("order-fb");
  $("order-prompt").textContent = "Find number 1 👆";
  const grid = $("tile-grid");
  grid.innerHTML = "";
  shuffle([1,2,3,4,5,6,7,8,9,10]).forEach(n => {
    const t = document.createElement("button");
    t.className = "tile";
    t.textContent = n;
    t.onclick = (e) => tapTile(n, t, e);
    grid.appendChild(t);
  });
  show("screen-order");
}

function tapTile(n, tile, e) {
  if (tile.classList.contains("done")) return;
  if (n === expectingNext) {
    sndStep(n);
    tile.classList.add("done");
    tile.classList.remove("next-hint");
    expectingNext++;
    addStar(e);
    if (expectingNext > 10) {
      winGame("You counted to 10! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Number master! 🌟`);
      return;
    }
    $("order-prompt").textContent = `Find number ${expectingNext} 👆`;
    hintNext();
  } else {
    sndBoop();
    ohFb("order-fb", `That's ${n}. Find ${expectingNext}! 😊`);
    tile.classList.add("shake");
    later(() => tile.classList.remove("shake"), 450);
  }
}

function hintNext() {
  document.querySelectorAll("#tile-grid .tile").forEach(t => {
    t.classList.toggle("next-hint", !t.classList.contains("done") && +t.textContent === expectingNext);
  });
}

/* ============================================================
   GAME 3: MORE OR LESS  (compare two groups)
   ============================================================ */
const ML_ROUNDS = 10;
let mlRound = 0, mlCorrectSide = null;

function startMoreLess() {
  ensureAudio(); sndPop();
  mode = "moreless";
  mlRound = 1;
  nextMoreLess();
  show("screen-moreless");
}

function nextMoreLess() {
  locked = false;
  clearFb("ml-fb");
  $("ml-round").textContent = `Round ${mlRound} / ${ML_ROUNDS}`;

  let a = 1 + ((Math.random() * 9) | 0);
  let b = 1 + ((Math.random() * 9) | 0);
  while (b === a) b = 1 + ((Math.random() * 9) | 0);

  const leftN = Math.random() < 0.5 ? a : b;
  const rightN = a + b - leftN;
  mlCorrectSide = leftN > rightN ? "ml-left" : "ml-right";

  const kind = pick(OBJECTS);
  const left = $("ml-left"), right = $("ml-right");
  left.innerHTML = ""; right.innerHTML = "";
  left.classList.remove("winner"); right.classList.remove("winner");
  fillGroup(left, leftN, kind);
  fillGroup(right, rightN, kind);
}

function fillGroup(el, n, kind) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "obj";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.07) + "s";
    el.appendChild(s);
  }
}

function tapGroup(sideId, e) {
  if (locked) return;
  if (sideId === mlCorrectSide) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("ml-fb", pick(PRAISE));
    $(sideId).classList.add("winner");
    const objs = $(sideId).querySelectorAll(".obj");
    objs.forEach((o, i) => setTimeout(() => {
      o.classList.add("counted");
      tone(400 + i * 60, 0, 0.12, "triangle", 0.18);
    }, i * 110));
    later(() => {
      mlRound++;
      if (mlRound > ML_ROUNDS) {
        winGame("More or Less — you rock! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Comparison champ! 🌟`);
      } else nextMoreLess();
    }, objs.length * 110 + 900);
  } else {
    sndBoop();
    ohFb("ml-fb", "Count each side again 👀");
    $(sideId).classList.add("shake");
    later(() => $(sideId).classList.remove("shake"), 450);
  }
}

$("ml-left").onclick = (e) => tapGroup("ml-left", e);
$("ml-right").onclick = (e) => tapGroup("ml-right", e);

/* ============================================================
   GAME 4: MISSING NUMBER  (which number is hiding?)
   ============================================================ */
const MS_ROUNDS = 10;
let msRound = 0, msHidden = 0;

function startMissing() {
  ensureAudio(); sndPop();
  mode = "missing";
  msRound = 1;
  nextMissing();
  show("screen-missing");
}

function nextMissing() {
  locked = false;
  clearFb("ms-fb");
  $("ms-round").textContent = `Round ${msRound} / ${MS_ROUNDS}`;

  const len = 4 + Math.min(msRound, 4); // 5 → 8 numbers
  const seq = shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0, len).sort((x, y) => x - y);
  msHidden = pick(seq);

  const row = $("ms-seq");
  row.innerHTML = "";
  seq.forEach((n, i) => {
    const c = document.createElement("div");
    c.className = "chip" + (n === msHidden ? " gone" : "");
    c.textContent = n;
    c.style.animationDelay = (i * 0.07) + "s";
    row.appendChild(c);
  });

  renderOptions("ms-options", makeMissingOptions(msHidden, seq), answerMissing);
}

function answerMissing(num, btn, e) {
  if (locked) return;
  if (num === msHidden) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("ms-fb", pick(PRAISE));
    document.querySelectorAll("#ms-seq .chip.gone").forEach(c => {
      c.classList.remove("gone");
      c.style.animation = "pop-in 0.4s ease";
    });
    later(() => {
      msRound++;
      if (msRound > MS_ROUNDS) {
        winGame("All the numbers found! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Detective of numbers! 🌟`);
      } else nextMissing();
    }, 1200);
  } else {
    sndBoop();
    ohFb("ms-fb", "Look again! 🔍");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 5: HAPPY ADDING  (sums ≤ 10)
   ============================================================ */
const ADD_ROUNDS = 10;
let addRound = 0, addTotal = 0;

function startAdd() {
  ensureAudio(); sndPop();
  mode = "add";
  addRound = 1;
  nextAdd();
  show("screen-add");
}

function nextAdd() {
  locked = false;
  clearFb("add-fb");
  $("add-round").textContent = `Round ${addRound} / ${ADD_ROUNDS}`;

  const a = 1 + ((Math.random() * 4) | 0);
  const b = 1 + ((Math.random() * (9 - a)) | 0);
  addTotal = a + b;

  const kind = pick(OBJECTS);
  renderObjects("add-left", a, kind);
  renderObjects("add-right", b, kind);

  const box = $("add-box");
  box.textContent = "?";
  box.classList.remove("filled");

  renderOptions("add-options", makeOptions(addTotal), answerAdd);
}

function answerAdd(num, btn, e) {
  if (locked) return;
  if (num === addTotal) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("add-fb", pick(PRAISE));
    const box = $("add-box");
    box.textContent = addTotal;
    box.classList.add("filled");
    later(() => {
      addRound++;
      if (addRound > ADD_ROUNDS) {
        winGame("Adding is easy for you! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Math star! 🌟`);
      } else nextAdd();
    }, 1400);
  } else {
    sndBoop();
    ohFb("add-fb", "Count them all again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 6: TAKE AWAY  (subtraction)
   ============================================================ */
const SUB_ROUNDS = 10;
let subRound = 0, subLeft = 0;

function startSub() {
  ensureAudio(); sndPop();
  mode = "sub";
  subRound = 1;
  nextSub();
  show("screen-sub");
}

function nextSub() {
  locked = false;
  clearFb("sub-fb");
  $("sub-round").textContent = `Round ${subRound} / ${SUB_ROUNDS}`;

  const total = 3 + ((Math.random() * 8) | 0);
  const away = 1 + ((Math.random() * (total - 1)) | 0);
  subLeft = total - away;

  const kind = pick(OBJECTS);
  const area = $("sub-area");
  area.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const s = document.createElement("span");
    s.className = "obj";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.07) + "s";
    if (i >= subLeft) {
      setTimeout(() => s.classList.add("gone"), 500 + (i - subLeft) * 250);
    }
    area.appendChild(s);
  }

  renderOptions("sub-options", makeOptions(subLeft, [], 3, 10), answerSub);
}

function answerSub(num, btn, e) {
  if (locked) return;
  if (num === subLeft) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sub-fb", pick(PRAISE));
    later(() => {
      subRound++;
      if (subRound > SUB_ROUNDS) {
        winGame("Take Away — you did it! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Subtraction star! 🌟`);
      } else nextSub();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sub-fb", "Count the ones left! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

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

/* ============================================================
   GAME 9: COLOR FUN  (name the color / find the color)
   ============================================================ */
const CF_ROUNDS = 10;
let cfRound = 0, cfColor = null, cfMode = "name";

function startColors() {
  ensureAudio(); sndPop();
  mode = "colors";
  cfRound = 1;
  nextColor();
  show("screen-colors");
}

function nextColor() {
  locked = false;
  clearFb("cf-fb");
  $("cf-round").textContent = `Round ${cfRound} / ${CF_ROUNDS}`;

  cfMode = (cfRound % 2 === 1) ? "name" : "find";
  cfColor = pick(COLORS);
  const stage = $("cf-stage");
  stage.innerHTML = "";

  if (cfMode === "name") {
    $("cf-prompt").textContent = "What color is this? 👇";
    const blob = document.createElement("div");
    blob.className = "color-blob";
    blob.style.background = cfColor[1];
    stage.appendChild(blob);
    const nameEl = document.createElement("div");
    nameEl.className = "color-name";
    nameEl.textContent = "?";
    stage.appendChild(nameEl);
    speak("What color is this?");

    const names = makeColorOptions(cfColor[0], 3);
    renderOptions("cf-options", names, answerColorName, colorNameOpt);
  } else {
    $("cf-prompt").textContent = `Tap the ${cfColor[0]} one! 👆`;
    speak(`Find the color ${cfColor[0]}`);
    const others = shuffle(COLORS.filter(c => c[0] !== cfColor[0]).map(c => c[0])).slice(0, 2);
    renderOptions("cf-options", shuffle([cfColor[0], ...others]), answerColorFind, colorFindOpt());
  }
}

function makeColorOptions(correctName, count) {
  const set = new Set([correctName]);
  let guard = 0;
  while (set.size < count && guard++ < 100) {
    const c = pick(COLORS);
    if (c[0] !== correctName) set.add(c[0]);
  }
  return shuffle([...set]);
}

function colorNameOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt letter";
  b.textContent = v;
  b.style.fontSize = "clamp(18px, 4.5vw, 30px)";
  b.style.textTransform = "capitalize";
  return b;
}

function colorFindOpt() {
  return (v, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    const c = COLORS.find(x => x[0] === v);
    b.style.background = c ? c[1] : "#ccc";
    b.style.border = "5px solid rgba(255,255,255,0.8)";
    return b;
  };
}

function answerColorName(name, btn, e) {
  if (locked) return;
  if (name === cfColor[0]) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("cf-fb", `${cfColor[0]}! ${pick(PRAISE)}`);
    speak(`Yes! ${cfColor[0]}`);
    const nameEl = document.querySelector("#cf-stage .color-name");
    if (nameEl) { nameEl.textContent = cfColor[0]; nameEl.style.color = cfColor[1]; }
    later(() => {
      cfRound++;
      if (cfRound > CF_ROUNDS) {
        winGame("Rainbow expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Color champion! 🌟`);
      } else nextColor();
    }, 1400);
  } else {
    sndBoop();
    ohFb("cf-fb", "Look at the color again! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

function answerColorFind(name, btn, e) {
  if (locked) return;
  if (name === cfColor[0]) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("cf-fb", pick(PRAISE));
    speak(`Yes! ${cfColor[0]}`);
    later(() => {
      cfRound++;
      if (cfRound > CF_ROUNDS) {
        winGame("Rainbow expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Color champion! 🌟`);
      } else nextColor();
    }, 1300);
  } else {
    sndBoop();
    ohFb("cf-fb", `That's not ${cfColor[0]}! Try again 😊`);
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
    GAME 9b: COLOR SPLASH  (paint parts with colors)
    ============================================================ */
const CFS_ROUNDS = 10;
let csRound = 0, csTarget = null;

const SPLASH_DRAWINGS = [
  { name: "House", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="wall" d="M20,55 L20,90 L80,90 L80,55"/><path class="splash-part" data-part="roof" d="M15,55 L50,20 L85,55"/><rect class="splash-part" data-part="door" x="40" y="65" width="20" height="25"/><circle class="splash-part" data-part="window" cx="30" cy="45" r="8"/><circle class="splash-part" data-part="window2" cx="70" cy="45" r="8"/></svg>` },
  { name: "Sun", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><circle class="splash-part" data-part="center" cx="50" cy="50" r="18"/><line class="splash-part" data-part="r1" x1="50" y1="15" x2="50" y2="28"/><line class="splash-part" data-part="r2" x1="50" y1="72" x2="50" y2="85"/><line class="splash-part" data-part="r3" x1="15" y1="50" x2="28" y2="50"/><line class="splash-part" data-part="r4" x1="72" y1="50" x2="85" y2="50"/><line class="splash-part" data-part="r5" x1="25" y1="25" x2="33" y2="33"/><line class="splash-part" data-part="r6" x1="75" y1="25" x2="67" y2="33"/><line class="splash-part" data-part="r7" x1="25" y1="75" x2="33" y2="67"/><line class="splash-part" data-part="r8" x1="75" y1="75" x2="67" y2="67"/></svg>` },
  { name: "Flower", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><circle class="splash-part" data-part="p1" cx="50" cy="30" r="10"/><circle class="splash-part" data-part="p2" cx="70" cy="40" r="10"/><circle class="splash-part" data-part="p3" cx="70" cy="60" r="10"/><circle class="splash-part" data-part="p4" cx="50" cy="70" r="10"/><circle class="splash-part" data-part="p5" cx="30" cy="60" r="10"/><circle class="splash-part" data-part="p6" cx="30" cy="40" r="10"/><circle class="splash-part" data-part="center" cx="50" cy="50" r="8"/><line class="splash-part" data-part="stem" x1="50" y1="70" x2="50" y2="95"/><path class="splash-part" data-part="leaf1" d="M50,82 Q35,75 30,85 Q38,85 50,82"/><path class="splash-part" data-part="leaf2" d="M50,76 Q65,69 70,79 Q62,79 50,76"/></svg>` },
  { name: "Tree", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><rect class="splash-part" data-part="trunk" x="40" y="60" width="20" height="35"/><path class="splash-part" data-part="leaf1" d="M30,60 L50,20 L70,60"/><path class="splash-part" data-part="leaf2" d="M25,75 L50,40 L75,75"/><path class="splash-part" data-part="leaf3" d="M35,50 L50,25 L65,50"/></svg>` },
  { name: "Fish", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="body" d="M15,50 Q35,20 60,35 Q85,50 60,65 Q35,80 15,50Z"/><path class="splash-part" data-part="tail" d="M85,50 L100,35 L100,65Z"/><circle class="splash-part" data-part="eye" cx="35" cy="45" r="4"/><path class="splash-part" data-part="fin" d="M45,35 Q55,20 60,35"/></svg>` },
  { name: "Bird", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><circle class="splash-part" data-part="body" cx="50" cy="55" r="22"/><circle class="splash-part" data-part="head" cx="50" cy="30" r="14"/><circle class="splash-part" data-part="eye" cx="45" cy="27" r="3"/><path class="splash-part" data-part="beak" d="M35,30 L20,33 L35,36"/><path class="splash-part" data-part="wing" d="M35,50 Q50,38 65,50 Q60,60 40,60Z"/><line class="splash-part" data-part="leg1" x1="45" y1="77" x2="42" y2="92"/><line class="splash-part" data-part="leg2" x1="55" y1="77" x2="58" y2="92"/></svg>` },
  { name: "Star", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><polygon class="splash-part" data-part="star" points="50,10 62,38 95,38 68,56 78,85 50,68 22,85 32,56 5,38 38,38"/></svg>` },
  { name: "Heart", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="heart" d="M50,88 C50,88 12,60 12,35 C12,18 30,10 50,25 C70,10 88,18 88,35 C88,60 50,88 50,88Z"/></svg>` },
  { name: "Butterfly", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><ellipse class="splash-part" data-part="body" cx="50" cy="50" rx="4" ry="22"/><ellipse class="splash-part" data-part="w1" cx="28" cy="35" rx="18" ry="16"/><ellipse class="splash-part" data-part="w2" cx="72" cy="35" rx="18" ry="16"/><ellipse class="splash-part" data-part="w3" cx="28" cy="65" rx="14" ry="12"/><ellipse class="splash-part" data-part="w4" cx="72" cy="65" rx="14" ry="12"/><line class="splash-part" data-part="ant1" x1="47" y1="28" x2="38" y2="15"/><line class="splash-part" data-part="ant2" x1="53" y1="28" x2="62" y2="15"/></svg>` },
  { name: "Car", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="body" d="M10,65 L10,45 L30,30 L70,30 L90,45 L90,65Z"/><circle class="splash-part" data-part="w1" cx="30" cy="68" r="10"/><circle class="splash-part" data-part="w2" cx="70" cy="68" r="10"/><rect class="splash-part" data-part="win" x="35" y="35" width="30" height="12"/></svg>` }
];

function startColorSplash() {
  ensureAudio(); sndPop();
  mode = "csplash";
  csRound = 1;
  nextColorSplash();
  show("screen-colorsplash");
}

function nextColorSplash() {
  locked = false;
  clearFb("cs-fb");
  $("cs-round").textContent = `Round ${csRound} / ${CFS_ROUNDS}`;
  const drawing = SPLASH_DRAWINGS[(csRound - 1) % SPLASH_DRAWINGS.length];
  const colors = ["Red","Blue","Yellow","Green","Orange","Purple"];
  csTarget = pick(colors);
  const targetHex = COLORS.find(c => c[0] === csTarget)[1];
  const stage = $("cs-stage");
  stage.innerHTML = `<div style="text-align:center"><p style="font-size:clamp(18px,4.5vw,28px);font-weight:bold;margin-bottom:6px">Paint the ${drawing.name} <span style="color:${targetHex}">${csTarget}</span>!</p>${drawing.svg}</div>`;
  speak(`Paint the ${drawing.name} ${csTarget}!`);
  const optColors = shuffle([csTarget, ...shuffle(colors.filter(c => c !== csTarget)).slice(0, 3)]);
  renderOptions("cs-options", optColors, answerCs, (v) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = v;
    b.style.color = "#fff";
    b.style.textTransform = "capitalize";
    b.style.fontSize = "clamp(16px,4vw,24px)";
    return b;
  });
}

function answerCs(name, btn, e) {
  if (locked) return;
  if (name === csTarget) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("cs-fb", `${csTarget}! ${pick(PRAISE)}`);
    speak(`Yes! ${csTarget}!`);
    const hex = COLORS.find(c => c[0] === csTarget)[1];
    qsa("#cs-stage .splash-part").forEach(p => { p.style.fill = hex; p.style.stroke = "none"; });
    later(() => {
      csRound++;
      if (csRound > CFS_ROUNDS) {
        winGame("Painting pro! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Color artist! 🌟`);
      } else nextColorSplash();
    }, 1500);
  } else {
    sndBoop();
    ohFb("cs-fb", `That's not ${csTarget}! Try again!`);
  }
}

/* ============================================================
    GAME 9c: MIXED MATCH  (find matching pair)
    ============================================================ */
const MM_ROUNDS = 10;
let mmRound = 0, mmCorrect = null, mmChosen = [], mmPairsFound = 0;

function startMixedMatch() {
  ensureAudio(); sndPop();
  mode = "mmatch";
  mmRound = 1;
  mmChosen = [];
  mmPairsFound = 0;
  nextMixedMatch();
  show("screen-mixedmatch");
}

function nextMixedMatch() {
  locked = false;
  clearFb("mm-fb");
  $("mm-round").textContent = `Round ${mmRound} / ${MM_ROUNDS}`;
  mmChosen = [];
  mmPairsFound = 0;
  const allColors = shuffle([...COLORS]).slice(0, 4);
  const pairColor = allColors[0][0];
  mmCorrect = pairColor;
  const pair = [pairColor, pairColor];
  const others = allColors.slice(1).map(c => c[0]);
  const display = shuffle([...pair, ...others]);
  const stage = $("mm-stage");
  stage.innerHTML = "";
  display.forEach(c => {
    const blob = document.createElement("div");
    blob.className = "color-blob";
    blob.style.background = c;
    blob.style.width = "clamp(60px,14vw,90px)";
    blob.style.height = "clamp(60px,14vw,90px)";
    blob.dataset.color = c;
    blob.addEventListener("click", () => onMixedMatch(blob));
    stage.appendChild(blob);
  });
  speak("Find the matching pair!");
}

function onMixedMatch(blob) {
  if (locked) return;
  if (mmChosen.length >= 2) return;
  if (mmChosen.includes(blob)) return;
  sndPop();
  blob.style.border = "4px solid #ff5d8f";
  mmChosen.push(blob);
  if (mmChosen.length === 2) {
    const c1 = mmChosen[0].dataset.color;
    const c2 = mmChosen[1].dataset.color;
    if (c1 === c2 && c1 === mmCorrect) {
      locked = true;
      sndYay();
      addStar(null);
      mmPairsFound++;
      yayFb("mm-fb", pick(PRAISE));
      speak(`Yes! ${mmCorrect} matches!`);
      mmChosen.forEach(b => { b.style.borderColor = "#4caf50"; });
      later(() => {
        mmRound++;
        if (mmRound > MM_ROUNDS) {
          winGame("Matching master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Pattern pro! 🌟`);
        } else nextMixedMatch();
      }, 1400);
    } else {
      sndBoop();
      ohFb("mm-fb", `Those don't match! Try again!`);
      speak("No match!");
      const saved = mmChosen;
      mmChosen = [];
      setTimeout(() => { saved.forEach(b => { b.style.border = "none"; }); }, 800);
    }
  }
}

/* ============================================================
    GAME 9d: SHADOW COLORS  (find matching shadow)
    ============================================================ */
const SHD_ROUNDS = 10;
let shdRound = 0, shdColor = null;

function startShadowColors() {
  ensureAudio(); sndPop();
  mode = "shadow";
  shdRound = 1;
  nextShadow();
  show("screen-shadow");
}

function nextShadow() {
  locked = false;
  clearFb("shd-fb");
  $("shd-round").textContent = `Round ${shdRound} / ${SHD_ROUNDS}`;
  shdColor = pick(COLORS)[0];
  const stage = $("shd-stage");
  stage.innerHTML = "";
  const emoji = pick(["😊","😎","🤩","🥳","😃","🌟","🎈"]);
  const src = document.createElement("div");
  src.className = "shadow-source";
  src.style.background = COLORS.find(c => c[0] === shdColor)[1];
  src.textContent = emoji;
  stage.appendChild(src);
  const lbl = document.createElement("div");
  lbl.className = "shadow-label";
  lbl.textContent = shdColor;
  stage.appendChild(lbl);
  const optColors = [shdColor, ...shuffle([...new Set(COLORS.map(c=>c[0]).filter(c=>c!==shdColor))]).slice(0,2)];
  const opts = document.createElement("div");
  opts.className = "shadow-options";
  shuffle(optColors).forEach(c => {
    const btn = document.createElement("div");
    btn.className = "shadow-opt";
    btn.style.background = COLORS.find(x => x[0] === c)[1];
    btn.textContent = emoji; /* darkened by CSS filter — each shadow keeps its own colour */
    btn.dataset.color = c;
    btn.addEventListener("click", () => onShadow(btn));
    opts.appendChild(btn);
  });
  stage.appendChild(opts);
  speak(`Which shadow is ${shdColor}?`);
}

function onShadow(btn) {
  if (locked) return;
  if (btn.dataset.color === shdColor) {
    locked = true;
    sndYay();
    addStar(null);
    btn.classList.add("correct-shadow");
    yayFb("shd-fb", pick(PRAISE));
    speak(`Yes! ${shdColor} shadow!`);
    later(() => {
      shdRound++;
      if (shdRound > SHD_ROUNDS) {
        winGame("Shadow finder! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Shadow expert! 🌟`);
      } else nextShadow();
    }, 1400);
  } else {
    sndBoop();
    ohFb("shd-fb", "That's not the right shadow!");
    btn.style.opacity = "0.3";
  }
}

/* ============================================================
    GAME 9e: RAINBOW ORDER  (tap in rainbow order)
    ============================================================ */
const RM_ROUNDS = 10;
let rmRound = 0, rmSeq = [], rmTapped = 0;

const RAINBOW_COLORS = [
  { name: "Red", hex: "#e53935" },
  { name: "Orange", hex: "#ff9800" },
  { name: "Yellow", hex: "#ffeb3b" },
  { name: "Green", hex: "#4caf50" },
  { name: "Blue", hex: "#2196f3" },
  { name: "Violet", hex: "#9c27b0" }
];

function startRainbowOrder() {
  ensureAudio(); sndPop();
  mode = "rainbow";
  rmRound = 1;
  nextRainbow();
  show("screen-rainbow");
}

function nextRainbow() {
  locked = false;
  clearFb("rm-fb");
  $("rm-round").textContent = `Round ${rmRound} / ${RM_ROUNDS}`;
  rmTapped = 0;
  rmSeq = [...RAINBOW_COLORS];
  const slots = $("rm-slots");
  slots.innerHTML = "";
  rmSeq.forEach(() => {
    const s = document.createElement("div");
    s.className = "rm-slot";
    s.textContent = "?";
    slots.appendChild(s);
  });
  const picks = $("rm-picks");
  picks.innerHTML = "";
  const shuffled = shuffle([...rmSeq]);
  shuffled.forEach(c => {
    const btn = document.createElement("div");
    btn.className = "rm-pick";
    btn.style.background = c.hex;
    btn.style.color = c.name === "Yellow" ? "#333" : "#fff";
    btn.textContent = c.name;
    btn.style.textShadow = "1px 1px 2px rgba(0,0,0,0.3)";
    btn.dataset.name = c.name;
    btn.addEventListener("click", () => onRainbow(btn));
    picks.appendChild(btn);
  });
  speak("Tap the colors in rainbow order: red, orange, yellow, green, blue, violet!");
}

function onRainbow(btn) {
  if (locked) return;
  const expected = rmSeq[rmTapped];
  if (btn.dataset.name === expected.name) {
    sndPop();
    const slot = $("rm-slots").children[rmTapped];
    slot.style.background = expected.hex;
    slot.style.borderColor = "none";
    slot.style.color = "#fff";
    slot.textContent = expected.name;
    btn.classList.add("used");
    rmTapped++;
    if (rmTapped >= rmSeq.length) {
      locked = true;
      sndYay();
      addStar(null);
      yayFb("rm-fb", pick(PRAISE));
      speak("Rainbow complete!");
      later(() => {
        rmRound++;
        if (rmRound > RM_ROUNDS) {
          winGame("Rainbow master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Order expert! 🌟`);
        } else nextRainbow();
      }, 1400);
    }
  } else {
    sndBoop();
    ohFb("rm-fb", "Not that color! Remember ROYGBV!");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
    GAME 9f: COLOR SORT  (sort items into bins)
    ============================================================ */
const CSORT_ROUNDS = 10;
let scRound = 0, scSelected = null, scItems = [];

function startColorSort() {
  ensureAudio(); sndPop();
  mode = "csort";
  scRound = 1;
  nextColorSort();
  show("screen-csort");
}

function nextColorSort() {
  locked = false;
  clearFb("sc-fb");
  $("sc-round").textContent = `Round ${scRound} / ${CSORT_ROUNDS}`;
  scSelected = null;
  const sortItems = ["🍎","🍋","🌳","🍊","🫐","🍇"];
  const sortColors = [
    { name: "Red", hex: "#e53935" },
    { name: "Yellow", hex: "#ffeb3b" },
    { name: "Green", hex: "#4caf50" },
    { name: "Orange", hex: "#ff9800" },
    { name: "Blue", hex: "#2196f3" },
    { name: "Purple", hex: "#9c27b0" }
  ];
  const sortMap = { "🍎":"Red","🍋":"Yellow","🌳":"Green","🍊":"Orange","🫐":"Blue","🍇":"Purple" };
  scItems = shuffle([...sortItems]).slice(0, 6);
  const area = $("sc-area");
  area.innerHTML = "";
  const itemsDiv = document.createElement("div");
  itemsDiv.className = "sort-items";
  scItems.forEach(emoji => {
    const btn = document.createElement("div");
    btn.className = "sort-item";
    btn.textContent = emoji;
    btn.dataset.color = sortMap[emoji];
    btn.addEventListener("click", () => {
      if (scSelected === btn) { scSelected = null; btn.classList.remove("selected"); return; }
      if (scSelected) scSelected.classList.remove("selected");
      scSelected = btn;
      btn.classList.add("selected");
    });
    itemsDiv.appendChild(btn);
  });
  area.appendChild(itemsDiv);
  const binsDiv = document.createElement("div");
  binsDiv.className = "sort-bins";
  shuffle(sortColors.slice()).forEach(c => {
    const bin = document.createElement("div");
    bin.className = "sort-bin";
    bin.style.background = c.hex;
    bin.textContent = c.name;
    bin.dataset.color = c.name;
    bin.addEventListener("click", () => onSortBin(bin));
    binsDiv.appendChild(bin);
  });
  area.appendChild(binsDiv);
  speak("Tap an item, then tap its color bin!");
}

function onSortBin(bin) {
  if (!scSelected || locked) return;
  if (scSelected.dataset.color === bin.dataset.color) {
    sndYay();
    const mini = document.createElement("span");
    mini.className = "sorted-mini";
    mini.textContent = scSelected.textContent;
    bin.appendChild(mini);
    bin.classList.add("pop");
    setTimeout(() => bin.classList.remove("pop"), 400);
    scSelected.classList.add("done");
    scSelected.classList.remove("selected");
    scSelected = null;
    const doneCount = qsa(".sort-item.done", $("sc-area")).length;
    if (doneCount >= scItems.length) {
      locked = true;
      addStar(null);
      yayFb("sc-fb", pick(PRAISE));
      speak("All sorted! Great job!");
      later(() => {
        scRound++;
        if (scRound > CSORT_ROUNDS) {
          winGame("Sorting star! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Sort master! 🌟`);
        } else nextColorSort();
      }, 1400);
    }
  } else {
    sndBoop();
    ohFb("sc-fb", "Wrong bin! Try again!");
  }
}

/* ============================================================
    GAME 9g: COLOR MAZE  (tap only the target color)
    ============================================================ */
const CM_ROUNDS = 10;
let cmRound = 0, cmTargetColor = null, cmFound = 0, cmTotal = 0;

function startColorMaze() {
  ensureAudio(); sndPop();
  mode = "cmaze";
  cmRound = 1;
  nextColorMaze();
  show("screen-cmaze");
}

function nextColorMaze() {
  locked = false;
  clearFb("cm-fb");
  $("cm-round").textContent = `Round ${cmRound} / ${CM_ROUNDS}`;
  const allNames = COLORS.map(c => c[0]);
  cmTargetColor = pick(allNames);
  cmFound = 0;
  const cmPrompt = $("cm-prompt");
  if (cmPrompt) cmPrompt.textContent = `Follow the ${cmTargetColor.toLowerCase()} path! Tap only ${cmTargetColor.toLowerCase()}! 🔴`;
  const gridSize = 25;
  const cellColors = [];
  for (let i = 0; i < gridSize; i++) cellColors.push(pick(allNames));
  const targetCount = 3 + ((Math.random() * 2) | 0);
  const spots = shuffle(Array.from({ length: gridSize }, (_, i) => i)).slice(0, targetCount);
  spots.forEach(idx => { cellColors[idx] = cmTargetColor; });
  cmTotal = cellColors.filter(c => c === cmTargetColor).length;
  const grid = $("cm-grid");
  grid.innerHTML = "";
  grid.style.gridTemplateColumns = `repeat(5, 1fr)`;
  cellColors.forEach(c => {
    const cell = document.createElement("div");
    cell.className = "maze-cell";
    cell.style.background = COLORS.find(x => x[0] === c)[1];
    cell.dataset.color = c;
    cell.addEventListener("click", () => onMazeCell(cell));
    grid.appendChild(cell);
  });
  speak(`Find all the ${cmTargetColor} squares!`);
}

function onMazeCell(cell) {
  if (locked || cell.classList.contains("correct-maze")) return;
  if (cell.dataset.color === cmTargetColor) {
    cell.classList.add("correct-maze");
    sndPop();
    cmFound++;
    if (cmFound >= cmTotal) {
      locked = true;
      sndYay();
      addStar(null);
      yayFb("cm-fb", pick(PRAISE));
      speak(`All ${cmTargetColor} found!`);
      later(() => {
        cmRound++;
        if (cmRound > CM_ROUNDS) {
          winGame("Color hunter! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Maze master! 🌟`);
        } else nextColorMaze();
      }, 1400);
    }
  } else {
    sndBoop();
    cell.classList.add("wrong-maze");
    ohFb("cm-fb", `No! That's not ${cmTargetColor}!`);
    later(() => cell.classList.remove("wrong-maze"), 600);
  }
}

/* ============================================================
    GAME 9h: COLOR BINGO  (mark matching cells)
    ============================================================ */
const CB_ROUNDS = 10;
let cbRound = 0, cbCalled = "", cbMarked = 0;

function startColorBingo() {
  ensureAudio(); sndPop();
  mode = "cbingo";
  cbRound = 1;
  nextColorBingo();
  show("screen-cbingo");
}

function nextColorBingo() {
  locked = false;
  clearFb("cb-fb");
  $("cb-round").textContent = `Round ${cbRound} / ${CB_ROUNDS}`;
  cbMarked = 0;
  const grid = $("cb-grid");
  grid.innerHTML = "";
  const numColors = 6;
  const usedColors = shuffle([...COLORS]).slice(0, numColors).map(c => c[0]);
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "bingo-cell";
    cell.dataset.color = usedColors[i % numColors];
    cell.style.background = COLORS.find(x => x[0] === cell.dataset.color)[1];
    cell.addEventListener("click", () => onBingo(cell));
    grid.appendChild(cell);
  }
  const prevCaller = qs(".bingo-caller", grid.parentNode);
  if (prevCaller) prevCaller.remove();
  const caller = document.createElement("div");
  caller.className = "bingo-caller";
  cbCalled = usedColors[Math.floor(Math.random() * usedColors.length)];
  caller.textContent = `Called: ${cbCalled}`;
  caller.style.background = COLORS.find(x => x[0] === cbCalled)[1];
  caller.style.color = "#fff";
  grid.parentNode.insertBefore(caller, grid);
  speak(`Find all the ${cbCalled} cells!`);
}

function onBingo(cell) {
  if (locked) return;
  if (cell.dataset.color === cbCalled) {
    if (cell.classList.contains("marked")) return;
    sndPop();
    cell.classList.add("marked");
    cell.textContent = "✓";
    cell.style.color = "#fff";
    cell.style.fontSize = "clamp(24px,6vw,36px)";
    cbMarked++;
    const realNeeded = [...$("cb-grid").children].filter(c => c.dataset.color === cbCalled).length;
    const marked = [...$("cb-grid").children].filter(c => c.classList.contains("marked")).length;
    if (marked >= realNeeded && realNeeded > 0) {
      locked = true;
      sndYay();
      addStar(null);
      yayFb("cb-fb", pick(PRAISE));
      speak("Bingo! You found them!");
      const caller = $("cb-grid").parentNode.querySelector(".bingo-caller");
      if (caller) { caller.textContent = "Bingo! 🎉"; caller.style.background = "#4caf50"; }
      setTimeout(() => {
        if (caller) caller.remove();
        cbRound++;
        if (cbRound > CB_ROUNDS) {
          winGame("Bingo star! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Bingo champ! 🌟`);
        } else nextColorBingo();
      }, 1500);
    }
  } else {
    sndBoop();
    ohFb("cb-fb", `That's not ${cbCalled}!`);
    cell.classList.add("shake");
    later(() => cell.classList.remove("shake"), 450);
  }
}

/* ============================================================
    GAME 9i: COLOR WHEEL  (mix colors)
    ============================================================ */
const CW_ROUNDS = 10;
let cwRound = 0, cwResult = null;

const MIX_HEX = {
  "Red": "#e53935", "Blue": "#2196f3", "Yellow": "#ffeb3b",
  "Purple": "#9c27b0", "Orange": "#ff9800", "Green": "#4caf50"
};

function startColorWheel() {
  ensureAudio(); sndPop();
  mode = "cwheel";
  cwRound = 1;
  nextColorWheel();
  show("screen-cwheel");
}

function nextColorWheel() {
  locked = false;
  clearFb("cw-fb");
  $("cw-round").textContent = `Round ${cwRound} / ${CW_ROUNDS}`;
  const pairs = [
    { a: "Red", b: "Blue", result: "Purple" },
    { a: "Red", b: "Yellow", result: "Orange" },
    { a: "Blue", b: "Yellow", result: "Green" }
  ];
  const pair = pairs[(cwRound - 1) % pairs.length];
  cwResult = pair.result;
  const stage = $("cw-stage");
  stage.innerHTML = `<div class="wheel-mix"><div class="wheel-circle" style="background:${MIX_HEX[pair.a]}">${pair.a}</div><div class="wheel-plus">+</div><div class="wheel-circle" style="background:${MIX_HEX[pair.b]}">${pair.b}</div><div class="wheel-plus">=</div><div class="wheel-result">?</div></div>`;
  const options = shuffle([cwResult, ...shuffle(["Purple","Orange","Green"]).filter(c => c !== cwResult)].slice(0, 3));
  renderOptions("cw-options", options, answerCw, (v) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = MIX_HEX[v];
    b.style.color = "#fff";
    b.style.textTransform = "capitalize";
    b.style.fontSize = "clamp(16px,4vw,24px)";
    return b;
  });
  speak(`What do ${pair.a} and ${pair.b} make?`);
}

function answerCw(name) {
  if (locked) return;
  if (name === cwResult) {
    locked = true;
    sndYay();
    addStar(null);
    yayFb("cw-fb", `${cwResult}! ${pick(PRAISE)}`);
    speak(`Yes! ${cwResult}!`);
    const result = document.querySelector("#cw-stage .wheel-result");
    if (result) { result.textContent = cwResult; result.style.background = MIX_HEX[cwResult]; result.classList.add("filled"); }
    later(() => {
      cwRound++;
      if (cwRound > CW_ROUNDS) {
        winGame("Color mixer! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Mixing expert! 🌟`);
      } else nextColorWheel();
    }, 1500);
  } else {
    sndBoop();
    ohFb("cw-fb", "Not quite! Try again!");
  }
}

/* ============================================================
    GAME 9j: COLOR PATTERN  (what color next?)
    ============================================================ */
const CP_ROUNDS = 10;
let cpRound = 0, cpAnswer = null;

function startColorPattern() {
  ensureAudio(); sndPop();
  mode = "cpattern";
  cpRound = 1;
  nextColorPattern();
  show("screen-cpattern");
}

function nextColorPattern() {
  locked = false;
  clearFb("cp-fb");
  $("cp-round").textContent = `Round ${cpRound} / ${CP_ROUNDS}`;
  const patterns = [
    { seq: ["Red","Blue","Red","Blue"], next: "Red" },
    { seq: ["Green","Yellow","Green","Yellow"], next: "Green" },
    { seq: ["Red","Red","Blue","Blue","Red"], next: "Red" },
    { seq: ["Orange","Green","Orange","Green"], next: "Orange" },
    { seq: ["Blue","Yellow","Yellow","Blue","Yellow"], next: "Yellow" },
    { seq: ["Purple","Red","Purple","Red"], next: "Purple" },
    { seq: ["Green","Green","Red","Red","Green"], next: "Green" },
    { seq: ["Orange","Blue","Orange","Blue"], next: "Orange" },
    { seq: ["Yellow","Red","Yellow","Red"], next: "Yellow" },
    { seq: ["Blue","Green","Blue","Green"], next: "Blue" }
  ];
  const p = patterns[(cpRound - 1) % patterns.length];
  cpAnswer = p.next;
  const row = $("cp-row");
  row.innerHTML = "";
  p.seq.forEach(c => {
    const dot = document.createElement("div");
    dot.className = "pat-color";
    dot.style.background = MIX_HEX[c];
    row.appendChild(dot);
  });
  const mystery = document.createElement("div");
  mystery.className = "pat-mystery";
  mystery.textContent = "?";
  row.appendChild(mystery);
  const options = shuffle([cpAnswer, ...shuffle(["Red","Blue","Yellow","Green","Orange","Purple"]).filter(c => c !== cpAnswer)].slice(0, 3));
  renderOptions("cp-options", options, answerCp, (v) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = MIX_HEX[v];
    b.style.color = "#fff";
    b.style.textTransform = "capitalize";
    b.style.fontSize = "clamp(16px,4vw,24px)";
    return b;
  });
  speak(`What color comes next?`);
}

function answerCp(name) {
  if (locked) return;
  if (name === cpAnswer) {
    locked = true;
    sndYay();
    addStar(null);
    yayFb("cp-fb", `${cpAnswer}! ${pick(PRAISE)}`);
    speak(`Yes! ${cpAnswer}!`);
    const mystery = document.querySelector("#cp-row .pat-mystery");
    if (mystery) { mystery.style.background = MIX_HEX[cpAnswer]; mystery.style.border = "4px solid #4caf50"; mystery.style.animation = "none"; mystery.textContent = "✓"; mystery.classList.add("pat-color"); mystery.classList.remove("pat-mystery"); }
    later(() => {
      cpRound++;
      if (cpRound > CP_ROUNDS) {
        winGame("Pattern pro! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Pattern master! 🌟`);
      } else nextColorPattern();
    }, 1500);
  } else {
    sndBoop();
    ohFb("cp-fb", "Think about the pattern!");
  }
}

/* ============================================================
   GAME 10: SHAPE SAFARI  (identify shapes)
   ============================================================ */
const SH_ROUNDS = 10;
let shRound = 0, shShape = null;

function startShapes() {
  ensureAudio(); sndPop();
  mode = "shapes";
  shRound = 1;
  nextShape();
  show("screen-shapes");
}

function nextShape() {
  locked = false;
  clearFb("sh-fb");
  $("sh-round").textContent = `Round ${shRound} / ${SH_ROUNDS}`;

  shShape = pick(SHAPES);
  const stage = $("sh-stage");
  stage.innerHTML = "";
  const stageShape = shapeDiv(shShape[0]);
  /* .shape's blob-wobble animation drives border-radius to ~50%, which
     turns a Square into a blob indistinguishable from a Circle. The
     stage shape must keep its true geometry (as the options do). */
  stageShape.style.animation = "none";
  stage.appendChild(stageShape);
  const nameEl = document.createElement("div");
  nameEl.className = "shape-name";
  nameEl.id = "sh-name";
  nameEl.textContent = "?";
  stage.appendChild(nameEl);
  speak("Which shape is this?");

  const opts = [shShape[0]];
  let guard = 0;
  while (opts.length < 3 && guard++ < 100) {
    const s = pick(SHAPES);
    if (!opts.includes(s[0])) opts.push(s[0]);
  }
  renderOptions("sh-options", shuffle(opts), answerShape, shapeOpt);
}

function shapeOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(shapeDiv(v));
  return b;
}

function answerShape(name, btn, e) {
  if (locked) return;
  if (name === shShape[0]) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sh-fb", `A ${name}! ${pick(PRAISE)}`);
    speak(`Yes! It's a ${name}`);
    const nameEl = $("sh-name");
    if (nameEl) { nameEl.textContent = shShape[0]; nameEl.style.color = shShape[2]; }
    later(() => {
      shRound++;
      if (shRound > SH_ROUNDS) {
        winGame("Shape safari complete! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Shape expert! 🌟`);
      } else nextShape();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sh-fb", "That's a different shape! 😊");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 11: PATTERN PARTY  (what comes next?)
   ============================================================ */
const PP_ROUNDS = 10;
let ppRound = 0, ppAnswer = null;

function startPatterns() {
  ensureAudio(); sndPop();
  mode = "patterns";
  ppRound = 1;
  nextPattern();
  show("screen-patterns");
}

function nextPattern() {
  locked = false;
  clearFb("pp-fb");
  $("pp-round").textContent = `Round ${ppRound} / ${PP_ROUNDS}`;

  const two = [pick(OBJECTS), pick(OBJECTS)];
  while (two[1] === two[0]) two[1] = pick(OBJECTS);
  const isAAB = ppRound >= 5;
  const seq = [];
  const repeats = isAAB ? 3 : 4;
  for (let i = 0; i < repeats; i++) {
    if (isAAB) { seq.push(two[0], two[0], two[1]); }
    else { seq.push(two[0], two[1]); }
  }
  /* both ABAB and AAB end on two[1], so the next item is always two[0] */
  ppAnswer = two[0];

  const row = $("pp-row");
  row.innerHTML = "";
  seq.forEach((item, i) => {
    const d = document.createElement("div");
    d.className = "pat-item";
    d.textContent = item;
    d.style.background = "rgba(255,255,255,0.7)";
    d.style.animationDelay = (i * 0.08) + "s";
    row.appendChild(d);
  });
  const q = document.createElement("div");
  q.className = "pat-item q";
  q.textContent = "?";
  row.appendChild(q);

  const opts = [ppAnswer];
  let guard = 0;
  while (opts.length < 3 && guard++ < 100) {
    const o = pick(OBJECTS);
    if (!opts.includes(o)) opts.push(o);
  }
  renderOptions("pp-options", shuffle(opts), answerPattern, patOpt);
}

function patOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt";
  b.style.background = "rgba(255,255,255,0.85)";
  b.style.border = "5px solid #9457e8";
  b.textContent = v;
  return b;
}

function answerPattern(item, btn, e) {
  if (locked) return;
  if (item === ppAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("pp-fb", pick(PRAISE));
    const q = document.querySelector("#pp-row .q");
    if (q) {
      q.classList.remove("q");
      q.textContent = ppAnswer;
      q.style.background = "rgba(255,255,255,0.7)";
      q.style.border = "4px solid rgba(255,255,255,0.8)";
    }
    later(() => {
      ppRound++;
      if (ppRound > PP_ROUNDS) {
        winGame("Patterns are easy for you! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Pattern pro! 🌟`);
      } else nextPattern();
    }, 1400);
  } else {
    sndBoop();
    ohFb("pp-fb", "Say the pattern out loud! 🗣️");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 12: ODD ONE OUT  (find the different one)
   ============================================================ */
const OO_ROUNDS = 10;
let ooRound = 0, ooOddEmoji = null;

function startOdd() {
  ensureAudio(); sndPop();
  mode = "odd";
  ooRound = 1;
  nextOdd();
  show("screen-odd");
}

function nextOdd() {
  locked = false;
  clearFb("oo-fb");
  $("oo-round").textContent = `Round ${ooRound} / ${OO_ROUNDS}`;

  const base = pick(OBJECTS);
  let odd = pick(OBJECTS);
  while (odd === base) odd = pick(OBJECTS);
  ooOddEmoji = odd;

  const grid = $("oo-grid");
  grid.innerHTML = "";
  const positions = shuffle([0,1,2,3,4,5,6,7,8]);
  const oddPos = positions[0];
  for (let i = 0; i < 9; i++) {
    const b = document.createElement("button");
    b.className = "odd-item";
    b.textContent = (i === oddPos) ? odd : base;
    b.style.animationDelay = (i * 0.05) + "s";
    b.onclick = (e) => tapOdd(i === oddPos, b, e);
    grid.appendChild(b);
  }
}

function tapOdd(isOdd, btn, e) {
  if (locked) return;
  if (isOdd) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("oo-fb", `Found it! ${pick(PRAISE)}`);
    btn.classList.add("found");
    later(() => {
      ooRound++;
      if (ooRound > OO_ROUNDS) {
        winGame("Sharp eyes! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Observation champion! 🌟`);
      } else nextOdd();
    }, 1300);
  } else {
    sndBoop();
    ohFb("oo-fb", "Look for the different one! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 13: MEMORY MATCH  (8 pairs of animals)
   ============================================================ */
let memFirst = null, memLock = false, memPairs = 0;
const MEM_PAIRS = 8;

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
      memLock = false;
      if (memPairs === MEM_PAIRS) {
        later(() => {
          winGame("You found all the pairs! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Memory champion! 🌟`);
        }, 600);
      }
    }, 350);
  } else {
    later(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      memLock = false;
    }, 900);
  }
}

/* ============================================================
   GAME 14: COUNT TO 100  (hundred board — find hidden numbers)
   ============================================================ */
const HD_TARGETS = 10;
let hdFound = 0, hdHidden = [], hdCurrent = null, hdWrongTries = 0;

function startHundred() {
  ensureAudio(); sndPop();
  mode = "hundred";
  hdFound = 0;
  buildBoard();
  show("screen-hundred");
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
      `You earned ${stars} star${stars === 1 ? "" : "s"}! Hundred board hero! 🌟`);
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
  ensureAudio(); sndPop();
  mode = "logic";
  lgRound = 1;
  nextLogic();
  show("screen-logic");
}

function nextLogic() {
  locked = false;
  clearFb("lg-fb");
  $("lg-round").textContent = `Round ${lgRound} / ${LG_ROUNDS}`;

  // difficulty ramps: +1 → +2 → +5 → +10 → countdown
  let step, start, len;
  if (lgRound <= 2)      { step = 1;  start = 1 + ((Math.random() * 8) | 0);  len = 4; }
  else if (lgRound <= 4) { step = 2;  start = 1 + ((Math.random() * 6) | 0);  len = 4; }
  else if (lgRound <= 6) { step = 5;  start = ((Math.random() * 4) | 0);      len = 4; }
  else                   { step = 10; start = 10 + ((Math.random() * 5) | 0); len = 4; }

  const seq = [];
  for (let i = 0; i < len; i++) seq.push(start + i * step);
  lgAnswer = start + len * step;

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

  $("lg-prompt").textContent = lgRound >= 7
    ? "The train is going UP. What comes next? 🚂"
    : "What comes next in the train? 🚂";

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
  if (locked) return;
  if (num === lgAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("lg-fb", pick(PRAISE));
    const q = document.querySelector("#lg-row .q");
    if (q) { q.classList.remove("q"); q.textContent = lgAnswer; }
    later(() => {
      lgRound++;
      if (lgRound > LG_ROUNDS) {
        winGame("Logic train completed! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Big brain alert! 🧠`);
      } else nextLogic();
    }, 1300);
  } else {
    sndBoop();
    ohFb("lg-fb", "Say the numbers out loud. How much does each hop add? 🗣️");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 16: LETTER TRACING  (finger/mouse on canvas)
   ============================================================ */
const TRACE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
let traceIdx = 0, tracing = false, traceDone = new Set();
let tCanvas, tCtx, tLetter = "A";
let tracePathLen = 0, traceLast = null; // total CSS-px drawn for the current letter

function startTracing() {
  ensureAudio(); sndPop();
  mode = "tracing";
  traceIdx = 0;
  traceDone = new Set();
  tCanvas = $("trace-canvas");
  tCtx = tCanvas.getContext("2d");
  buildTraceLetterRow();
  loadTraceLetter(TRACE_LETTERS[0]);
  clearFb("tr-fb");
  show("screen-tracing");
  sizeTraceCanvas(); // size after the screen is visible (rect is 0 while hidden)
  requestAnimationFrame(sizeTraceCanvas); // re-size once layout/fonts have settled
}

/* Resize a tracing canvas for the current devicePixelRatio while keeping any
   child-drawn strokes (guide lines/letters are redrawn fresh at the new size). */
function resizeTraceCanvas(canvas, ctx, redraw, isStrokePixel) {
  // Use clientWidth/Height, not getBoundingClientRect(): the .screen.active
  // entrance animation (screen-pop) applies a transform that distorts the
  // rect, while clientWidth reports the true layout size.
  if (canvas.clientWidth < 2 || canvas.clientHeight < 2) return;
  const dpr = window.devicePixelRatio || 1;
  const newW = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const newH = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width === newW && canvas.height === newH) return;

  let strokes = null;
  if (canvas.width > 1 && canvas.height > 1) {
    const tmp = document.createElement("canvas");
    tmp.width = canvas.width; tmp.height = canvas.height;
    const tctx = tmp.getContext("2d");
    tctx.drawImage(canvas, 0, 0);
    const img = tctx.getImageData(0, 0, tmp.width, tmp.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0 || !isStrokePixel(d[i], d[i + 1], d[i + 2])) d[i + 3] = 0;
    }
    tctx.putImageData(img, 0, 0);
    strokes = tmp;
  }
  canvas.width = newW;
  canvas.height = newH;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  redraw();
  if (strokes) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(strokes, 0, 0, newW, newH);
    ctx.restore();
  }
}

const isPinkStroke = (r, g, b) => r > 200 && g < 160 && b > 100 && b < 200;
const isGreenStroke = (r, g, b) => r < 180 && g > 150 && b < 180;

function traceGuideRatio(canvas, ctx, letter, kind) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.width, h = canvas.height;
  if (w < 2 || h < 2) return 0;
  const off = document.createElement("canvas");
  off.width = w; off.height = h;
  const o = off.getContext("2d");
  o.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = w / dpr, H = h / dpr;
  o.textAlign = "center";
  o.textBaseline = "middle";
  // Stroke-only guide mask: measures tracing along the letter path (not filled interior).
  if (kind === "hindi") {
    o.font = `bold ${H * 0.6}px "Noto Sans Devanagari", "Mangal", "Kohinoor Devanagari", sans-serif`;
    o.lineJoin = "round"; o.lineCap = "round";
    o.strokeStyle = "#000"; o.lineWidth = 34; o.setLineDash([]);
    o.strokeText(letter, W / 2, H / 2 + H * 0.08);
  } else {
    o.font = `bold ${H * 0.72}px "Comic Sans MS", "Segoe UI", sans-serif`;
    o.lineJoin = "round"; o.lineCap = "round";
    o.strokeStyle = "#000"; o.lineWidth = 34; o.setLineDash([]);
    o.strokeText(letter, W / 2, H / 2 + H * 0.04);
  }
  const guide = o.getImageData(0, 0, w, h).data;
  const drawn = ctx.getImageData(0, 0, w, h).data;
  let total = 0, covered = 0;
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const i = (y * w + x) * 4;
      if (guide[i + 3] > 35) {
        total++;
        const r = drawn[i], g = drawn[i + 1], b = drawn[i + 2];
        if (isPinkStroke(r, g, b) || isGreenStroke(r, g, b)) covered++;
      }
    }
  }
  return total ? covered / total : 0;
}

function sizeTraceCanvas() {
  resizeTraceCanvas(tCanvas, tCtx, drawTraceLetter, isPinkStroke);
}
window.addEventListener("resize", () => { if (mode === "tracing") sizeTraceCanvas(); });
window.addEventListener("orientationchange", () => { if (mode === "tracing") setTimeout(sizeTraceCanvas, 220); });

function buildTraceLetterRow() {
  const row = $("trace-letters");
  row.innerHTML = "";
  TRACE_LETTERS.forEach(L => {
    const b = document.createElement("button");
    b.className = "trace-letter-btn";
    b.textContent = L;
    b.dataset.letter = L;
    b.onclick = () => {
      sndPop();
      traceIdx = TRACE_LETTERS.indexOf(L);
      loadTraceLetter(L);
    };
    row.appendChild(b);
  });
  updateTraceLetterRow();
}

function updateTraceLetterRow() {
  document.querySelectorAll(".trace-letter-btn").forEach(b => {
    b.classList.toggle("active-letter", b.dataset.letter === tLetter);
    b.classList.toggle("done-letter", traceDone.has(b.dataset.letter));
  });
}

function loadTraceLetter(L) {
  tLetter = L;
  tracePathLen = 0; traceLast = null;
  $("tr-prompt").textContent = `Trace the letter ${L} with your finger! ☝️ Tap ✅ Done! when finished.`;
  clearFb("tr-fb");
  speak(`Trace the letter ${L}`);
  updateTraceLetterRow();
  drawTraceLetter();
}

function drawTraceLetter() {
  if (!tCtx) return;
  const w = tCanvas.width / (window.devicePixelRatio || 1);
  const h = tCanvas.height / (window.devicePixelRatio || 1);
  tCtx.clearRect(0, 0, w, h);

  // notebook-style guide lines
  tCtx.strokeStyle = "rgba(58,160,232,0.25)";
  tCtx.lineWidth = 2;
  tCtx.setLineDash([8, 8]);
  [h * 0.25, h * 0.5, h * 0.75].forEach(y => {
    tCtx.beginPath(); tCtx.moveTo(10, y); tCtx.lineTo(w - 10, y); tCtx.stroke();
  });
  tCtx.setLineDash([]);

  // the big dotted guide letter
  tCtx.font = `bold ${h * 0.72}px "Comic Sans MS", "Segoe UI", sans-serif`;
  tCtx.textAlign = "center";
  tCtx.textBaseline = "middle";
  tCtx.strokeStyle = "rgba(148,87,232,0.55)";
  tCtx.lineWidth = 3;
  tCtx.setLineDash([10, 10]);
  tCtx.strokeText(tLetter, w / 2, h / 2 + h * 0.04);
  tCtx.setLineDash([]);
  tCtx.fillStyle = "rgba(148,87,232,0.10)";
  tCtx.fillText(tLetter, w / 2, h / 2 + h * 0.04);
}

function tracePos(e) {
  const rect = tCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function traceStart(e) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  tracing = true;
  try { tCanvas.setPointerCapture(e.pointerId); } catch (err) { /* capture optional */ }
  const p = tracePos(e);
  traceLast = p;
  tCtx.fillStyle = "rgba(255,93,143,0.85)";
  tCtx.beginPath();
  tCtx.arc(p.x, p.y, 7, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.beginPath();
  tCtx.moveTo(p.x, p.y);
  tone(500, 0, 0.05, "triangle", 0.12);
}

function traceMove(e) {
  if (!tracing || (e.pointerType === "mouse" && !e.buttons)) { traceEnd(); return; }
  const p = tracePos(e);
  if (traceLast) tracePathLen += Math.hypot(p.x - traceLast.x, p.y - traceLast.y);
  traceLast = p;
  const hue = 330 + Math.sin(tracePathLen / 35) * 28;
  tCtx.strokeStyle = `hsla(${hue}, 92%, 64%, 0.92)`;
  tCtx.fillStyle = `hsla(${hue}, 92%, 64%, 0.95)`;
  tCtx.lineWidth = 15;
  tCtx.lineCap = "round";
  tCtx.lineJoin = "round";
  tCtx.lineTo(p.x, p.y);
  tCtx.stroke();
  tCtx.beginPath();
  tCtx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.beginPath();
  tCtx.moveTo(p.x, p.y);
  // live dynamic progress hint
  if (!traceDone.has(tLetter)) {
    const rough = Math.min(95, Math.floor(tracePathLen / 8));
    if (rough >= 60) $("tr-prompt").textContent = `Almost done! Keep tracing ${tLetter}! 🌟`;
    else if (rough >= 30) $("tr-prompt").textContent = `Looking good! Keep tracing ${tLetter}! ✨`;
    else if (rough >= 10) $("tr-prompt").textContent = `Nice start! Keep going on ${tLetter}! ✏️`;
  }
}

function traceEnd() {
  if (!tracing) return;
  tracing = false;
  checkTraceCoverage();
}

// reward when the child has drawn over a good part of the letter area
function checkTraceCoverage() {
  const img = tCtx.getImageData(0, 0, tCanvas.width, tCanvas.height).data;
  const dpr = window.devicePixelRatio || 1;
  let pink = 0, total = 0;
  for (let y = 0; y < tCanvas.height; y += 4) {
    for (let x = 0; x < tCanvas.width; x += 4) {
      total++;
      const i = (y * tCanvas.width + x) * 4;
      // pinkish stroke pixels
      if (isPinkStroke(img[i], img[i + 1], img[i + 2])) pink++;
    }
  }
  const coverage = pink / total;
  const ratio = traceGuideRatio(tCanvas, tCtx, tLetter, "english");
  const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));

  // Dynamic progress feedback while tracing.
  if (!traceDone.has(tLetter) && tracePathLen > 40) {
    if (pct >= 60) {
      $("tr-prompt").textContent = `Amazing! ${pct}% of ${tLetter} traced! 🌟`;
    } else if (pct >= 55) {
      $("tr-prompt").textContent = `Great work! ${pct}% traced — keep going! 💪`;
    } else if (pct >= 25) {
      $("tr-prompt").textContent = `Nice start! ${pct}% traced — keep tracing ${tLetter}! ✨`;
    } else {
      $("tr-prompt").textContent = `Keep tracing ${tLetter}! Follow the dotted line ✏️`;
    }
  }

  // Only celebrate when the letter is almost fully traced. Never auto-advance —
  // the child stays on this letter until they tap ✅ Done! (traceNextLetter).
  if (tracePathLen >= 160 && pink > 20 && coverage > 0.012 && ratio >= 0.60 && !traceDone.has(tLetter)) {
    traceDone.add(tLetter);
    sndYay();
    addStar();
    burstSparkles(tCanvas.getBoundingClientRect().left + tCanvas.getBoundingClientRect().width / 2, tCanvas.getBoundingClientRect().top + tCanvas.getBoundingClientRect().height / 2, 18);
    // celebratory glow around the completed letter
    tCtx.save();
    const gw = tCanvas.width / (window.devicePixelRatio || 1);
    const gh = tCanvas.height / (window.devicePixelRatio || 1);
    tCtx.font = `bold ${gh * 0.72}px "Comic Sans MS", "Segoe UI", sans-serif`;
    tCtx.textAlign = "center"; tCtx.textBaseline = "middle";
    tCtx.strokeStyle = "rgba(255,215,80,0.95)"; tCtx.lineWidth = 6; tCtx.setLineDash([]);
    tCtx.shadowColor = "rgba(255,180,0,0.95)"; tCtx.shadowBlur = 18;
    tCtx.strokeText(tLetter, gw / 2, gh / 2 + gh * 0.04);
    tCtx.restore();
    yayFb("tr-fb", `Wow! You traced ${tLetter}! ${pct}% complete! ${pick(PRAISE)} Tap ✅ Done! for the next letter!`);
    $("tr-prompt").textContent = `Wow! You traced ${tLetter}! ${pct}% complete! 🎉`;
    speak(`Wow! You traced ${tLetter}!`);
    updateTraceLetterRow();
  } else if (!traceDone.has(tLetter) && tracePathLen >= 160 && pct > 0 && pct < 60) {
    ohFb("tr-fb", `Almost there! ${pct}% traced — keep going to finish ${tLetter}!`);
    sndPop();
  }
}

function traceClear() {
  sndPop();
  tracePathLen = 0; traceLast = null;
  clearFb("tr-fb");
  $("tr-prompt").textContent = `Trace the letter ${tLetter} with your finger! ☝️ Tap ✅ Done! when finished.`;
  drawTraceLetter();
}

let traceHintTimer = null;
function traceHint() {
  sndPop();
  speak(`This is the letter ${tLetter}`);
  if (traceHintTimer) clearTimeout(traceHintTimer);
  // flash the guide letter bigger for a moment, without erasing the child's drawing
  const w = tCanvas.width / (window.devicePixelRatio || 1);
  const h = tCanvas.height / (window.devicePixelRatio || 1);
  const shown = tLetter;
  const snap = tCtx.getImageData(0, 0, tCanvas.width, tCanvas.height);
  tCtx.save();
  tCtx.font = `bold ${h * 0.8}px "Comic Sans MS", "Segoe UI", sans-serif`;
  tCtx.textAlign = "center";
  tCtx.textBaseline = "middle";
  tCtx.fillStyle = "rgba(255,171,46,0.35)";
  tCtx.fillText(shown, w / 2, h / 2 + h * 0.04);
  tCtx.restore();
  traceHintTimer = later(() => {
    traceHintTimer = null;
    if (mode === "tracing" && tLetter === shown) tCtx.putImageData(snap, 0, 0);
  }, 900);
}

function traceNextLetter() {
  let nextL = null;
  for (let k = 1; k <= TRACE_LETTERS.length; k++) {
    const cand = TRACE_LETTERS[(traceIdx + k) % TRACE_LETTERS.length];
    if (!traceDone.has(cand)) { nextL = cand; break; }
  }
  if (nextL) {
    sndPop();
    traceIdx = TRACE_LETTERS.indexOf(nextL);
    loadTraceLetter(nextL);
  } else {
    winGame("You traced the whole alphabet! 🎊",
      `You earned ${stars} star${stars === 1 ? "" : "s"}! Writing champion! ✏️`);
  }
}

// wire tracing pointer events once
(function initTracing() {
  const c = $("trace-canvas");
  c.addEventListener("pointerdown", traceStart);
  c.addEventListener("pointermove", traceMove);
  c.addEventListener("pointerup", traceEnd);
  c.addEventListener("pointercancel", traceEnd);
})();

/* ============================================================
   GAME 16b: हिंदी अक्षर TRACING  (Devanagari on canvas)
   ============================================================ */
const HINDI_TRACE_SET = [
  ...HINDI_VOWELS.map(h => ({ L: h[0], word: h[1], emoji: h[2] })),
  ...["क","ख","ग","घ","च","ज","ट","त","द","न","प","ब","म","स","ह"].map(L => {
    const src = HINDI_CONSONANTS.find(h => h[0] === L);
    return { L, word: src ? src[1] : "", emoji: src ? src[2] : "✨" };
  }),
];
let htIdx = 0, htTracing = false, htDone = new Set();
let htCanvas, htCtx, htLetter = "अ";
let htPathLen = 0, htLast = null; // total CSS-px drawn for the current letter

function startHindiTrace() {
  ensureAudio(); sndPop();
  mode = "hinditrace";
  htIdx = 0;
  htDone = new Set();
  htCanvas = $("ht-canvas");
  htCtx = htCanvas.getContext("2d");
  buildHtLetterRow();
  loadHtLetter(HINDI_TRACE_SET[0].L);
  clearFb("ht-fb");
  show("screen-hindi-trace");
  sizeHtCanvas(); // size after the screen is visible (rect is 0 while hidden)
  requestAnimationFrame(sizeHtCanvas); // re-size once layout/fonts have settled
}

function sizeHtCanvas() {
  resizeTraceCanvas(htCanvas, htCtx, drawHtLetter, isGreenStroke);
}
window.addEventListener("resize", () => { if (mode === "hinditrace") sizeHtCanvas(); });
window.addEventListener("orientationchange", () => { if (mode === "hinditrace") setTimeout(sizeHtCanvas, 220); });

/* Re-size tracing canvases whenever their own CSS box changes (font load,
   safe-area insets, rotation) — resizeTraceCanvas is a no-op if unchanged. */
if (typeof ResizeObserver !== "undefined") {
  const traceResizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target.id === "trace-canvas" && mode === "tracing") sizeTraceCanvas();
      else if (entry.target.id === "ht-canvas" && mode === "hinditrace") sizeHtCanvas();
    }
  });
  const englishTraceCanvas = $("trace-canvas");
  const hindiTraceCanvas = $("ht-canvas");
  if (englishTraceCanvas) traceResizeObserver.observe(englishTraceCanvas);
  if (hindiTraceCanvas) traceResizeObserver.observe(hindiTraceCanvas);
}

function buildHtLetterRow() {
  const row = $("ht-letters");
  row.innerHTML = "";
  HINDI_TRACE_SET.forEach(item => {
    const b = document.createElement("button");
    b.className = "trace-letter-btn ht-letter-btn";
    b.textContent = item.L;
    b.dataset.letter = item.L;
    b.onclick = () => {
      sndPop();
      htIdx = HINDI_TRACE_SET.findIndex(x => x.L === item.L);
      loadHtLetter(item.L);
    };
    row.appendChild(b);
  });
  updateHtLetterRow();
}

function updateHtLetterRow() {
  document.querySelectorAll(".ht-letter-btn").forEach(b => {
    b.classList.toggle("active-letter", b.dataset.letter === htLetter);
    b.classList.toggle("done-letter", htDone.has(b.dataset.letter));
  });
}

function htItem(L) { return HINDI_TRACE_SET.find(x => x.L === L); }

function loadHtLetter(L) {
  htLetter = L;
  htPathLen = 0; htLast = null;
  const it = htItem(L);
  $("ht-prompt").textContent = `अक्षर ${L} लिखो! ${it.word} ${it.emoji} — पूरा ट्रेस करो!`;
  clearFb("ht-fb");
  speakHindi(`अक्षर ${L} लिखो`);
  updateHtLetterRow();
  drawHtLetter();
}

function drawHtLetter() {
  if (!htCtx) return;
  const w = htCanvas.width / (window.devicePixelRatio || 1);
  const h = htCanvas.height / (window.devicePixelRatio || 1);
  htCtx.clearRect(0, 0, w, h);

  // notebook-style guide lines
  htCtx.strokeStyle = "rgba(58,160,232,0.25)";
  htCtx.lineWidth = 2;
  htCtx.setLineDash([8, 8]);
  [h * 0.25, h * 0.5, h * 0.75].forEach(y => {
    htCtx.beginPath(); htCtx.moveTo(10, y); htCtx.lineTo(w - 10, y); htCtx.stroke();
  });
  htCtx.setLineDash([]);

  // shirorekha (the Devanagari headline) guide — letters hang from it
  htCtx.strokeStyle = "rgba(232,84,84,0.35)";
  htCtx.lineWidth = 2;
  htCtx.setLineDash([6, 6]);
  htCtx.beginPath(); htCtx.moveTo(w * 0.15, h * 0.3); htCtx.lineTo(w * 0.85, h * 0.3); htCtx.stroke();
  htCtx.setLineDash([]);

  // the big dotted guide letter in Devanagari
  const font = `bold ${h * 0.6}px "Noto Sans Devanagari", "Mangal", "Kohinoor Devanagari", sans-serif`;
  htCtx.font = font;
  htCtx.textAlign = "center";
  htCtx.textBaseline = "middle";
  htCtx.strokeStyle = "rgba(232,84,84,0.55)";
  htCtx.lineWidth = 3;
  htCtx.setLineDash([10, 10]);
  htCtx.strokeText(htLetter, w / 2, h / 2 + h * 0.08);
  htCtx.setLineDash([]);
  htCtx.fillStyle = "rgba(232,84,84,0.10)";
  htCtx.fillText(htLetter, w / 2, h / 2 + h * 0.08);
}

function htPos(e) {
  const rect = htCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function htStart(e) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  htTracing = true;
  try { htCanvas.setPointerCapture(e.pointerId); } catch (err) { /* capture optional */ }
  const p = htPos(e);
  htLast = p;
  htCtx.fillStyle = "rgba(76,200,90,0.85)";
  htCtx.beginPath();
  htCtx.arc(p.x, p.y, 7, 0, Math.PI * 2);
  htCtx.fill();
  htCtx.beginPath();
  htCtx.moveTo(p.x, p.y);
  tone(500, 0, 0.05, "triangle", 0.12);
}

function htMove(e) {
  if (!htTracing || (e.pointerType === "mouse" && !e.buttons)) { htEnd(); return; }
  const p = htPos(e);
  if (htLast) htPathLen += Math.hypot(p.x - htLast.x, p.y - htLast.y);
  htLast = p;
  const hue = 130 + Math.sin(htPathLen / 35) * 25;
  htCtx.strokeStyle = `hsla(${hue}, 70%, 48%, 0.92)`;
  htCtx.fillStyle = `hsla(${hue}, 70%, 48%, 0.95)`;
  htCtx.lineWidth = 15;
  htCtx.lineCap = "round";
  htCtx.lineJoin = "round";
  htCtx.lineTo(p.x, p.y);
  htCtx.stroke();
  htCtx.beginPath();
  htCtx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
  htCtx.fill();
  htCtx.beginPath();
  htCtx.moveTo(p.x, p.y);
  if (!htDone.has(htLetter)) {
    const rough = Math.min(95, Math.floor(htPathLen / 8));
    const it = htItem(htLetter);
    if (rough >= 60) $("ht-prompt").textContent = `बहुत अच्छे! ${htLetter} लगभग पूरा! 🌟`;
    else if (rough >= 30) $("ht-prompt").textContent = `शाबाश! ${htLetter} लिखते रहो! ✨`;
    else if (rough >= 10) $("ht-prompt").textContent = `अच्छा शुरू! ${htLetter} लिखते रहो! ✏️`;
  }
}

function htEnd() {
  if (!htTracing) return;
  htTracing = false;
  checkHtCoverage();
}

// reward when the child has drawn over a good part of the letter area
function checkHtCoverage() {
  const dpr = window.devicePixelRatio || 1;
  const img = htCtx.getImageData(0, 0, htCanvas.width, htCanvas.height).data;
  let green = 0, total = 0;
  for (let y = 0; y < htCanvas.height; y += 4) {
    for (let x = 0; x < htCanvas.width; x += 4) {
      total++;
      const i = (y * htCanvas.width + x) * 4;
      // greenish stroke pixels (76,200,90 @ 85% over white)
      if (isGreenStroke(img[i], img[i + 1], img[i + 2])) green++;
    }
  }
  const coverage = green / total;
  const ratio = traceGuideRatio(htCanvas, htCtx, htLetter, "hindi");
  const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));

  if (!htDone.has(htLetter) && htPathLen > 40) {
    const it = htItem(htLetter);
    if (pct >= 60) {
      $("ht-prompt").textContent = `बहुत बढ़िया! ${htLetter} ${pct}% पूरा! 🌟`;
    } else if (pct >= 55) {
      $("ht-prompt").textContent = `शाबाश! ${pct}% हुआ — लिखते रहो! 💪`;
    } else if (pct >= 25) {
      $("ht-prompt").textContent = `अच्छा शुरू! ${pct}% — ${htLetter} लिखते रहो! ✨`;
    } else {
      $("ht-prompt").textContent = `अक्षर ${htLetter} पर लिखो! ${it.word} ${it.emoji}`;
    }
  }

  // Only celebrate when the letter is almost fully traced. No auto-advance.
  if (htPathLen >= 160 && green > 20 && coverage > 0.012 && ratio >= 0.60 && !htDone.has(htLetter)) {
    htDone.add(htLetter);
    sndYay();
    addStar();
    const it = htItem(htLetter);
    burstSparkles(htCanvas.getBoundingClientRect().left + htCanvas.getBoundingClientRect().width / 2, htCanvas.getBoundingClientRect().top + htCanvas.getBoundingClientRect().height / 2, 18);
    htCtx.save();
    const gw = htCanvas.width / (window.devicePixelRatio || 1);
    const gh = htCanvas.height / (window.devicePixelRatio || 1);
    htCtx.font = `bold ${gh * 0.6}px "Noto Sans Devanagari", "Mangal", "Kohinoor Devanagari", sans-serif`;
    htCtx.textAlign = "center"; htCtx.textBaseline = "middle";
    htCtx.strokeStyle = "rgba(255,215,80,0.95)"; htCtx.lineWidth = 6; htCtx.setLineDash([]);
    htCtx.shadowColor = "rgba(255,180,0,0.95)"; htCtx.shadowBlur = 18;
    htCtx.strokeText(htLetter, gw / 2, gh / 2 + gh * 0.08);
    htCtx.restore();
    yayFb("ht-fb", `Wow! You traced ${htLetter}! ${pct}% complete! ${it.word} ${it.emoji} ${pick(PRAISE)}`);
    $("ht-prompt").textContent = `Wow! You traced ${htLetter}! ${pct}% complete! 🎉`;
    speakHindi(`वाह! आपने ${htLetter} लिख दिया!`);
    updateHtLetterRow();
    /* No auto-advance: stay on this letter until the child taps ✅ आगे! */
  } else if (!htDone.has(htLetter) && htPathLen >= 160 && pct > 0 && pct < 60) {
    ohFb("ht-fb", `Almost there! ${pct}% traced — keep going to finish ${htLetter}!`);
    sndPop();
  }
}

function htClear() {
  sndPop();
  htPathLen = 0; htLast = null;
  clearFb("ht-fb");
  const it = htItem(htLetter);
  $("ht-prompt").textContent = `अक्षर ${htLetter} लिखो! ${it.word} ${it.emoji} — पूरा ट्रेस करो!`;
  drawHtLetter();
}

let htHintTimer = null;
function htHint() {
  sndPop();
  if (htHintTimer) clearTimeout(htHintTimer);
  const it = htItem(htLetter);
  speakHindi(`यह अक्षर ${htLetter} है ${it.word}`);
  // flash the guide letter bigger for a moment, without erasing the child's drawing
  const w = htCanvas.width / (window.devicePixelRatio || 1);
  const h = htCanvas.height / (window.devicePixelRatio || 1);
  const shown = htLetter;
  const snap = htCtx.getImageData(0, 0, htCanvas.width, htCanvas.height);
  htCtx.save();
  htCtx.font = `bold ${h * 0.7}px "Noto Sans Devanagari", "Mangal", "Kohinoor Devanagari", sans-serif`;
  htCtx.textAlign = "center";
  htCtx.textBaseline = "middle";
  htCtx.fillStyle = "rgba(255,171,46,0.35)";
  htCtx.fillText(htLetter, w / 2, h / 2 + h * 0.08);
  htCtx.restore();
  htHintTimer = later(() => {
    htHintTimer = null;
    if (mode === "hinditrace" && htLetter === shown) htCtx.putImageData(snap, 0, 0);
  }, 900);
}

function htNextLetter() {
  let next = null;
  for (let k = 1; k <= HINDI_TRACE_SET.length; k++) {
    const cand = HINDI_TRACE_SET[(htIdx + k) % HINDI_TRACE_SET.length];
    if (!htDone.has(cand.L)) { next = cand; break; }
  }
  if (next) {
    sndPop();
    htIdx = HINDI_TRACE_SET.indexOf(next);
    loadHtLetter(next.L);
  } else {
    winGame("You traced all हिंदी अक्षर! 🎊",
      `You earned ${stars} star${stars === 1 ? "" : "s"}! हिंदी writing champion! ✍️`);
  }
}

// wire hindi tracing pointer events once
(function initHindiTracing() {
  const c = $("ht-canvas");
  c.addEventListener("pointerdown", htStart);
  c.addEventListener("pointermove", htMove);
  c.addEventListener("pointerup", htEnd);
  c.addEventListener("pointercancel", htEnd);
})();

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

  // extra = 1..9  →  total = 11..20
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

/* ============================================================
   GAME 20: MATH SPRINT  (Class 1–3: quick +/− within 20/50/100)
   ============================================================ */
const SPRT_ROUNDS = 10;
let sprtRound = 0, sprtAnswer = 0;

function startSprint() {
  ensureAudio(); sndPop();
  mode = "sprint";
  sprtRound = 1;
  nextSprint();
  show("screen-sprint");
}

function nextSprint() {
  locked = false;
  clearFb("sprt-fb");
  $("sprt-round").textContent = `Round ${sprtRound} / ${SPRT_ROUNDS}`;

  // difficulty grows: within 20 → within 50 → within 100
  const max = sprtRound <= 3 ? 20 : sprtRound <= 6 ? 50 : 100;
  const isAdd = Math.random() < 0.6;

  let a, b, answer;
  if (isAdd) {
    a = 1 + ((Math.random() * (max - 2)) | 0);
    b = 1 + ((Math.random() * (max - a)) | 0);
    answer = a + b;
  } else {
    a = 2 + ((Math.random() * (max - 2)) | 0);
    b = 1 + ((Math.random() * (a - 1)) | 0);
    answer = a - b;
  }
  sprtAnswer = answer;

  const slot = $("sprt-hero-slot");
  slot.innerHTML = `<div class="calc-hero">${a} ${isAdd ? "+" : "−"} ${b} = ?</div>`;
  speak(`${a} ${isAdd ? "plus" : "minus"} ${b}. What is it?`);

  renderOptions("sprt-options", nearOptions(answer, max), answerSprint);
}

/* 3 unique answer options near the correct one (0 … max) */
function nearOptions(correct, max, count = 3) {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    const d = correct + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 4) | 0));
    if (d >= 0 && d <= max) set.add(d);
  }
  let f = 0;
  while (set.size < count && f <= max + 5) {
    if (!set.has(f)) set.add(f);
    f += 3;
  }
  return shuffle([...set]);
}

/* Money options must be totals a child could ACTUALLY make from the coins
   shown (multiples of the coin step), so no confusing impossible numbers. */
function coinOptions(total, step, count = 3) {
  const set = new Set([total]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    const d = total + (Math.random() < 0.5 ? -1 : 1) * step * (1 + ((Math.random() * 3) | 0));
    if (d >= step && d % step === 0) set.add(d);
  }
  let k = 1;
  while (set.size < count && k * step <= total + 30) {
    if (!set.has(k * step)) set.add(k * step);
    k++;
  }
  return shuffle([...set]);
}

function answerSprint(num, btn, e) {
  if (locked) return;
  if (num === sprtAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sprt-fb", `${sprtAnswer}! ${pick(PRAISE)}`);
    speak(`${sprtAnswer}. Correct!`);
    later(() => {
      sprtRound++;
      if (sprtRound > SPRT_ROUNDS) {
        winGame("Math Sprint champion! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Quick math star! ⚡`);
      } else nextSprint();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sprt-fb", "Try again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 21: TABLE TIME  (Class 1–3: multiplication as arrays)
   ============================================================ */
const TBL_ROUNDS = 10;
let tblRound = 0, tblAnswer = 0;

function startTables() {
  ensureAudio(); sndPop();
  mode = "tables";
  tblRound = 1;
  nextTables();
  show("screen-tables");
}

function nextTables() {
  locked = false;
  clearFb("tbl-fb");
  $("tbl-round").textContent = `Round ${tblRound} / ${TBL_ROUNDS}`;

  // times tables grow: 2s & 5s first, then 3s, 4s, 10s
  const tables = tblRound <= 3 ? [2, 5] : tblRound <= 6 ? [2, 3, 4, 5] : [2, 3, 4, 5, 10];
  const t = pick(tables);
  // 10s use fewer groups so the array never overflows small phone screens
  const n = t === 10 ? 2 + ((Math.random() * 3) | 0)   // 2 … 4 groups
                     : 2 + ((Math.random() * 5) | 0);  // 2 … 6 groups
  tblAnswer = t * n;
  const kind = pick(OBJECTS);

  $("tbl-prompt").textContent = `${n} groups of ${t} — what is ${t} × ${n}? 👇`;
  speak(`${n} groups of ${t}. What is ${t} times ${n}?`);

  // visual: n rows of t emojis
  const slot = $("tbl-array-slot");
  slot.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "math-array";
  grid.style.gridTemplateColumns = `repeat(${t}, auto)`;
  for (let i = 0; i < t * n; i++) {
    const s = document.createElement("span");
    s.className = "m-emoji";
    s.textContent = kind;
    s.style.animationDelay = (i * 0.03) + "s";
    grid.appendChild(s);
  }
  slot.appendChild(grid);

  renderOptions("tbl-options", nearOptions(tblAnswer, Math.max(20, tblAnswer + 10)), answerTables);
}

function answerTables(num, btn, e) {
  if (locked) return;
  if (num === tblAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("tbl-fb", `${tblAnswer}! ${pick(PRAISE)}`);
    speak(`${tblAnswer}. Yes!`);
    later(() => {
      tblRound++;
      if (tblRound > TBL_ROUNDS) {
        winGame("Tables master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Multiplication champ! ✖️`);
      } else nextTables();
    }, 1400);
  } else {
    sndBoop();
    ohFb("tbl-fb", "Count the groups again! 🔢");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 22: BIG OR SMALL  (Class 1–3: compare 2 & 3 digit numbers)
   ============================================================ */
const CMP_ROUNDS = 10;
let cmpRound = 0, cmpBig = null;

function startCompare() {
  ensureAudio(); sndPop();
  mode = "compare";
  cmpRound = 1;
  nextCompare();
  show("screen-compare");
}

function nextCompare() {
  locked = false;
  clearFb("cmp-fb");
  $("cmp-round").textContent = `Round ${cmpRound} / ${CMP_ROUNDS}`;

  // 2-digit numbers first, then 3-digit
  const is3 = cmpRound > 4;
  const lo = is3 ? 100 : 10, hi = is3 ? 999 : 99;
  let a = lo + ((Math.random() * (hi - lo + 1)) | 0);
  let b = lo + ((Math.random() * (hi - lo + 1)) | 0);
  while (b === a) b = lo + ((Math.random() * (hi - lo + 1)) | 0);

  cmpBig = a > b ? "cmp-a" : "cmp-b";
  $("cmp-a").textContent = a;
  $("cmp-b").textContent = b;
  $("cmp-prompt").textContent = "Which number is BIGGER? Tap it! 👆";
  speak(`Which number is bigger? ${a}, or ${b}?`);
}

$("cmp-a").onclick = (e) => tapCompare("cmp-a", e);
$("cmp-b").onclick = (e) => tapCompare("cmp-b", e);

function tapCompare(side, e) {
  if (locked) return;
  if (side === cmpBig) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("cmp-fb", `${$(side).textContent} is bigger! ${pick(PRAISE)}`);
    $(side).style.filter = "saturate(1.3) brightness(1.1)";
    later(() => { $(side).style.filter = ""; }, 1200);
    later(() => {
      cmpRound++;
      if (cmpRound > CMP_ROUNDS) {
        winGame("Number comparison champ! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Big number boss! 🐘`);
      } else nextCompare();
    }, 1400);
  } else {
    sndBoop();
    ohFb("cmp-fb", "Look at the digits — which is bigger? 👀");
    $(side).classList.add("shake");
    later(() => $(side).classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 23: CLOCK SMART  (Class 1–3: o'clock & half past)
   ============================================================ */
const CLK_ROUNDS = 10;
let clkRound = 0, clkHour = 0, clkMinute = 0;

function startClock() {
  ensureAudio(); sndPop();
  mode = "clock";
  clkRound = 1;
  buildClockFace();
  nextClock();
  show("screen-clock");
}

function buildClockFace() {
  const face = $("clock-face");
  face.querySelectorAll(".clock-num").forEach(n => n.remove());
  for (let h = 1; h <= 12; h++) {
    const n = document.createElement("span");
    n.className = "clock-num";
    n.textContent = h;
    const ang = (h * 30 - 90) * Math.PI / 180;
    n.style.left = (50 + 38 * Math.cos(ang)) + "%";
    n.style.top = (50 + 38 * Math.sin(ang)) + "%";
    face.appendChild(n);
  }
}

function clockText(h, m) {
  return m === 0 ? `${h} o'clock` : `half past ${h}`;
}

function nextClock() {
  locked = false;
  clearFb("clk-fb");
  $("clk-round").textContent = `Round ${clkRound} / ${CLK_ROUNDS}`;

  clkHour = 1 + ((Math.random() * 12) | 0);
  clkMinute = clkRound <= 4 ? 0 : (Math.random() < 0.5 ? 0 : 30); // first 4 rounds: o'clock only

  // move the hands — snap instantly (no spring-back from the old time),
  // then re-enable the smooth transition for the next round
  const minAng = clkMinute * 6;
  const hrAng = (clkHour % 12) * 30 + clkMinute * 0.5;
  const minEl = $("clock-minute"), hrEl = $("clock-hour");
  minEl.style.transition = "none";
  hrEl.style.transition = "none";
  minEl.style.transform = `rotate(${minAng}deg)`;
  hrEl.style.transform = `rotate(${hrAng}deg)`;
  void minEl.offsetWidth; /* force reflow so the snap applies */
  minEl.style.transition = "";
  hrEl.style.transition = "";

  $("clk-prompt").textContent = "What time does the clock show? 👇";
  speak(`What time is it?`);

  // options: correct + 2 nearby wrong times
  const wrong = new Set();
  let guard = 0;
  while (wrong.size < 2 && guard++ < 60) {
    const wh = 1 + ((Math.random() * 12) | 0);
    const wm = Math.random() < 0.5 ? 0 : 30;
    const txt = clockText(wh, wm);
    if (txt !== clockText(clkHour, clkMinute)) wrong.add(txt);
  }
  const opts = shuffle([clockText(clkHour, clkMinute), ...wrong]);
  renderOptions("clk-options", opts, answerClock, clkOpt);
}

function clkOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt clock-opt";
  b.textContent = v;
  return b;
}

function answerClock(v, btn, e) {
  if (locked) return;
  if (v === clockText(clkHour, clkMinute)) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("clk-fb", `${v}! ${pick(PRAISE)}`);
    speak(`Yes! ${v}`);
    later(() => {
      clkRound++;
      if (clkRound > CLK_ROUNDS) {
        winGame("Time expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Clock master! 🕐`);
      } else nextClock();
    }, 1400);
  } else {
    sndBoop();
    ohFb("clk-fb", "Look at the short hand for the hour! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 24: MONEY MONEY  (Class 1–3: count Indian coins)
   ============================================================ */
const MNY_ROUNDS = 10;
let mnyRound = 0, mnyTotal = 0;
const COINS = [1, 2, 5, 10];

function startMoney() {
  ensureAudio(); sndPop();
  mode = "money";
  mnyRound = 1;
  nextMoney();
  show("screen-money");
}

function nextMoney() {
  locked = false;
  clearFb("mny-fb");
  $("mny-round").textContent = `Round ${mnyRound} / ${MNY_ROUNDS}`;
  $("mny-total").textContent = "";

  // 3–6 coins; later rounds may include bigger coins
  const pool = mnyRound <= 4 ? [1, 2, 5] : COINS;
  const count = 3 + ((Math.random() * 4) | 0);
  const coins = [];
  for (let i = 0; i < count; i++) coins.push(pick(pool));
  mnyTotal = coins.reduce((s, c) => s + c, 0);

  const row = $("mny-coins");
  row.innerHTML = "";
  coins.forEach((c, i) => {
    const el = document.createElement("div");
    el.className = "coin" + (c >= 10 ? " silver" : "");
    el.textContent = `₹${c}`;
    el.style.animationDelay = (i * 0.08) + "s";
    row.appendChild(el);
  });

  $("mny-prompt").textContent = "How much money is this? Count the coins! 👇";
  speak("How much money is this? Count the coins.");

  renderOptions("mny-options", coinOptions(mnyTotal, 1), answerMoney);
}

function answerMoney(num, btn, e) {
  if (locked) return;
  if (num === mnyTotal) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("mny-fb", `₹${mnyTotal}! ${pick(PRAISE)}`);
    speak(`Yes! ${mnyTotal} rupees.`);
    $("mny-total").textContent = `Total = ₹${mnyTotal} 💰`;
    later(() => {
      mnyRound++;
      if (mnyRound > MNY_ROUNDS) {
        winGame("Money smart! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Rupee expert! 🪙`);
      } else nextMoney();
    }, 1600);
  } else {
    sndBoop();
    ohFb("mny-fb", "Count one by one: 1, 2, 5… 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 25: WORD BUILDER  (Class 1–3: spell the word)
   ============================================================ */
const SPL_WORDS = [
  ["🏫","SCHOOL"],["🌳","GARDEN"],["🐒","MONKEY"],["🌸","FLOWER"],["🪟","WINDOW"],
  ["✏️","PENCIL"],["🍌","BANANA"],["🍊","ORANGE"],["👨‍👩‍👧","FAMILY"],["💧","WATER"],
  ["🌈","RAINBOW"],["🎉","PARTY"],["👸","PRINCESS"],["🚀","ROCKET"],
];
const SPL_ROUNDS = 10;
let splRound = 0, splWord = "", splTyped = [];   // splTyped: [{L, tile}]

function startSpell() {
  ensureAudio(); sndPop();
  mode = "spell";
  splRound = 1;
  nextSpell();
  show("screen-spell");
}

function nextSpell() {
  locked = false;
  splTyped = [];
  clearFb("spl-fb");
  $("spl-round").textContent = `Round ${splRound} / ${SPL_ROUNDS}`;

  const [emoji, word] = pick(SPL_WORDS);
  splWord = word;

  $("spl-word").innerHTML =
    `<span class="w-emoji">${emoji}</span><span class="w-text">${word}</span>`;
  $("spl-prompt").textContent = `Spell "${word.toLowerCase()}"! Tap the letters in order. 👇`;
  speak(`Spell the word ${word.toLowerCase()}`);

  // empty slots — one per letter
  const slots = $("spl-slots");
  slots.innerHTML = "";
  for (let i = 0; i < word.length; i++) {
    const s = document.createElement("div");
    s.className = "wb-slot";
    s.onclick = () => splUndo();
    slots.appendChild(s);
  }

  // shuffled letter tiles (never the correct order)
  let letters = shuffle(word.split(""));
  let guard = 0;
  while (letters.join("") === word && guard++ < 40) letters = shuffle(word.split(""));
  const tiles = $("spl-tiles");
  tiles.innerHTML = "";
  letters.forEach((L, i) => {
    const t = document.createElement("button");
    t.className = "wb-tile";
    t.textContent = L;
    t.dataset.letter = L;
    t.style.animationDelay = (i * 0.05) + "s";
    t.onclick = () => splPick(t);
    tiles.appendChild(t);
  });
}

function splPick(tile) {
  if (locked || tile.classList.contains("used")) return;
  if (splTyped.length >= splWord.length) return;
  sndStep(splTyped.length);
  tile.classList.add("used");
  const L = tile.dataset.letter;
  splTyped.push({ L, tile });
  const slot = $("spl-slots").children[splTyped.length - 1];
  slot.textContent = L;
  slot.classList.add("filled");
  if (splTyped.length === splWord.length) checkSpell();
}

/* tap a filled slot to take the last letter back (frees its exact tile) */
function splUndo() {
  if (locked || !splTyped.length) return;
  sndPop();
  const last = splTyped.pop();
  last.tile.classList.remove("used");
  const slot = $("spl-slots").children[splTyped.length];
  slot.textContent = "";
  slot.classList.remove("filled");
}

function splReset() {
  if (locked) return;
  sndPop();
  splTyped.forEach(({ tile }) => tile.classList.remove("used"));
  splTyped = [];
  document.querySelectorAll("#spl-slots .wb-slot").forEach(s => {
    s.textContent = "";
    s.classList.remove("filled");
  });
  clearFb("spl-fb");
}

function checkSpell() {
  const typed = splTyped.map(t => t.L).join("");
  if (typed === splWord) {
    locked = true;
    sndYay();
    addStar();
    yayFb("spl-fb", `${splWord}! ${pick(PRAISE)}`);
    speak(`${splWord.toLowerCase()}. Well done!`);
    later(() => {
      splRound++;
      if (splRound > SPL_ROUNDS) {
        winGame("Word builder superstar! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Spelling champion! 🔡`);
      } else nextSpell();
    }, 1500);
  } else {
    sndBoop();
    /* Don't wipe the board — let the child fix it: tap a letter box to
       take a letter back, or press Clear to start over. */
    ohFb("spl-fb", "Almost! Tap a letter box to take it back, or press Clear 🧽");
    document.querySelectorAll("#spl-slots .wb-slot").forEach(s => {
      s.classList.add("shake");
      later(() => s.classList.remove("shake"), 450);
    });
  }
}

/* ============================================================
   GAME 26: NUMBER NEIGHBORS  (before / after / between)
   ============================================================ */
const NB_ROUNDS = 10;
let nbRound = 0, nbAnswer = 0, nbKind = "";

function startNeighbors() {
  ensureAudio(); sndPop();
  mode = "neighbors";
  nbRound = 1;
  nextNeighbors();
  show("screen-neighbors");
}

function nextNeighbors() {
  locked = false;
  clearFb("nb-fb");
  $("nb-round").textContent = `Round ${nbRound} / ${NB_ROUNDS}`;

  // range grows: 1–10 first, then 1–50, then 1–100
  const max = nbRound <= 4 ? 10 : nbRound <= 7 ? 50 : 100;
  const kinds = ["before", "after", "between"];
  nbKind = pick(kinds);
  // keep "between" answers inside 1…max
  const n = 2 + ((Math.random() * (max - 2)) | 0);   // 2 … max-1

  const slot = $("nb-hero-slot");
  if (nbKind === "before") {
    nbAnswer = n - 1;
    slot.innerHTML = `<div class="calc-hero">? , ${n}</div>`;
    $("nb-prompt").textContent = "Which number comes BEFORE this one? 👇";
    speak(`Which number comes before ${n}?`);
  } else if (nbKind === "after") {
    nbAnswer = n + 1;
    slot.innerHTML = `<div class="calc-hero">${n} , ?</div>`;
    $("nb-prompt").textContent = "Which number comes AFTER this one? 👇";
    speak(`Which number comes after ${n}?`);
  } else {
    nbAnswer = n;
    slot.innerHTML = `<div class="calc-hero">${n - 1} , ? , ${n + 1}</div>`;
    $("nb-prompt").textContent = "Which number is BETWEEN these two? 👇";
    speak(`Which number is between ${n - 1} and ${n + 1}?`);
  }

  renderOptions("nb-options", nearOptions(nbAnswer, Math.max(10, nbAnswer + 10)), answerNeighbors);
}

function answerNeighbors(num, btn, e) {
  if (locked) return;
  if (num === nbAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("nb-fb", `${nbAnswer}! ${pick(PRAISE)}`);
    speak(`${nbAnswer}. Yes!`);
    later(() => {
      nbRound++;
      if (nbRound > NB_ROUNDS) {
        winGame("Neighbor expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Number street champion! 🏠`);
      } else nextNeighbors();
    }, 1400);
  } else {
    sndBoop();
    ohFb("nb-fb", "Count on your fingers! 1, 2, 3… 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 27: EVEN OR ODD
   ============================================================ */
const EO_ROUNDS = 10;
let eoRound = 0, eoNum = 0;

function startEvenOdd() {
  ensureAudio(); sndPop();
  mode = "evenodd";
  eoRound = 1;
  $("eo-even-btn").onclick = (e) => tapEvenOdd("even", e);
  $("eo-odd-btn").onclick = (e) => tapEvenOdd("odd", e);
  nextEvenOdd();
  show("screen-evenodd");
}

function nextEvenOdd() {
  locked = false;
  clearFb("eo-fb");
  $("eo-round").textContent = `Round ${eoRound} / ${EO_ROUNDS}`;

  // small numbers first, then up to 50, then up to 100
  const max = eoRound <= 4 ? 20 : eoRound <= 7 ? 50 : 100;
  eoNum = 1 + ((Math.random() * max) | 0);

  const slot = $("eo-hero-slot");
  slot.innerHTML = `<div class="calc-hero">${eoNum}</div>`;
  $("eo-prompt").textContent = "Is this number EVEN or ODD? 👇";
  speak(`Is ${eoNum} even or odd?`);
}

function tapEvenOdd(guess, e) {
  if (locked) return;
  const correct = eoNum % 2 === 0 ? "even" : "odd";
  const btn = guess === "even" ? $("eo-even-btn") : $("eo-odd-btn");
  if (guess === correct) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("eo-fb", `${eoNum} is ${correct === "even" ? "EVEN" : "ODD"}! ${pick(PRAISE)}`);
    speak(`${eoNum} is ${correct}. Yes!`);
    later(() => {
      eoRound++;
      if (eoRound > EO_ROUNDS) {
        winGame("Even–odd expert! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Sorting superstar! ⚖️`);
      } else nextEvenOdd();
    }, 1400);
  } else {
    sndBoop();
    ohFb("eo-fb", "Can you pair it up? Try again! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 28: SKIP COUNTING  (count by 2s, 5s, 10s)
   ============================================================ */
const SK_ROUNDS = 10;
let skRound = 0, skAnswer = 0, skStep = 2;

function startSkip() {
  ensureAudio(); sndPop();
  mode = "skip";
  skRound = 1;
  nextSkip();
  show("screen-skip");
}

function nextSkip() {
  locked = false;
  clearFb("sk-fb");
  $("sk-round").textContent = `Round ${skRound} / ${SK_ROUNDS}`;

  // steps grow: 2s and 10s first, then 5s join
  const steps = skRound <= 4 ? [2, 10] : skRound <= 7 ? [2, 5, 10] : [2, 3, 4, 5, 10];
  skStep = pick(steps);
  const start = skStep * (1 + ((Math.random() * 3) | 0));   // skStep × 1…3
  const len = 5;
  const seq = [];
  for (let i = 0; i < len; i++) seq.push(start + i * skStep);
  // hide one middle number (never the first or last)
  const hideAt = 1 + ((Math.random() * (len - 2)) | 0);
  skAnswer = seq[hideAt];

  const row = $("sk-row");
  row.innerHTML = "";
  seq.forEach((v, i) => {
    const c = document.createElement("div");
    c.className = "chip" + (i === hideAt ? " gone" : "");
    c.textContent = i === hideAt ? "?" : v;
    c.style.animationDelay = (i * 0.07) + "s";
    row.appendChild(c);
  });

  $("sk-prompt").textContent = `Count by ${skStep}s! What is the hidden number? 👇`;
  speak(`Count by ${skStep}s. What is the hidden number?`);

  renderOptions("sk-options", nearOptions(skAnswer, skAnswer + skStep * 3 + 5), answerSkip);
}

function answerSkip(num, btn, e) {
  if (locked) return;
  if (num === skAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("sk-fb", `${skAnswer}! ${pick(PRAISE)}`);
    speak(`${skAnswer}. Well done!`);
    later(() => {
      skRound++;
      if (skRound > SK_ROUNDS) {
        winGame("Skip counting star! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Jumping number champ! 🐸`);
      } else nextSkip();
    }, 1400);
  } else {
    sndBoop();
    ohFb("sk-fb", `Jump by ${skStep}s again! 🔢`);
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 29: NUMBER BONDS  (part + ? = whole)
   ============================================================ */
const BD_ROUNDS = 10;
let bdRound = 0, bdWhole = 0, bdMissingSide = "bd-left", bdMissing = 0;

function startBonds() {
  ensureAudio(); sndPop();
  mode = "bonds";
  bdRound = 1;
  nextBonds();
  show("screen-bonds");
}

function nextBonds() {
  locked = false;
  clearFb("bd-fb");
  $("bd-round").textContent = `Round ${bdRound} / ${BD_ROUNDS}`;

  // wholes grow: up to 10 first, then up to 20
  const maxWhole = bdRound <= 5 ? 10 : 20;
  bdWhole = 2 + ((Math.random() * (maxWhole - 1)) | 0);   // 2 … maxWhole
  const known = 1 + ((Math.random() * (bdWhole - 1)) | 0); // 1 … whole-1
  bdMissing = bdWhole - known;

  // which side is hidden?
  bdMissingSide = Math.random() < 0.5 ? "bd-left" : "bd-right";
  const kind = pick(OBJECTS);
  const left = $("bd-left"), right = $("bd-right");
  left.innerHTML = ""; right.innerHTML = "";

  const showSide = bdMissingSide === "bd-left" ? right : left;
  const hideSide = bdMissingSide === "bd-left" ? left : right;
  fillGroup(showSide, known, kind);
  // hidden side shows a big "?" placeholder
  const q = document.createElement("span");
  q.className = "obj";
  q.textContent = "❓";
  hideSide.appendChild(q);

  const box = $("bd-box");
  box.textContent = bdWhole;
  box.classList.add("filled");

  if (bdMissingSide === "bd-left") {
    $("bd-prompt").textContent = `❓ + ${known} = ${bdWhole}. Which part is missing? 👇`;
    speak(`What plus ${known} makes ${bdWhole}?`);
  } else {
    $("bd-prompt").textContent = `${known} + ❓ = ${bdWhole}. Which part is missing? 👇`;
    speak(`${known} plus what makes ${bdWhole}?`);
  }

  renderOptions("bd-options", nearOptions(bdMissing, Math.max(10, bdWhole)), answerBonds);
}

function answerBonds(num, btn, e) {
  if (locked) return;
  if (num === bdMissing) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("bd-fb", pick(PRAISE));
    // reveal the missing part with real objects
    const hideSide = $(bdMissingSide);
    hideSide.innerHTML = "";
    fillGroup(hideSide, bdMissing, pick(OBJECTS));
    later(() => {
      bdRound++;
      if (bdRound > BD_ROUNDS) {
        winGame("Bond master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Parts and wholes champion! 🧩`);
      } else nextBonds();
    }, 1600);
  } else {
    sndBoop();
    ohFb("bd-fb", "Count the visible part, then think! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 30: PLACE VALUE  (tens & ones)
   ============================================================ */
const PV_ROUNDS = 10;
let pvRound = 0, pvAnswer = 0;

function startPlace() {
  ensureAudio(); sndPop();
  mode = "place";
  pvRound = 1;
  nextPlace();
  show("screen-place");
}

function nextPlace() {
  locked = false;
  clearFb("pv-fb");
  $("pv-round").textContent = `Round ${pvRound} / ${PV_ROUNDS}`;

  // 1–9 tens & ones first, then up to 99
  const maxTens = pvRound <= 5 ? 5 : 9;
  const tens = 1 + ((Math.random() * maxTens) | 0);
  const ones = (Math.random() * 10) | 0;
  pvAnswer = tens * 10 + ones;

  const row = $("pv-row");
  row.innerHTML = "";

  // tens column: one stick per ten
  const tCol = document.createElement("div");
  tCol.className = "pv-col tens-col";
  tCol.innerHTML = `<h3>TENS (${tens})</h3>`;
  for (let i = 0; i < tens; i++) {
    const s = document.createElement("div");
    s.className = "pv-stick";
    s.innerHTML = '<span class="bar"></span>';
    s.style.animationDelay = (i * 0.05) + "s";
    tCol.appendChild(s);
  }
  row.appendChild(tCol);

  const eq = document.createElement("div");
  eq.className = "pv-eq";
  eq.textContent = "+";
  row.appendChild(eq);

  // ones column: one cube per one
  const oCol = document.createElement("div");
  oCol.className = "pv-col ones-col";
  oCol.innerHTML = `<h3>ONES (${ones})</h3>`;
  for (let i = 0; i < ones; i++) {
    const s = document.createElement("div");
    s.className = "pv-stick";
    s.innerHTML = '<span class="cube"></span>';
    s.style.animationDelay = ((tens + i) * 0.05) + "s";
    oCol.appendChild(s);
  }
  row.appendChild(oCol);

  $("pv-prompt").textContent = "Count the tens and ones. Which number is it? 👇";
  speak(`${tens} tens and ${ones} ones. Which number is it?`);

  // options: correct + digit-swapped + near numbers
  const set = new Set([pvAnswer]);
  const swapped = ones * 10 + tens;
  if (swapped >= 10 && swapped !== pvAnswer) set.add(swapped);
  let guard = 0;
  while (set.size < 3 && guard++ < 100) {
    const d = pvAnswer + (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 9) | 0));
    if (d >= 10 && d <= 99) set.add(d);
  }
  let f = 11;
  while (set.size < 3 && f <= 99) { if (!set.has(f)) set.add(f); f += 7; }
  renderOptions("pv-options", shuffle([...set]), answerPlace);
}

function answerPlace(num, btn, e) {
  if (locked) return;
  if (num === pvAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("pv-fb", `${pvAnswer}! ${pick(PRAISE)}`);
    speak(`${pvAnswer}. Correct!`);
    later(() => {
      pvRound++;
      if (pvRound > PV_ROUNDS) {
        winGame("Place value pro! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Tens and ones master! 🏗️`);
      } else nextPlace();
    }, 1400);
  } else {
    sndBoop();
    ohFb("pv-fb", "Count the blue sticks (tens) first, then the pink cubes! 👀");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 31: RHYME TIME  (which word rhymes?)
   ============================================================ */
const RT_ROUNDS = 10;
let rtRound = 0, rtPair = null, rtAnswer = null;

function startRhymes() {
  ensureAudio(); sndPop();
  mode = "rhymes";
  rtRound = 1;
  nextRhyme();
  show("screen-rhymes");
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
  if (locked) return;
  if (word === rtAnswer[1]) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("rt-fb", `${rtPair[1]} and ${rtPair[3]} rhyme! 🎵 ${pick(PRAISE)}`);
    speak(`${rtPair[1]} and ${rtPair[3]} rhyme! Great job!`);
    btn.style.transform = "scale(1.12)";
    later(() => {
      rtRound++;
      if (rtRound > RT_ROUNDS) {
        winGame("Rhyme master! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Rhyming champion! 🎵`);
      } else nextRhyme();
    }, 1500);
  } else {
    sndBoop();
    ohFb("rt-fb", "Say both words out loud — do they sound the same? 😊");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   GAME 32: MISSING LETTER  (finish the word!)
   ============================================================ */
const FL_ROUNDS = 10;
let flRound = 0, flWord = null, flHidden = 0, flAnswer = "";

function startFillIn() {
  ensureAudio(); sndPop();
  mode = "fillin";
  flRound = 1;
  nextFillIn();
  show("screen-fillin");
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
  if (locked) return;
  if (letter === flAnswer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("fl-fb", `${flWord[1]}! ${flAnswer} was missing! ${pick(PRAISE)}`);
    speak(`${flWord[1]}. Well done!`);
    document.querySelectorAll("#fl-row .fill-chip.gone").forEach(c => {
      c.classList.remove("gone");
      c.style.animation = "pop-in 0.4s ease";
    });
    later(() => {
      flRound++;
      if (flRound > FL_ROUNDS) {
        winGame("Word detective! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Missing letter master! 🧩`);
      } else nextFillIn();
    }, 1400);
  } else {
    sndBoop();
    ohFb("fl-fb", "Look at the picture and say the word slowly! 😊");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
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
      winGame("You know your ABCs! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Alphabet conductor! 🚂`);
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
  ensureAudio(); sndPop();
  mode = "vowels";
  vpRound = 1;
  nextVowels();
  show("screen-vowels");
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
          winGame("Vowel popper! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! A E I O U champion! 🎈`);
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
  ensureAudio(); sndPop();
  mode = "hunt";
  lhRound = 1;
  nextLetterHunt(); show("screen-hunt");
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
          winGame("Letter detective! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Hidden letter hunter! 🔍`);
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
  ensureAudio(); sndPop();
  mode = "case";
  csMatchRound = 1;
  nextCase();
  show("screen-case");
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
  if (locked) return;
  const answer = csHeroUpper ? csLetter.toLowerCase() : csLetter;
  if (letter === answer) {
    locked = true;
    sndYay();
    addStar(e);
    yayFb("case-fb", `${csLetter} and ${answer} match! ${pick(PRAISE)}`);
    speak(`${csLetter}! Yes, they match!`);
    later(() => {
      csMatchRound++;
      if (csMatchRound > CS_ROUNDS) {
        winGame("Case match champion! 🎊", `You earned ${stars} star${stars === 1 ? "" : "s"}! Big and small expert! 🔠`);
      } else nextCase();
    }, 1400);
  } else {
    sndBoop();
    ohFb("case-fb", "That one doesn't match. Look for the same letter! 😊");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   CERTIFICATE  (unlocks at 50 stars — printable)
   ============================================================ */
const CERT_STAR_GOAL = 50;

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
      `You have ⭐ ${stars} so far. You've completed ${gamesWon.size} game${gamesWon.size === 1 ? "" : "s"}. Keep playing! 💪`;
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

/* ============================================================
   NEW COLOR GAMES (9 games) + SHAPES & FUN (5) + BIG KIDS (4)
   ============================================================ */



/* ============================================================
   SHAPES & FUN GAMES (5 games)
   ============================================================ */
const SHAPE_NAMES = ["square","rectangle","triangle","circle"];
const SHAPE_EMOJIS = {"square":"⬜","rectangle":"▭","triangle":"🔺","circle":"⭕"};

/* ---- SHAPE GAME 1: Shape Builder ---- */
let sbRound = 0, sbAnswer = null;
function startShapeBuilder() { ensureAudio(); sndPop(); mode = "shapebuild"; sbRound = 1; nextShapeBuilder(); show("screen-shapebuild"); }
function nextShapeBuilder() {
  locked = false; clearFb("sb-fb");
  $("sb-round").textContent = `Round ${sbRound} / 10`;
  const shapes = SHAPE_NAMES;
  sbAnswer = pick(shapes);
  /* Show the target as a pale outline to build: the right piece fills it in.
     shapeDiv keeps the shape's true border-radius / clip-path; animation
     must be off, because .shape's infinite blob-wobble animation overrides
     the inline border-radius and turns a Square into a wobbly blob. */
  const entry = shapeEntry(sbAnswer);
  const stage = $("sb-stage");
  stage.innerHTML = "";
  const frame = document.createElement("div");
  frame.style.cssText = "border:3px dashed #999;border-radius:12px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px;";
  const outline = shapeDiv(sbAnswer, entry[2] + "55");
  outline.id = "sb-outline";
  outline.style.animation = "none";
  const cap = document.createElement("div");
  cap.style.cssText = "font-size:18px;font-weight:bold;";
  cap.textContent = `🔧 Build a ${sbAnswer}!`;
  frame.append(outline, cap);
  stage.appendChild(frame);
  renderOptions("sb-options", shuffle([sbAnswer, ...shuffle(shapes.filter(s=>s!==sbAnswer)).slice(0,2)]), answerShapeBuilder, sbOpt);
  speak(`Build a ${sbAnswer}`);
}
/* Shape Builder options are real shape pieces (like the outline), not
   text glyphs — the caption already names the target, so text options
   only tested reading, not shape recognition. */
function sbOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(shapeDiv(v));
  return b;
}
function shapeBuilderOpt(v, i) { const b = document.createElement("button"); b.className = "opt letter"; b.textContent = SHAPE_EMOJIS[v] + " " + v; return b; }
function answerShapeBuilder(name, btn, e) {
  if (locked) return;
  if (name === sbAnswer) { locked = true; sndYay(); addStar(e); yayFb("sb-fb", "Built it! 🔧"); speak(name + " built!");
    const outline = $("sb-outline");
    if (outline) outline.style.background = shapeEntry(name)[2];
    later(() => { sbRound++; sbRound > 10 ? winGame("Builder Pro! 🔧", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeBuilder(); }, 1400); }
  else { sndBoop(); ohFb("sb-fb", "Wrong shape!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 2: Symmetry Match ---- */
let symRound = 0, symAnswer = null;
const SYM_SHAPES = ["Circle", "Square", "Rectangle"];
/* A shape shown as just its left or right half, so the child sees a real
   half and must pick the matching half to complete it. The full shape is
   rendered by shapeDiv (keeping its own border-radius / clip-path, e.g. a
   triangle or a wide rectangle) and a wrapper clips it to one half.
   Setting clip-path directly on the shape used to REPLACE its geometry,
   so every clipped shape (Square vs Rectangle, Triangle, Star, ...) came
   out as a plain rectangle and only its colour told them apart. */
function halfShapeDiv(name, half) {
  const wrap = document.createElement("div");
  wrap.className = "shape-half";
  wrap.style.clipPath = half === "left"
    ? "polygon(0 0, 50% 0, 50% 100%, 0 100%)"
    : "polygon(50% 0, 100% 0, 100% 100%, 50% 100%)";
  wrap.appendChild(shapeDiv(name));
  return wrap;
}
function startSymmetry() { ensureAudio(); sndPop(); mode = "symmetry"; symRound = 1; nextSymmetry(); show("screen-symmetry"); }
function nextSymmetry() {
  locked = false; clearFb("sym-fb");
  $("sym-round").textContent = `Round ${symRound} / 10`;
  symAnswer = pick(SYM_SHAPES);
  const stage = $("sym-stage");
  stage.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;gap:24px;align-items:center;justify-content:center;";
  const left = halfShapeDiv(symAnswer, "left");
  left.style.width = left.style.height = "clamp(70px,16vw,110px)";
  const mirror = document.createElement("div");
  mirror.textContent = "🪞"; mirror.style.fontSize = "30px";
  const q = document.createElement("div");
  q.style.cssText = "width:clamp(70px,16vw,110px);height:clamp(70px,16vw,110px);border:3px dashed #999;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:30px;";
  q.textContent = "?";
  wrap.append(left, mirror, q);
  stage.appendChild(wrap);
  renderOptions("sym-options", shuffle([symAnswer, ...shuffle(SYM_SHAPES.filter(s => s !== symAnswer))]), answerSymmetry, symOpt);
  speak("Which half completes the shape?");
}
function symOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(halfShapeDiv(v, "right"));
  return b;
}
function answerSymmetry(name, btn, e) {
  if (locked) return;
  if (name === symAnswer) { locked = true; sndYay(); addStar(e); yayFb("sym-fb", "Symmetric! 🪞"); speak("Perfect match!");
    later(() => { symRound++; symRound > 10 ? winGame("Symmetry Star! 🪞", `You earned ${stars} star${stars===1?'s':''}!`) : nextSymmetry(); }, 1400); }
  else { sndBoop(); ohFb("sym-fb", "Not a match!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 3: Shape Memory ---- */
let shmRound = 0, shmFirst = null, shmPairs = 0, shmBusy = false;
const SHM_PAIRS = 3;
function startShapeMemory() { ensureAudio(); sndPop(); mode = "shapememory"; shmRound = 1; nextShapeMemory(); show("screen-shapemem"); }
function nextShapeMemory() {
  locked = false; shmBusy = false; shmFirst = null; shmPairs = 0;
  clearFb("shm-fb");
  $("shm-round").textContent = `Round ${shmRound} / 10`;
  /* Pick SHM_PAIRS distinct shapes and duplicate each one, so every card
     has exactly one match. (Slicing a doubled list left singletons.) */
  const picked = shuffle(SHAPE_NAMES.slice()).slice(0, SHM_PAIRS);
  const shuffled = shuffle([...picked, ...picked]);
  /* 1fr tracks sized by the card, not a fixed 60px: .opt cards are
     clamp(72px, 17vw, 128px) wide, so fixed 60px columns made each card
     overflow and paint over the next one. */
  $("shm-grid").innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;justify-content:center;max-width:360px;width:100%;margin:0 auto;">
    ${shuffled.map(s => `<button type="button" class="opt letter shm-card" data-shape="${s}" onclick="shmTap(this)">❓</button>`).join("")}
  </div>`;
  speak("Find matching shape pairs!");
}
function shmTap(btn) {
  if (locked || shmBusy || btn.disabled || btn === shmFirst) return;
  sndFlip();
  btn.textContent = SHAPE_EMOJIS[btn.dataset.shape];
  if (!shmFirst) { shmFirst = btn; return; }
  const first = shmFirst;
  shmFirst = null;
  shmBusy = true;
  if (first.dataset.shape === btn.dataset.shape) {
    sndYay();
    first.disabled = true; btn.disabled = true;
    first.style.opacity = btn.style.opacity = "0.5";
    shmPairs++;
    addStar();
    yayFb("shm-fb", "Match! 🎉");
    shmBusy = false;
    if (shmPairs >= SHM_PAIRS) {
      locked = true;
      later(() => { shmRound++; shmRound > 10 ? winGame("Memory Master! 🔷", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeMemory(); }, 1400);
    }
  } else {
    ohFb("shm-fb", "Not a match! Try again!");
    later(() => {
      first.textContent = "❓"; btn.textContent = "❓";
      shmBusy = false;
    }, 800);
  }
}

/* ---- SHAPE GAME 4: Build Pattern ---- */
let bldRound = 0, bldAnswer = null;
function startBuildPattern() { ensureAudio(); sndPop(); mode = "buildpattern"; bldRound = 1; nextBuildPattern(); show("screen-buildpat"); }
function nextBuildPattern() {
  locked = false; clearFb("bld-fb");
  $("bld-round").textContent = `Round ${bldRound} / 10`;
  const s1 = pick(SHAPE_NAMES), s2 = pick(SHAPE_NAMES.filter(s => s !== s1));
  /* Row is s1, s2, s1, s2, s1, ? — the next shape in an ABAB pattern is s2. */
  bldAnswer = s2;
  const seq = [s1, s2, s1, s2, s1];
  $("bld-row").innerHTML = `<div style="display:flex;gap:8px;justify-content:center;">${seq.map(s => `<span style="font-size:30px;">${SHAPE_EMOJIS[s]}</span>`).join("")}<span style="font-size:30px;">❓</span></div>`;
  /* 3 distinct options: the answer plus 2 other shapes. (Passing
     [bldAnswer, s2] offered the same correct shape twice, so every
     tap won and there was never a wrong choice.) */
  const distractors = shuffle(SHAPE_NAMES.filter(s => s !== bldAnswer)).slice(0, 2);
  renderOptions("bld-options", shuffle([bldAnswer, ...distractors]), answerBuildPattern, shapeBuilderOpt);
  speak("What comes next in the pattern?");
}
function answerBuildPattern(name, btn, e) {
  if (locked) return;
  if (name === bldAnswer) { locked = true; sndYay(); addStar(e); yayFb("bld-fb", "Pattern found! 🔺"); speak("Yes!");
    later(() => { bldRound++; bldRound > 10 ? winGame("Pattern Master! 🔺", `You earned ${stars} star${stars===1?'s':''}!`) : nextBuildPattern(); }, 1400); }
  else { sndBoop(); ohFb("bld-fb", "Check the pattern!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 5: Shape Sort ---- */
let ssRound = 0, ssTarget = null, ssFound = 0, ssTotal = 0;
function startShapeSort() { ensureAudio(); sndPop(); mode = "shapesort"; ssRound = 1; nextShapeSort(); show("screen-shapesort"); }
function nextShapeSort() {
  locked = false; clearFb("ss-fb");
  $("ss-round").textContent = `Round ${ssRound} / 10`;
  /* Three tiles of the target shape mixed with three other shapes.
     Tapping a target tile sorts it into the box; the round ends once
     every target tile has been sorted. */
  ssTarget = pick(SHAPES);
  $("ss-prompt").textContent = `Tap all the ${ssTarget[0]} shapes to sort them! 📦`;
  const others = shuffle(SHAPES.filter(s => s[0] !== ssTarget[0])).slice(0, 3);
  const tiles = shuffle([ssTarget, ssTarget, ssTarget, ...others]);
  ssTotal = 3; ssFound = 0;
  const area = $("ss-area");
  area.innerHTML = "";
  tiles.forEach(entry => {
    const btn = document.createElement("button");
    btn.className = "shape-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", entry[0]);
    btn.appendChild(shapeDiv(entry[0]));
    btn.onclick = (e) => onSortTile(btn, entry, e);
    area.appendChild(btn);
  });
  const opts = $("ss-options");
  opts.innerHTML = "";
  const bin = document.createElement("div");
  bin.className = "sort-bin";
  bin.id = "ss-bin";
  bin.style.background = ssTarget[2];
  bin.textContent = `📦 ${ssTarget[0]} box`;
  opts.appendChild(bin);
  speak(`Sort all the ${ssTarget[0]} shapes into the box!`);
}
function onSortTile(btn, entry, e) {
  if (locked || btn.disabled) return;
  if (entry[0] === ssTarget[0]) {
    sndYay(); addStar(e);
    btn.disabled = true; btn.style.opacity = "0.4";
    ssFound++;
    const bin = $("ss-bin");
    if (bin) bin.textContent = `📦 ${ssTarget[0]} box ` + "✓".repeat(ssFound);
    yayFb("ss-fb", `Sorted ${ssFound} of ${ssTotal}! 📦`);
    if (ssFound >= ssTotal) {
      locked = true;
      later(() => { ssRound++; ssRound > 10 ? winGame("Shape Sorter! 📦", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeSort(); }, 1400); }
  } else {
    sndBoop(); ohFb("ss-fb", "Not a " + ssTarget[0] + "!"); btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   BIG KIDS GAMES (4 games)
   ============================================================ */

/* ---- BIG KIDS GAME 1: Fraction Fun ---- */
let frRound = 0, frAnswer = null, frOrder = [];
const FRAC_QUIZ = [
  {shaded:1,total:2,fraction:"1/2",display:"½"},
  {shaded:1,total:4,fraction:"1/4",display:"¼"},
  {shaded:3,total:4,fraction:"3/4",display:"¾"},
  {shaded:1,total:3,fraction:"1/3",display:"⅓"},
  {shaded:2,total:3,fraction:"2/3",display:"⅔"},
  {shaded:1,total:8,fraction:"1/8",display:"⅛"},
  {shaded:3,total:8,fraction:"3/8",display:"3/8"},
  {shaded:5,total:8,fraction:"5/8",display:"5/8"},
  {shaded:1,total:6,fraction:"1/6",display:"⅙"}
];
function startFractionFun() { ensureAudio(); sndPop(); mode = "fraction"; frRound = 1; frOrder = shuffle(FRAC_QUIZ.slice()); nextFractionFun(); show("screen-fraction"); }
function nextFractionFun() {
  locked = false; clearFb("fr-fb");
  $("fr-round").textContent = `Round ${frRound} / 10`;
  if (!frOrder.length) frOrder = shuffle(FRAC_QUIZ.slice());
  const q = frOrder[frRound - 1];
  frAnswer = q.fraction;
  /* equal pie slices via conic-gradient, first `shaded` slices green */
  const seg = 360 / q.total;
  const stops = Array.from({ length: q.total }, (_, i) =>
    `${i < q.shaded ? "#4CAF50" : "#ffffff"} ${seg * i}deg ${seg * (i + 1)}deg`).join(", ");
  $("fr-stage").innerHTML = `<div style="text-align:center;"><div style="font-size:14px;margin-bottom:8px;">Which fraction is shaded?</div>
    <div style="width:120px;height:120px;border-radius:50%;margin:0 auto;background:conic-gradient(${stops});border:3px solid #333;"></div>
  </div>`;
  const allFracs = FRAC_QUIZ.map(q => q.fraction);
  const wrongs = [...new Set(allFracs.filter(f => f !== frAnswer))].sort(() => Math.random()-0.5).slice(0, 2);
  renderOptions("fr-options", shuffle([frAnswer, ...wrongs]), answerFractionFun, fracOpt);
  speak(`What fraction is shaded?`);
}
function fracOpt(v, i) { const b = document.createElement("button"); b.className = "opt letter"; b.textContent = v; b.style.fontSize = "22px"; return b; }
function answerFractionFun(name, btn, e) {
  if (locked) return;
  if (name === frAnswer) { locked = true; sndYay(); addStar(e); yayFb("fr-fb", `${frAnswer}! 🍰`); speak(frAnswer);
    later(() => { frRound++; frRound > 10 ? winGame("Fraction Master! 🍰", `You earned ${stars} star${stars===1?'s':''}!`) : nextFractionFun(); }, 1400); }
  else { sndBoop(); ohFb("fr-fb", "Check the shaded parts!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 2: Shape Puzzles ---- */
let spRound = 0, spAnswer = null;
function startShapePuzzles() { ensureAudio(); sndPop(); mode = "shapepuzzle"; spRound = 1; nextShapePuzzle(); show("screen-shapepuz"); }
function nextShapePuzzle() {
  locked = false; clearFb("sp-fb");
  $("sp-round").textContent = `Round ${spRound} / 10`;
  spAnswer = pick(SHAPE_NAMES);
  /* dashed outline of the target shape in the gap — a clue, not the answer itself */
  const entry = shapeEntry(spAnswer);
  const clip = shapeClip(entry);
  const outline = document.createElement("div");
  outline.className = "shape";
  outline.style.width = outline.style.height = "56px";
  if (clip) {
    outline.style.clipPath = clip;
    outline.style.background = entry[2] + "55";
  } else {
    outline.style.border = "4px dashed " + entry[2];
    outline.style.borderRadius = entry[1];
  }
  const stage = $("sp-stage");
  stage.innerHTML = `<div style="text-align:center;"><div style="font-size:40px;">🧩</div><div style="font-size:16px;">Which piece fits the gap?</div><div class="sp-gap" style="width:80px;height:80px;border:3px dashed #999;margin:10px auto;border-radius:8px;display:flex;align-items:center;justify-content:center;"></div></div>`;
  stage.querySelector(".sp-gap").appendChild(outline);
  renderOptions("sp-options", shuffle([spAnswer, ...SHAPE_NAMES.filter(s=>s!==spAnswer)].slice(0,3)), answerShapePuzzle, shapeBuilderOpt);
  speak(`Which shape fits the gap?`);
}
function answerShapePuzzle(name, btn, e) {
  if (locked) return;
  if (name === spAnswer) { locked = true; sndYay(); addStar(e); yayFb("sp-fb", "Perfect fit! 🧩"); speak("Fits!");
    later(() => { spRound++; spRound > 10 ? winGame("Puzzle Pro! 🧩", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapePuzzle(); }, 1400); }
  else { sndBoop(); ohFb("sp-fb", "Try a different shape!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 3: Logic Grid ---- */
let lg2Round = 0, lg2Target = null, lg2Color = null;
function startLogicGrid() { ensureAudio(); sndPop(); mode = "logicgrid"; lg2Round = 1; nextLogicGrid(); show("screen-logicgrid"); }
function nextLogicGrid() {
  locked = false; clearFb("lg2-fb");
  $("lg2-round").textContent = `Round ${lg2Round} / 10`;
  lg2Color = pick(COLORS)[0];
  const otherColors = shuffle(COLORS.filter(c => c[0] !== lg2Color)).slice(0, SHAPE_NAMES.length - 1);
  const cellColors = shuffle([COLORS.find(c => c[0] === lg2Color), ...otherColors]);
  const shapeOrder = shuffle(SHAPE_NAMES);
  lg2Target = shapeOrder[cellColors.findIndex(c => c[0] === lg2Color)];
  $("lg2-grid").innerHTML = `<div style="text-align:center;"><div style="font-size:14px;margin-bottom:10px;">Which shape is <b>${lg2Color}</b>?</div>
    <div style="display:grid;grid-template-columns:repeat(2,60px);gap:10px;justify-content:center;">
      ${shapeOrder.map((s, i) => `<div class="opt letter" style="font-size:28px;background:${cellColors[i][1]};color:#fff;padding:10px;border-radius:8px;">${SHAPE_EMOJIS[s]}</div>`).join("")}
    </div>
  </div>`;
  renderOptions("lg2-options", shuffle(SHAPE_NAMES), answerLogicGrid, shapeBuilderOpt);
  speak(`Which shape is ${lg2Color}?`);
}
function answerLogicGrid(name, btn, e) {
  if (locked) return;
  if (name === lg2Target) { locked = true; sndYay(); addStar(e); yayFb("lg2-fb", "Found it! 🔍"); speak("Yes!");
    later(() => { lg2Round++; lg2Round > 10 ? winGame("Logic Master! 🔍", `You earned ${stars} star${stars===1?'s':''}!`) : nextLogicGrid(); }, 1400); }
  else { sndBoop(); ohFb("lg2-fb", "Wrong shape! Look at the clues!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 4: Number Grid ---- */
let ngRound = 0, ngTarget = 1;
function startNumberGrid() { ensureAudio(); sndPop(); mode = "numgrid"; ngRound = 1; ngTarget = 1; nextNumberGrid(); show("screen-numgrid"); }
function nextNumberGrid() {
  locked = false; clearFb("ng-fb");
  $("ng-round").textContent = `Round ${ngRound} / 10`;
  $("ng-prompt").textContent = `Find and tap number ${ngTarget}! 🔢`;
  const nums = [];
  for (let i = 1; i <= 20; i++) nums.push(i);
  const shuffled = shuffle(nums);
  $("ng-grid").innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,55px);gap:8px;justify-content:center;">
    ${shuffled.map(n => `<button class="opt letter" style="font-size:20px;font-weight:bold;" onclick="numTap(this,${n})">${n}</button>`).join("")}
  </div>`;
  speak(`Find number ${ngTarget}`);
}
function numTap(btn, num) {
  const e = {target:btn};
  if (locked) return;
  if (num === ngTarget) {
    locked = true; sndYay(); addStar(e); btn.style.background = "#4CAF50"; btn.style.color = "white";
    yayFb("ng-fb", `${num}! ✅`); speak(`${num} found!`);
    later(() => { ngTarget++; ngRound++;
      if (ngTarget > 10) winGame("Number Ninja! 🔢", `You earned ${stars} star${stars===1?'s':''}!`);
      else nextNumberGrid();
    }, 1400);
  } else { sndBoop(); ohFb("ng-fb", `That's ${num}, not ${ngTarget}!`); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ============================================================
   NEW: 4 COLOR GAMES (14 total)
   ============================================================ */

const CG_COLORS = [
  {name:"Red",hex:"#e84545"},{name:"Blue",hex:"#3aa0e8"},{name:"Yellow",hex:"#f5c518"},
  {name:"Green",hex:"#4cc85a"},{name:"Orange",hex:"#ff9532"},{name:"Purple",hex:"#9457e8"},
  {name:"Pink",hex:"#ff7ba9"},{name:"Brown",hex:"#a0673e"},{name:"Black",hex:"#3a3a3a"},
  {name:"White",hex:"#f2f2f2"},
];

/* ---- COLOR GAME 1: Color Guess ---- */
let cgRound = 0, cgAnswer = null, cgClue = "";
function startColorGuess() { ensureAudio(); sndPop(); mode = "colorguess"; cgRound = 1; nextColorGuess(); show("screen-cguess"); }
function nextColorGuess() {
  locked = false; clearFb("cg-fb");
  $("cg-round").textContent = `Round ${cgRound} / 10`;
  const target = pick(CG_COLORS);
  cgAnswer = target.name;
  const clues = [
    ["🍓","strawberry"],["🫐","blueberry"],["🌻","sunflower"],["🌳","tree"],["🍊","orange"],
    ["🍇","grapes"],["🌸","cherry blossom"],["🪵","wood"],["🌑","night sky"],["☁️","cloud"]
  ];
  const ci = CG_COLORS.indexOf(target);
  const [emo, label] = clues[ci] || ["🎨","picture"];
  cgClue = emo;
  $("cg-stage").innerHTML = `<div style="text-align:center;"><div style="font-size:clamp(60px,14vw,100px);margin:10px;">${cgClue}</div><div style="font-size:18px;">What color is the ${label}?</div></div>`;
  renderOptions("cg-options", shuffle([cgAnswer, ...shuffle(CG_COLORS.filter(c=>c.name!==cgAnswer).map(c=>c.name)).slice(0,3)]), answerColorGuess, colorOpt);
  speak(`What color is the ${label}?`);
}
function colorOpt(v, i) { const b = document.createElement("button"); b.className = "opt"; b.textContent = v; return b; }
function answerColorGuess(name, btn, e) {
  if (locked) return;
  if (name === cgAnswer) { locked = true; sndYay(); addStar(e); yayFb("cg-fb", `${name}! 🤔`); speak(name);
    later(() => { cgRound++; cgRound > 10 ? winGame("Color Guru! 🤔", `You earned ${stars} star${stars===1?'s':''}!`) : nextColorGuess(); }, 1400); }
  else { sndBoop(); ohFb("cg-fb", "Not that color!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- COLOR GAME 2: Color Mix ---- */
const MIX_RECIPES = [
  {a:"Red",b:"Blue",result:"Purple"},{a:"Blue",b:"Yellow",result:"Green"},
  {a:"Red",b:"Yellow",result:"Orange"},{a:"Red",b:"White",result:"Pink"},
  {a:"Blue",b:"White",result:"Light Blue"},{a:"Yellow",b:"White",result:"Light Yellow"},
  {a:"Green",b:"Yellow",result:"Lime"},{a:"Purple",b:"Red",result:"Magenta"},
  {a:"Orange",b:"Red",result:"Coral"},{a:"Blue",b:"Black",result:"Navy"},
];
let cmxRound = 0, cmxAnswer = null;
function startColorMix() { ensureAudio(); sndPop(); mode = "colormix"; cmxRound = 1; nextColorMix(); show("screen-cmix"); }
function nextColorMix() {
  locked = false; clearFb("cmx-fb");
  $("cmx-round").textContent = `Round ${cmxRound} / 10`;
  const recipe = MIX_RECIPES[cmxRound - 1];
  cmxAnswer = recipe.result;
  $("cmx-stage").innerHTML = `<div class="mix-display">
    <div class="mix-circle" style="background:${CG_COLORS.find(c=>c.name===recipe.a)?.hex||'#e84545'};">${recipe.a}</div>
    <div style="font-size:clamp(28px,7vw,44px);font-weight:bold;">+</div>
    <div class="mix-circle" style="background:${CG_COLORS.find(c=>c.name===recipe.b)?.hex||'#3aa0e8'};">${recipe.b}</div>
    <div style="font-size:clamp(28px,7vw,44px);font-weight:bold;">=</div>
    <div class="mix-result">?</div>
  </div>`;
  const allResults = MIX_RECIPES.map(r => r.result);
  const wrongs = allResults.filter(r => r !== cmxAnswer).sort(() => Math.random()-0.5).slice(0, 3);
  renderOptions("cmx-options", shuffle([cmxAnswer, ...wrongs]), answerColorMix, colorOpt);
  speak(`What do you get when you mix ${recipe.a} and ${recipe.b}?`);
}
function answerColorMix(name, btn, e) {
  if (locked) return;
  if (name === cmxAnswer) { locked = true; sndYay(); addStar(e); yayFb("cmx-fb", `${name}! 🎨`); speak(name);
    later(() => { cmxRound++; cmxRound > 10 ? winGame("Color Chemist! 🎨", `You earned ${stars} star${stars===1?'s':''}!`) : nextColorMix(); }, 1400); }
  else { sndBoop(); ohFb("cmx-fb", "Try mixing again!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- COLOR GAME 3: Color Memory ---- */
let cmemCards = [], cmemFirst = null, cmemPairs = 0, cmemTotalPairs = 6;
function startColorMemory() { ensureAudio(); sndPop(); mode = "colormemory"; cmemPairs = 0; cmemFirst = null; nextColorMemory(); show("screen-cmemory"); }
function nextColorMemory() {
  locked = false; $("cmem-label").textContent = `Find ${cmemPairs}/${cmemTotalPairs} pairs!`;
  const colors = CG_COLORS.slice(0, cmemTotalPairs);
  const deck = shuffle([...colors, ...colors].map((c, i) => ({name: c.name, hex: c.hex, id: i})));
  cmemCards = deck;
  $("cmem-grid").innerHTML = deck.map((c, i) => `<div class="card" data-idx="${i}"><div class="card-inner"><div class="card-face card-front">❓</div><div class="card-face card-back" style="background:${c.hex};color:#fff;font-weight:bold;font-size:clamp(14px,3.5vw,22px);">${c.name}</div></div></div>`).join("");
  $("cmem-grid").querySelectorAll(".card").forEach((card, i) => {
    card.addEventListener("click", () => flipColorCard(i, card));
  });
  speak("Find the matching pairs!");
}
function flipColorCard(idx, card) {
  if (locked || card.classList.contains("flipped") || card.classList.contains("matched") || idx === cmemFirst?.idx) return;
  sndFlip();
  card.classList.add("flipped");
  if (cmemFirst === null) { cmemFirst = {idx, card}; return; }
  const first = cmemFirst;
  cmemFirst = null;
  locked = true;
  if (cmemCards[first.idx].name === cmemCards[idx].name) {
    card.classList.add("matched");
    first.card.classList.add("matched");
    sndMatch();
    cmemPairs++;
    addStar();
    $("cmem-label").textContent = `Find ${cmemPairs}/${cmemTotalPairs} pairs!`;
    if (cmemPairs >= cmemTotalPairs) {
      sndFanfare();
      later(() => winGame("Memory Master! 🧠", `You earned ${stars} star${stars===1?'s':''}!`), 800);
    } else {
      locked = false;
    }
  } else {
    later(() => { card.classList.remove("flipped"); first.card.classList.remove("flipped"); locked = false; }, 900);
  }
}

/* ---- COLOR GAME 4: Color Speed ---- */
let csdRound = 0, csdAnswer = null;
function startColorSpeed() { ensureAudio(); sndPop(); mode = "colorspeed"; csdRound = 1; nextColorSpeed(); show("screen-cspeed"); }
function nextColorSpeed() {
  locked = false; clearFb("csd-fb");
  $("csd-round").textContent = `Round ${csdRound} / 10`;
  const target = pick(CG_COLORS);
  csdAnswer = target;
  $("csd-stage").innerHTML = `<div style="text-align:center;font-size:clamp(28px,7vw,48px);font-weight:bold;color:#35507a;margin:16px;">${target.name}</div>`;
  const wrongs = shuffle(CG_COLORS.filter(c=>c.name!==target.name)).slice(0,3);
  const options = [target, ...wrongs];
  renderOptions("csd-options", shuffle(options), (c, btn, e) => {
    if (locked) return;
    if (c.name === csdAnswer.name) { locked = true; sndYay(); addStar(e); yayFb("csd-fb", `${c.name}! ⚡`); speak(c.name);
      later(() => { csdRound++; csdRound > 10 ? winGame("Speed Racer! ⚡", `You earned ${stars} star${stars===1?'s':''}!`) : nextColorSpeed(); }, 1000); }
    else { sndBoop(); ohFb("csd-fb", "Wrong color!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
  }, (c) => { const b = document.createElement("button"); b.className = "opt c0"; b.style.background = c.hex; b.style.color = c.name === "White" ? "#333" : "#fff"; b.style.textShadow = "1px 1px 2px rgba(0,0,0,0.3)"; b.textContent = c.name; return b; });
}

/* ============================================================
   NEW: 4 SHAPE & FUN GAMES (14 total)
   ============================================================ */

/* ---- SHAPE GAME 5: Shape Tracing ---- */
let stRound = 0, stAnswer = null;
function startShapeTracing() { ensureAudio(); sndPop(); mode = "shapetracing"; stRound = 1; nextShapeTracing(); show("screen-shtracing"); }
function nextShapeTracing() {
  locked = false; clearFb("st-fb");
  $("st-round").textContent = `Round ${stRound} / 10`;
  stAnswer = pick(SHAPES);
  /* Show the target as a dashed outline with its true geometry: a dashed
     border for round/square shapes, a pale clip-path silhouette for the
     rest (a dashed border cannot follow a clip-path). */
  const stage = $("st-stage");
  stage.innerHTML = "";
  const frame = document.createElement("div");
  frame.style.cssText = "border:3px dashed #999;border-radius:12px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px;";
  const d = document.createElement("div");
  d.className = "shape";
  /* Keep the true outline: the blob-wobble animation would round a
     Square into a blob like a Circle. */
  d.style.animation = "none";
  const clip = shapeClip(stAnswer);
  if (clip) {
    d.style.clipPath = clip;
    d.style.background = stAnswer[2] + "55";
  } else {
    d.style.border = "4px dashed " + stAnswer[2];
    d.style.borderRadius = stAnswer[1];
    d.style.background = "transparent";
  }
  const cap = document.createElement("div");
  cap.style.fontSize = "18px";
  cap.textContent = "Tap the matching shape!";
  frame.append(d, cap);
  stage.appendChild(frame);
  const distractors = shuffle(SHAPES.filter(s => s[0] !== stAnswer[0])).slice(0, 3);
  renderOptions("st-options", shuffle([stAnswer[0], ...distractors.map(s => s[0])]), answerShapeTracing, shapeTracingOpt);
  speak(`Find the ${stAnswer[0]}`);
}
function shapeTracingOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  const sh = shapeDiv(v);
  sh.style.width = sh.style.height = "clamp(40px,10vw,64px)";
  const lab = document.createElement("span");
  lab.textContent = v;
  b.append(sh, lab);
  return b;
}
function answerShapeTracing(name, btn, e) {
  if (locked) return;
  if (name === stAnswer[0]) { locked = true; sndYay(); addStar(e); yayFb("st-fb", `${name}! ✏️`); speak(name);
    later(() => { stRound++; stRound > 10 ? winGame("Shape Tracer! ✏️", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeTracing(); }, 1400); }
  else { sndBoop(); ohFb("st-fb", "Not that shape!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 6: Shape Count ---- */
let schRound = 0, schAnswer = 0;
function startShapeCount() { ensureAudio(); sndPop(); mode = "shapecount"; schRound = 1; nextShapeCount(); show("screen-shcount"); }
function nextShapeCount() {
  locked = false; clearFb("sch-fb");
  $("sch-round").textContent = `Round ${schRound} / 10`;
  schAnswer = 1 + ((Math.random()*8)|0);
  const shapeEmojis = ["🔺","🔵","⭐","⬛","🟢","🟧"];
  const emoji = shapeEmojis[(Math.random()*shapeEmojis.length)|0];
  renderObjects("sch-area", schAnswer, emoji);
  const opts = [schAnswer];
  let g = 0;
  while (opts.length < 4 && g < 50) {
    const d = schAnswer + (Math.random()<0.5?-1:1)*(1 + ((Math.random()*4)|0));
    if (d >= 1 && d <= 10 && !opts.includes(d)) opts.push(d);
    g++;
  }
  renderOptions("sch-options", shuffle(opts), (v, btn, e) => {
    if (locked) return;
    if (v === schAnswer) { locked = true; sndYay(); addStar(e); yayFb("sch-fb", `${v} shapes! 🔢`); speak(String(v));
      later(() => { schRound++; schRound > 10 ? winGame("Counter Pro! 🔢", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeCount(); }, 1400); }
    else { sndBoop(); ohFb("sch-fb", "Count again!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
  }, (v, i) => { const b = document.createElement("button"); b.className = "opt c" + i; b.textContent = v; return b; });
  speak(`How many shapes? Count them!`);
}

/* ---- SHAPE GAME 7: Shape Maze ---- */
let smzRound = 0, smzTarget = "", smzPath = [], smzFound = 0, smzTotal = 0, smzNext = 0;
function startShapeMaze() { ensureAudio(); sndPop(); mode = "shapemaze"; smzRound = 1; nextShapeMaze(); show("screen-shmaze"); }
function nextShapeMaze() {
  locked = false; clearFb("smz-fb");
  $("smz-round").textContent = `Round ${smzRound} / 10`;
  const shapes3 = ["🔵","🔺","⭐"];
  const shapeNames = {"🔵":"circle", "🔺":"triangle", "⭐":"star"};
  const idx = (Math.random()*shapes3.length)|0;
  smzTarget = shapes3[idx];
  /* Name the actual target shape (the old hard-coded prompt always said
     "circles" even when the path was triangles or stars) and tell the
     child to start at the glowing first tile. */
  $("smz-prompt").textContent = `Start at the glowing ${shapeNames[smzTarget]} tile, then follow the path in order! 🔀`;
  const size = 6;
  const total = size * size;
  const pathLen = 5 + ((Math.random()*3)|0);
  smzPath = [];
  let r = ((Math.random()*size)|0), c = ((Math.random()*size)|0);
  const visited = new Set();
  for (let i = 0; i < pathLen; i++) {
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    smzPath.push({r, c});
    visited.add(key);
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]].sort(() => Math.random()-0.5);
    let moved = false;
    for (const [dr, dc] of dirs) {
      const nr = r+dr, nc = c+dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited.has(`${nr},${nc}`)) {
        r = nr; c = nc; moved = true; break;
      }
    }
  }
  smzFound = 0;
  smzNext = 0;
  smzTotal = smzPath.length;
  const wrongShapes = shapes3.filter(s => s !== smzTarget);
  let gridHTML = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const pathIdx = smzPath.findIndex(p => p.r === r && p.c === c);
      const isPath = pathIdx !== -1;
      const isWrong = !isPath && Math.random() < 0.4 && wrongShapes.length > 0;
      const shape = isPath ? smzTarget : (isWrong ? wrongShapes[(Math.random()*wrongShapes.length)|0] : "⬜");
      /* The first path tile glows orange: taps must go in path order,
         but without a start marker both end tiles look identical, so
         the child would have to guess which end to start from. */
      const startStyle = pathIdx === 0 ? "box-shadow:0 0 0 3px #ff9532, 0 0 14px rgba(255,149,50,0.9);" : "";
      gridHTML += `<div class="shape-maze-cell" onclick="smzTap(this,${pathIdx})" style="background:rgba(255,255,255,0.5);font-size:clamp(18px,4.5vw,30px);${startStyle}">${shape}</div>`;
    }
  }
  $("smz-grid").innerHTML = gridHTML;
  speak(`Start at the glowing ${shapeNames[smzTarget]} tile, then follow the path in order!`);
}
function smzTap(el, pathIdx) {
  if (locked) return;
  if (pathIdx === smzNext) {
    sndPop();
    smzFound++;
    smzNext++;
    el.classList.add("correct-maze");
    el.style.background = "#4CAF50"; el.style.color = "#fff";
    if (smzFound >= smzTotal) {
      locked = true;
      sndYay(); addStar();
      yayFb("smz-fb", "Path complete! 🔀");
      speak("You followed the path!");
      later(() => { smzRound++; smzRound > 10 ? winGame("Maze Master! 🔀", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeMaze(); }, 1200);
    } else {
      yayFb("smz-fb", `${smzFound}/${smzTotal} path tiles! Keep going! 🔀`);
    }
  } else {
    sndBoop(); el.classList.add("wrong-maze");
    ohFb("smz-fb", pathIdx === -1 ? "That's not the path!" : "Follow the path in order! 🔀");
    later(() => el.classList.remove("wrong-maze"), 600);
  }
}

/* ---- SHAPE GAME 8: Half Shape ---- */
let hsRound = 0, hsAnswer = null;
function startShapeSymmetry() { ensureAudio(); sndPop(); mode = "halveshape"; hsRound = 1; nextHalfShape(); show("screen-halveshape"); }
function nextHalfShape() {
  locked = false; clearFb("hs-fb");
  $("hs-round").textContent = `Round ${hsRound} / 10`;
  hsAnswer = pick(SHAPES);
  /* show the LEFT half only, then ask for the matching RIGHT half */
  const stage = $("hs-stage");
  stage.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;gap:24px;align-items:center;justify-content:center;";
  const left = halfShapeDiv(hsAnswer[0], "left");
  left.style.width = left.style.height = "clamp(70px,16vw,110px)";
  const mirror = document.createElement("div");
  mirror.textContent = "🪞"; mirror.style.fontSize = "30px";
  const q = document.createElement("div");
  q.style.cssText = "width:clamp(70px,16vw,110px);height:clamp(70px,16vw,110px);border:3px dashed #999;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:30px;";
  q.textContent = "?";
  wrap.append(left, mirror, q);
  stage.appendChild(wrap);
  const distractors = shuffle(SHAPES.filter(s => s[0] !== hsAnswer[0])).slice(0, 3).map(s => s[0]);
  renderOptions("hs-options", shuffle([hsAnswer[0], ...distractors]), answerHalfShape, hsOpt);
  speak(`Which half completes the shape?`);
}
function hsOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(halfShapeDiv(v, "right"));
  return b;
}
function answerHalfShape(name, btn, e) {
  if (locked) return;
  if (name === hsAnswer[0]) { locked = true; sndYay(); addStar(e); yayFb("hs-fb", "Perfect match! 🪞"); speak(name);
    later(() => { hsRound++; hsRound > 10 ? winGame("Symmetry Star! 🪞", `You earned ${stars} star${stars===1?'s':''}!`) : nextHalfShape(); }, 1400); }
  else { sndBoop(); ohFb("hs-fb", "Try another half!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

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
    const b = document.createElement("button"); b.className = "opt"; b.textContent = v; return b;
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

/* ============================================================
   INIT: restore saved progress, sync toggles, enable offline PWA
   ============================================================ */
loadProgress();
syncSoundBtns();
syncMusicBtns();
initHistory();
updateMyClassBanner();
updateDailyBanner();
updateStars();
const musicBtn = $("music-btn");
if (musicBtn) {
  musicBtn.textContent = musicOn ? "🎵" : "🔕";
  musicBtn.classList.toggle("off", !musicOn);
  musicBtn.setAttribute("aria-pressed", musicOn ? "true" : "false");
  musicBtn.setAttribute("aria-label", "Toggle background music");
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
});


/* ============================================================
   APP INSTALL (PWA) ? Android / iOS download buttons
   ============================================================ */
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  showInstallNote("✅ App installed! You can open it from your home screen.");
});

function isStandaloneApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function showInstallNote(msg) {
  const el = document.getElementById("install-note");
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("show", !!msg);
}

async function installForAndroid() {
  if (isStandaloneApp()) {
    showInstallNote("✅ This app is already installed on your device.");
    return;
  }
  if (deferredInstallPrompt) {
    const promptEvent = deferredInstallPrompt;
    try {
      // prompt() returns a promise that rejects (NotAllowedError) when called
      // without a user gesture or if the prompt was already used — fall back
      // to manual instructions. It can also stay pending forever when the
      // browser suppresses the dialog (webviews, headless), and userChoice
      // never settles if prompt() fails, so bound both: never hang silently.
      const prompted = await Promise.race([
        promptEvent.prompt().then(() => true, () => false),
        new Promise((resolve) => setTimeout(() => resolve(false), 2000)),
      ]);
      if (!prompted) {
        showInstallNote("To install: open browser menu (⋮) and tap \"Install app\" or \"Add to Home screen\".");
        return;
      }
      const choice = await Promise.race([
        promptEvent.userChoice,
        new Promise((resolve) => setTimeout(() => resolve({ outcome: "timeout" }), 10000)),
      ]);
      if (choice && choice.outcome === "accepted") {
        showInstallNote("✅ Installing... Find Little Mind Games on your home screen.");
      } else if (choice && choice.outcome === "dismissed") {
        showInstallNote("No worries! You can install anytime from the browser menu (⋮) → \"Install app\".");
      } else {
        showInstallNote("To install: open browser menu (⋮) and tap \"Install app\" or \"Add to Home screen\".");
      }
    } catch (e) {
      showInstallNote("To install: open browser menu (⋮) and tap \"Install app\" or \"Add to Home screen\".");
    } finally {
      deferredInstallPrompt = null;
    }
    return;
  }
  showInstallNote("To download/install on Android:\n1. Open this page in Chrome.\n2. Tap the menu (⋮) at top-right.\n3. Tap \"Install app\" or \"Add to Home screen\".\n4. Confirm to install.");
}

function installForIOS() {
  if (isStandaloneApp()) {
    showInstallNote("✅ This app is already installed on your device.");
    return;
  }
  const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isiOS) {
    showInstallNote("To download/install on iPhone/iPad:\n1. Open this page in Safari.\n2. Tap the Share button (⬆️).\n3. Scroll down and tap \"Add to Home Screen\".\n4. Tap \"Add\".");
  } else {
    showInstallNote("To install on iPhone/iPad:\n1. Open this page in Safari on your iPhone/iPad.\n2. Tap Share (⬆️).\n3. Tap \"Add to Home Screen\".\n4. Tap \"Add\".\n\nOn Android, use the Android button instead.");
  }
}
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* offline caching is optional — games still work normally */
    });
  });
}

/* ============================================================
   QUIZ ENGINE + 83 NEW GAMES (30 per category, 150 total)
   ------------------------------------------------------------
   All 83 new games run on one reusable quiz component
   (screen-quiz). Every game has its OWN starter function, mode,
   question generator, card and music track, so Play Again,
   star progress and category back-navigation all work per game.
   Generators return { prompt, stage, options, correct } where
   options is [{ label, value, style?, cls? }] and `correct`
   strictly equals one option's value.
   ============================================================ */
const QUIZ_ROUNDS = 10;
let quizCfg = null, quizRound = 0, quizQ = null;
let quizLevel = 1, quizStreak = 0, quizFirstTry = true; // adaptive difficulty (1..3)

function quizStart(cfg) {
  ensureAudio(); sndPop();
  mode = cfg.mode;
  quizCfg = cfg; quizRound = 1; quizLevel = 1; quizStreak = 0; quizFirstTry = true;
  $("quiz-name").textContent = cfg.title;
  show("screen-quiz");
  quizNext();
}
function quizNext() {
  locked = false; quizFirstTry = true;
  clearFb("quiz-fb");
  $("quiz-round").textContent = "Round " + quizRound + " / " + QUIZ_ROUNDS;
  if (quizCfg.adaptive) $("quiz-hint").textContent = (quizCfg.hint || "") + "  \u2022  Level " + quizLevel + "/3";
  quizQ = quizCfg.gen(quizRound, quizLevel);
  $("quiz-prompt").textContent = quizQ.prompt;
  $("quiz-stage").innerHTML = quizQ.stage || "";
  const box = $("quiz-options");
  box.innerHTML = "";
  quizQ.options.forEach((o, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt c" + i + (o.cls ? " " + o.cls : "");
    if (o.style) b.style.cssText = o.style;
    b.textContent = o.label;
    fitOptLabel(b);
    b.setAttribute("aria-label", o.label);
    b.onclick = (e) => quizAnswer(o.value, b, e);
    box.appendChild(b);
  });
  if (quizQ.speak) speak(quizQ.speak);
}
function quizAnswer(v, btn, e) {
  if (locked) return;
  if (v === quizQ.correct) {
    if (quizCfg.adaptive) {
      if (quizFirstTry) { quizStreak++; if (quizStreak >= 2 && quizLevel < 3) { quizLevel++; quizStreak = 0; } } else quizStreak = 0;
    }
    locked = true;
    sndYay();
    addStar(e);
    yayFb("quiz-fb", pick(PRAISE));
    later(() => {
      quizRound++;
      if (quizRound > QUIZ_ROUNDS) {
        winGame(quizCfg.winTitle || "Great job! 🎉",
          "You earned " + stars + " star" + (stars === 1 ? "" : "s") + "! Superstar! 🌟");
      } else quizNext();
    }, 900);
  } else {
    if (quizCfg.adaptive) { quizFirstTry = false; quizStreak = 0; if (quizLevel > 1) quizLevel--; }
    sndBoop();
    ohFb("quiz-fb", "Try again! 💪");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ---------- small local helpers for generators ---------- */
const ri = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
const pickFrom = (arr, n) => shuffle([...arr]).slice(0, n);
/* shuffled option values: correct + (n-1) distinct values from pool */
function optsFrom(correct, pool, n) {
  n = n || 3;
  const others = shuffle(pool.filter((x) => x !== correct)).slice(0, n - 1);
  while (others.length < n - 1) others.push(correct + others.length + 1);
  return shuffle([correct, ...others]);
}
function qOpt(label, value, extra) { return Object.assign({ label: String(label), value }, extra || {}); }
function numOpts(correct, min, max, n) {
  const pool = [];
  for (let i = min; i <= max; i++) pool.push(i);
  return optsFrom(correct, pool, n).map((v) => qOpt(v, v));
}
function wordOpts(correct, pool, n) {
  return optsFrom(correct, pool, n).map((v) => qOpt(v, v));
}
function colorName(name) { const c = COLORS.find((x) => x[0] === name); return c ? c[1] : "#888"; }
function qShapeHTML(name, color, size) {
  const s = SHAPES.find((x) => x[0].toLowerCase() === String(name).toLowerCase());
  const clip = s && s[3] ? s[3].replace(/^clip-path:\s*/, "") : "";
  return '<div style="width:' + size + 'px;height:' + size + 'px;background:' + (color || (s ? s[2] : "#888")) +
    ';border-radius:' + (s ? s[1] : "0") + (clip ? ';clip-path:' + clip : "") + '"></div>';
}
function qObjs(kind, n, size) {
  let h = "";
  for (let i = 0; i < n; i++) h += '<span class="qbig" style="font-size:' + (size || 44) + 'px">' + kind + "</span>";
  return h;
}
function qDots(color, n) {
  let h = "";
  for (let i = 0; i < n; i++) h += '<span class="quiz-dot" style="background:' + color + '"></span>';
  return h;
}
const Q_WORDS = [["CAT", "🐱"], ["DOG", "🐶"], ["SUN", "☀️"], ["FISH", "🐟"], ["BIRD", "🐦"], ["CAKE", "🍰"], ["BALL", "⚽"], ["BOOK", "📖"], ["TREE", "🌳"], ["MILK", "🥛"], ["APPLE", "🍎"], ["BEAR", "🐻"]];
const Q_OPPOSITES = [["Hot", "Cold"], ["Big", "Small"], ["Fast", "Slow"], ["Up", "Down"], ["Day", "Night"], ["Wet", "Dry"], ["Heavy", "Light"], ["Open", "Close"], ["Tall", "Short"], ["Sunny", "Rainy"]];
const Q_ANIMALS = ["🐶 Dog", "🐱 Cat", "🐘 Elephant", "🦁 Lion", "🐸 Frog", "🦋 Butterfly", "🐠 Fish", "🐥 Bird"];
const Q_FOODS = ["🍎 Apple", "🍌 Banana", "🍕 Pizza", "🍦 Ice Cream", "🍰 Cake", "🥕 Carrot", "🍇 Grapes", "🥛 Milk"];
const Q_VEHICLES = ["🚗 Car", "✈️ Plane", "🚂 Train", "🚲 Bike", "🚢 Ship", "🚀 Rocket", "🚌 Bus", "🚁 Helicopter"];
const Q_BODY = ["👁️ Eye", "👂 Ear", "👃 Nose", "👄 Mouth", "🤲 Hand", "🦶 Foot", "🧠 Brain", "💪 Arm"];
const Q_COLOR_OBJECTS = [["Banana", "Yellow"], ["Apple", "Red"], ["Sky", "Blue"], ["Grass", "Green"], ["Sun", "Yellow"], ["Snow", "White"], ["Chocolate", "Brown"], ["Strawberry", "Red"], ["Ocean", "Blue"], ["Leaf", "Green"], ["Carrot", "Orange"], ["Grape", "Purple"]];
const Q_PLURALS = [["CAT", "CATS"], ["DOG", "DOGS"], ["BIRD", "BIRDS"], ["BOX", "BOXES"], ["BABY", "BABIES"], ["CHILD", "CHILDREN"], ["FOOT", "FEET"], ["MOUSE", "MICE"], ["TOOTH", "TEETH"], ["WOMAN", "WOMEN"]];
const Q_MIXES = [["Red", "Yellow", "Orange"], ["Red", "Blue", "Purple"], ["Blue", "Yellow", "Green"], ["Red", "White", "Pink"], ["Blue", "White", "Light Blue"], ["Yellow", "Black", "Brown"]];
const Q_RAINBOW = ["Red", "Orange", "Yellow", "Green", "Blue", "Indigo", "Violet"];

/* ============================================================
   NUMBER & MATH — 16 new games (n-*)
   ============================================================ */
function startNCount20() { quizStart({ mode: "n-count20", title: "Count to 20", hint: "Count the things, then tap the number!", winTitle: "You counted to 20! 🎉", gen() {
  const n = ri(11, 20), kind = pick(["🍎", "🐶", "⭐", "🚗", "🍦"]);
  return { prompt: "How many " + kind + " can you see?", stage: qObjs(kind, n, 34), options: numOpts(n, 11, 20), correct: n, speak: "How many can you see?" };
}}); }
function startNAdd20() { quizStart({ mode: "n-add20", title: "Add to 20", hint: "Add the numbers together!", winTitle: "Adding superstar! ➕", gen() {
  const a = ri(6, 12), b = ri(3, 20 - a), c = a + b;
  return { prompt: a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + " = ?</div>", options: numOpts(c, 9, 20), correct: c, speak: a + " plus " + b + " equals?" };
}}); }
function startNSub20() { quizStart({ mode: "n-sub20", title: "Take Away 20", hint: "Take away and count what's left!", winTitle: "Great subtracting! ➖", gen() {
  const a = ri(12, 20), b = ri(3, a - 3), c = a - b;
  return { prompt: a + " − " + b + " = ?", stage: '<div class="qbig">' + a + " − " + b + " = ?</div>", options: numOpts(c, 2, 17), correct: c, speak: a + " minus " + b + " equals?" };
}}); }
function startNMul3() { quizStart({ mode: "n-mul3", title: "Times Tables 2 & 3", hint: "Skip count and multiply!", winTitle: "Times tables hero! ✖️", gen() {
  const m = pick([2, 3]), n = ri(2, 6), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 4, 18), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startNDiv2() { quizStart({ mode: "n-div2", title: "Division by 2", hint: "Share equally into 2 groups!", winTitle: "Sharing superstar! ➗", gen() {
  const n = ri(2, 9), c = 2 * n;
  return { prompt: "2 groups of " + n + " make how many?", stage: qObjs("🍪", c, 30), options: numOpts(c, 4, 18), correct: c, speak: "Two groups of " + n + " make how many?" };
}}); }
function startNTens() { quizStart({ mode: "n-tens", title: "Tens & Ones", hint: "How many tens are in the number?", winTitle: "Tens master! 🔟", gen() {
  const t = ri(1, 9), o = ri(0, 9), num = t * 10 + o;
  return { prompt: "How many tens are in " + num + "?", stage: '<div class="qbig">' + num + "</div>", options: numOpts(t, 1, 9), correct: t, speak: "How many tens are in " + num + "?" };
}}); }
function startNHundreds() { quizStart({ mode: "n-hundreds", title: "Count by 10s", hint: "Count 10, 20, 30... what comes next?", winTitle: "Counting by 10s! 💯", gen() {
  const start = ri(1, 6) * 10, c = start + 20;
  return { prompt: "What comes next: " + start + ", " + (start + 10) + ", ?", stage: '<div class="qbig">' + start + " → " + (start + 10) + " → ?</div>", options: numOpts(c, 10, 90), correct: c, speak: "What comes next after " + (start + 10) + "?" };
}}); }
function startNOdd20() { quizStart({ mode: "n-odd20", title: "Odd or Even 20", hint: "Is the number odd or even?", winTitle: "Odd & Even expert! ⚖️", gen() {
  const n = ri(11, 20);
  const correct = n % 2 === 0 ? "Even" : "Odd";
  return { prompt: "Is " + n + " odd or even?", stage: '<div class="qbig">' + n + "</div>", options: [qOpt("Odd", "Odd"), qOpt("Even", "Even")], correct, speak: "Is " + n + " odd or even?" };
}}); }
function startNGreater() { quizStart({ mode: "n-greater", title: "Greater Than", hint: "Tap the bigger number!", winTitle: "Bigger number boss! 🏆", gen() {
  let a = ri(2, 19), b = ri(2, 19); if (a === b) b = a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which number is GREATER?", stage: '<div class="qbig">' + a + " &nbsp;vs&nbsp; " + b + "</div>", options: [qOpt(a, a), qOpt(b, b)], correct, speak: "Which number is greater?" };
}}); }
function startNLess() { quizStart({ mode: "n-less", title: "Less Than", hint: "Tap the smaller number!", winTitle: "Smaller number star! ⭐", gen() {
  let a = ri(2, 19), b = ri(2, 19); if (a === b) b = a + 1;
  const correct = Math.min(a, b);
  return { prompt: "Which number is SMALLER?", stage: '<div class="qbig">' + a + " &nbsp;vs&nbsp; " + b + "</div>", options: [qOpt(a, a), qOpt(b, b)], correct, speak: "Which number is smaller?" };
}}); }
function startNRound() { quizStart({ mode: "n-round", title: "Round to 10", hint: "Round the number to the nearest 10!", winTitle: "Rounding wizard! 🧙", gen() {
  let n = ri(11, 89); if (n % 10 === 0) n += 1;
  const c = Math.round(n / 10) * 10;
  return { prompt: "Round " + n + " to the nearest 10.", stage: '<div class="qbig">' + n + "</div>", options: optsFrom(c, [10, 20, 30, 40, 50, 60, 70, 80, 90]).map((v) => qOpt(v, v)), correct: c, speak: "Round " + n + " to the nearest ten." };
}}); }
function startNMoney10() { quizStart({ mode: "n-money10", title: "Money 10s", hint: "Count the 10 coins!", winTitle: "Money master! 🪙", gen() {
  const k = ri(2, 9), c = k * 10;
  return { prompt: "How much money is this?", stage: qObjs("🪙", k, 40) + '<div class="qbig">10¢ each</div>', options: numOpts(c, 10, 90).map((o) => { o.label = o.label + "¢"; return o; }), correct: c, speak: "How much money is this?" };
}}); }
function startNMeasure() { quizStart({ mode: "n-measure", title: "Length Challenge", hint: "Which length is longer?", winTitle: "Measuring master! 📏", gen() {
  let a = ri(2, 9), b = ri(2, 9); if (a === b) b = a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which is LONGER?", stage: '<div class="quiz-bar" style="width:' + (a * 14) + 'px"></div><div class="quiz-bar" style="width:' + (b * 14) + 'px;background:#ff8eb5"></div><div class="qbig">' + a + " cm &nbsp;vs&nbsp; " + b + " cm</div>", options: [qOpt(a + " cm", a), qOpt(b + " cm", b)], correct, speak: "Which is longer?" };
}}); }
function startNPattern123() { quizStart({ mode: "n-pattern123", title: "Number Pattern", hint: "Find the pattern and continue!", winTitle: "Pattern detective! 🔍", gen() {
  const step = pick([2, 3, 4, 5]), start = ri(1, 9);
  const seq = [start, start + step, start + 2 * step], c = start + 3 * step;
  return { prompt: "What comes next?", stage: '<div class="qbig">' + seq.join(" → ") + " → ?</div>", options: numOpts(c, Math.max(1, c - 6), c + 6), correct: c, speak: "What comes next in the pattern?" };
}}); }
function startNMissing20() { quizStart({ mode: "n-missing20", title: "Missing Number 20", hint: "Find the missing number in the pattern!", winTitle: "Missing number finder! 🔎", gen() {
  const start = ri(5, 14), step = pick([2, 3]);
  const seq = [start, start + step, null, start + 3 * step], c = start + 2 * step;
  return { prompt: "Which number is missing?", stage: '<div class="qbig">' + seq.map((x) => x === null ? "?" : x).join(" → ") + "</div>", options: numOpts(c, Math.max(1, c - 5), c + 5), correct: c, speak: "Which number is missing?" };
}}); }
function startNCompare20() { quizStart({ mode: "n-compare20", title: "Big or Small 20", hint: "Tap the bigger number!", winTitle: "Big number boss! 🐘", gen() {
  let a = ri(11, 20), b = ri(11, 20); if (a === b) b = a === 20 ? 11 : a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which number is BIGGER?", stage: '<div class="qbig">' + a + " &nbsp;vs&nbsp; " + b + "</div>", options: [qOpt(a, a), qOpt(b, b)], correct, speak: "Which number is bigger?" };
}}); }

/* ============================================================
   LETTERS & WORDS — 19 new games (l-*)
   ============================================================ */
function startLFirst() { quizStart({ mode: "l-first", title: "First Letter", hint: "Which letter starts the word?", winTitle: "First letter hero! 🔤", gen() {
  const [w, e] = pick(Q_WORDS);
  return { prompt: "Which letter starts " + w + "?", stage: '<div class="qbig">' + e + " " + w + "</div>", options: wordOpts(w[0], shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")).slice(0, 6), 3).map((o) => qOpt(o.label, o.label)), correct: w[0], speak: "Which letter starts " + w + "?" };
}}); }
function startLLast() { quizStart({ mode: "l-last", title: "Last Letter", hint: "Which letter ends the word?", winTitle: "Last letter star! 🌟", gen() {
  const [w, e] = pick(Q_WORDS);
  return { prompt: "Which letter ENDS " + w + "?", stage: '<div class="qbig">' + e + " " + w + "</div>", options: wordOpts(w[w.length - 1], shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")).slice(0, 6), 3), correct: w[w.length - 1], speak: "Which letter ends " + w + "?" };
}}); }
function startLVowelWord() { quizStart({ mode: "l-vowelword", title: "Vowel in Word", hint: "Find the vowel hiding in the word!", winTitle: "Vowel hunter! 🎈", gen() {
  const [w, e] = pick(Q_WORDS.filter((x) => /[AEIOU]/.test(x[0])));
  const vowelsIn = [...new Set(w.match(/[AEIOU]/g) || [])];
  const correct = pick(vowelsIn);
  /* Distractors must be vowels NOT in the word — otherwise a second
     correct vowel (e.g. E in CAKE) would be marked wrong. */
  const notIn = ["A", "E", "I", "O", "U"].filter((v) => !vowelsIn.includes(v));
  return { prompt: "Which vowel is in " + w + "?", stage: '<div class="qbig">' + e + " " + w + "</div>", options: wordOpts(correct, notIn, 3), correct, speak: "Which vowel is in " + w + "?" };
}}); }
function startLRhyme2() { quizStart({ mode: "l-rhyme2", title: "Rhyme Match", hint: "Which word rhymes?", winTitle: "Rhyme time champ! 🎵", gen() {
  const pair = pick(RHYME_PAIRS); /* [emoji, word, emoji, rhymingWord] */
  const others = shuffle(RHYME_PAIRS.filter((r) => r !== pair).map((r) => r[1])).slice(0, 2);
  return { prompt: "Which word rhymes with " + pair[1] + "?", stage: '<div class="qbig">' + pair[0] + " " + pair[1] + "</div>", options: wordOpts(pair[3], [pair[3], ...others], 3), correct: pair[3], speak: "Which word rhymes with " + pair[1] + "?" };
}}); }
function startLOpposite() { quizStart({ mode: "l-opposite", title: "Opposites", hint: "Find the opposite word!", winTitle: "Opposite master! 🔄", gen() {
  const [w, opp] = pick(Q_OPPOSITES);
  const others = shuffle(Q_OPPOSITES.filter((x) => x[0] !== w).map((x) => x[1])).slice(0, 2);
  return { prompt: "What is the OPPOSITE of " + w + "?", stage: '<div class="qbig">' + w + " ↔ ?</div>", options: wordOpts(opp, [opp, ...others], 3), correct: opp, speak: "What is the opposite of " + w + "?" };
}}); }
function startLAnimal() { quizStart({ mode: "l-animal", title: "Animal Words", hint: "Which one is an animal?", winTitle: "Animal expert! 🐾", gen() {
  const correct = pick(Q_ANIMALS);
  const others = pickFrom(Q_FOODS, 2);
  return { prompt: "Which one is an ANIMAL?", stage: '<div class="qbig">🐾</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is an animal?" };
}}); }
function startLFood() { quizStart({ mode: "l-food", title: "Food Words", hint: "Which one is food?", winTitle: "Food finder! 🍽️", gen() {
  const correct = pick(Q_FOODS);
  const others = pickFrom(Q_ANIMALS, 2);
  return { prompt: "Which one is FOOD?", stage: '<div class="qbig">🍽️</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is food?" };
}}); }
function startLVehicle() { quizStart({ mode: "l-vehicle", title: "Vehicles", hint: "Which one is a vehicle?", winTitle: "Vehicle expert! 🚗", gen() {
  const correct = pick(Q_VEHICLES);
  const others = pickFrom([...Q_ANIMALS, ...Q_FOODS], 2);
  return { prompt: "Which one is a VEHICLE?", stage: '<div class="qbig">🚗</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is a vehicle?" };
}}); }
function startLABC2() { quizStart({ mode: "l-abc2", title: "ABC Order 2", hint: "Which letter comes next in the alphabet?", winTitle: "Alphabet ace! 🔡", gen() {
  const idx = ri(0, 23), correct = String.fromCharCode(65 + idx + 1);
  return { prompt: "Which letter comes AFTER " + String.fromCharCode(65 + idx) + "?", stage: '<div class="qbig">' + String.fromCharCode(65 + idx) + " → ?</div>", options: wordOpts(correct, [correct, String.fromCharCode(65 + idx), String.fromCharCode(65 + idx + 2)], 3), correct, speak: "Which letter comes after " + String.fromCharCode(65 + idx) + "?" };
}}); }
function startLBefore() { quizStart({ mode: "l-before", title: "Before Letter", hint: "Which letter comes just before?", winTitle: "Before letter pro! ⏮️", gen() {
  /* Cap at 24 so the "next letter" distractor stays a letter (idx 25 gave "["). */
  const idx = ri(1, 24), correct = String.fromCharCode(65 + idx - 1);
  return { prompt: "Which letter comes BEFORE " + String.fromCharCode(65 + idx) + "?", stage: '<div class="qbig">? → ' + String.fromCharCode(65 + idx) + "</div>", options: wordOpts(correct, [correct, String.fromCharCode(65 + idx), String.fromCharCode(65 + idx + 1)], 3), correct, speak: "Which letter comes before " + String.fromCharCode(65 + idx) + "?" };
}}); }
function startLWordLen() { quizStart({ mode: "l-wordlen", title: "Word Length", hint: "Which word has exactly 3 letters?", winTitle: "Word length wizard! 📏", gen() {
  const correct = pick(Q_WORDS.filter((x) => x[0].length === 3))[0];
  const others = pickFrom(Q_WORDS.filter((x) => x[0].length >= 4).map((x) => x[0]), 2);
  return { prompt: "Which word has exactly 3 letters?", stage: '<div class="qbig">3 letters</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which word has exactly three letters?" };
}}); }
function startLSentence() { quizStart({ mode: "l-sentence", title: "Sentence Start", hint: "Sentences start with a capital letter!", winTitle: "Sentence star! ✍️", gen() {
  const [w, e] = pick(Q_WORDS);
  const others = pickFrom(Q_WORDS.filter((x) => x !== [w, e]).map((x) => x[0].toLowerCase()), 2);
  return { prompt: "Which word can START a sentence?", stage: '<div class="qbig">' + e + "</div>", options: wordOpts(w, [w, ...others], 3), correct: w, speak: "Which word can start a sentence?" };
}}); }
function startLHindi2() { quizStart({ mode: "l-hindi2", title: "Hindi Vowels 2", hint: "Tap the Hindi vowel shown!", winTitle: "Hindi vowel hero! 🕉️", gen() {
  const correct = pick(HINDI_VOWELS)[0];
  const others = pickFrom(HINDI_VOWELS.filter((x) => x[0] !== correct).map((x) => x[0]), 2);
  return { prompt: "Tap: " + correct, stage: '<div class="qbig">' + correct + "</div>", options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Tap the vowel shown." };
}}); }
function startLHindiWord() { quizStart({ mode: "l-hindiword", title: "Hindi Words", hint: "Which picture matches the Hindi word?", winTitle: "Hindi word champ! 📖", gen() {
  const [letter, word, emoji] = pick(HINDI_CONSONANTS);
  const others = pickFrom([...new Set(HINDI_CONSONANTS.filter((x) => x[2] !== emoji).map((x) => x[2]))], 2);
  return { prompt: "Which picture is " + word + "?", stage: '<div class="qbig">' + letter + " " + word + "</div>", options: wordOpts(emoji, [emoji, ...others], 3), correct: emoji, speak: "Which picture matches?" };
}}); }
function startLSound() { quizStart({ mode: "l-sound", title: "Sound Start", hint: "Which word starts with that sound?", winTitle: "Sound detective! 👂", gen() {
  const letter = pick(["B", "C", "D", "F", "M", "S", "T"]);
  const matches = Q_WORDS.filter((x) => x[0][0] === letter);
  if (!matches.length) return { prompt: "Which word starts with 'B'?", stage: '<div class="qbig">/B/</div>', options: wordOpts("BALL", ["BALL", "CAT", "DOG"], 3), correct: "BALL", speak: "Which word starts with B?" };
  const [w, e] = pick(matches);
  const others = pickFrom(Q_WORDS.filter((x) => x[0][0] !== letter).map((x) => x[0]), 2);
  return { prompt: "Which word starts with the sound '" + letter + "'?", stage: '<div class="qbig">/' + letter + "/</div>", options: wordOpts(w, [w, ...others], 3), correct: w, speak: "Which word starts with " + letter + "?" };
}}); }
function startLPlural() { quizStart({ mode: "l-plural", title: "Plurals", hint: "What is the plural of the word?", winTitle: "Plural pro! 👯", gen() {
  const [w, plural] = pick(Q_PLURALS);
  const others = pickFrom(Q_PLURALS.filter((x) => x[0] !== w).map((x) => x[1]), 2);
  return { prompt: "What is the plural of " + w + "?", stage: '<div class="qbig">' + w + " → ?</div>", options: wordOpts(plural, [plural, ...others], 3), correct: plural, speak: "What is the plural of " + w + "?" };
}}); }
function startLBigWord() { quizStart({ mode: "l-bigword", title: "Biggest Word", hint: "Which word is the longest?", winTitle: "Long word legend! 📚", gen() {
  const byLen = {};
  Q_WORDS.forEach((x) => { if (!byLen[x[0].length]) byLen[x[0].length] = x[0]; });
  const pool = shuffle(Object.values(byLen)).slice(0, 3);
  const correct = pool.reduce((a, b) => (b.length > a.length ? b : a));
  return { prompt: "Which word is the LONGEST?", stage: '<div class="qbig">📏</div>', options: wordOpts(correct, pool, 3), correct, speak: "Which word is the longest?" };
}}); }
function startLColorWord() { quizStart({ mode: "l-colorword", title: "Color Words", hint: "Which word is a color?", winTitle: "Color word wizard! 🎨", gen() {
  const correct = pick(COLORS)[0];
  const others = pickFrom(Q_WORDS.map((x) => x[0]), 2);
  return { prompt: "Which word is a COLOR?", stage: '<div class="qbig">🎨</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which word is a color?" };
}}); }
function startLBody() { quizStart({ mode: "l-body", title: "Body Parts", hint: "Which one is a body part?", winTitle: "Body part boss! 🧍", gen() {
  const correct = pick(Q_BODY);
  const others = pickFrom([...Q_ANIMALS, ...Q_FOODS], 2);
  return { prompt: "Which one is a BODY PART?", stage: '<div class="qbig">🧍</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is a body part?" };
}}); }

/* ============================================================
   COLOR — 16 new games (c2-*)
   ============================================================ */
function startC2Name() { quizStart({ mode: "c2-name", title: "Color Name", hint: "Tap the color that matches the name!", winTitle: "Color name champ! 🎨", gen() {
  const [name, hex] = pick(COLORS);
  const others = pickFrom(COLORS.filter((x) => x[0] !== name), 2);
  return { prompt: "Tap the color: " + name, stage: '<div class="qbig">' + name + "</div>", options: shuffle([name, ...others.map((x) => x[0])]).map((n) => qOpt(n, n, { style: "background:" + colorName(n) + ";color:#fff;font-weight:700" })), correct: name, speak: "Tap the color " + name };
}}); }
function startC2What() { quizStart({ mode: "c2-what", title: "What Color?", hint: "What color is the big swatch?", winTitle: "Color spotter! 👀", gen() {
  const [name, hex] = pick(COLORS);
  return { prompt: "What color is this?", stage: '<div class="quiz-swatch" style="background:' + hex + '"></div>', options: wordOpts(name, pickFrom(COLORS.map((x) => x[0]), 4), 3), correct: name, speak: "What color is this?" };
}}); }
function startC2Mix2() { quizStart({ mode: "c2-mix2", title: "Mix It Up", hint: "Which color do you get by mixing?", winTitle: "Mixing master! 🖌️", gen() {
  const [a, b, c] = pick(Q_MIXES);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== c), 2);
  return { prompt: "Mix " + a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + "</div>", options: wordOpts(c, [c, ...others], 3), correct: c, speak: "Mix " + a + " and " + b + ". What color do you get?" };
}}); }
function startC2Rainbow2() { quizStart({ mode: "c2-rainbow2", title: "Rainbow Colors", hint: "What color comes next in the rainbow?", winTitle: "Rainbow ranger! 🌈", gen() {
  const idx = ri(0, 5), correct = Q_RAINBOW[idx + 1];
  return { prompt: "After " + Q_RAINBOW[idx] + ", which color comes next?", stage: '<div class="qbig">🌈 ' + Q_RAINBOW[idx] + " → ?</div>", options: wordOpts(correct, pickFrom(Q_RAINBOW.filter((x) => x !== correct), 4), 3), correct, speak: "After " + Q_RAINBOW[idx] + ", which color comes next?" };
}}); }
function startCWarm() { quizStart({ mode: "c2-warm", title: "Warm Colors", hint: "Warm colors feel sunny: red, orange, yellow!", winTitle: "Warm color wizard! ☀️", gen() {
  const correct = pick(["Red", "Orange", "Yellow"]);
  const others = pickFrom(["Blue", "Green", "Purple"], 2);
  return { prompt: "Tap a WARM color!", stage: '<div class="qbig">☀️</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Tap a warm color." };
}}); }
function startCCool() { quizStart({ mode: "c2-cool", title: "Cool Colors", hint: "Cool colors feel like water and shade!", winTitle: "Cool color champ! ❄️", gen() {
  const correct = pick(["Blue", "Green", "Purple"]);
  const others = pickFrom(["Red", "Orange", "Yellow"], 2);
  return { prompt: "Tap a COOL color!", stage: '<div class="qbig">❄️</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Tap a cool color." };
}}); }
function startCBright() { quizStart({ mode: "c2-bright", title: "Bright or Dark", hint: "Tap the BRIGHT color!", winTitle: "Bright light boss! 💡", gen() {
  const [name] = pick(COLORS.slice(0, 6));
  return { prompt: "Tap the BRIGHT " + name + "!", stage: '<div class="qbig">💡</div>', options: shuffle([qOpt("Bright", "Bright", { style: "background:" + colorName(name) + ";color:#fff;font-weight:700" }), qOpt("Dark", "Dark", { style: "background:#3a3a3a;color:#fff;font-weight:700" }), qOpt("White", "White", { style: "background:#fff;color:#333;font-weight:700" })]), correct: "Bright", speak: "Tap the bright color." };
}}); }
function startC2Object() { quizStart({ mode: "c2-object", title: "Object Colors", hint: "What color is the object?", winTitle: "Object color expert! 🎯", gen() {
  const [obj, color] = pick(Q_COLOR_OBJECTS);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is a " + obj + "?", stage: '<div class="qbig">' + obj + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is a " + obj + "?" };
}}); }
function startC2Animal() { quizStart({ mode: "c2-animal", title: "Animal Colors", hint: "What color is the animal?", winTitle: "Animal color ace! 🦁", gen() {
  const data = [["Lion", "Orange"], ["Penguin", "Black"], ["Frog", "Green"], ["Butterfly", "Purple"], ["Panda", "Black"], ["Parrot", "Green"]];
  const [animal, color] = pick(data);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is a " + animal + "?", stage: '<div class="qbig">' + animal + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is a " + animal + "?" };
}}); }
function startCNature() { quizStart({ mode: "c2-nature", title: "Nature Colors", hint: "Colors you see in nature!", winTitle: "Nature color pro! 🌿", gen() {
  const [obj, color] = pick([["Grass", "Green"], ["Sky", "Blue"], ["Sun", "Yellow"], ["Ocean", "Blue"], ["Leaf", "Green"], ["Snow", "White"]]);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is " + obj.toLowerCase() + "?", stage: '<div class="qbig">' + obj + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is " + obj.toLowerCase() + "?" };
}}); }
function startCClothing() { quizStart({ mode: "c2-clothing", title: "Clothing Colors", hint: "What color are the clothes?", winTitle: "Fashion color star! 👕", gen() {
  const [item, color] = pick([["Jeans", "Blue"], ["T-Shirt", "Red"], ["Shirt", "White"], ["Shorts", "Green"], ["Dress", "Pink"], ["Cap", "Orange"]]);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color are " + item.toLowerCase() + "?", stage: '<div class="qbig">' + item + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color are " + item.toLowerCase() + "?" };
}}); }
function startCFoodColor() { quizStart({ mode: "c2-foodc", title: "Food Colors", hint: "What color is the food?", winTitle: "Food color finder! 🍎", gen() {
  const [food, color] = pick([["Apple", "Red"], ["Banana", "Yellow"], ["Carrot", "Orange"], ["Grape", "Purple"], ["Lemon", "Yellow"], ["Chocolate", "Brown"]]);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is a " + food.toLowerCase() + "?", stage: '<div class="qbig">' + food + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is a " + food.toLowerCase() + "?" };
}}); }
function startCShapeColor() { quizStart({ mode: "c2-shape", title: "Shape Colors", hint: "Which shape has the color you hear?", winTitle: "Shape color master! 🔶", gen() {
  const names = ["Circle", "Square", "Triangle", "Star"];
  const cols = pickFrom(COLORS.slice(0, 6), 4);
  const target = ri(0, 3);
  let stage = "";
  names.forEach((n, i) => { stage += '<span style="display:inline-flex;flex-direction:column;align-items:center;gap:4px">' + qShapeHTML(n, cols[i][1], 56) + "<small>" + n + "</small></span>"; });
  return { prompt: "Which shape is " + cols[target][0] + "?", stage, options: wordOpts(names[target], names, 3), correct: names[target], speak: "Which shape is " + cols[target][0] + "?" };
}}); }
function startCCountColors() { quizStart({ mode: "c2-count", title: "Count the Colors", hint: "How many dots of that color?", winTitle: "Color counter! 🔢", gen() {
  const [name, hex] = pick(COLORS.slice(0, 6));
  const target = ri(2, 6), other = ri(2, 5);
  const [oName, oHex] = pick(COLORS.slice(0, 6).filter((x) => x[0] !== name));
  const dots = shuffle([...Array(target).fill(hex), ...Array(other).fill(oHex)]);
  const stage = dots.map((d) => '<span class="quiz-dot" style="background:' + d + '"></span>').join("");
  return { prompt: "How many " + name + " dots?", stage, options: numOpts(target, 1, 7), correct: target, speak: "How many " + name + " dots?" };
}}); }
function startCSort2() { quizStart({ mode: "c2-sort2", title: "Color Sort 2", hint: "Which group is all one color?", winTitle: "Color sorter! 🗂️", gen() {
  const [name, hex] = pick(COLORS.slice(0, 6));
  const [o1, o2] = pickFrom(COLORS.slice(0, 6).filter((x) => x[0] !== name), 2);
  const groups = [
    { label: "All " + name, value: name, html: qDots(hex, 3) },
    { label: "Mixed", value: "mixed", html: qDots(hex, 2) + qDots(o1[1], 1) },
    { label: "All " + o2[0], value: o2[0], html: qDots(o2[1], 3) }
  ];
  return { prompt: "Which group is ALL " + name + "?", stage: '<div class="qbig">🗂️</div>', options: shuffle(groups).map((g) => qOpt(g.label, g.value)), correct: name, speak: "Which group is all " + name + "?" };
}}); }
function startCMemory2() { quizStart({ mode: "c2-memory2", title: "Color Memory 2", hint: "Remember the first color in the row!", winTitle: "Color memory master! 🧠", gen() {
  const seq = pickFrom(COLORS.slice(0, 6), 3);
  const correct = seq[0][0];
  const stage = seq.map((c) => '<div class="quiz-swatch" style="background:' + c[1] + '"></div>').join("");
  return { prompt: "Which color came FIRST?", stage, options: wordOpts(correct, seq.map((x) => x[0]), 3), correct, speak: "Which color came first?" };
}}); }

/* ============================================================
   SHAPES & FUN — 16 new games (s-*)
   ============================================================ */
function huntGame(mode, title, target) {
  return { mode, title, hint: "Find the " + target + "!", winTitle: target + " hunter! 🏆", gen() {
    const names = ["Circle", "Square", "Triangle", "Star", "Heart", "Diamond"];
    const others = pickFrom(names.filter((x) => x !== target), 3);
    const all = shuffle([target, ...others]);
    const stage = all.map((n) => qShapeHTML(n, null, 60)).join("");
    return { prompt: "Tap the " + target + "!", stage, options: wordOpts(target, all, 4), correct: target, speak: "Find the " + target };
  }};
}
function startSTri() { quizStart(huntGame("s-tri", "Triangle Hunt", "Triangle")); }
function startSCirc() { quizStart(huntGame("s-circ", "Circle Hunt", "Circle")); }
function startSSquare() { quizStart(huntGame("s-square", "Square Hunt", "Square")); }
function startSStar() { quizStart(huntGame("s-star", "Star Hunt", "Star")); }
function startSHeart() { quizStart(huntGame("s-heart", "Heart Hunt", "Heart")); }
function startSNames() { quizStart({ mode: "s-names", title: "Shape Names", hint: "What shape is this?", winTitle: "Shape name master! 🏷️", gen() {
  const name = pick(["Circle", "Square", "Triangle", "Star", "Heart", "Diamond"]);
  return { prompt: "What shape is this?", stage: qShapeHTML(name, null, 110), options: wordOpts(name, ["Circle", "Square", "Triangle", "Star", "Heart", "Diamond"], 3), correct: name, speak: "What shape is this?" };
}}); }
function startSSides() { quizStart({ mode: "s-sides", title: "Count Sides", hint: "How many sides does the shape have?", winTitle: "Side counter! 📐", gen() {
  const data = [["Triangle", 3, "polygon(50% 0,100% 100%,0 100%)"], ["Square", 4, ""], ["Rectangle", 4, "inset(20% 0 20% 0 round 8px)"], ["Pentagon", 5, "polygon(50% 0,100% 38%,81% 100%,19% 100%,0 38%)"], ["Hexagon", 6, "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)"]];
  const [name, sides, clip] = pick(data);
  const stage = '<div style="width:110px;height:110px;background:#3aa0e8;border-radius:8px' + (clip ? ';clip-path:' + clip : "") + '"></div>';
  return { prompt: "How many sides does a " + name + " have?", stage, options: numOpts(sides, 3, 6), correct: sides, speak: "How many sides does a " + name + " have?" };
}}); }
function startSCorners() { quizStart({ mode: "s-corners", title: "Count Corners", hint: "How many corners?", winTitle: "Corner counter! 🔲", gen() {
  const data = [["Triangle", 3], ["Square", 4], ["Rectangle", 4], ["Pentagon", 5], ["Hexagon", 6]];
  const [name, corners] = pick(data);
  return { prompt: "How many corners does a " + name + " have?", stage: '<div class="qbig">' + name + "</div>", options: numOpts(corners, 3, 6), correct: corners, speak: "How many corners does a " + name + " have?" };
}}); }
function startSCount2() { quizStart({ mode: "s-count2", title: "Shape Count 2", hint: "Count the shapes in the row!", winTitle: "Shape counter! 🔢", gen() {
  const name = pick(["Circle", "Square", "Triangle", "Star"]);
  const n = ri(3, 8);
  let stage = "";
  for (let i = 0; i < n; i++) stage += qShapeHTML(name, null, 40);
  return { prompt: "How many " + name.toLowerCase() + "s are there?", stage, options: numOpts(n, 2, 9), correct: n, speak: "How many shapes are there?" };
}}); }
function startSPattern2() { quizStart({ mode: "s-pattern2", title: "Pattern Shapes", hint: "What shape comes next in the pattern?", winTitle: "Pattern master! 🔁", gen() {
  const a = pick(["Circle", "Square", "Triangle", "Star"]);
  const b = pick(["Circle", "Square", "Triangle", "Star"].filter((x) => x !== a));
  const seq = [a, b, a, b], correct = a;
  const stage = seq.map((n) => qShapeHTML(n, null, 44)).join("") + '<div class="qbig">?</div>';
  return { prompt: "What shape comes next?", stage, options: wordOpts(correct, ["Circle", "Square", "Triangle", "Star"], 3), correct, speak: "What shape comes next?" };
}}); }
function startSShadow() { quizStart({ mode: "s-shadow", title: "Shape Shadows", hint: "Which shape makes this shadow?", winTitle: "Shadow shape star! 👤", gen() {
  const name = pick(["Circle", "Square", "Triangle", "Star", "Heart"]);
  const stage = qShapeHTML(name, "rgba(0,0,0,0.35)", 110);
  return { prompt: "Which shape makes this shadow?", stage, options: wordOpts(name, ["Circle", "Square", "Triangle", "Star", "Heart"], 3), correct: name, speak: "Which shape makes this shadow?" };
}}); }
function startS3D() { quizStart({ mode: "s-3d", title: "3D Shapes", hint: "Which one is a 3D shape?", winTitle: "3D shape expert! 🧊", gen() {
  const data = [["Cube", "🧊"], ["Sphere", "⚽"], ["Cone", "🍦"], ["Pyramid", "🔺"]];
  const [name, emoji] = pick(data);
  return { prompt: "Which 3D shape is this?", stage: '<div class="qbig">' + emoji + "</div>", options: wordOpts(name, data.map((x) => x[0]), 3), correct: name, speak: "Which 3D shape is this?" };
}}); }
function startSHalf2() { quizStart({ mode: "s-half2", title: "Half Shapes", hint: "Which shape is a half?", winTitle: "Half shape hero! 🪵", gen() {
  return { prompt: "Which is HALF of a circle?", stage: '<div class="qbig">⦿</div>', options: wordOpts("Half Circle", ["Half Circle", "Full Circle", "Square", "Triangle"], 3), correct: "Half Circle", speak: "Which is half of a circle?" };
}}); }
function startSHouse() { quizStart({ mode: "s-house", title: "Build a House", hint: "Which shape is the roof?", winTitle: "House builder! 🏠", gen() {
  return { prompt: "Which shape is the ROOF of a house?", stage: '<div class="qbig">🏠</div>', options: wordOpts("Triangle", ["Triangle", "Square", "Circle", "Rectangle"], 3), correct: "Triangle", speak: "Which shape is the roof of a house?" };
}}); }
function startSSort2() { quizStart({ mode: "s-sort2", title: "Shape Sort 2", hint: "Which shape has that many sides?", winTitle: "Shape sorter! 📦", gen() {
  const data = [["Triangle", 3], ["Square", 4], ["Pentagon", 5], ["Hexagon", 6]];
  const [name, sides] = pick(data);
  return { prompt: "Which shape has " + sides + " sides?", stage: '<div class="qbig">' + sides + " sides</div>", options: wordOpts(name, data.map((x) => x[0]), 3), correct: name, speak: "Which shape has " + sides + " sides?" };
}}); }

/* ============================================================
   CLASS 1–3 BIG KIDS — 16 new games (b-*)
   ============================================================ */
function startBMul45() { quizStart({ mode: "b-mul45", title: "Times 4 & 5", hint: "Multiply 4s and 5s!", winTitle: "Times tables pro! ✖️", gen() {
  const m = pick([4, 5]), n = ri(2, 8), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 8, 40), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startBDiv3() { quizStart({ mode: "b-div3", title: "Division by 3", hint: "Share into 3 equal groups!", winTitle: "Division champ! ➗", gen() {
  const n = ri(2, 9), c = 3 * n;
  return { prompt: c + " ÷ 3 = ?", stage: '<div class="qbig">' + c + " ÷ 3 = ?</div>", options: numOpts(n, 2, 9), correct: n, speak: c + " divided by 3 equals?" };
}}); }
function startBAdd100() { quizStart({ mode: "b-add100", title: "Add Hundreds", hint: "Add big round numbers!", winTitle: "Hundreds hero! 💯", gen() {
  const a = ri(1, 8) * 100, b = ri(1, 8) * 100, c = a + b;
  return { prompt: a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + " = ?</div>", options: optsFrom(c, [200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1400, 1500, 1600]).map((v) => qOpt(v, v)), correct: c, speak: a + " plus " + b + " equals?" };
}}); }
function startBSub100() { quizStart({ mode: "b-sub100", title: "Subtract Hundreds", hint: "Take away hundreds!", winTitle: "Hundreds subtractor! 🧮", gen() {
  const a = ri(4, 9) * 100, b = ri(1, 3) * 100, c = a - b;
  return { prompt: a + " − " + b + " = ?", stage: '<div class="qbig">' + a + " − " + b + " = ?</div>", options: optsFrom(c, [100, 200, 300, 400, 500, 600, 700, 800]).map((v) => qOpt(v, v)), correct: c, speak: a + " minus " + b + " equals?" };
}}); }
function startBMoney2() { quizStart({ mode: "b-money2", title: "Money Change", hint: "How much change do you get back?", winTitle: "Change champ! 💰", gen() {
  const price = ri(2, 9) * 5, paid = Math.ceil((price + ri(1, 15)) / 10) * 10, c = paid - price;
  return { prompt: "Item costs " + price + "¢. You pay " + paid + "¢. Change?", stage: '<div class="qbig">💰 ' + price + "¢ → " + paid + "¢</div>", options: numOpts(c, 1, 18), correct: c, speak: "How much change?" };
}}); }
function startBClock2() { quizStart({ mode: "b-clock2", title: "Clock Minutes", hint: "Half past the hour!", winTitle: "Clock minutes master! 🕐", gen() {
  const h = ri(1, 12);
  const correct = h + ":30";
  return { prompt: "The hour hand is just past " + h + " and the minute hand is on 6. What time is it?", stage: '<div class="qbig">🕐</div>', options: wordOpts(correct, [correct, h + ":00", ((h % 12) + 1) + ":30", h + ":15"], 3), correct, speak: "What time is it?" };
}}); }
function startBFrac2() { quizStart({ mode: "b-frac2", title: "Fraction Halves", hint: "What fraction is shaded?", winTitle: "Fraction half hero! 🍰", gen() {
  return { prompt: "What fraction of the circle is shaded?", stage: '<div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(90deg,#ff8eb5 50%,#eee 50%)"></div>', options: wordOpts("1/2", ["1/2", "1/4", "1/3", "3/4"], 3), correct: "1/2", speak: "What fraction is shaded?" };
}}); }
function startBFrac3() { quizStart({ mode: "b-frac3", title: "Fraction Quarters", hint: "Count the equal parts!", winTitle: "Quarter fraction star! 🍕", gen() {
  const shaded = pick([1, 2, 3]);
  const pct = shaded * 25;
  const frac = shaded + "/4";
  return { prompt: "What fraction is shaded?", stage: '<div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(90deg,#72c9f5 ' + pct + "%,#eee " + pct + '%)"></div>', options: wordOpts(frac, ["1/4", "2/4", "3/4", "4/4"], 3), correct: frac, speak: "What fraction is shaded?" };
}}); }
function startBWordProb() { quizStart({ mode: "b-word", title: "Word Problems", hint: "Read carefully, then solve!", winTitle: "Word problem wizard! 📖", gen() {
  const a = ri(4, 12), b = ri(2, a - 2);
  if (Math.random() < 0.5) {
    return { prompt: "Sara has " + a + " apples and gets " + b + " more. How many now?", stage: '<div class="qbig">🍎 ' + a + " + " + b + "</div>", options: numOpts(a + b, a - 2, a + b + 3), correct: a + b, speak: "Sara has " + a + " apples and gets " + b + " more. How many now?" };
  }
  return { prompt: "Tom had " + a + " balloons and gave " + b + " away. How many left?", stage: '<div class="qbig">🎈 ' + a + " − " + b + "</div>", options: numOpts(a - b, Math.max(1, a - b - 3), a - b + 3), correct: a - b, speak: "Tom had " + a + " balloons and gave " + b + " away. How many left?" };
}}); }
function startBMeasure2() { quizStart({ mode: "b-measure2", title: "Measure cm", hint: "Compare lengths in centimetres!", winTitle: "Measure master! 📐", gen() {
  let a = ri(8, 20), b = ri(8, 20); if (a === b) b = a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which length is LONGER?", stage: '<div class="quiz-bar" style="width:' + (a * 8) + 'px"></div><div class="quiz-bar" style="width:' + (b * 8) + 'px;background:#ff8eb5"></div><div class="qbig">' + a + " cm &nbsp;vs&nbsp; " + b + " cm</div>", options: [qOpt(a + " cm", a), qOpt(b + " cm", b)], correct, speak: "Which length is longer?" };
}}); }
function startBArea() { quizStart({ mode: "b-area", title: "Area Explorer", hint: "Area = length × width!", winTitle: "Area ace! 🟦", gen() {
  const l = ri(2, 5), w = ri(2, 5), c = l * w;
  return { prompt: "What is the area of a " + l + " × " + w + " rectangle?", stage: '<div class="qbig">' + l + " × " + w + "</div>", options: numOpts(c, 4, 25), correct: c, speak: "What is the area?" };
}}); }
function startBPerim() { quizStart({ mode: "b-perim", title: "Perimeter", hint: "Perimeter of a square = side × 4!", winTitle: "Perimeter pro! 🔲", gen() {
  const s = ri(2, 6), c = s * 4;
  return { prompt: "A square has sides of " + s + " cm. What is its perimeter?", stage: '<div class="qbig">⬜ ' + s + " cm</div>", options: numOpts(c, 6, 26), correct: c, speak: "What is the perimeter?" };
}}); }
function startBData() { quizStart({ mode: "b-data", title: "Data Chart", hint: "Which bar is the tallest?", winTitle: "Data detective! 📊", gen() {
  const items = ["🍎 Apples", "🍌 Bananas", "🍇 Grapes"];
  const heights = shuffle([35, 55, 75]);
  const correct = items[heights.indexOf(Math.max(...heights))];
  const stage = items.map((it, i) => '<div style="text-align:center"><div class="quiz-bar" style="width:44px;height:' + heights[i] + 'px;background:#82dfa3"></div>' + it + "</div>").join("");
  return { prompt: "Which bar is the TALLEST?", stage, options: wordOpts(correct, items, 3), correct, speak: "Which bar is the tallest?" };
}}); }
function startBLogic2() { quizStart({ mode: "b-logic2", title: "Logic Puzzle", hint: "Think step by step!", winTitle: "Logic legend! 🧠", gen() {
  const data = [
    ["All cats are animals. A cat is...", "An animal", ["An animal", "A chair", "A car"]],
    ["Which is heavier: a kilo of feathers or a kilo of bricks?", "Same weight", ["Same weight", "Feathers", "Bricks"]],
    ["If it rains, the ground gets wet. It is raining. The ground is...", "Wet", ["Wet", "Dry", "Hot"]],
    ["A triangle has 3 sides. A square has...", "4 sides", ["4 sides", "3 sides", "5 sides"]]
  ];
  const [q, correct, opts] = pick(data);
  return { prompt: q, stage: '<div class="qbig">🧩</div>', options: wordOpts(correct, opts, 3), correct, speak: q };
}}); }
function startBSpell2() { quizStart({ mode: "b-spell2", title: "Spell It Right", hint: "Which spelling is correct?", winTitle: "Spelling superstar! ✏️", gen() {
  const data = [["CAT", ["CAT", "CTA", "TAC"]], ["DOG", ["DOG", "DGO", "OGD"]], ["SUN", ["SUN", "SNU", "NSU"]], ["FISH", ["FISH", "FIHS", "SHIF"]], ["BIRD", ["BIRD", "BRID", "DBIR"]]];
  const [correct, opts] = pick(data);
  return { prompt: "Which word is spelled RIGHT?", stage: '<div class="qbig">✏️</div>', options: wordOpts(correct, opts, 3), correct, speak: "Which word is spelled right?" };
}}); }
function startBScramble2() { quizStart({ mode: "b-scramble2", title: "Scramble 2", hint: "Unscramble the letters to make a word!", winTitle: "Scramble solver! 🔤", gen() {
  const data = [["APPLE", "🍎"], ["BANANA", "🍌"], ["TIGER", "🐯"], ["HORSE", "🐴"], ["HOUSE", "🏠"]];
  const [word, emoji] = pick(data);
  let scrambled = shuffle(word.split("")).join("");
  while (scrambled === word) scrambled = shuffle(word.split("")).join("");
  const others = pickFrom(data.filter((x) => x[0] !== word).map((x) => x[0]), 2);
  return { prompt: "Unscramble: " + scrambled, stage: '<div class="qbig">' + emoji + " " + scrambled + "</div>", options: wordOpts(word, [word, ...others], 3), correct: word, speak: "Unscramble the letters." };
}}); }

function startSBig() { quizStart({ mode: "s-big", title: "Big or Small", hint: "Count only the BIG shapes!", winTitle: "Big shape boss! 🐘", gen() {
  const name = pick(["Circle", "Square", "Star", "Heart"]);
  const nBig = ri(2, 4), nSmall = ri(2, 4);
  const items = [];
  for (let i = 0; i < nBig; i++) items.push(90);
  for (let i = 0; i < nSmall; i++) items.push(40);
  const stage = shuffle(items).map((sz) => qShapeHTML(name, null, sz)).join("");
  return { prompt: "How many BIG " + name.toLowerCase() + "s are there?", stage, options: numOpts(nBig, 1, 5), correct: nBig, speak: "How many big shapes are there?" };
}}); }

/* ============================================================
   PHASE 3 — CLASS 4-5 SUPERSTARS (s-*) — 30 new adaptive games.
   gen(round, level): level 1..3 scales the ranges; the quiz
   engine steps level up after two first-try wins and down
   after a miss (still 10 rounds, no-fail retry).
   ============================================================ */
function startSMul67() { quizStart({ mode: "s-mul67", title: "Times 6 & 7", hint: "Multiply 6s and 7s!", winTitle: "Times 6 & 7 star! ✖️", adaptive: true, gen(round, level) {
  const m = pick([6, 7]), n = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 12), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 8, 84), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startSMul89() { quizStart({ mode: "s-mul89", title: "Times 8 & 9", hint: "Multiply 8s and 9s!", winTitle: "Times 8 & 9 master! ✖️", adaptive: true, gen(round, level) {
  const m = pick([8, 9]), n = level === 1 ? ri(2, 4) : level === 2 ? ri(2, 6) : ri(3, 12), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 16, 108), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startSDiv45() { quizStart({ mode: "s-div45", title: "Division 4 & 5", hint: "Divide by 4 or 5!", winTitle: "Division 4 & 5 champ! ➗", adaptive: true, gen(round, level) {
  const d = pick([4, 5]), q = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 12), c = d * q;
  return { prompt: c + " ÷ " + d + " = ?", stage: '<div class="qbig">' + c + " ÷ " + d + " = ?</div>", options: numOpts(q, 2, 12), correct: q, speak: c + " divided by " + d + " equals?" };
}}); }
function startSAdd3() { quizStart({ mode: "s-add3", title: "Add 3-Digit Numbers", hint: "Add big numbers!", winTitle: "Big adder! ➕", adaptive: true, gen(round, level) {
  const hi = level === 1 ? 300 : level === 2 ? 600 : 900;
  const a = ri(100, hi), b = ri(100, hi), c = a + b;
  return { prompt: a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + " = ?</div>", options: numOpts(c, Math.max(1, c - 30), c + 30), correct: c, speak: a + " plus " + b + " equals?" };
}}); }
function startSSub3() { quizStart({ mode: "s-sub3", title: "Subtract 3-Digit", hint: "Take away big numbers!", winTitle: "Big subtractor! ➖", adaptive: true, gen(round, level) {
  const a = level === 1 ? ri(300, 500) : level === 2 ? ri(400, 700) : ri(500, 900);
  const b = level === 1 ? ri(100, 200) : level === 2 ? ri(100, 300) : ri(200, 400), c = a - b;
  return { prompt: a + " − " + b + " = ?", stage: '<div class="qbig">' + a + " − " + b + " = ?</div>", options: numOpts(c, Math.max(1, c - 30), c + 30), correct: c, speak: a + " minus " + b + " equals?" };
}}); }
function startSMul2D() { quizStart({ mode: "s-mul2d", title: "Multiply 2-Digit", hint: "Multiply a 2-digit number!", winTitle: "2-digit multiplier! ✖️", adaptive: true, gen(round, level) {
  const a = level === 1 ? ri(11, 20) : level === 2 ? ri(11, 30) : ri(21, 49);
  const b = level === 1 ? ri(2, 3) : level === 2 ? ri(2, 5) : ri(3, 9), c = a * b;
  return { prompt: a + " × " + b + " = ?", stage: '<div class="qbig">' + a + " × " + b + " = ?</div>", options: numOpts(c, Math.max(1, c - 20), c + 20), correct: c, speak: a + " times " + b + " equals?" };
}}); }
function startSFrac5() { quizStart({ mode: "s-frac5", title: "Fractions in Fifths", hint: "Count the fifths!", winTitle: "Fifths fraction star! 🍕", adaptive: true, gen(round, level) {
  const shaded = level === 1 ? pick([1, 2]) : ri(1, 4), pct = shaded * 20, frac = shaded + "/5";
  return { prompt: "What fraction of the bar is shaded?", stage: '<div style="width:220px;height:44px;border-radius:10px;background:linear-gradient(90deg,#72c9f5 ' + pct + "%,#eee " + pct + '%)"></div>', options: wordOpts(frac, ["1/5", "2/5", "3/5", "4/5"], 3), correct: frac, speak: "What fraction is shaded?" };
}}); }
function startSDecimal() { quizStart({ mode: "s-decimal", title: "Tenths & Decimals", hint: "Tenths are tenths!", winTitle: "Decimal detective! 🔟", adaptive: true, gen(round, level) {
  const n = ri(1, 9), correct = "0." + n;
  return { prompt: n + " tenths is written as...?", stage: '<div class="qbig">' + n + " tenths</div>", options: wordOpts(correct, [correct, "0.0" + n, n + ".0", "1." + n], 3), correct, speak: n + " tenths as a decimal?" };
}}); }
function startSRound100() { quizStart({ mode: "s-round100", title: "Round to 100", hint: "Round to the nearest hundred!", winTitle: "Rounding rocket! 💯", adaptive: true, gen(round, level) {
  const n = level === 1 ? ri(101, 499) : level === 2 ? ri(101, 899) : ri(101, 999);
  const correct = String(Math.round(n / 100) * 100);
  return { prompt: "Round " + n + " to the nearest 100.", stage: '<div class="qbig">' + n + "</div>", options: wordOpts(correct, [correct, String(+correct - 100), String(+correct + 100), String(n)], 3), correct, speak: "Round " + n + " to the nearest hundred." };
}}); }
function startSWord2() { quizStart({ mode: "s-word2", title: "2-Step Word Problems", hint: "Two steps! Read slowly.", winTitle: "2-step wizard! 📖", adaptive: true, gen(round, level) {
  const hi = level === 1 ? 20 : level === 2 ? 40 : 60;
  if (Math.random() < 0.5) {
    const a = ri(5, hi), b = ri(2, 4), c = ri(2, 5), ans = a + b * c;
    return { prompt: "Sara has " + a + " stickers. She buys " + b + " packs of " + c + ". How many now?", stage: '<div class="qbig">🧒 ' + a + " + " + b + " × " + c + "</div>", options: numOpts(ans, Math.max(1, ans - 10), ans + 10), correct: ans, speak: "Sara has " + a + " stickers. She buys " + b + " packs of " + c + ". How many now?" };
  }
  const a = ri(30, hi + 20), b = ri(5, 15), c = ri(3, 10), ans = a - b - c;
  return { prompt: "A shop has " + a + " apples. It sells " + b + ", then " + c + " more. How many left?", stage: '<div class="qbig">🍎 ' + a + " − " + b + " − " + c + "</div>", options: numOpts(ans, Math.max(1, ans - 10), ans + 10), correct: ans, speak: "A shop has " + a + " apples. It sells " + b + ", then " + c + " more. How many left?" };
}}); }
function startSSyn() { quizStart({ mode: "s-syn", title: "Synonyms", hint: "Same meaning, different word!", winTitle: "Synonym star! 🔄", adaptive: true, gen(round, level) {
  const data = [["Happy", "Joyful"], ["Fast", "Quick"], ["Big", "Huge"], ["Smart", "Clever"], ["Brave", "Bold"], ["Kind", "Gentle"], ["Bright", "Shiny"], ["Strong", "Mighty"]];
  const [word, correct] = pick(data);
  return { prompt: "Which word means the same as " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "Which word means the same as " + word + "?" };
}}); }
function startSAnt() { quizStart({ mode: "s-ant", title: "Opposites Challenge", hint: "Find the opposite!", winTitle: "Opposite oracle! ↔️", adaptive: true, gen(round, level) {
  const data = [["Hot", "Cold"], ["Happy", "Sad"], ["Tall", "Short"], ["Strong", "Weak"], ["Fast", "Slow"], ["Early", "Late"], ["Rich", "Poor"], ["Safe", "Dangerous"]];
  const [word, correct] = pick(data);
  return { prompt: "What is the opposite of " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What is the opposite of " + word + "?" };
}}); }
function startSSentence() { quizStart({ mode: "s-sentence", title: "Punctuation Pro", hint: "Pick the correctly punctuated sentence!", winTitle: "Punctuation pro! ✍️", adaptive: true, gen(round, level) {
  const data = [
    ["What is your name?", ["What is your name?", "What is your name", "What is your name!"]],
    ["I love reading books.", ["I love reading books.", "I love reading books", "i love reading books."]],
    ["Wow, that was amazing!", ["Wow, that was amazing!", "Wow that was amazing", "Wow, that was amazing."]],
    ["She runs every morning.", ["She runs every morning.", "She runs every morning", "she runs every morning."]]
  ];
  const [correct, opts] = pick(data);
  return { prompt: "Which sentence is punctuated correctly?", stage: '<div class="qbig">✍️</div>', options: wordOpts(correct, opts, 3), correct, speak: "Which sentence is punctuated correctly?" };
}}); }
function startSPlural2() { quizStart({ mode: "s-plural2", title: "Plurals Challenge", hint: "Make it plural!", winTitle: "Plural pro! 👯", adaptive: true, gen(round, level) {
  const data = [["CHILD", "CHILDREN"], ["FOOT", "FEET"], ["TOOTH", "TEETH"], ["GOOSE", "GEESE"], ["MAN", "MEN"], ["WOMAN", "WOMEN"], ["MOUSE", "MICE"], ["BOX", "BOXES"]];
  const [word, correct] = pick(data);
  return { prompt: "What is the plural of " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What is the plural of " + word + "?" };
}}); }
function startSSpell3() { quizStart({ mode: "s-spell3", title: "Spell It Perfect", hint: "Which spelling is correct?", winTitle: "Spelling perfectionist! ✏️", adaptive: true, gen(round, level) {
  const data = [
    ["BEAUTIFUL", ["BEAUTIFUL", "BEAUTIFULL", "BUEATIFUL"]],
    ["SCHOOL", ["SCHOOL", "SKOOL", "SCHOL"]],
    ["FRIEND", ["FRIEND", "FREND", "FRIENND"]],
    ["THANK", ["THANK", "THANGK", "THNK"]],
    ["WATER", ["WATER", "WAETR", "WATAR"]],
    ["GARDEN", ["GARDEN", "GARDEEN", "GARDENN"]]
  ];
  const [correct, opts] = pick(data);
  return { prompt: "Which word is spelled correctly?", stage: '<div class="qbig">✏️</div>', options: wordOpts(correct, opts, 3), correct, speak: "Which word is spelled correctly?" };
}}); }
function startSHindi3() { quizStart({ mode: "s-hindi3", title: "Hindi Consonants", hint: "Find the Hindi letter!", winTitle: "Hindi consonant champ! 🕉️", adaptive: true, gen(round, level) {
  const all = ["क", "ख", "ग", "घ", "च", "छ", "ट", "ड", "प", "फ", "ब", "म"];
  const correct = pick(all);
  return { prompt: "Find the letter: " + correct, stage: '<div class="qbig">' + correct + "</div>", options: wordOpts(correct, all, 3), correct, speak: "Find the letter." };
}}); }
function startSHindiWord2() { quizStart({ mode: "s-hindiword2", title: "Hindi Word Meanings", hint: "What does the Hindi word mean?", winTitle: "Hindi meaning master! 📖", adaptive: true, gen(round, level) {
  const data = [["सूरज", "Sun"], ["चाँद", "Moon"], ["पानी", "Water"], ["पेड़", "Tree"], ["फूल", "Flower"], ["रोटी", "Bread"], ["दूध", "Milk"], ["स्कूल", "School"]];
  const [word, correct] = pick(data);
  return { prompt: "What does " + word + " mean in English?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What does this Hindi word mean?" };
}}); }
function startSHindiGram() { quizStart({ mode: "s-hindigram", title: "Hindi Grammar", hint: "What kind of word is it?", winTitle: "Hindi grammar star! ✍️", adaptive: true, gen(round, level) {
  const data = [["पेन", "Noun (thing)"], ["खेलना", "Verb (action)"], ["मेरा", "Possessive (my)"], ["बहुत", "Adverb (how much)"], ["लड़का", "Noun (person)"], ["दौड़ना", "Verb (action)"]];
  const [word, correct] = pick(data);
  return { prompt: "What kind of word is " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, ["Noun (thing)", "Verb (action)", "Possessive (my)", "Adverb (how much)"], 3), correct, speak: "What kind of word is this?" };
}}); }
function startSHindiNums() { quizStart({ mode: "s-hindinums", title: "Hindi Numbers", hint: "How many is the Hindi number?", winTitle: "Hindi number ninja! 🔢", adaptive: true, gen(round, level) {
  const data = [["एक", "1"], ["दो", "2"], ["तीन", "3"], ["चार", "4"], ["पाँच", "5"], ["छह", "6"], ["सात", "7"], ["आठ", "8"], ["नौ", "9"], ["दस", "10"]];
  const [word, correct] = pick(data);
  return { prompt: "How many is " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "How many is this Hindi number?" };
}}); }
function startSHindiSent() { quizStart({ mode: "s-hindisent", title: "Hindi Sentences", hint: "What does the sentence mean?", winTitle: "Hindi sentence star! 💬", adaptive: true, gen(round, level) {
  const data = [["मैं स्कूल जाता हूँ।", "I go to school."], ["मुझे पानी चाहिए।", "I want water."], ["यह मेरा घर है।", "This is my house."], ["मैं खेलना चाहता हूँ।", "I want to play."]];
  const [sent, correct] = pick(data);
  return { prompt: "What does this sentence mean?", stage: '<div class="qbig">' + sent + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What does this sentence mean?" };
}}); }
function startSMix3() { quizStart({ mode: "s-mix3", title: "Colour Mixing Master", hint: "Mix two colours!", winTitle: "Colour mixing master! 🎨", adaptive: true, gen(round, level) {
  const [c1, c2, correct] = pick(Q_MIXES);
  return { prompt: "Mix " + c1 + " + " + c2 + " = ?", stage: '<div class="qbig">' + c1 + " + " + c2 + "</div>", options: wordOpts(correct, Q_MIXES.map(m => m[2]), 3), correct, speak: "Mix " + c1 + " and " + c2 + ". What colour?" };
}}); }
function startSShade() { quizStart({ mode: "s-shade", title: "Light & Shade", hint: "Is the colour light or dark?", winTitle: "Shade specialist! 🌗", adaptive: true, gen(round, level) {
  const data = [["#FFD9A0", "Light"], ["#B34700", "Dark"], ["#A8EFFF", "Light"], ["#1B4F72", "Dark"], ["#FF8EB5", "Light"], ["#7A1E3A", "Dark"]];
  const [hex, correct] = pick(data);
  return { prompt: "Is this colour light or dark?", stage: '<div style="width:120px;height:120px;border-radius:20px;background:' + hex + '"></div>', options: wordOpts(correct, ["Light", "Dark"], 2), correct, speak: "Is this colour light or dark?" };
}}); }
function startSPatternC() { quizStart({ mode: "s-patternc", title: "Colour Patterns", hint: "What colour comes next?", winTitle: "Pattern perfectionist! 🔁", adaptive: true, gen(round, level) {
  const pair = pick([["Red", "Blue"], ["Green", "Yellow"], ["Purple", "Orange"]]);
  const len = level === 1 ? 4 : level === 2 ? 5 : 6;
  const seq = []; for (let i = 0; i < len; i++) seq.push(pair[i % 2]);
  const correct = pair[len % 2];
  return { prompt: "What colour comes next?", stage: '<div class="qbig">' + seq.join(" → ") + " → ?</div>", options: wordOpts(correct, ["Red", "Blue", "Green", "Yellow", "Purple", "Orange"], 3), correct, speak: "What colour comes next?" };
}}); }
function startSPerim2() { quizStart({ mode: "s-perim2", title: "Perimeter Challenge", hint: "Perimeter = all the sides added!", winTitle: "Perimeter pro! 🔲", adaptive: true, gen(round, level) {
  const l = level === 1 ? ri(3, 6) : level === 2 ? ri(4, 9) : ri(5, 12);
  const w = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 11), c = 2 * (l + w);
  return { prompt: "Perimeter of a " + l + " by " + w + " rectangle?", stage: '<div class="qbig">' + l + " × " + w + "</div>", options: numOpts(c, Math.max(1, c - 6), c + 6), correct: c, speak: "Perimeter of a " + l + " by " + w + " rectangle?" };
}}); }
function startSArea2() { quizStart({ mode: "s-area2", title: "Area Challenge", hint: "Area = length × width!", winTitle: "Area ace! 🟦", adaptive: true, gen(round, level) {
  const l = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 12);
  const w = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 7) : ri(4, 10), c = l * w;
  return { prompt: "Area of a " + l + " by " + w + " rectangle?", stage: '<div class="qbig">' + l + " × " + w + "</div>", options: numOpts(c, Math.max(1, c - 10), c + 10), correct: c, speak: "Area of a " + l + " by " + w + " rectangle?" };
}}); }
function startS3D2() { quizStart({ mode: "s-3d2", title: "3D Shapes Challenge", hint: "How many faces does it have?", winTitle: "3D shape scholar! 🧊", adaptive: true, gen(round, level) {
  const data = [["Cube", "6 square faces"], ["Cuboid", "6 rectangular faces"], ["Cone", "1 circular base"], ["Cylinder", "2 circular bases"], ["Sphere", "No flat faces"], ["Pyramid", "4 triangular sides"]];
  const [shape, correct] = pick(data);
  return { prompt: "What is special about a " + shape + "?", stage: '<div class="qbig">' + shape + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What is special about a " + shape + "?" };
}}); }
function startSAngle() { quizStart({ mode: "s-angle", title: "Angle Types", hint: "Right, acute or obtuse?", winTitle: "Angle expert! 📐", adaptive: true, gen(round, level) {
  const data = [["90°", "Right angle"], ["45°", "Acute angle"], ["135°", "Obtuse angle"], ["30°", "Acute angle"], ["120°", "Obtuse angle"], ["90°", "Right angle"]];
  const [deg, correct] = pick(data);
  return { prompt: "What type of angle is " + deg + "?", stage: '<div class="qbig">' + deg + "</div>", options: wordOpts(correct, ["Right angle", "Acute angle", "Obtuse angle"], 3), correct, speak: "What type of angle is " + deg + "?" };
}}); }
function startSSeq() { quizStart({ mode: "s-seq", title: "Number Sequences", hint: "Find the pattern!", winTitle: "Sequence solver! 🔢", adaptive: true, gen(round, level) {
  const start = ri(2, 20), step = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 9) : ri(4, 12);
  const seq = [start, start + step, start + step * 2, start + step * 3], correct = start + step * 4;
  return { prompt: "What comes next?", stage: '<div class="qbig">' + seq.join(", ") + ", ?</div>", options: numOpts(correct, Math.max(1, correct - 10), correct + 10), correct, speak: "What comes next in the sequence?" };
}}); }
function startSOdd2() { quizStart({ mode: "s-odd2", title: "Odd One Out Pro", hint: "Which one does not belong?", winTitle: "Odd-one-out oracle! 👀", adaptive: true, gen(round, level) {
  const data = [
    ["🍎 🍎 🍎 🍇", "🍇", ["🍎", "🍇", "🍌"]],
    ["🐶 🐶 🐱 🐶", "🐱", ["🐶", "🐱", "🐘"]],
    ["1 2 3 5", "5", ["1", "3", "5"]],
    ["🚗 🚗 🛫 🚗", "🛫", ["🚗", "🛫", "🚂"]]
  ];
  const [stage, correct, pool] = pick(data);
  return { prompt: "Which one is the odd one out?", stage: '<div class="qbig">' + stage + "</div>", options: wordOpts(correct, pool, 3), correct, speak: "Which one is the odd one out?" };
}}); }
function startSReason() { quizStart({ mode: "s-reason", title: "Reasoning Riddles", hint: "Think it through!", winTitle: "Reasoning superstar! 🧠", adaptive: true, gen(round, level) {
  const data = [
    ["If all cats are animals, and Milo is a cat, Milo is a...", "Animal", ["Animal", "Rock", "Cloud"]],
    ["If today is Monday, tomorrow is...", "Tuesday", ["Tuesday", "Sunday", "Friday"]],
    ["A square has 4 equal sides. A shape with 4 equal sides is a...", "Square", ["Square", "Triangle", "Circle"]],
    ["If it rains, the ground gets wet. It is raining. The ground is...", "Wet", ["Wet", "Dry", "Hot"]]
  ];
  const [q, correct, opts] = pick(data);
  return { prompt: q, stage: '<div class="qbig">🧠</div>', options: wordOpts(correct, opts, 3), correct, speak: q };
}}); }
