/* 01-core.js — Shared DOM helpers, static data (words/objects) and global game state. Load order matters: classic (non-module) scripts share one global scope. */
﻿
"use strict";
/* ============================================================
   LITTLE MIND GAMES — 186 games (73 dedicated screens incl. 6 arcade + 113 shared-quiz games) for Nursery to Class 5.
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

/* One color registry (Phase 2): COLORS above is the single source of truth —
   every game paints a named color the same way. COLOR_LIST / COLOR_BY_NAME /
   COLOR_NAMES are precomputed once so lookups are O(1) instead of scanning
   COLORS inside loops, and colorHex() is the one accessor games use. */
const COLOR_LIST = COLORS.map((c) => ({ name: c[0], hex: c[1] }));
const COLOR_BY_NAME = new Map(COLOR_LIST.map((c) => [c.name, c]));
const COLOR_NAMES = COLORS.map((c) => c[0]);
function colorHex(name) { const c = COLOR_BY_NAME.get(name); return c ? c.hex : null; }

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
let starsAtGameStart = 0; // stars total when the current game began — the win screen reports `stars - starsAtGameStart` (earned THIS game), never the lifetime total
let locked = false;   // block taps during animations
let soundOn = true;   // voice (speech synthesis) toggle
let certName = "";    // remembered name on the certificate
let musicOn = true;   // music preference (independent of voice toggle)
let selectedBand = null; // My Class band (0-4) chosen by the child/parent
let dailyDone = {};      // "YYYY-MM-DD" -> number of Daily Adventure games finished that day
let dailyLaunchedKey = null; // date key of the Daily Adventure game currently playing
let dailyLaunchedGame = null; // GAMES key of the Daily Adventure game launched (only this game's win counts)
let lastDailyPlayed = null; // GAMES key of the Daily game that just won — captured in winGame BEFORE recordDailyCompletion clears dailyLaunchedGame, so the win screen's "Play Next" offers the next DAILY card (not a category card that would clear the daily launch state)
const dailyRecorded = new Set(); // "date|gameKey" already counted, so replays do not double-count
let gamesWon = new Set(); // which games the child has completed
let gameProgress = {};     // game screen id -> stars earned in that game (max 10)
const GAME_PROGRESS_MAX = 10;

/* ---------- grown-ups settings (For Grown-Ups panel) ----------
   volumeLevel: master volume 0..1 for SFX + music + speech (soundOn/musicOn
   remain the individual on/off toggles).
   dailyLimitMin: daily screen-time limit in minutes (0 = off); a gentle
   break overlay appears once today's visible play time reaches it.
   analyticsConsent: usage-data sharing is OPT-IN — false by default, so no
   analytics leaves the device until a grown-up switches it on.
   playTotalSec / playTodayKey / playTodaySec: LOCAL-only play-time stats
   (visible time only, never uploaded), shown in the panel. */
let volumeLevel = 1;
let dailyLimitMin = 0;
let analyticsConsent = false;
let playTotalSec = 0;
let playTodayKey = "";
let playTodaySec = 0;

/* coachSeen: the first-run coach marks (coach.js) have been shown/dismissed
   on this device. One-shot onboarding; a full progress reset clears it so a
   different family on the same device gets the tour again. */
let coachSeen = false;

/* Pull-to-refresh guard (belt-and-braces for browsers where
   overscroll-behavior alone is ignored, e.g. older Safari): block a
   vertical drag only when it would scroll past the edge of the
   nearest scrollable screen, or when no screen can scroll at all.
   Drags that can still scroll inside a screen, and touch-action:none
   game drags (tracing, shape building), are left untouched. */
let ptrStartY = null;
document.addEventListener("touchstart", (e) => {
  ptrStartY = e.touches[0] ? e.touches[0].clientY : null;
}, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (ptrStartY === null || e.touches.length !== 1) return;
  const deltaY = e.touches[0].clientY - ptrStartY;
  if (Math.abs(deltaY) < 4) return;
  let el = e.target instanceof Element ? e.target : null;
  while (el && el !== document.body) {
    if (getComputedStyle(el).touchAction === "none") return; // game drag
    if (el.scrollHeight > el.clientHeight + 1) {
      const overflowY = getComputedStyle(el).overflowY;
      if (overflowY === "auto" || overflowY === "scroll") {
        const atTop = el.scrollTop <= 0;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if (deltaY > 0 && !atTop) return;  // finger down, can scroll up
        if (deltaY < 0 && !atBottom) return; // finger up, can scroll down
        e.preventDefault(); // at an edge: no pull-to-refresh
        return;
      }
    }
    el = el.parentElement;
  }
  e.preventDefault(); // no scrollable screen: never scroll the document
}, { passive: false });
const ptrReset = () => { ptrStartY = null; };
document.addEventListener("touchend", ptrReset, { passive: true });
document.addEventListener("touchcancel", ptrReset, { passive: true });

