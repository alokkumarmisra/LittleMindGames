/* 13-dedicated-colors.js — Dedicated color games: color fun through color pattern (9b-9j). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   GAME 9: COLOR FUN  (name the color / find the color)
   ============================================================ */
const CF_ROUNDS = 10;
let cfRound = 0, cfColor = null, cfMode = "name";

function startColors() {
  startGame({ mode: "colors", screen: "screen-colors", reset() { cfRound = 1; }, next: nextColor });
}

function nextColor() {
  locked = false;
  clearFb("cf-fb");
  $("cf-round").textContent = `Round ${cfRound} / ${CF_ROUNDS}`;

  cfMode = (cfRound % 2 === 1) ? "name" : "find";
  cfColor = pick(COLORS);
  const stage = $("cf-stage");
  stage.innerHTML = "";

  if (cfMode === "name") {
    $("cf-prompt").textContent = "What color is this? 👇";
    const blob = document.createElement("div");
    blob.className = "color-blob";
    blob.style.background = cfColor[1];
    stage.appendChild(blob);
    const nameEl = document.createElement("div");
    nameEl.className = "color-name";
    nameEl.textContent = "?";
    stage.appendChild(nameEl);
    speak("What color is this?");

    const names = buildDistractors(cfColor[0], COLOR_NAMES, 2);
    renderOptions("cf-options", names, answerColorName, colorNameOpt);
  } else {
    $("cf-prompt").textContent = `Tap the ${cfColor[0]} one! 👆`;
    speak(`Find the color ${cfColor[0]}`);
    /* Visual anchor for the word: the same wobbly blob the "name" rounds
       show, painted in the target colour — the screen must never be blank
       between the prompt and the swatch buttons. */
    const blob = document.createElement("div");
    blob.className = "color-blob";
    blob.style.background = cfColor[1];
    stage.appendChild(blob);
    renderOptions("cf-options", buildDistractors(cfColor[0], COLOR_NAMES, 2), answerColorFind, colorFindOpt());
  }
}

function colorNameOpt(v, i) {
  const b = document.createElement("button");
  b.className = "opt letter";
  b.textContent = v;
  b.style.fontSize = "clamp(18px, 4.5vw, 30px)";
  b.style.textTransform = "capitalize";
  return b;
}

function colorFindOpt() {
  return (v, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = colorHex(v) || "#ccc";
    b.style.border = "5px solid rgba(255,255,255,0.8)";
    return b;
  };
}

function answerColorName(name, btn, e) {
  answerTap({ fb: "cf-fb", okMsg: `${cfColor[0]}! ${pick(PRAISE)}`, wrongMsg: "Look at the color again! 👀", speakOk: `Yes! ${cfColor[0]}`,
    reveal() { const nameEl = document.querySelector("#cf-stage .color-name"); if (nameEl) { nameEl.textContent = cfColor[0]; nameEl.style.color = cfColor[1]; } },
    delay: 1400,
    advance: () => { cfRound++; cfRound > CF_ROUNDS ? winGame("Rainbow expert! 🎊", winSub("Color champion! 🌟")) : nextColor(); } },
    name === cfColor[0], btn, e);
}

function answerColorFind(name, btn, e) {
  answerTap({ fb: "cf-fb", okMsg: pick(PRAISE), wrongMsg: `That's not ${cfColor[0]}! Try again 😊`, speakOk: `Yes! ${cfColor[0]}`, delay: 1300,
    advance: () => { cfRound++; cfRound > CF_ROUNDS ? winGame("Rainbow expert! 🎊", winSub("Color champion! 🌟")) : nextColor(); } },
    name === cfColor[0], btn, e);
}

/* ============================================================
    GAME 9b: COLOR SPLASH  (paint parts with colors)
    ============================================================ */
const CFS_ROUNDS = 10;
let csRound = 0, csTarget = null;

