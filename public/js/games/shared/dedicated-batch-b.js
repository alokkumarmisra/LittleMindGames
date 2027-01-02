/* 21-dedicated-batch-b.js — Batch B: 4 new color games and 4 new shape & fun games. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   NEW: 4 COLOR GAMES (14 total)
   ============================================================ */

/* Color data comes from the shared registry in core.js (COLOR_LIST /
   COLOR_NAMES / colorHex) — one hex per color name, app-wide. */

/* ---- COLOR GAME 1: Color Guess ---- */
let cgRound = 0, cgAnswer = null, cgClue = "";
function startColorGuess() { startGame({ mode: "colorguess", screen: "screen-cguess", reset() { cgRound = 1; }, next: nextColorGuess }); }
function nextColorGuess() {
  locked = false; clearFb("cg-fb");
  $("cg-round").textContent = `Round ${cgRound} / 10`;
  const target = pick(COLOR_LIST);
  cgAnswer = target.name;
  const clues = [
    ["🍓","strawberry"],["🫐","blueberry"],["🌻","sunflower"],["🌳","tree"],["🍊","orange"],
    ["🍇","grapes"],["🌸","cherry blossom"],["🪵","wood"],["🌑","night sky"],["☁️","cloud"]
  ];
  const ci = COLOR_LIST.indexOf(target);
  const [emo, label] = clues[ci] || ["🎨","picture"];
  cgClue = emo;
  $("cg-stage").innerHTML = `<div style="text-align:center;"><div style="font-size:clamp(60px,14vw,100px);margin:10px;">${cgClue}</div><div style="font-size:18px;">What color is the ${label}?</div></div>`;
  renderOptions("cg-options", buildDistractors(cgAnswer, COLOR_NAMES, 3), answerColorGuess, colorOpt);
  speak(`What color is the ${label}?`);
}
function colorOpt(v, i) { const b = document.createElement("button"); b.className = "opt c" + i; b.textContent = v; return b; }
function answerColorGuess(name, btn, e) {
  answerTap({ fb: "cg-fb", okMsg: `${name}! 🤔`, wrongMsg: "Not that color!", speakOk: name, delay: 1400,
    advance: () => { cgRound++; cgRound > 10 ? winGame("Color Guru! 🤔", winSub()) : nextColorGuess(); } },
    name === cgAnswer, btn, e);
}

/* ---- COLOR GAME 2: Color Mix ---- */
const MIX_RECIPES = [
  {a:"Red",b:"Blue",result:"Purple"},{a:"Blue",b:"Yellow",result:"Green"},
  {a:"Red",b:"Yellow",result:"Orange"},{a:"Red",b:"White",result:"Pink"},
  {a:"Blue",b:"White",result:"Light Blue"},{a:"Yellow",b:"White",result:"Light Yellow"},
  {a:"Green",b:"Yellow",result:"Lime"},{a:"Purple",b:"Red",result:"Magenta"},
  {a:"Orange",b:"Red",result:"Coral"},{a:"Blue",b:"Black",result:"Navy"},
];
let cmxRound = 0, cmxAnswer = null;
function startColorMix() { startGame({ mode: "colormix", screen: "screen-cmix", reset() { cmxRound = 1; }, next: nextColorMix }); }
function nextColorMix() {
  locked = false; clearFb("cmx-fb");
  $("cmx-round").textContent = `Round ${cmxRound} / 10`;
  const recipe = MIX_RECIPES[cmxRound - 1];
  cmxAnswer = recipe.result;
  $("cmx-stage").innerHTML = `<div class="mix-display">
    <div class="mix-circle" style="background:${colorHex(recipe.a)};">${recipe.a}</div>
    <div style="font-size:clamp(28px,7vw,44px);font-weight:bold;">+</div>
    <div class="mix-circle" style="background:${colorHex(recipe.b)};">${recipe.b}</div>
    <div style="font-size:clamp(28px,7vw,44px);font-weight:bold;">=</div>
    <div class="mix-result">?</div>
  </div>`;
  const allResults = MIX_RECIPES.map(r => r.result);
  renderOptions("cmx-options", buildDistractors(cmxAnswer, allResults, 3), answerColorMix, colorOpt);
  speak(`What do you get when you mix ${recipe.a} and ${recipe.b}?`);
}
function answerColorMix(name, btn, e) {
  answerTap({ fb: "cmx-fb", okMsg: `${name}! 🎨`, wrongMsg: "Try mixing again!", speakOk: name, delay: 1400,
    advance: () => { cmxRound++; cmxRound > 10 ? winGame("Color Chemist! 🎨", winSub()) : nextColorMix(); } },
    name === cmxAnswer, btn, e);
}

