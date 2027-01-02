/* 07-helpers.js — Shared helpers: shuffle, option builders, renderers, shapeDiv. Load order matters: classic (non-module) scripts share one global scope. */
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

/* One distractor builder (Phase 2): the correct answer plus `count` distinct
   wrong answers drawn uniformly from `pool`, all shuffled together. `isWrong`
   narrows what counts as a wrong answer (default: anything !== correct).
   Replaces the copy-pasted "shuffle(pool.filter(...)).slice(0, n)" one-liners
   across the colour/shape games. The NUMERIC generators (makeOptions above,
   makeMissingOptions, and the games' nearOptions/coinOptions) keep their own
   tuned distributions — near-bias, coin steps, board exclusion — which are
   deliberately different from plain uniform sampling, so they stay separate. */
function buildDistractors(correct, pool, count = 3, isWrong = (x) => x !== correct) {
  const wrongs = shuffle(pool.filter(isWrong)).slice(0, count);
  return shuffle([correct, ...wrongs]);
}

/* One dedicated-game starter (Phase 3): the audio ping, mode switch, per-game
   state reset, first-round render, and screen switch that every dedicated
   game's start*() repeated by hand. `reset` carries the round counter and any
   other per-game state; `next` renders round 1. Games render BEFORE show(),
   exactly as the hand-written originals did. Starters with real setup logic
   (canvas sizing, deck builds, multi-step flows) keep their own body. */
function startGame(cfg) {
  ensureAudio(); sndPop();
  mode = cfg.mode;
  if (cfg.reset) cfg.reset();
  cfg.next();
  /* keepSpeech: cfg.next() may have spoken round 1's prompt already —
     show() must not cancel it (see navigation.js). */
  show(cfg.screen, { keepSpeech: true });
}

/* One answer skeleton for the dedicated round-based games (Phase 3): the
   lock → celebrate → advance, or nudge → shake sequence every answer handler
   repeated by hand. `correct` is computed at the call site (each game knows
   its own comparison); cfg carries the copy and `advance` (round++ then
   next-or-win). `reveal` paints any per-round DOM tweak a correct answer
   earns; `shake` defaults on (a few games never shake). Games with multi-step
   mechanics (memory pairs, painting, tile placement) keep their own handlers. */
function answerTap(cfg, correct, btn, e) {
  if (locked) return;
  if (!correct) {
    sndBoop();
    ohFb(cfg.fb, cfg.wrongMsg);
    if (cfg.shake !== false && btn) {
      btn.classList.add("shake");
      later(() => btn.classList.remove("shake"), 450);
    }
    return;
  }
  locked = true;
  sndYay();
  addStar(e);
  yayFb(cfg.fb, cfg.okMsg);
  if (cfg.speakOk) (cfg.voice || speak)(cfg.speakOk);
  if (cfg.reveal) cfg.reveal();
  later(cfg.advance, cfg.delay);
}

/* Long word / shape-name answers get the smaller wrappable pill class so
   they stay readable inside the round option tiles on narrow phones.
   Auto-width pill options (days/months, clock) already size to their text.
   NUMBERS stay uniform candy squares (v60: full-width pills for "1400"
   broke the symmetry next to "900") — fitOptText() shrinks their font to
   fit instead, the same measure-and-step pattern as fitGameName(). */
function fitOptLabel(b) {
  if (!b || b.classList.contains("dm-opt") || b.classList.contains("clock-opt")) return;
  const label = (b.textContent || "").replace(/\s+/g, " ").trim();
  const letters = (label.match(/\p{L}/gu) || []).length;
  if (letters >= 4) {
    b.classList.add("opt-word", letters <= 5 ? "opt-w2" : letters <= 8 ? "opt-w3" : "opt-w4");
  }
}

/* v60: measured font-fit — call AFTER the element is in the DOM (needs real
   layout). Steps the font down by `step` px until the content fits
   (scrollWidth <= clientWidth), at most `guard` iterations, never below
   `min`. Returns the final font size. One implementation behind fitOptText
   and fitGameName (Phase 2); a binary search could replace the step loop
   later without touching callers. */
function fitText(el, step, guard, min = 12, fallback = 0) {
  if (!el) return 0;
  let size = parseFloat(window.getComputedStyle(el).fontSize) || fallback;
  while (el.scrollWidth > el.clientWidth && size > min && guard-- > 0) {
    size -= step;
    el.style.fontSize = size + "px";
  }
  return size;
}

function fitOptText(b) {
  if (!b || !b.clientWidth) return;
  fitText(b, 1, 32);
}

/* One luminance core (Phase 2): WCAG relative luminance from 0–255 channel
   values. Shared by wcagLum (computed CSS colour strings) and hexLum
   (palette hexes), so every readability decision in the app uses the same
   formula. */