const SPLASH_DRAWINGS = [
  { name: "House", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="wall" d="M20,55 L20,90 L80,90 L80,55"/><path class="splash-part" data-part="roof" d="M15,55 L50,20 L85,55"/><rect class="splash-part" data-part="door" x="40" y="65" width="20" height="25"/><circle class="splash-part" data-part="window" cx="30" cy="45" r="8"/><circle class="splash-part" data-part="window2" cx="70" cy="45" r="8"/></svg>` },
  { name: "Sun", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><circle class="splash-part" data-part="center" cx="50" cy="50" r="18"/><line class="splash-part" data-part="r1" x1="50" y1="15" x2="50" y2="28"/><line class="splash-part" data-part="r2" x1="50" y1="72" x2="50" y2="85"/><line class="splash-part" data-part="r3" x1="15" y1="50" x2="28" y2="50"/><line class="splash-part" data-part="r4" x1="72" y1="50" x2="85" y2="50"/><line class="splash-part" data-part="r5" x1="25" y1="25" x2="33" y2="33"/><line class="splash-part" data-part="r6" x1="75" y1="25" x2="67" y2="33"/><line class="splash-part" data-part="r7" x1="25" y1="75" x2="33" y2="67"/><line class="splash-part" data-part="r8" x1="75" y1="75" x2="67" y2="67"/></svg>` },
  { name: "Flower", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><circle class="splash-part" data-part="p1" cx="50" cy="30" r="10"/><circle class="splash-part" data-part="p2" cx="70" cy="40" r="10"/><circle class="splash-part" data-part="p3" cx="70" cy="60" r="10"/><circle class="splash-part" data-part="p4" cx="50" cy="70" r="10"/><circle class="splash-part" data-part="p5" cx="30" cy="60" r="10"/><circle class="splash-part" data-part="p6" cx="30" cy="40" r="10"/><circle class="splash-part" data-part="center" cx="50" cy="50" r="8"/><line class="splash-part" data-part="stem" x1="50" y1="70" x2="50" y2="95"/><path class="splash-part" data-part="leaf1" d="M50,82 Q35,75 30,85 Q38,85 50,82"/><path class="splash-part" data-part="leaf2" d="M50,76 Q65,69 70,79 Q62,79 50,76"/></svg>` },
  { name: "Tree", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><rect class="splash-part" data-part="trunk" x="40" y="60" width="20" height="35"/><path class="splash-part" data-part="leaf1" d="M30,60 L50,20 L70,60"/><path class="splash-part" data-part="leaf2" d="M25,75 L50,40 L75,75"/><path class="splash-part" data-part="leaf3" d="M35,50 L50,25 L65,50"/></svg>` },
  { name: "Fish", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="body" d="M15,50 Q35,20 60,35 Q85,50 60,65 Q35,80 15,50Z"/><path class="splash-part" data-part="tail" d="M85,50 L100,35 L100,65Z"/><circle class="splash-part" data-part="eye" cx="35" cy="45" r="4"/><path class="splash-part" data-part="fin" d="M45,35 Q55,20 60,35"/></svg>` },
  { name: "Bird", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><circle class="splash-part" data-part="body" cx="50" cy="55" r="22"/><circle class="splash-part" data-part="head" cx="50" cy="30" r="14"/><circle class="splash-part" data-part="eye" cx="45" cy="27" r="3"/><path class="splash-part" data-part="beak" d="M35,30 L20,33 L35,36"/><path class="splash-part" data-part="wing" d="M35,50 Q50,38 65,50 Q60,60 40,60Z"/><line class="splash-part" data-part="leg1" x1="45" y1="77" x2="42" y2="92"/><line class="splash-part" data-part="leg2" x1="55" y1="77" x2="58" y2="92"/></svg>` },
  { name: "Star", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><polygon class="splash-part" data-part="star" points="50,10 62,38 95,38 68,56 78,85 50,68 22,85 32,56 5,38 38,38"/></svg>` },
  { name: "Heart", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="heart" d="M50,88 C50,88 12,60 12,35 C12,18 30,10 50,25 C70,10 88,18 88,35 C88,60 50,88 50,88Z"/></svg>` },
  { name: "Butterfly", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><ellipse class="splash-part" data-part="body" cx="50" cy="50" rx="4" ry="22"/><ellipse class="splash-part" data-part="w1" cx="28" cy="35" rx="18" ry="16"/><ellipse class="splash-part" data-part="w2" cx="72" cy="35" rx="18" ry="16"/><ellipse class="splash-part" data-part="w3" cx="28" cy="65" rx="14" ry="12"/><ellipse class="splash-part" data-part="w4" cx="72" cy="65" rx="14" ry="12"/><line class="splash-part" data-part="ant1" x1="47" y1="28" x2="38" y2="15"/><line class="splash-part" data-part="ant2" x1="53" y1="28" x2="62" y2="15"/></svg>` },
  { name: "Car", svg: `<svg class="splash-svg" viewBox="0 0 100 100"><path class="splash-part" data-part="body" d="M10,65 L10,45 L30,30 L70,30 L90,45 L90,65Z"/><circle class="splash-part" data-part="w1" cx="30" cy="68" r="10"/><circle class="splash-part" data-part="w2" cx="70" cy="68" r="10"/><rect class="splash-part" data-part="win" x="35" y="35" width="30" height="12"/></svg>` }
];

function startColorSplash() {
  startGame({ mode: "csplash", screen: "screen-colorsplash", reset() { csRound = 1; }, next: nextColorSplash });
}

function nextColorSplash() {
  locked = false;
  clearFb("cs-fb");
  $("cs-round").textContent = `Round ${csRound} / ${CFS_ROUNDS}`;
  const drawing = SPLASH_DRAWINGS[(csRound - 1) % SPLASH_DRAWINGS.length];
  const colors = ["Red","Blue","Yellow","Green","Orange","Purple"];
  csTarget = pick(colors);
  const targetHex = colorHex(csTarget);
  const stage = $("cs-stage");
  stage.innerHTML = `<div style="text-align:center"><p style="font-size:clamp(18px,4.5vw,28px);font-weight:bold;margin-bottom:6px">Paint the ${drawing.name} <span style="color:${targetHex}">${csTarget}</span>!</p>${drawing.svg}</div>`;
  speak(`Paint the ${drawing.name} ${csTarget}!`);
  const optColors = shuffle([csTarget, ...shuffle(colors.filter(c => c !== csTarget)).slice(0, 3)]);
  renderOptions("cs-options", optColors, answerCs, (v) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = v;
    optTextOn(b, colorHex(v) || "#fff");
    b.style.textTransform = "capitalize";
    b.style.fontSize = "clamp(16px,4vw,24px)";
    return b;
  });
}

function answerCs(name, btn, e) {
  answerTap({ fb: "cs-fb", okMsg: `${csTarget}! ${pick(PRAISE)}`, wrongMsg: `That's not ${csTarget}! Try again!`, speakOk: `Yes! ${csTarget}!`, shake: false,
    reveal() {
      const hex = colorHex(csTarget);
      /* Paint every part: fill for shapes AND stroke for <line> parts (rays,
         legs, antennae, stems) — lines render only via stroke, so blanking it
         would make them vanish instead of getting painted. */
      qsa("#cs-stage .splash-part").forEach(p => { p.style.fill = hex; p.style.stroke = hex; });
    },
    delay: 1500,
    advance: () => { csRound++; csRound > CFS_ROUNDS ? winGame("Painting pro! 🎊", winSub("Color artist! 🌟")) : nextColorSplash(); } },
    name === csTarget, btn, e);
}