/* ---- COLOR GAME 3: Color Memory ---- */
let cmemCards = [], cmemFirst = null, cmemPairs = 0, cmemTotalPairs = 6;
function startColorMemory() { startGame({ mode: "colormemory", screen: "screen-cmemory", reset() { cmemPairs = 0; cmemFirst = null; }, next: nextColorMemory }); }
function nextColorMemory() {
  locked = false; $("cmem-label").textContent = `Find ${cmemPairs}/${cmemTotalPairs} pairs!`;
  const colors = COLOR_LIST.slice(0, cmemTotalPairs);
  const deck = shuffle([...colors, ...colors].map((c, i) => ({name: c.name, hex: c.hex, id: i})));
  cmemCards = deck;
  $("cmem-grid").innerHTML = deck.map((c, i) => `<div class="card" data-idx="${i}"><div class="card-inner"><div class="card-face card-front">❓</div><div class="card-face card-back" style="background:${c.hex};color:#fff;font-weight:bold;font-size:clamp(14px,3.5vw,22px);">${c.name}</div></div></div>`).join("");
  $("cmem-grid").querySelectorAll(".card").forEach((card, i) => {
    card.addEventListener("click", () => flipColorCard(i, card));
  });
  speak("Find the matching pairs!");
}
function flipColorCard(idx, card) {
  if (locked || card.classList.contains("flipped") || card.classList.contains("matched") || idx === cmemFirst?.idx) return;
  sndFlip();
  card.classList.add("flipped");
  if (cmemFirst === null) { cmemFirst = {idx, card}; return; }
  const first = cmemFirst;
  cmemFirst = null;
  locked = true;
  if (cmemCards[first.idx].name === cmemCards[idx].name) {
    card.classList.add("matched");
    first.card.classList.add("matched");
    sndMatch();
    cmemPairs++;
    addStar();
    $("cmem-label").textContent = `Find ${cmemPairs}/${cmemTotalPairs} pairs!`;
    if (cmemPairs >= cmemTotalPairs) {
      sndFanfare();
      later(() => winGame("Memory Master! 🧠", winSub()), 800);
    } else {
      locked = false;
    }
  } else {
    later(() => { card.classList.remove("flipped"); first.card.classList.remove("flipped"); locked = false; }, 900);
  }
}

