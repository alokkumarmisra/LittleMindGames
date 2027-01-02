/* 10-daily.js — Daily Adventure (seeded 3 games/day) and win-screen star-pop game. Load order matters: classic (non-module) scripts share one global scope. */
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
/* A first-time user who hasn't picked a class gets the YOUNGEST band
   (Nursery) — the old default silently served Class 4–5 games to brand-new
   users, the hardest content in the app. */
function dailyBand() { return selectedBand == null ? 0 : selectedBand; }
function dailyGames() {
  const band = dailyBand();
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
  if (info) info.textContent = "Today's 3 games for " + (classInfo(dailyBand()) || {}).label + (streak ? "  •  \u{1F525} " + streak + "-day streak" : "  •  Start your streak today!");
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
  return true; /* a daily completion was recorded (winGame uses this for the 3/3 payoff) */
}
function updateDailyBanner() {
  const streakEl = $("daily-streak-label");
  if (streakEl) streakEl.textContent = dailyStreak() > 0 ? "\u{1F525} " + dailyStreak() + "-day streak" : "Start your streak!";
  const doneEl = $("daily-done-label");
  /* Tier-3 fix: completing all 3 gets an explicit celebration — the streak
     used to confer nothing at the exact moment it completed. */
  const done = dailyDone[dailyKey()] || 0;
  if (doneEl) doneEl.textContent = done >= 3 ? "\u{1F389} All 3 done today!" : done + "/3 done today";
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
  /* Daily-launched game: the next card comes from TODAY's Daily list. The
     category-grid cards would run their own onStart (which clears the daily
     launch state), so the next game would never count toward "0/3" or the
     streak — this is what keeps the daily loop unbroken. */
  if (lastDailyPlayed) {
    const dailyEl = $("daily-body");
    if (dailyEl) {
      const cards = [...dailyEl.querySelectorAll(".game-card")];
      const idx = cards.findIndex(c => c.getAttribute("data-progress-for") === lastPlayedKey);
      if (idx >= 0 && cards.length >= 2) return cards[(idx + 1) % cards.length];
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

/* Standard win-screen sub-line (Phase 3): "You earned N star(s)!" plus an
   optional theme phrase. Replaces the ~65 hand-rolled copies of the same
   template string in the games (one of which — the batch games' — pluralised
   wrongly for 1 star; this spelling is correct everywhere now).
   Tier-1 fix: N is the stars earned in THIS game, not the lifetime total —
   the old text told a child with 137 stars they "earned 137 stars" from one
   10-star game. show() snapshots starsAtGameStart whenever a game screen
   opens; every game pays its stars through addStar, so the delta is exact. */
function winSub(phrase) {
  const earned = Math.max(0, stars - starsAtGameStart);
  const line = earned > 0
    ? "You earned " + earned + " star" + (earned === 1 ? "" : "s") + "!"
    : "Great job!";
  return line + (phrase ? " " + phrase : "");
}

function winGame(title, sub) {
  const active = document.querySelector(".screen.active");
  lastGameCategory = (mode && typeof QUIZ_CATEGORY !== "undefined" && QUIZ_CATEGORY[mode]) || (active && GAME_CATEGORY[active.id]) || lastCategory || null;
  /* Progress key for the finished game: quiz modes track by mode, dedicated
     games by screen id — the same key the category cards use. */
  lastPlayedKey = (mode && typeof QUIZ_CATEGORY !== "undefined" && QUIZ_CATEGORY[mode]) ? mode : (active ? active.id : null);
  lastDailyPlayed = dailyLaunchedGame; /* capture BEFORE recordDailyCompletion clears it — Play Next needs it */
  updateWinNext();
  if (mode) { gamesWon.add(mode); saveProgress(); }
  const dailyJustRecorded = recordDailyCompletion(); updateDailyBanner();
  /* Tier-3 fix: this win may have completed today's daily set — the win
     screen then celebrates the streak instead of the generic cheer. Only
     when THIS win recorded a completion (replays and non-daily wins stay
     generic, even with 3/3 already done). */
  const dailyAllDone = !!dailyJustRecorded && (dailyDone[dailyKey()] || 0) >= 3;
  /* Reward economy: 3/3 now pays a concrete +3 "Daily Hero" bonus — the
     streak used to celebrate with words only. bonus:true keeps it out of
     per-game progress (skill path). Fires once per day: replays and
     non-daily wins get dailyJustRecorded = false. */
  if (dailyAllDone) addStar(null, { bonus: true });
  sndFanfare();
  burstConfetti(160);
  $("win-title").textContent = title;
  /* Tier-3 fix: completing all 3 of today's daily games gets an explicit
     celebration on the win screen — the streak used to confer nothing at
     the exact moment it completed. (dailyStreak() already counts today.) */
  $("win-sub").textContent = dailyAllDone
    ? sub + " \u{1F389} All 3 daily games done — " + dailyStreak() + "-day streak! \u{1F381} +3 bonus stars!"
    : sub;
  const gen = navGeneration;
  /* Speak AFTER show() — show() calls speechSynthesis.cancel(), so an
     utterance fired here would be cut off ~500ms in, every single win. */
  later(() => {
    if (gen !== navGeneration) return;
    show("screen-win"); startStarPop();
    speak(dailyAllDone
      ? "Hooray! You finished all three daily games! " + dailyStreak() + " day streak! Plus a daily hero bonus of three stars!"
      : "Hooray! You did it!");
  }, 500);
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
    /* Tier-1 fix: popping stars is pure celebration — it must NOT award hub
       stars. The old addStar(e) here let a child farm the lifetime total
       (and the 50-star certificate) by popping the win-screen mini-game. */
    sndYay();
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