function lumFromChannels(r, g, b) {
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/* WCAG relative luminance of a "#rrggbb" (or bare "rrggbb") string; null when
   the input is not a full 6-digit hex — callers then keep their default ink,
   exactly as the old hex-only regex in optTextOn did. */
function hexLum(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return lumFromChannels((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

/* Readable ink for option buttons painted with an arbitrary colour: white
   text on dark/saturated colours, dark charcoal on light ones (yellow,
   white, pale tints), with a matching text-shadow. Keeps every colour-answer
   button legible — no more white-on-white.
   Phase 2: the old NTSC formula (0.299/0.587/0.114, cut 0.55) is gone; this
   runs on the shared WCAG core instead.
   Tier-4 fix: the cut is now the true contrast crossover — #333 beats #fff
   above lum 0.245 (where the two WCAG ratios cross). The old 0.35 cut left
   mid-tones (e.g. lum 0.3) on white at ~3:1 when dark ink would read ~4.2:1.
   Worst case for any background is now ~3.55:1 — WCAG AA for large text —
   instead of ~2.5:1. */
function optTextOn(btn, bgHex) {
  const lum = hexLum(bgHex);
  const dark = lum !== null && lum > 0.245;
  btn.style.color = dark ? "#333" : "#fff";
  btn.style.textShadow = dark ? "none" : "0 2px 4px rgba(0,0,0,0.25)";
}

/* v61: WCAG relative luminance of a computed "rgb()/rgba()" colour string
   (accepts comma or space separated channels, % alpha). Returns null when
   the colour is absent or mostly transparent — callers then keep their ink. */
function wcagLum(css) {
  const m = /rgba?\(([^)]+)\)/.exec(css || "");
  if (!m) return null;
  const p = m[1].split(/[,\s/]+/).filter(Boolean);
  if (p.length < 3) return null;
  const num = (s, max) => (s.slice(-1) === "%" ? (parseFloat(s) / 100) * max : parseFloat(s));
  const a = p.length > 3 ? num(p[3], 1) : 1;
  if (!(a >= 0.5)) return null;
  return lumFromChannels(num(p[0], 255), num(p[1], 255), num(p[2], 255));
}

/* v61 (user): app-wide readability guarantee for INLINE-painted backgrounds.
   Games that paint answer buttons with real colours (Color Name, Color Find,
   Bright or Dark…) hardcoded color:#fff, so a White/Yellow button turned
   white-on-white. inkOn() measures the button's real background (WCAG
   relative luminance) and its current ink; ONLY when the contrast is poor
   (< 3:1 — the WCAG AA threshold for large text, and these are big bold
   labels; Tier-4 raised the old 2.5 gate that systematically approved
   failing combinations) it flips the text: dark charcoal on light
   backgrounds, white on dark ones, with a matching emboss/shadow.
   Intentional ink that already reads (e.g. grape on the pale pattern cards)
   is left alone, and class-painted candy gradients (c0–c3, .letter,
   .hindi-opt, .dm-opt) carry no inline background so they keep their
   validated CSS ink — untouched here. */
function inkOn(el) {
  if (!el || !el.getAttribute) return;
  if (!/background/i.test(el.getAttribute("style") || "")) return; /* class-painted: CSS owns ink */
  const cs = window.getComputedStyle(el);
  let lum = wcagLum(cs.backgroundColor); /* inline shorthand resolves here */
  if (lum === null && cs.backgroundImage && cs.backgroundImage !== "none") {
    const stops = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(wcagLum).filter((v) => v !== null);
    if (stops.length) lum = stops.reduce((s, v) => s + v, 0) / stops.length;
  }
  if (lum === null) return; /* unknown background — keep CSS ink */
  const ink = wcagLum(cs.color);
  const ratio = (x, y) => (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  if (ink !== null && ratio(ink, lum) >= 3) return; /* already readable (WCAG AA large text) */
  const dark = lum > 0.245; /* light bg → dark ink, dark bg → light ink */
  el.style.color = dark ? "#333" : "#fff";
  el.style.textShadow = dark ? "0 1px 0 rgba(255,255,255,.45)" : "0 2px 4px rgba(0,0,0,.25)";
}

/* The grape title nameplate must never ellipsize: shrink the title font in
   half-pixel steps until the full game name fits inside its badge (floor
   keeps it readable). Called from show() for every game screen, and again
   once webfonts settle so the measurement uses the final face. */
function fitGameName(scope) {
  const n = scope && scope.querySelector
    ? scope.querySelector(".game-name")
    : document.querySelector(".screen.active .game-name");
  if (!n) return;
  n.style.fontSize = "";
  fitText(n, 0.5, 16, 12, 16);
}
if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
  document.fonts.ready.then(() => {
    try { fitGameName(null); } catch (e) {}
    /* v60: webfont swaps change text metrics — re-fit any option label
       that was measured against fallback fonts on first paint */
    try { document.querySelectorAll(".screen.active .opt").forEach(fitOptText); } catch (e) {}
  });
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
    fitOptText(b); /* v60: after layout so scrollWidth/clientWidth are real */
    inkOn(b); /* v61: readable ink when a builder painted the background inline */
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