/* ============================================================
    GAME 9c: MIXED MATCH  (find matching pair)
    ============================================================ */
const MM_ROUNDS = 10;
let mmRound = 0, mmCorrect = null, mmChosen = [], mmPairsFound = 0;

function startMixedMatch() {
  startGame({
    mode: "mmatch", screen: "screen-mixedmatch",
    reset() {
      mmRound = 1;
      mmChosen = [];
      mmPairsFound = 0;
    },
    next: nextMixedMatch,
  });
}

function nextMixedMatch() {
  locked = false;
  clearFb("mm-fb");
  $("mm-round").textContent = `Round ${mmRound} / ${MM_ROUNDS}`;
  mmChosen = [];
  mmPairsFound = 0;
  const allColors = shuffle([...COLORS]).slice(0, 4);
  const pairColor = allColors[0][0];
  mmCorrect = pairColor;
  const pair = [pairColor, pairColor];
  const others = allColors.slice(1).map(c => c[0]);
  const display = shuffle([...pair, ...others]);
  const stage = $("mm-stage");
  stage.innerHTML = "";
  display.forEach(c => {
    const blob = document.createElement("div");
    blob.className = "color-blob";
    blob.style.background = c;
    blob.style.width = "clamp(60px,14vw,90px)";
    blob.style.height = "clamp(60px,14vw,90px)";
    blob.dataset.color = c;
    blob.addEventListener("click", () => onMixedMatch(blob));
    stage.appendChild(blob);
  });
  speak("Find the matching pair!");
}

