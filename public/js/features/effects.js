/* 06-effects.js — Reward effects: star bursts, sparkles, bubbles, confetti. Load order matters: classic (non-module) scripts share one global scope. */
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

function addStar(e, opts) {
  stars++;
  /* opts.bonus: celebration stars (the Daily Hero bonus) join the lifetime
     total but must NOT inflate per-game progress — gameProgress drives the
     skill path's done-count and Next-game pick (class-paths.js). */
  const activeScreen = document.querySelector(".screen.active");
  if (!(opts && opts.bonus) && activeScreen && activeScreen.classList.contains("game")) {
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
/* ---------------- feedback overlay (v54, placement v58) ----------------
   Rule: success/retry messages never move the stage (out of flow via CSS,
   04-layout-responsive.css "FEEDBACK OVERLAY") and (v58) never cover the
   objects the child must guess or judge. overlayFb picks the first
   collision-free anchor: above the bottom answer cluster, below cluster
   content, above the prompt or below stage content. Games whose stage is
   not in the list fall back to the legacy in-DOM placement. */
const FB_STAGES = [
  ".word-row", ".quiz-stage", ".object-area", ".add-area", ".seq-row", ".tile-grid",
  ".mem-grid", ".odd-grid", ".maze-grid", ".bingo-grid", ".vowel-grid", ".strip-grid",
  ".math-array", ".ten-box", ".money-row", ".pattern-row", ".color-pattern-row",
  ".logic-row", ".cmp-row", ".eo-row", ".pv-row", ".build-pat-row", ".shape-sort-area",
  ".puzzle-stage", ".fraction-stage", ".logic-grid", ".num-grid", ".shape-build-stage",
  ".symmetry-stage", ".shape-maze-grid", ".shape-mem-grid", ".sort-area", ".rm-picks",
  ".rm-slots", ".wb-tiles", ".fill-row", ".rhyme-row", ".trace-wrap",
  /* v56: remaining stage shapes found by a full 78-screen audit — every
     game screen's feedback must have an overlayable stage sibling. */
  ".compare-row", ".color-splash-stage", ".shadow-stage", ".wheel-stage", ".shape-stage",
  ".board-grid", ".case-hero-slot", ".clock-face", ".teen-area",
  /* class-less stage containers (JS renders the round content into them) */
  "#ab-hero-slot", "#cf-stage", "#cg-stage", "#cmx-stage", "#csd-stage", "#hs-stage",
  "#hi-hero-slot", "#sprt-hero-slot", "#tbl-array-slot", "#nb-hero-slot", "#dv-hero-slot"
];
/* Bottom "control clusters" — answer rows the message must sit clear of.
   First match in the screen wins (v58). */
const FB_CLUSTERS = [".options", ".rhyme-row", ".eo-row", ".rm-picks", ".trace-controls"];
function overlayFb(fb) {
  if (!fb || !fb.parentElement) return false;
  const screen = fb.closest(".screen");
  if (!screen) return false;
  let stage = null;
  for (const sel of FB_STAGES) {
    const t = screen.querySelector(sel);
    if (t && t.parentElement === fb.parentElement && t !== fb) { stage = t; break; }
  }
  if (!stage) return false;
  /* v58 (user rule): the message must NEVER cover the objects the child has
     to guess or judge — stage content, answer buttons, the question, the nav
     bar. Reference box = fb.offsetParent (the real containing block; on the
     quiz screen that is .game-body, not .screen). Candidates are tried in
     order and the first rect that — after clamping to the screen — collides
     with nothing protected wins:
       C1 above the bottom cluster (quiz/Word Bug: the gap above the options)
       C4 below the cluster's content (empty space inside a stretched box,
          e.g. under the EVEN/ODD buttons)
       C2 above the prompt (bottom-heavy screens: More or Less, Rainbow,
          Color Sort, Tracing — the question sits low, the sky is empty)
       C3 below the stage content (grid games: cells are top-packed inside
          the stretched grid, leaving a wide empty band underneath) */
  const host = fb.offsetParent || screen;
  const h = host.getBoundingClientRect();
  const sy = (v) => v - h.top + (host.scrollTop || 0); /* viewport y -> host y */
  const scr = screen.getBoundingClientRect();
  const topbar = screen.querySelector(".topbar");
  const prompt = screen.querySelector(".prompt");
  const kidsOf = (el) => (el && el.children.length) ? [...el.children] : (el ? [el] : []);
  /* Protected content rects (viewport coords). Boxes are represented by
     their children, never the box itself — a stretched .eo-row is mostly
     empty and C4 must be allowed to live inside it. */
  const prot = [];
  const addRect = (el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) prot.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  };
  addRect(topbar);
  addRect(prompt);
  kidsOf(stage).forEach(addRect);
  const root = fb.parentElement;
  for (const kid of root.children) {
    if (kid === fb || kid === topbar || kid === prompt || kid === stage) continue;
    kidsOf(kid).forEach(addRect);
  }
  const fbW = fb.offsetWidth || 200, fbH = fb.offsetHeight || 40;
  const fbL = h.left + h.width / 2 - fbW / 2;
  const minY = scr.top + 4, maxY = scr.bottom - 4 - fbH;
  const clean = (t) => {
    const b = t + fbH;
    return !prot.some((p) => fbL < p.r && p.l < fbL + fbW && t < p.b && p.t < b);
  };
  const cands = [];
  let cluster = null;
  for (const sel of FB_CLUSTERS) { const c = screen.querySelector(sel); if (c) { cluster = c; break; } }
  if (cluster) {
    const anchor = cluster.querySelector("button") || cluster.firstElementChild || cluster;
    const ar = anchor.getBoundingClientRect();
    cands.push({ kind: "bottom", v: ar.top - 8 });
    let kb = ar.bottom;
    for (const k of cluster.children) kb = Math.max(kb, k.getBoundingClientRect().bottom);
    cands.push({ kind: "top", v: kb + 8 });
  }
  if (prompt) cands.push({ kind: "bottom", v: prompt.getBoundingClientRect().top - 8 });
  const sKids = kidsOf(stage);
  /* Content bottom, NOT the stage box bottom: stretched stages (flex:1 grids,
     word pills) have their box flush with the screen bottom while the cells /
     word sit top- or centre-packed inside — C3 must clear the CONTENT. */
  let sBottom = -Infinity;
  for (const k of sKids) sBottom = Math.max(sBottom, k.getBoundingClientRect().bottom);
  if (sBottom === -Infinity) sBottom = stage.getBoundingClientRect().bottom;
  cands.push({ kind: "top", v: sBottom + 8 });
  let best = null;
  for (const c of cands) {
    let t = c.kind === "bottom" ? c.v - fbH : c.v;
    t = Math.max(minY, Math.min(t, maxY));
    if (clean(t)) { best = t; break; }
    if (best === null) best = t; /* keep first clamped candidate as fallback */
  }
  if (best === null) best = Math.max(minY, Math.min(sBottom + 8, maxY));
  fb.style.top = Math.round(sy(best) + fbH / 2) + "px";
  fb.style.margin = "0";
  return true;
}
function yayFb(id, msg) {
  const fb = $(id);
  fb.textContent = msg;
  fb.className = "feedback yay";
  if (!overlayFb(fb)) placeFbAboveControls(fb);
}
function ohFb(id, msg) {
  const fb = $(id);
  fb.textContent = msg;
  fb.className = "feedback oh";
  if (!overlayFb(fb)) placeFbAboveControls(fb);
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

