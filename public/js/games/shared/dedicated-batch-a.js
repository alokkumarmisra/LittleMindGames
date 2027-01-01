/* 20-dedicated-batch-a.js — Batch A: shapes & fun (5) and big kids (4, incl. Fraction Fun). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   NEW COLOR GAMES (9 games) + SHAPES & FUN (5) + BIG KIDS (4)
   ============================================================ */



/* ============================================================
   SHAPES & FUN GAMES (5 games)
   ============================================================ */
const SHAPE_NAMES = ["square","rectangle","triangle","circle"];
const SHAPE_EMOJIS = {"square":"⬜","rectangle":"▭","triangle":"🔺","circle":"⭕"};

/* ---- SHAPE GAME 1: Shape Builder ---- */
let sbRound = 0, sbAnswer = null;
function startShapeBuilder() { ensureAudio(); sndPop(); mode = "shapebuild"; sbRound = 1; nextShapeBuilder(); show("screen-shapebuild"); }
function nextShapeBuilder() {
  locked = false; clearFb("sb-fb");
  $("sb-round").textContent = `Round ${sbRound} / 10`;
  const shapes = SHAPE_NAMES;
  sbAnswer = pick(shapes);
  /* Show the target as a pale outline to build: the right piece fills it in.
     shapeDiv keeps the shape's true border-radius / clip-path; animation
     must be off, because .shape's infinite blob-wobble animation overrides
     the inline border-radius and turns a Square into a wobbly blob. */
  const entry = shapeEntry(sbAnswer);
  const stage = $("sb-stage");
  stage.innerHTML = "";
  const frame = document.createElement("div");
  frame.style.cssText = "border:3px dashed #999;border-radius:12px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px;";
  const outline = shapeDiv(sbAnswer, entry[2] + "55");
  outline.id = "sb-outline";
  outline.style.animation = "none";
  const cap = document.createElement("div");
  cap.style.cssText = "font-size:18px;font-weight:bold;";
  cap.textContent = `🔧 Build a ${sbAnswer}!`;
  frame.append(outline, cap);
  stage.appendChild(frame);
  renderOptions("sb-options", shuffle([sbAnswer, ...shuffle(shapes.filter(s=>s!==sbAnswer)).slice(0,2)]), answerShapeBuilder, sbOpt);
  speak(`Build a ${sbAnswer}`);
}
/* Shape Builder options are real shape pieces (like the outline), not
   text glyphs — the caption already names the target, so text options
   only tested reading, not shape recognition. */
function sbOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(shapeDiv(v));
  return b;
}
function shapeBuilderOpt(v, i) { const b = document.createElement("button"); b.className = "opt letter"; b.textContent = SHAPE_EMOJIS[v] + " " + v; return b; }
function answerShapeBuilder(name, btn, e) {
  if (locked) return;
  if (name === sbAnswer) { locked = true; sndYay(); addStar(e); yayFb("sb-fb", "Built it! 🔧"); speak(name + " built!");
    const outline = $("sb-outline");
    if (outline) outline.style.background = shapeEntry(name)[2];
    later(() => { sbRound++; sbRound > 10 ? winGame("Builder Pro! 🔧", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeBuilder(); }, 1400); }
  else { sndBoop(); ohFb("sb-fb", "Wrong shape!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 2: Symmetry Match ---- */
let symRound = 0, symAnswer = null;
const SYM_SHAPES = ["Circle", "Square", "Rectangle"];
/* A shape shown as just its left or right half, so the child sees a real
   half and must pick the matching half to complete it. The full shape is
   rendered by shapeDiv (keeping its own border-radius / clip-path, e.g. a
   triangle or a wide rectangle) and a wrapper clips it to one half.
   Setting clip-path directly on the shape used to REPLACE its geometry,
   so every clipped shape (Square vs Rectangle, Triangle, Star, ...) came
   out as a plain rectangle and only its colour told them apart. */
function halfShapeDiv(name, half) {
  const wrap = document.createElement("div");
  wrap.className = "shape-half";
  wrap.style.clipPath = half === "left"
    ? "polygon(0 0, 50% 0, 50% 100%, 0 100%)"
    : "polygon(50% 0, 100% 0, 100% 100%, 50% 100%)";
  wrap.appendChild(shapeDiv(name));
  return wrap;
}
function startSymmetry() { ensureAudio(); sndPop(); mode = "symmetry"; symRound = 1; nextSymmetry(); show("screen-symmetry"); }
function nextSymmetry() {
  locked = false; clearFb("sym-fb");
  $("sym-round").textContent = `Round ${symRound} / 10`;
  symAnswer = pick(SYM_SHAPES);
  const stage = $("sym-stage");
  stage.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;gap:24px;align-items:center;justify-content:center;";
  const left = halfShapeDiv(symAnswer, "left");
  left.style.width = left.style.height = "clamp(70px,16vw,110px)";
  const mirror = document.createElement("div");
  mirror.textContent = "🪞"; mirror.style.fontSize = "30px";
  const q = document.createElement("div");
  q.style.cssText = "width:clamp(70px,16vw,110px);height:clamp(70px,16vw,110px);border:3px dashed #999;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:30px;";
  q.textContent = "?";
  wrap.append(left, mirror, q);
  stage.appendChild(wrap);
  renderOptions("sym-options", shuffle([symAnswer, ...shuffle(SYM_SHAPES.filter(s => s !== symAnswer))]), answerSymmetry, symOpt);
  speak("Which half completes the shape?");
}
function symOpt(v, i) {
  const b = document.createElement("button");
  b.className = "shape-btn";
  b.appendChild(halfShapeDiv(v, "right"));
  return b;
}
function answerSymmetry(name, btn, e) {
  if (locked) return;
  if (name === symAnswer) { locked = true; sndYay(); addStar(e); yayFb("sym-fb", "Symmetric! 🪞"); speak("Perfect match!");
    later(() => { symRound++; symRound > 10 ? winGame("Symmetry Star! 🪞", `You earned ${stars} star${stars===1?'s':''}!`) : nextSymmetry(); }, 1400); }
  else { sndBoop(); ohFb("sym-fb", "Not a match!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 3: Shape Memory ---- */
let shmRound = 0, shmFirst = null, shmPairs = 0, shmBusy = false;
const SHM_PAIRS = 3;
function startShapeMemory() { ensureAudio(); sndPop(); mode = "shapememory"; shmRound = 1; nextShapeMemory(); show("screen-shapemem"); }
function nextShapeMemory() {
  locked = false; shmBusy = false; shmFirst = null; shmPairs = 0;
  clearFb("shm-fb");
  $("shm-round").textContent = `Round ${shmRound} / 10`;
  /* Pick SHM_PAIRS distinct shapes and duplicate each one, so every card
     has exactly one match. (Slicing a doubled list left singletons.) */
  const picked = shuffle(SHAPE_NAMES.slice()).slice(0, SHM_PAIRS);
  const shuffled = shuffle([...picked, ...picked]);
  /* 1fr tracks sized by the card, not a fixed 60px: .opt cards are
     clamp(72px, 17vw, 128px) wide, so fixed 60px columns made each card
     overflow and paint over the next one. */
  $("shm-grid").innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;justify-content:center;max-width:360px;width:100%;margin:0 auto;">
    ${shuffled.map(s => `<button type="button" class="opt letter shm-card" data-shape="${s}" onclick="shmTap(this)">❓</button>`).join("")}
  </div>`;
  speak("Find matching shape pairs!");
}
function shmTap(btn) {
  if (locked || shmBusy || btn.disabled || btn === shmFirst) return;
  sndFlip();
  btn.textContent = SHAPE_EMOJIS[btn.dataset.shape];
  if (!shmFirst) { shmFirst = btn; return; }
  const first = shmFirst;
  shmFirst = null;
  shmBusy = true;
  if (first.dataset.shape === btn.dataset.shape) {
    sndYay();
    first.disabled = true; btn.disabled = true;
    first.style.opacity = btn.style.opacity = "0.5";
    shmPairs++;
    addStar();
    yayFb("shm-fb", "Match! 🎉");
    shmBusy = false;
    if (shmPairs >= SHM_PAIRS) {
      locked = true;
      later(() => { shmRound++; shmRound > 10 ? winGame("Memory Master! 🔷", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeMemory(); }, 1400);
    }
  } else {
    ohFb("shm-fb", "Not a match! Try again!");
    later(() => {
      first.textContent = "❓"; btn.textContent = "❓";
      shmBusy = false;
    }, 800);
  }
}

/* ---- SHAPE GAME 4: Build Pattern ---- */
let bldRound = 0, bldAnswer = null;
function startBuildPattern() { ensureAudio(); sndPop(); mode = "buildpattern"; bldRound = 1; nextBuildPattern(); show("screen-buildpat"); }
function nextBuildPattern() {
  locked = false; clearFb("bld-fb");
  $("bld-round").textContent = `Round ${bldRound} / 10`;
  const s1 = pick(SHAPE_NAMES), s2 = pick(SHAPE_NAMES.filter(s => s !== s1));
  /* Row is s1, s2, s1, s2, s1, ? — the next shape in an ABAB pattern is s2. */
  bldAnswer = s2;
  const seq = [s1, s2, s1, s2, s1];
  $("bld-row").innerHTML = `<div style="display:flex;gap:8px;justify-content:center;">${seq.map(s => `<span style="font-size:30px;">${SHAPE_EMOJIS[s]}</span>`).join("")}<span style="font-size:30px;">❓</span></div>`;
  /* 3 distinct options: the answer plus 2 other shapes. (Passing
     [bldAnswer, s2] offered the same correct shape twice, so every
     tap won and there was never a wrong choice.) */
  const distractors = shuffle(SHAPE_NAMES.filter(s => s !== bldAnswer)).slice(0, 2);
  renderOptions("bld-options", shuffle([bldAnswer, ...distractors]), answerBuildPattern, shapeBuilderOpt);
  speak("What comes next in the pattern?");
}
function answerBuildPattern(name, btn, e) {
  if (locked) return;
  if (name === bldAnswer) { locked = true; sndYay(); addStar(e); yayFb("bld-fb", "Pattern found! 🔺"); speak("Yes!");
    later(() => { bldRound++; bldRound > 10 ? winGame("Pattern Master! 🔺", `You earned ${stars} star${stars===1?'s':''}!`) : nextBuildPattern(); }, 1400); }
  else { sndBoop(); ohFb("bld-fb", "Check the pattern!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- SHAPE GAME 5: Shape Sort ---- */
let ssRound = 0, ssTarget = null, ssFound = 0, ssTotal = 0;
function startShapeSort() { ensureAudio(); sndPop(); mode = "shapesort"; ssRound = 1; nextShapeSort(); show("screen-shapesort"); }
function nextShapeSort() {
  locked = false; clearFb("ss-fb");
  $("ss-round").textContent = `Round ${ssRound} / 10`;
  /* Three tiles of the target shape mixed with three other shapes.
     Tapping a target tile sorts it into the box; the round ends once
     every target tile has been sorted. */
  ssTarget = pick(SHAPES);
  $("ss-prompt").textContent = `Tap all the ${ssTarget[0]} shapes to sort them! 📦`;
  const others = shuffle(SHAPES.filter(s => s[0] !== ssTarget[0])).slice(0, 3);
  const tiles = shuffle([ssTarget, ssTarget, ssTarget, ...others]);
  ssTotal = 3; ssFound = 0;
  const area = $("ss-area");
  area.innerHTML = "";
  tiles.forEach(entry => {
    const btn = document.createElement("button");
    btn.className = "shape-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", entry[0]);
    btn.appendChild(shapeDiv(entry[0]));
    btn.onclick = (e) => onSortTile(btn, entry, e);
    area.appendChild(btn);
  });
  const opts = $("ss-options");
  opts.innerHTML = "";
  const bin = document.createElement("div");
  bin.className = "sort-bin";
  bin.id = "ss-bin";
  bin.style.background = ssTarget[2];
  bin.textContent = `📦 ${ssTarget[0]} box`;
  opts.appendChild(bin);
  speak(`Sort all the ${ssTarget[0]} shapes into the box!`);
}
function onSortTile(btn, entry, e) {
  if (locked || btn.disabled) return;
  if (entry[0] === ssTarget[0]) {
    sndYay(); addStar(e);
    btn.disabled = true; btn.style.opacity = "0.4";
    ssFound++;
    const bin = $("ss-bin");
    if (bin) bin.textContent = `📦 ${ssTarget[0]} box ` + "✓".repeat(ssFound);
    yayFb("ss-fb", `Sorted ${ssFound} of ${ssTotal}! 📦`);
    if (ssFound >= ssTotal) {
      locked = true;
      later(() => { ssRound++; ssRound > 10 ? winGame("Shape Sorter! 📦", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapeSort(); }, 1400); }
  } else {
    sndBoop(); ohFb("ss-fb", "Not a " + ssTarget[0] + "!"); btn.classList.add("shake");
    later(() => btn.classList.remove("shake"), 450);
  }
}

/* ============================================================
   BIG KIDS GAMES (4 games)
   ============================================================ */

/* ---- BIG KIDS GAME 1: Fraction Fun ---- */
let frRound = 0, frAnswer = null, frOrder = [];
const FRAC_QUIZ = [
  {shaded:1,total:2,fraction:"1/2",display:"½"},
  {shaded:1,total:4,fraction:"1/4",display:"¼"},
  {shaded:3,total:4,fraction:"3/4",display:"¾"},
  {shaded:1,total:3,fraction:"1/3",display:"⅓"},
  {shaded:2,total:3,fraction:"2/3",display:"⅔"},
  {shaded:1,total:8,fraction:"1/8",display:"⅛"},
  {shaded:3,total:8,fraction:"3/8",display:"3/8"},
  {shaded:5,total:8,fraction:"5/8",display:"5/8"},
  {shaded:1,total:6,fraction:"1/6",display:"⅙"}
];
function startFractionFun() { ensureAudio(); sndPop(); mode = "fraction"; frRound = 1; frOrder = shuffle(FRAC_QUIZ.slice()); nextFractionFun(); show("screen-fraction"); }
function nextFractionFun() {
  locked = false; clearFb("fr-fb");
  $("fr-round").textContent = `Round ${frRound} / 10`;
  if (!frOrder.length) frOrder = shuffle(FRAC_QUIZ.slice());
  /* FRAC_QUIZ has 9 entries but the game plays 10 rounds — wrap with
     modulo so round 10 reuses a shuffled entry instead of reading
     frOrder[9] (undefined) and crashing on q.fraction. */
  const q = frOrder[(frRound - 1) % frOrder.length];
  frAnswer = q.fraction;
  /* equal pie slices via conic-gradient, first `shaded` slices green */
  const seg = 360 / q.total;
  const stops = Array.from({ length: q.total }, (_, i) =>
    `${i < q.shaded ? "#4CAF50" : "#ffffff"} ${seg * i}deg ${seg * (i + 1)}deg`).join(", ");
  $("fr-stage").innerHTML = `<div style="text-align:center;"><div style="font-size:14px;margin-bottom:8px;">Which fraction is shaded?</div>
    <div style="width:120px;height:120px;border-radius:50%;margin:0 auto;background:conic-gradient(${stops});border:3px solid #333;"></div>
  </div>`;
  const allFracs = FRAC_QUIZ.map(q => q.fraction);
  const wrongs = [...new Set(allFracs.filter(f => f !== frAnswer))].sort(() => Math.random()-0.5).slice(0, 2);
  renderOptions("fr-options", shuffle([frAnswer, ...wrongs]), answerFractionFun, fracOpt);
  speak(`What fraction is shaded?`);
}
function fracOpt(v, i) { const b = document.createElement("button"); b.className = "opt letter"; b.textContent = v; b.style.fontSize = "22px"; return b; }
function answerFractionFun(name, btn, e) {
  if (locked) return;
  if (name === frAnswer) { locked = true; sndYay(); addStar(e); yayFb("fr-fb", `${frAnswer}! 🍰`); speak(frAnswer);
    later(() => { frRound++; frRound > 10 ? winGame("Fraction Master! 🍰", `You earned ${stars} star${stars===1?'s':''}!`) : nextFractionFun(); }, 1400); }
  else { sndBoop(); ohFb("fr-fb", "Check the shaded parts!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 2: Shape Puzzles ---- */
let spRound = 0, spAnswer = null;
function startShapePuzzles() { ensureAudio(); sndPop(); mode = "shapepuzzle"; spRound = 1; nextShapePuzzle(); show("screen-shapepuz"); }
function nextShapePuzzle() {
  locked = false; clearFb("sp-fb");
  $("sp-round").textContent = `Round ${spRound} / 10`;
  spAnswer = pick(SHAPE_NAMES);
  /* dashed outline of the target shape in the gap — a clue, not the answer itself */
  const entry = shapeEntry(spAnswer);
  const clip = shapeClip(entry);
  const outline = document.createElement("div");
  outline.className = "shape";
  outline.style.width = outline.style.height = "56px";
  if (clip) {
    outline.style.clipPath = clip;
    outline.style.background = entry[2] + "55";
  } else {
    outline.style.border = "4px dashed " + entry[2];
    outline.style.borderRadius = entry[1];
  }
  const stage = $("sp-stage");
  stage.innerHTML = `<div style="text-align:center;"><div style="font-size:40px;">🧩</div><div style="font-size:16px;">Which piece fits the gap?</div><div class="sp-gap" style="width:80px;height:80px;border:3px dashed #999;margin:10px auto;border-radius:8px;display:flex;align-items:center;justify-content:center;"></div></div>`;
  stage.querySelector(".sp-gap").appendChild(outline);
  renderOptions("sp-options", shuffle([spAnswer, ...SHAPE_NAMES.filter(s=>s!==spAnswer)].slice(0,3)), answerShapePuzzle, shapeBuilderOpt);
  speak(`Which shape fits the gap?`);
}
function answerShapePuzzle(name, btn, e) {
  if (locked) return;
  if (name === spAnswer) { locked = true; sndYay(); addStar(e); yayFb("sp-fb", "Perfect fit! 🧩"); speak("Fits!");
    later(() => { spRound++; spRound > 10 ? winGame("Puzzle Pro! 🧩", `You earned ${stars} star${stars===1?'s':''}!`) : nextShapePuzzle(); }, 1400); }
  else { sndBoop(); ohFb("sp-fb", "Try a different shape!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 3: Logic Grid ---- */
let lg2Round = 0, lg2Target = null, lg2Color = null;
function startLogicGrid() { ensureAudio(); sndPop(); mode = "logicgrid"; lg2Round = 1; nextLogicGrid(); show("screen-logicgrid"); }
function nextLogicGrid() {
  locked = false; clearFb("lg2-fb");
  $("lg2-round").textContent = `Round ${lg2Round} / 10`;
  lg2Color = pick(COLORS)[0];
  const otherColors = shuffle(COLORS.filter(c => c[0] !== lg2Color)).slice(0, SHAPE_NAMES.length - 1);
  const cellColors = shuffle([COLORS.find(c => c[0] === lg2Color), ...otherColors]);
  const shapeOrder = shuffle(SHAPE_NAMES);
  lg2Target = shapeOrder[cellColors.findIndex(c => c[0] === lg2Color)];
  $("lg2-grid").innerHTML = `<div style="text-align:center;"><div style="font-size:14px;margin-bottom:10px;">Which shape is <b>${lg2Color}</b>?</div>
    <div style="display:grid;grid-template-columns:repeat(2,60px);gap:10px;justify-content:center;">
      ${shapeOrder.map((s, i) => `<div class="opt letter" style="font-size:28px;background:${cellColors[i][1]};color:#fff;padding:10px;border-radius:8px;">${SHAPE_EMOJIS[s]}</div>`).join("")}
    </div>
  </div>`;
  renderOptions("lg2-options", shuffle(SHAPE_NAMES), answerLogicGrid, shapeBuilderOpt);
  speak(`Which shape is ${lg2Color}?`);
}
function answerLogicGrid(name, btn, e) {
  if (locked) return;
  if (name === lg2Target) { locked = true; sndYay(); addStar(e); yayFb("lg2-fb", "Found it! 🔍"); speak("Yes!");
    later(() => { lg2Round++; lg2Round > 10 ? winGame("Logic Master! 🔍", `You earned ${stars} star${stars===1?'s':''}!`) : nextLogicGrid(); }, 1400); }
  else { sndBoop(); ohFb("lg2-fb", "Wrong shape! Look at the clues!"); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

/* ---- BIG KIDS GAME 4: Number Grid ---- */
let ngRound = 0, ngTarget = 1;
function startNumberGrid() { ensureAudio(); sndPop(); mode = "numgrid"; ngRound = 1; ngTarget = 1; nextNumberGrid(); show("screen-numgrid"); }
function nextNumberGrid() {
  locked = false; clearFb("ng-fb");
  $("ng-round").textContent = `Round ${ngRound} / 10`;
  $("ng-prompt").textContent = `Find and tap number ${ngTarget}! 🔢`;
  const nums = [];
  for (let i = 1; i <= 20; i++) nums.push(i);
  const shuffled = shuffle(nums);
  $("ng-grid").innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,55px);gap:8px;justify-content:center;">
    ${shuffled.map(n => `<button class="opt letter" style="font-size:20px;font-weight:bold;" onclick="numTap(this,${n})">${n}</button>`).join("")}
  </div>`;
  speak(`Find number ${ngTarget}`);
}
function numTap(btn, num) {
  const e = {target:btn};
  if (locked) return;
  if (num === ngTarget) {
    locked = true; sndYay(); addStar(e); btn.style.background = "#4CAF50"; btn.style.color = "white";
    yayFb("ng-fb", `${num}! ✅`); speak(`${num} found!`);
    later(() => { ngTarget++; ngRound++;
      if (ngTarget > 10) winGame("Number Ninja! 🔢", `You earned ${stars} star${stars===1?'s':''}!`);
      else nextNumberGrid();
    }, 1400);
  } else { sndBoop(); ohFb("ng-fb", `That's ${num}, not ${ngTarget}!`); btn.classList.add("shake"); later(() => btn.classList.remove("shake"), 450); }
}

