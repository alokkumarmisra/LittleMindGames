/* coach.js — first-run coach marks (backlog fix). Loads LAST in the manifest:
   everything it reads (GAMES, CERT_STAR_GOAL, coachSeen, saveProgress,
   speak, sndPop) is defined by the time this runs.

   A brand-new family lands on a busy welcome screen with no idea where to
   start. Three friendly steps, shown once on the welcome screen, then
   remembered forever (coachSeen). Dismissing is easy for little fingers —
   a backdrop tap or Escape counts as "seen", because a skipped tour beats a
   confused child. A full progress reset (a different family on the same
   device) clears the flag and the tour shows again. */
const COACH_STEPS = [
  {
    emoji: "🎮",
    title: "Let's play!",
    text: "Pick your class, choose a game and have fun! There are " +
      (typeof GAMES !== "undefined" ? GAMES.length : 186) + " games waiting for you.",
  },
  {
    emoji: "⭐",
    title: "Collect stars",
    text: "Finish a game to earn stars. Collect " +
      (typeof CERT_STAR_GOAL === "number" ? CERT_STAR_GOAL : 50) +
      " to unlock your very own certificate!",
  },
  {
    emoji: "🌟",
    title: "Come back daily",
    text: "Play the Daily Adventure every day to grow your streak! Grown-ups can set screen-time limits under More → For Grown-Ups.",
  },
];
let coachStep = 0;

function coachRender() {
  const s = COACH_STEPS[coachStep];
  const card = document.querySelector("#coach-overlay .coach-card");
  if (!card || !s) return;
  const em = card.querySelector(".coach-emoji");
  if (em) em.textContent = s.emoji;
  const t = card.querySelector("#coach-title");
  if (t) t.textContent = s.title;
  const p = card.querySelector(".coach-text");
  if (p) p.textContent = s.text;
  const dots = card.querySelector(".coach-dots");
  if (dots) {
    dots.innerHTML = COACH_STEPS.map(function (_, i) {
      return '<span class="coach-dot' + (i === coachStep ? " on" : "") + '"></span>';
    }).join("");
  }
  const next = card.querySelector(".coach-next");
  if (next) next.textContent = coachStep >= COACH_STEPS.length - 1 ? "Got it! 🎉" : "Next →";
}

function coachShow() {
  if (coachSeen || document.getElementById("coach-overlay")) return;
  coachStep = 0;
  const d = document.createElement("div");
  d.id = "coach-overlay";
  d.className = "break-overlay coach-scrim";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-labelledby", "coach-title");
  d.innerHTML =
    '<div class="coach-card">' +
    '<div class="coach-emoji" aria-hidden="true">🎮</div>' +
    '<h2 id="coach-title"></h2>' +
    '<p class="coach-text"></p>' +
    '<div class="coach-dots" aria-hidden="true"></div>' +
    '<button type="button" class="btn btn-gold coach-next" onclick="coachNext()">Next →</button>' +
    '<button type="button" class="coach-skip" onclick="coachDone()">Skip</button>' +
    '</div>';
  d.addEventListener("click", (e) => { if (e.target === d) coachDone(); });
  document.body.appendChild(d);
  coachRender();
  const next = d.querySelector(".coach-next");
  if (next) next.focus();
  speak("Welcome to Little Mind Games! Let's have fun and collect stars!");
}

function coachNext() {
  if (coachStep >= COACH_STEPS.length - 1) { coachDone(); return; }
  coachStep++;
  sndPop();
  coachRender();
}

function coachDone() {
  const d = document.getElementById("coach-overlay");
  if (!d && coachSeen) return; /* nothing to do */
  coachSeen = true;
  saveProgress();
  if (d) d.remove();
  sndPop();
}

/* Escape skips the tour (same "easy out" rule as the backdrop) — but only
   while the tour is actually on screen, so a stray keypress before launch
   can never mark it as seen un-shown. */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.getElementById("coach-overlay")) coachDone();
});

/* One-shot on launch: the welcome screen is where a new family starts. The
   short delay lets the hero scene and Hello Buddy render first; if the child
   (or a test harness) has already navigated away, the tour stays quiet for
   good — it is an introduction, not an interruption. */
setTimeout(() => {
  const active = document.querySelector(".screen.active");
  if (active && active.id === "screen-welcome") coachShow();
}, 700);