function onMixedMatch(blob) {
  if (locked) return;
  if (mmChosen.length >= 2) return;
  if (mmChosen.includes(blob)) return;
  sndPop();
  blob.style.border = "4px solid #ff5d8f";
  mmChosen.push(blob);
  if (mmChosen.length === 2) {
    const c1 = mmChosen[0].dataset.color;
    const c2 = mmChosen[1].dataset.color;
    if (c1 === c2 && c1 === mmCorrect) {
      locked = true;
      sndYay();
      addStar(null);
      mmPairsFound++;
      yayFb("mm-fb", pick(PRAISE));
      speak(`Yes! ${mmCorrect} matches!`);
      mmChosen.forEach(b => { b.style.borderColor = "#4caf50"; });
      later(() => {
        mmRound++;
        if (mmRound > MM_ROUNDS) {
          winGame("Matching master! 🎊", winSub("Pattern pro! 🌟"));
        } else nextMixedMatch();
      }, 1400);
    } else {
      sndBoop();
      ohFb("mm-fb", `Those don't match! Try again!`);
      speak("No match!");
      const saved = mmChosen;
      mmChosen = [];
      later(() => { saved.forEach(b => { b.style.border = "none"; }); }, 800);
    }
  }
}

/* ============================================================
    GAME 9d: SHADOW COLORS  (find matching shadow)
    ============================================================ */
const SHD_ROUNDS = 10;
let shdRound = 0, shdColor = null;

function startShadowColors() {
  startGame({ mode: "shadow", screen: "screen-shadow", reset() { shdRound = 1; }, next: nextShadow });
}

function nextShadow() {
  locked = false;
  clearFb("shd-fb");
  $("shd-round").textContent = `Round ${shdRound} / ${SHD_ROUNDS}`;
  shdColor = pick(COLORS)[0];
  const stage = $("shd-stage");
  stage.innerHTML = "";
  const emoji = pick(["😊","😎","🤩","🥳","😃","🌟","🎈"]);
  const src = document.createElement("div");
  src.className = "shadow-source";
  src.style.background = colorHex(shdColor);
  src.textContent = emoji;
  stage.appendChild(src);
  const lbl = document.createElement("div");
  lbl.className = "shadow-label";
  lbl.textContent = shdColor;
  stage.appendChild(lbl);
  const optColors = buildDistractors(shdColor, COLOR_NAMES, 2);
  const opts = document.createElement("div");
  opts.className = "shadow-options";
  shuffle(optColors).forEach(c => {
    const btn = document.createElement("div");
    btn.className = "shadow-opt";
    btn.style.background = colorHex(c);
    btn.textContent = emoji; /* darkened by CSS filter — each shadow keeps its own colour */
    btn.dataset.color = c;
    btn.addEventListener("click", () => onShadow(btn));
    opts.appendChild(btn);
  });
  stage.appendChild(opts);
  speak(`Which shadow is ${shdColor}?`);
}

function onShadow(btn) {
  if (locked) return;
  if (btn.dataset.color === shdColor) {
    locked = true;
    sndYay();
    addStar(null);
    btn.classList.add("correct-shadow");
    yayFb("shd-fb", pick(PRAISE));
    speak(`Yes! ${shdColor} shadow!`);
    later(() => {
      shdRound++;
      if (shdRound > SHD_ROUNDS) {
        winGame("Shadow finder! 🎊", winSub("Shadow expert! 🌟"));
      } else nextShadow();
    }, 1400);
  } else {
    sndBoop();
    ohFb("shd-fb", "That's not the right shadow!");
    btn.style.opacity = "0.3";
  }
}

/* ============================================================
    GAME 9e: RAINBOW ORDER  (tap in rainbow order)
    ============================================================ */
const RM_ROUNDS = 10;
let rmRound = 0, rmSeq = [], rmTapped = 0;

/* Rainbow order derived from the shared color registry (one hex per name). */
const RAINBOW_COLORS = ["Red", "Orange", "Yellow", "Green", "Blue", "Purple"].map((name) => COLOR_BY_NAME.get(name));

function startRainbowOrder() {
  startGame({ mode: "rainbow", screen: "screen-rainbow", reset() { rmRound = 1; }, next: nextRainbow });
}

