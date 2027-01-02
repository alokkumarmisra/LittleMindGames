/* 16-dedicated-tracing.js — Letter tracing and Hindi (Devanagari) tracing canvases. Load order matters: classic (non-module) scripts share one global scope. */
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
  clearFb("tr-fb");
  /* Tier-2 fix: show() cancels speech synthesis, so the first letter's spoken
     prompt must come AFTER show() — previously round 1 was always silent.
     Sizing also needs the screen visible (rect is 0 while hidden), and
     resizeTraceCanvas redraws the guide letter at the new size. */
  show("screen-tracing");
  sizeTraceCanvas(); // size after the screen is visible (rect is 0 while hidden)
  loadTraceLetter(TRACE_LETTERS[0]);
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

/* Stroke hues sweep 302–358°, whose RGB has b as low as ~84 (and up to 242),
   so the blue channel must not be range-checked — only require a strong
   red with little green, which the gray guide letter never matches. */
const isPinkStroke = (r, g, b) => r > 200 && g < 160 && b > 60;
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
  // Match the visible dotted guide: scoring only the defined dotted boundary
  // avoids counting the gaps as unfinished, and a 15px mask matches the
  // child's stroke so an accurate pass can reach 100%.
  if (kind === "hindi") {
    o.font = `bold ${H * 0.6}px "Noto Sans Devanagari", "Mangal", "Kohinoor Devanagari", sans-serif`;
    o.lineJoin = "round"; o.lineCap = "round";
    o.strokeStyle = "#000"; o.lineWidth = 15; o.setLineDash([10, 10]);
    o.strokeText(letter, W / 2, H / 2 + H * 0.08);
  } else {
    o.font = `bold ${H * 0.72}px "Comic Sans MS", "Segoe UI", sans-serif`;
    o.lineJoin = "round"; o.lineCap = "round";
    o.strokeStyle = "#000"; o.lineWidth = 15; o.setLineDash([10, 10]);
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
  scrollActiveLetterIntoView("trace-letters");
}

/* The letter rows are long horizontally-scrollable strips. Keep the ACTIVE
   letter inside the visible part of its row so the child always sees which
   letter they are on (and can see the neighbours) without hunting for it. */
function scrollActiveLetterIntoView(rowId) {
  const row = $(rowId);
  if (!row) return;
  const active = row.querySelector(".active-letter");
  if (!active) return;
  const rowBox = row.getBoundingClientRect();
  const btnBox = active.getBoundingClientRect();
  const margin = 12;
  let delta = 0;
  if (btnBox.left < rowBox.left + margin) delta = btnBox.left - rowBox.left - margin;
  else if (btnBox.right > rowBox.right - margin) delta = btnBox.right - rowBox.right + margin;
  if (delta) row.scrollLeft += delta; /* plain scrollLeft: safe in every browser */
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
  if (tracePathLen >= 160 && pink > 20 && coverage > 0.012 && ratio >= 0.50 && !traceDone.has(tLetter)) {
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
  } else if (!traceDone.has(tLetter) && tracePathLen >= 160 && pct > 0 && pct < 50) {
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
      winSub("Writing champion! ✏️"));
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
  clearFb("ht-fb");
  /* Tier-2 fix: show() cancels speech synthesis — speak the first letter
     AFTER show() so round 1 isn't silent (same fix as startTracing). */
  show("screen-hindi-trace");
  sizeHtCanvas(); // size after the screen is visible (rect is 0 while hidden)
  loadHtLetter(HINDI_TRACE_SET[0].L);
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
  scrollActiveLetterIntoView("ht-letters");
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
  if (htPathLen >= 160 && green > 20 && coverage > 0.012 && ratio >= 0.50 && !htDone.has(htLetter)) {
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
  } else if (!htDone.has(htLetter) && htPathLen >= 160 && pct > 0 && pct < 50) {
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
      winSub("हिंदी writing champion! ✍️"));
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