/* ---- COLOR GAME 4: Color Speed ---- */
let csdRound = 0, csdAnswer = null;
function startColorSpeed() { startGame({ mode: "colorspeed", screen: "screen-cspeed", reset() { csdRound = 1; }, next: nextColorSpeed }); }
function nextColorSpeed() {
  locked = false; clearFb("csd-fb");
  $("csd-round").textContent = `Round ${csdRound} / 10`;
  const target = pick(COLOR_LIST);
  csdAnswer = target;
  $("csd-stage").innerHTML = `<div style="text-align:center;font-size:clamp(28px,7vw,48px);font-weight:bold;color:#35507a;margin:16px;">${target.name}</div>`;
  const options = buildDistractors(target, COLOR_LIST, 3, (c) => c.name !== target.name);
  renderOptions("csd-options", options, (c, btn, e) => {
    if (locked) return;
    if (c.name === csdAnswer.name) { locked = true; sndYay(); addStar(e); yayFb("csd-fb", `${c.name}! ⚡`); speak(c.name);
      later(() => { csdRound++; csdRound > 10 ? winGame("Speed Racer! ⚡", winSub()) : nextColorSpeed(); }, 1000); }
    else { sndBoop(); ohFb("csd-fb", "Wrong color!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
  }, (c) => { const b = document.createElement("button"); b.className = "opt c0"; b.style.background = c.hex; optTextOn(b, c.hex); b.textContent = c.name; return b; });
}

/* ============================================================
   NEW: 4 SHAPE & FUN GAMES (14 total)
   ============================================================ */

/* ---- SHAPE GAME 5: Shape Tracing ---- */
let stRound = 0, stAnswer = null;
function startShapeTracing() { startGame({ mode: "shapetracing", screen: "screen-shtracing", reset() { stRound = 1; }, next: nextShapeTracing }); }
function nextShapeTracing() {
  locked = false; clearFb("st-fb");
  $("st-round").textContent = `Round ${stRound} / 10`;
  stAnswer = pick(SHAPES);
  /* Show the target as a dashed outline with its true geometry: a dashed
     border for round/square shapes, a pale clip-path silhouette for the
     rest (a dashed border cannot follow a clip-path). */
  const stage = $("st-stage");
  stage.innerHTML = "";
  const frame = document.createElement("div");
  frame.style.cssText = "border:3px dashed #999;border-radius:12px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px;";
  const d = document.createElement("div");
  d.className = "shape";
  /* Keep the true outline: the blob-wobble animation would round a
     Square into a blob like a Circle. */
  d.style.animation = "none";
  const clip = shapeClip(stAnswer);
  if (clip) {
    d.style.clipPath = clip;
    d.style.background = stAnswer[2] + "55";
  } else {
    d.style.border = "4px dashed " + stAnswer[2];
    d.style.borderRadius = stAnswer[1];
    d.style.background = "transparent";
  }
  const cap = document.createElement("div");
  cap.style.fontSize = "18px";
  cap.textContent = "Tap the matching shape!";
  frame.append(d, cap);
  stage.appendChild(frame);
  const distractors = shuffle(SHAPES.filter(s => s[0] !== stAnswer[0])).slice(0, 3);
  renderOptions("st-options", shuffle([stAnswer[0], ...distractors.map(s => s[0])]), answerShapeTracing, shapeTracingOpt);
  speak(`Find the ${stAnswer[0]}`);
}
function shapeTracingOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  const sh = shapeDiv(v);
  sh.style.width = sh.style.height = "clamp(40px,10vw,64px)";
  const lab = document.createElement("span");
  lab.textContent = v;
  b.append(sh, lab);
  return b;
}
function answerShapeTracing(name, btn, e) {
  answerTap({ fb: "st-fb", okMsg: `${name}! ✏️`, wrongMsg: "Not that shape!", speakOk: name, delay: 1400,
    advance: () => { stRound++; stRound > 10 ? winGame("Shape Tracer! ✏️", winSub()) : nextShapeTracing(); } },
    name === stAnswer[0], btn, e);
}

/* ---- SHAPE GAME 6: Shape Count ---- */
let schRound = 0, schAnswer = 0;
function startShapeCount() { startGame({ mode: "shapecount", screen: "screen-shcount", reset() { schRound = 1; }, next: nextShapeCount }); }
function nextShapeCount() {
  locked = false; clearFb("sch-fb");
  $("sch-round").textContent = `Round ${schRound} / 10`;
  schAnswer = 1 + ((Math.random()*8)|0);
  const shapeEmojis = ["🔺","🔵","⭐","⬛","🟢","🟧"];
  const emoji = shapeEmojis[(Math.random()*shapeEmojis.length)|0];
  renderObjects("sch-area", schAnswer, emoji);
  const opts = [schAnswer];
  let g = 0;
  while (opts.length < 4 && g < 50) {
    const d = schAnswer + (Math.random()<0.5?-1:1)*(1 + ((Math.random()*4)|0));
    if (d >= 1 && d <= 10 && !opts.includes(d)) opts.push(d);
    g++;
  }
  renderOptions("sch-options", shuffle(opts), (v, btn, e) => {
    if (locked) return;
    if (v === schAnswer) { locked = true; sndYay(); addStar(e); yayFb("sch-fb", `${v} shapes! 🔢`); speak(String(v));
      later(() => { schRound++; schRound > 10 ? winGame("Counter Pro! 🔢", winSub()) : nextShapeCount(); }, 1400); }
    else { sndBoop(); ohFb("sch-fb", "Count again!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
  }, (v, i) => { const b = document.createElement("button"); b.className = "opt c" + i; b.textContent = v; return b; });
  speak(`How many shapes? Count them!`);
}

/* ---- SHAPE GAME 7: Shape Maze ---- */
let smzRound = 0, smzTarget = "", smzPath = [], smzFound = 0, smzTotal = 0, smzNext = 0;
function startShapeMaze() { startGame({ mode: "shapemaze", screen: "screen-shmaze", reset() { smzRound = 1; }, next: nextShapeMaze }); }
function nextShapeMaze() {
  locked = false; clearFb("smz-fb");
  $("smz-round").textContent = `Round ${smzRound} / 10`;
  const shapes3 = ["🔵","🔺","⭐"];
  const shapeNames = {"🔵":"circle", "🔺":"triangle", "⭐":"star"};
  const idx = (Math.random()*shapes3.length)|0;
  smzTarget = shapes3[idx];
  /* Name the actual target shape (the old hard-coded prompt always said
     "circles" even when the path was triangles or stars) and tell the
     child to start at the glowing first tile. */
  $("smz-prompt").textContent = `Start at the glowing ${shapeNames[smzTarget]} tile, then follow the path in order! 🔀`;
  const size = 6;
  const total = size * size;
  const pathLen = 5 + ((Math.random()*3)|0);
  smzPath = [];
  let r = ((Math.random()*size)|0), c = ((Math.random()*size)|0);
  const visited = new Set();
  for (let i = 0; i < pathLen; i++) {
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    smzPath.push({r, c});
    visited.add(key);
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]].sort(() => Math.random()-0.5);
    let moved = false;
    for (const [dr, dc] of dirs) {
      const nr = r+dr, nc = c+dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited.has(`${nr},${nc}`)) {
        r = nr; c = nc; moved = true; break;
      }
    }
  }
  smzFound = 0;
  smzNext = 0;
  smzTotal = smzPath.length;
  const wrongShapes = shapes3.filter(s => s !== smzTarget);
  let gridHTML = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const pathIdx = smzPath.findIndex(p => p.r === r && p.c === c);
      const isPath = pathIdx !== -1;
      const isWrong = !isPath && Math.random() < 0.4 && wrongShapes.length > 0;
      const shape = isPath ? smzTarget : (isWrong ? wrongShapes[(Math.random()*wrongShapes.length)|0] : "⬜");
      /* The first path tile glows orange: taps must go in path order,
         but without a start marker both end tiles look identical, so
         the child would have to guess which end to start from. */
      const startStyle = pathIdx === 0 ? "box-shadow:0 0 0 3px #ff9532, 0 0 14px rgba(255,149,50,0.9);" : "";
      gridHTML += `<div class="shape-maze-cell" onclick="smzTap(this,${pathIdx})" style="background:rgba(255,255,255,0.5);font-size:clamp(18px,4.5vw,30px);${startStyle}">${shape}</div>`;
    }
  }
  $("smz-grid").innerHTML = gridHTML;
  speak(`Start at the glowing ${shapeNames[smzTarget]} tile, then follow the path in order!`);
}
function smzTap(el, pathIdx) {
  if (locked) return;
  if (pathIdx === smzNext) {
    sndPop();
    smzFound++;
    smzNext++;
    el.classList.add("correct-maze");
    el.style.background = "#4CAF50"; el.style.color = "#fff";
    if (smzFound >= smzTotal) {
      locked = true;
      sndYay(); addStar();
      yayFb("smz-fb", "Path complete! 🔀");
      speak("You followed the path!");
      later(() => { smzRound++; smzRound > 10 ? winGame("Maze Master! 🔀", winSub()) : nextShapeMaze(); }, 1200);
    } else {
      yayFb("smz-fb", `${smzFound}/${smzTotal} path tiles! Keep going! 🔀`);
    }
  } else {
    sndBoop(); el.classList.add("wrong-maze");
    ohFb("smz-fb", pathIdx === -1 ? "That's not the path!" : "Follow the path in order! 🔀");
    later(() => el.classList.remove("wrong-maze"), 600);
  }
}