function nextRainbow() {
  locked = false;
  clearFb("rm-fb");
  $("rm-round").textContent = `Round ${rmRound} / ${RM_ROUNDS}`;
  rmTapped = 0;
  rmSeq = [...RAINBOW_COLORS];
  const slots = $("rm-slots");
  slots.innerHTML = "";
  rmSeq.forEach(() => {
    const s = document.createElement("div");
    s.className = "rm-slot";
    s.textContent = "?";
    slots.appendChild(s);
  });
  const picks = $("rm-picks");
  picks.innerHTML = "";
  const shuffled = shuffle([...rmSeq]);
  shuffled.forEach(c => {
    const btn = document.createElement("div");
    btn.className = "rm-pick";
    btn.style.background = c.hex;
    btn.style.color = c.name === "Yellow" ? "#333" : "#fff";
    btn.textContent = c.name;
    btn.style.textShadow = "1px 1px 2px rgba(0,0,0,0.3)";
    btn.dataset.name = c.name;
    btn.addEventListener("click", () => onRainbow(btn));
    picks.appendChild(btn);
  });
  speak("Tap the colors in rainbow order: red, orange, yellow, green, blue, purple!");
}

function onRainbow(btn) {
  if (locked) return;
  const expected = rmSeq[rmTapped];
  if (btn.dataset.name === expected.name) {
    sndPop();
    const slot = $("rm-slots").children[rmTapped];
    slot.style.background = expected.hex;
    slot.style.borderColor = "none";
    optTextOn(slot, expected.hex);
    slot.textContent = expected.name;
    btn.classList.add("used");
    rmTapped++;
    if (rmTapped >= rmSeq.length) {
      locked = true;
      sndYay();
      addStar(null);
      yayFb("rm-fb", pick(PRAISE));
      speak("Rainbow complete!");
      later(() => {
        rmRound++;
        if (rmRound > RM_ROUNDS) {
          winGame("Rainbow master! 🎊", winSub("Order expert! 🌟"));
        } else nextRainbow();
      }, 1400);
    }
  } else {
    sndBoop();
    ohFb("rm-fb", "Not that color! Remember ROYGBV!");
    btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
    GAME 9f: COLOR SORT  (sort items into bins)
    ============================================================ */
const CSORT_ROUNDS = 10;
/* Bins derive from the shared color registry (hexes come from COLORS). */
const SORT_COLORS = ["Red", "Yellow", "Green", "Orange", "Blue", "Purple"].map((name) => COLOR_BY_NAME.get(name));
let scRound = 0, scSelected = null, scItems = [];

function startColorSort() {
  startGame({ mode: "csort", screen: "screen-csort", reset() { scRound = 1; }, next: nextColorSort });
}

function nextColorSort() {
  locked = false;
  clearFb("sc-fb");
  $("sc-round").textContent = `Round ${scRound} / ${CSORT_ROUNDS}`;
  scSelected = null;
  const sortItems = ["🍎","🍋","🌳","🍊","🫐","🍇"];
  const sortMap = { "🍎":"Red","🍋":"Yellow","🌳":"Green","🍊":"Orange","🫐":"Blue","🍇":"Purple" };
  scItems = shuffle([...sortItems]).slice(0, 6);
  const area = $("sc-area");
  area.innerHTML = "";
  const itemsDiv = document.createElement("div");
  itemsDiv.className = "sort-items";
  scItems.forEach(emoji => {
    const btn = document.createElement("div");
    btn.className = "sort-item";
    btn.textContent = emoji;
    btn.dataset.color = sortMap[emoji];
    btn.addEventListener("click", () => {
      if (scSelected === btn) { scSelected = null; btn.classList.remove("selected"); return; }
      if (scSelected) scSelected.classList.remove("selected");
      scSelected = btn;
      btn.classList.add("selected");
    });
    itemsDiv.appendChild(btn);
  });
  area.appendChild(itemsDiv);
  const binsDiv = document.createElement("div");
  binsDiv.className = "sort-bins";
  shuffle(SORT_COLORS.slice()).forEach(c => {
    const bin = document.createElement("div");
    bin.className = "sort-bin";
    bin.style.background = c.hex;
    bin.textContent = c.name;
    bin.dataset.color = c.name;
    bin.addEventListener("click", () => onSortBin(bin));
    binsDiv.appendChild(bin);
  });
  area.appendChild(binsDiv);
  speak("Tap an item, then tap its color bin!");
}

function onSortBin(bin) {
  if (!scSelected || locked) return;
  if (scSelected.dataset.color === bin.dataset.color) {
    sndYay();
    const mini = document.createElement("span");
    mini.className = "sorted-mini";
    mini.textContent = scSelected.textContent;
    bin.appendChild(mini);
    bin.classList.add("pop");
    later(() => bin.classList.remove("pop"), 400);
    scSelected.classList.add("done");
    scSelected.classList.remove("selected");
    scSelected = null;
    const doneCount = qsa(".sort-item.done", $("sc-area")).length;
    if (doneCount >= scItems.length) {
      locked = true;
      addStar(null);
      yayFb("sc-fb", pick(PRAISE));
      speak("All sorted! Great job!");
      later(() => {
        scRound++;
        if (scRound > CSORT_ROUNDS) {
          winGame("Sorting star! 🎊", winSub("Sort master! 🌟"));
        } else nextColorSort();
      }, 1400);
    }
  } else {
    sndBoop();
    ohFb("sc-fb", "Wrong bin! Try again!");
  }
}

/* ============================================================
    GAME 9g: COLOR MAZE  (tap only the target color)
    ============================================================ */
const CM_ROUNDS = 10;
let cmRound = 0, cmTargetColor = null, cmFound = 0, cmTotal = 0;

function startColorMaze() {
  startGame({ mode: "cmaze", screen: "screen-cmaze", reset() { cmRound = 1; }, next: nextColorMaze });
}

function nextColorMaze() {
  locked = false;
  clearFb("cm-fb");
  $("cm-round").textContent = `Round ${cmRound} / ${CM_ROUNDS}`;
  cmTargetColor = pick(COLOR_NAMES);
  cmFound = 0;
  const cmPrompt = $("cm-prompt");
  if (cmPrompt) cmPrompt.textContent = `Follow the ${cmTargetColor.toLowerCase()} path! Tap only ${cmTargetColor.toLowerCase()}! 🔴`;
  const gridSize = 25;
  const cellColors = [];
  /* Fill with NON-target colors first: otherwise random cells can already
     be the target, inflating cmTotal beyond the intended 3-4 and scattering
     "path" squares far from each other. */
  const fillNames = COLOR_NAMES.filter(n => n !== cmTargetColor);
  for (let i = 0; i < gridSize; i++) cellColors.push(pick(fillNames));
  const targetCount = 3 + ((Math.random() * 2) | 0);
  const spots = shuffle(Array.from({ length: gridSize }, (_, i) => i)).slice(0, targetCount);
  spots.forEach(idx => { cellColors[idx] = cmTargetColor; });
  cmTotal = cellColors.filter(c => c === cmTargetColor).length;
  const grid = $("cm-grid");
  grid.innerHTML = "";
  grid.style.gridTemplateColumns = `repeat(5, 1fr)`;
  cellColors.forEach(c => {
    const cell = document.createElement("div");
    cell.className = "maze-cell";
    cell.style.background = colorHex(c);
    cell.dataset.color = c;
    cell.addEventListener("click", () => onMazeCell(cell));
    grid.appendChild(cell);
  });
  speak(`Find all the ${cmTargetColor} squares!`);
}

function onMazeCell(cell) {
  if (locked || cell.classList.contains("correct-maze")) return;
  if (cell.dataset.color === cmTargetColor) {
    cell.classList.add("correct-maze");
    sndPop();
    cmFound++;
    if (cmFound >= cmTotal) {
      locked = true;
      sndYay();
      addStar(null);
      yayFb("cm-fb", pick(PRAISE));
      speak(`All ${cmTargetColor} found!`);
      later(() => {
        cmRound++;
        if (cmRound > CM_ROUNDS) {
          winGame("Color hunter! 🎊", winSub("Maze master! 🌟"));
        } else nextColorMaze();
      }, 1400);
    }
  } else {
    sndBoop();
    cell.classList.add("wrong-maze");
    ohFb("cm-fb", `No! That's not ${cmTargetColor}!`);
    later(() => cell.classList.remove("wrong-maze"), 600);
  }
}

/* ============================================================
    GAME 9h: COLOR BINGO  (mark matching cells)
    ============================================================ */
const CB_ROUNDS = 10;
let cbRound = 0, cbCalled = "", cbMarked = 0;

function startColorBingo() {
  startGame({ mode: "cbingo", screen: "screen-cbingo", reset() { cbRound = 1; }, next: nextColorBingo });
}

function nextColorBingo() {
  locked = false;
  clearFb("cb-fb");
  $("cb-round").textContent = `Round ${cbRound} / ${CB_ROUNDS}`;
  cbMarked = 0;
  const grid = $("cb-grid");
  grid.innerHTML = "";
  /* 9 distinct colors for 9 cells: every called color maps to exactly one
     cell, so "Bingo" never requires marking two identical squares. */
  const usedColors = shuffle([...COLORS]).slice(0, 9).map(c => c[0]);
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "bingo-cell";
    cell.dataset.color = usedColors[i];
    cell.style.background = colorHex(cell.dataset.color);
    cell.addEventListener("click", () => onBingo(cell));
    grid.appendChild(cell);
  }
  const prevCaller = qs(".bingo-caller", grid.parentNode);
  if (prevCaller) prevCaller.remove();
  const caller = document.createElement("div");
  caller.className = "bingo-caller";
  cbCalled = usedColors[Math.floor(Math.random() * usedColors.length)];
  caller.textContent = `Called: ${cbCalled}`;
  caller.style.background = colorHex(cbCalled);
  optTextOn(caller, caller.style.background);
  grid.parentNode.insertBefore(caller, grid);
  speak(`Find all the ${cbCalled} cells!`);
}

function onBingo(cell) {
  if (locked) return;
  if (cell.dataset.color === cbCalled) {
    if (cell.classList.contains("marked")) return;
    sndPop();
    cell.classList.add("marked");
    cell.textContent = "✓";
    optTextOn(cell, cell.style.background);
    cell.style.fontSize = "clamp(24px,6vw,36px)";
    cbMarked++;
    const realNeeded = [...$("cb-grid").children].filter(c => c.dataset.color === cbCalled).length;
    const marked = [...$("cb-grid").children].filter(c => c.classList.contains("marked")).length;
    if (marked >= realNeeded && realNeeded > 0) {
      locked = true;
      sndYay();
      addStar(null);
      yayFb("cb-fb", pick(PRAISE));
      speak("Bingo! You found them!");
      const caller = $("cb-grid").parentNode.querySelector(".bingo-caller");
      if (caller) { caller.textContent = "Bingo! 🎉"; caller.style.background = "#4caf50"; }
      /* later() drops this if the child navigated away within 1.5 s;
         a raw setTimeout would advance cbRound / render over the new screen. */
      later(() => {
        if (caller) caller.remove();
        cbRound++;
        if (cbRound > CB_ROUNDS) {
          winGame("Bingo star! 🎊", winSub("Bingo champ! 🌟"));
        } else nextColorBingo();
      }, 1500);
    }
  } else {
    sndBoop();
    ohFb("cb-fb", `That's not ${cbCalled}!`);
    cell.classList.add("shake");
    later(() => cell.classList.remove("shake"), 450);
  }
}

/* ============================================================
    GAME 9i: COLOR WHEEL  (mix colors)
    ============================================================ */
const CW_ROUNDS = 10;
let cwRound = 0, cwResult = null;

/* The six mixable colors; hexes come from the shared registry. */
const MIX_HEX = Object.fromEntries(["Red", "Blue", "Yellow", "Purple", "Orange", "Green"].map((n) => [n, colorHex(n)]));

function startColorWheel() {
  startGame({ mode: "cwheel", screen: "screen-cwheel", reset() { cwRound = 1; }, next: nextColorWheel });
}

function nextColorWheel() {
  locked = false;
  clearFb("cw-fb");
  $("cw-round").textContent = `Round ${cwRound} / ${CW_ROUNDS}`;
  const pairs = [
    { a: "Red", b: "Blue", result: "Purple" },
    { a: "Red", b: "Yellow", result: "Orange" },
    { a: "Blue", b: "Yellow", result: "Green" }
  ];
  const pair = pairs[(cwRound - 1) % pairs.length];
  cwResult = pair.result;
  const stage = $("cw-stage");
  stage.innerHTML = `<div class="wheel-mix"><div class="wheel-circle" style="background:${MIX_HEX[pair.a]}">${pair.a}</div><div class="wheel-plus">+</div><div class="wheel-circle" style="background:${MIX_HEX[pair.b]}">${pair.b}</div><div class="wheel-plus">=</div><div class="wheel-result">?</div></div>`;
  const options = buildDistractors(cwResult, ["Purple", "Orange", "Green"], 2);
  renderOptions("cw-options", options, answerCw, (v) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = MIX_HEX[v];
    optTextOn(b, MIX_HEX[v]);
    b.style.textTransform = "capitalize";
    b.style.fontSize = "clamp(16px,4vw,24px)";
    return b;
  });
  speak(`What do ${pair.a} and ${pair.b} make?`);
}

