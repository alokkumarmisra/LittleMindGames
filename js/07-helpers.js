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

/* v60: measured font-fit for option labels — call AFTER the button is in
   the DOM (needs real layout). .opt clips overflow, so a 4-digit label
   like "1400" at the base 26px font would be cut off inside the fixed
   square; step the font down 1px at a time until nothing overflows.
   opt-word pills carry font-size:!important and wrap at full width, so
   they never overflow and the loop is a no-op for them. */
function fitOptText(b) {
  if (!b || !b.clientWidth) return;
  let size = parseFloat(window.getComputedStyle(b).fontSize) || 0;
  let guard = 0;
  while (b.scrollWidth > b.clientWidth && size > 12 && guard++ < 32) {
    size -= 1;
    b.style.fontSize = size + "px";
  }
}

/* Readable ink for option buttons painted with an arbitrary colour: white
   text on dark/saturated colours, dark charcoal on light ones (yellow,
   white, pale tints), with a matching text-shadow. Keeps every colour-answer
   button legible — no more white-on-white. */
function optTextOn(btn, bgHex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(bgHex).trim());
  let dark = false;
  if (m) {
    const n = parseInt(m[1], 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    dark = lum > 0.55;
  }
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
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(num(p[0], 255)) + 0.7152 * lin(num(p[1], 255)) + 0.0722 * lin(num(p[2], 255));
}

/* v61 (user): app-wide readability guarantee for INLINE-painted backgrounds.
   Games that paint answer buttons with real colours (Color Name, Color Find,
   Bright or Dark…) hardcoded color:#fff, so a White/Yellow button turned
   white-on-white. inkOn() measures the button's real background (WCAG
   relative luminance) and its current ink; ONLY when the contrast is poor
   (< 2.5:1 — these are big bold labels) it flips the text: dark charcoal on
   light backgrounds, white on dark ones, with a matching emboss/shadow.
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
  if (ink !== null && ratio(ink, lum) >= 2.5) return; /* already readable */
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
  let size = parseFloat(window.getComputedStyle(n).fontSize) || 16;
  let guard = 0;
  while (n.scrollWidth > n.clientWidth && size > 12 && guard++ < 16) {
    size -= 0.5;
    n.style.fontSize = size + "px";
  }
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

