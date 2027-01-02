/* 09-paths.js — My Class -> Subject -> Skill Path guided flow. Load order matters: classic (non-module) scripts share one global scope. */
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
/* Tier-1 fix: all 30 Superstars rows use difficulty 5, but the table stopped
   at 4 — so every Superstar path section rendered a blank difficulty tag. */
const DIFF_LABELS = { 1: "Easy 🌟", 2: "Getting Tricky", 3: "Harder", 4: "Challenge 🏆", 5: "Superstar Challenge 🌟" };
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