/* ---- SHAPE GAME 8: Half Shape ---- */
let hsRound = 0, hsAnswer = null;
function startShapeSymmetry() { startGame({ mode: "halveshape", screen: "screen-halveshape", reset() { hsRound = 1; }, next: nextHalfShape }); }
function nextHalfShape() {
  locked = false; clearFb("hs-fb");
  $("hs-round").textContent = `Round ${hsRound} / 10`;
  hsAnswer = pick(SHAPES);
  /* show the LEFT half only, then ask for the matching RIGHT half */
  const stage = $("hs-stage");
  stage.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;gap:24px;align-items:center;justify-content:center;";
  const left = halfShapeDiv(hsAnswer[0], "left");
  left.style.width = left.style.height = "clamp(70px,16vw,110px)";
  const mirror = document.createElement("div");
  mirror.textContent = "🪞"; mirror.style.fontSize = "30px";
  const q = document.createElement("div");
  q.style.cssText = "width:clamp(70px,16vw,110px);height:clamp(70px,16vw,110px);border:3px dashed #999;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:30px;";
  q.textContent = "?";
  wrap.append(left, mirror, q);
  stage.appendChild(wrap);
  const distractors = shuffle(SHAPES.filter(s => s[0] !== hsAnswer[0])).slice(0, 3).map(s => s[0]);
  renderOptions("hs-options", shuffle([hsAnswer[0], ...distractors]), answerHalfShape, hsOpt);
  speak(`Which half completes the shape?`);
}
function hsOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(halfShapeDiv(v, "right"));
  return b;
}
function answerHalfShape(name, btn, e) {
  answerTap({ fb: "hs-fb", okMsg: "Perfect match! 🪞", wrongMsg: "Try another half!", speakOk: name, delay: 1400,
    advance: () => { hsRound++; hsRound > 10 ? winGame("Symmetry Star! 🪞", winSub()) : nextHalfShape(); } },
    name === hsAnswer[0], btn, e);
}

