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

