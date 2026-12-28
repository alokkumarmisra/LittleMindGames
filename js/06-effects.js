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