function answerCw(name) {
  answerTap({ fb: "cw-fb", okMsg: `${cwResult}! ${pick(PRAISE)}`, wrongMsg: "Not quite! Try again!", speakOk: `Yes! ${cwResult}!`,
    reveal() {
      const result = document.querySelector("#cw-stage .wheel-result");
      if (result) { result.textContent = cwResult; result.style.background = MIX_HEX[cwResult]; result.classList.add("filled"); }
    },
    delay: 1500,
    advance: () => { cwRound++; cwRound > CW_ROUNDS ? winGame("Color mixer! 🎊", winSub("Mixing expert! 🌟")) : nextColorWheel(); } },
    name === cwResult, null, null);
}

/* ============================================================
    GAME 9j: COLOR PATTERN  (what color next?)
    ============================================================ */
const CP_ROUNDS = 10;
let cpRound = 0, cpAnswer = null;

function startColorPattern() {
  startGame({ mode: "cpattern", screen: "screen-cpattern", reset() { cpRound = 1; }, next: nextColorPattern });
}

function nextColorPattern() {
  locked = false;
  clearFb("cp-fb");
  $("cp-round").textContent = `Round ${cpRound} / ${CP_ROUNDS}`;
  const patterns = [
    { seq: ["Red","Blue","Red","Blue"], next: "Red" },
    { seq: ["Green","Yellow","Green","Yellow"], next: "Green" },
    { seq: ["Red","Red","Blue","Blue","Red"], next: "Red" },
    { seq: ["Orange","Green","Orange","Green"], next: "Orange" },
    { seq: ["Blue","Yellow","Yellow","Blue","Yellow"], next: "Yellow" },
    { seq: ["Purple","Red","Purple","Red"], next: "Purple" },
    { seq: ["Green","Green","Red","Red","Green"], next: "Green" },
    { seq: ["Orange","Blue","Orange","Blue"], next: "Orange" },
    { seq: ["Yellow","Red","Yellow","Red"], next: "Yellow" },
    { seq: ["Blue","Green","Blue","Green"], next: "Blue" }
  ];
  const p = patterns[(cpRound - 1) % patterns.length];
  cpAnswer = p.next;
  const row = $("cp-row");
  row.innerHTML = "";
  p.seq.forEach(c => {
    const dot = document.createElement("div");
    dot.className = "pat-color";
    dot.style.background = MIX_HEX[c];
    row.appendChild(dot);
  });
  const mystery = document.createElement("div");
  mystery.className = "pat-mystery";
  mystery.textContent = "?";
  row.appendChild(mystery);
  const options = buildDistractors(cpAnswer, ["Red", "Blue", "Yellow", "Green", "Orange", "Purple"], 3);
  renderOptions("cp-options", options, answerCp, (v) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.background = MIX_HEX[v];
    optTextOn(b, MIX_HEX[v]);
    b.style.textTransform = "capitalize";
    b.style.fontSize = "clamp(16px,4vw,24px)";
    return b;
  });
  speak(`What color comes next?`);
}

function answerCp(name) {
  answerTap({ fb: "cp-fb", okMsg: `${cpAnswer}! ${pick(PRAISE)}`, wrongMsg: "Think about the pattern!", speakOk: `Yes! ${cpAnswer}!`,
    reveal() {
      const mystery = document.querySelector("#cp-row .pat-mystery");
      if (mystery) { mystery.style.background = MIX_HEX[cpAnswer]; mystery.style.border = "4px solid #4caf50"; mystery.style.animation = "none"; mystery.textContent = "✓"; mystery.classList.add("pat-color"); mystery.classList.remove("pat-mystery"); }
    },
    delay: 1500,
    advance: () => { cpRound++; cpRound > CP_ROUNDS ? winGame("Pattern pro! 🎊", winSub("Pattern master! 🌟")) : nextColorPattern(); } },
    name === cpAnswer, null, null);
}

