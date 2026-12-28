/* 27-quiz-colors.js — Quiz games: colors (c2-*). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   COLOR — 16 new games (c2-*)
   ============================================================ */
function startC2Name() { quizStart({ mode: "c2-name", title: "Color Name", hint: "Tap the color that matches the name!", winTitle: "Color name champ! 🎨", gen() {
  const [name, hex] = pick(COLORS);
  const others = pickFrom(COLORS.filter((x) => x[0] !== name), 2);
  return { prompt: "Tap the color: " + name, stage: '<div class="qbig">' + name + "</div>", options: shuffle([name, ...others.map((x) => x[0])]).map((n) => qOpt(n, n, { style: "background:" + colorName(n) + ";color:#fff;font-weight:700" })), correct: name, speak: "Tap the color " + name };
}}); }
function startC2What() { quizStart({ mode: "c2-what", title: "What Color?", hint: "What color is the big swatch?", winTitle: "Color spotter! 👀", gen() {
  const [name, hex] = pick(COLORS);
  return { prompt: "What color is this?", stage: '<div class="quiz-swatch" style="background:' + hex + '"></div>', options: wordOpts(name, pickFrom(COLORS.map((x) => x[0]), 4), 3), correct: name, speak: "What color is this?" };
}}); }
function startC2Mix2() { quizStart({ mode: "c2-mix2", title: "Mix It Up", hint: "Which color do you get by mixing?", winTitle: "Mixing master! 🖌️", gen() {
  const [a, b, c] = pick(Q_MIXES);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== c), 2);
  return { prompt: "Mix " + a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + "</div>", options: wordOpts(c, [c, ...others], 3), correct: c, speak: "Mix " + a + " and " + b + ". What color do you get?" };
}}); }
function startC2Rainbow2() { quizStart({ mode: "c2-rainbow2", title: "Rainbow Colors", hint: "What color comes next in the rainbow?", winTitle: "Rainbow ranger! 🌈", gen() {
  const idx = ri(0, 5), correct = Q_RAINBOW[idx + 1];
  return { prompt: "After " + Q_RAINBOW[idx] + ", which color comes next?", stage: '<div class="qbig">🌈 ' + Q_RAINBOW[idx] + " → ?</div>", options: wordOpts(correct, pickFrom(Q_RAINBOW.filter((x) => x !== correct), 4), 3), correct, speak: "After " + Q_RAINBOW[idx] + ", which color comes next?" };
}}); }
function startCWarm() { quizStart({ mode: "c2-warm", title: "Warm Colors", hint: "Warm colors feel sunny: red, orange, yellow!", winTitle: "Warm color wizard! ☀️", gen() {
  const correct = pick(["Red", "Orange", "Yellow"]);
  const others = pickFrom(["Blue", "Green", "Purple"], 2);
  return { prompt: "Tap a WARM color!", stage: '<div class="qbig">☀️</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Tap a warm color." };
}}); }
function startCCool() { quizStart({ mode: "c2-cool", title: "Cool Colors", hint: "Cool colors feel like water and shade!", winTitle: "Cool color champ! ❄️", gen() {
  const correct = pick(["Blue", "Green", "Purple"]);
  const others = pickFrom(["Red", "Orange", "Yellow"], 2);
  return { prompt: "Tap a COOL color!", stage: '<div class="qbig">❄️</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Tap a cool color." };
}}); }
function startCBright() { quizStart({ mode: "c2-bright", title: "Bright or Dark", hint: "Tap the BRIGHT color!", winTitle: "Bright light boss! 💡", gen() {
  const [name] = pick(COLORS.slice(0, 6));
  return { prompt: "Tap the BRIGHT " + name + "!", stage: '<div class="qbig">💡</div>', options: shuffle([qOpt("Bright", "Bright", { style: "background:" + colorName(name) + ";color:#fff;font-weight:700" }), qOpt("Dark", "Dark", { style: "background:#3a3a3a;color:#fff;font-weight:700" }), qOpt("White", "White", { style: "background:#fff;color:#333;font-weight:700" })]), correct: "Bright", speak: "Tap the bright color." };
}}); }
function startC2Object() { quizStart({ mode: "c2-object", title: "Object Colors", hint: "What color is the object?", winTitle: "Object color expert! 🎯", gen() {
  const [obj, color] = pick(Q_COLOR_OBJECTS);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is a " + obj + "?", stage: '<div class="qbig">' + obj + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is a " + obj + "?" };
}}); }
function startC2Animal() { quizStart({ mode: "c2-animal", title: "Animal Colors", hint: "What color is the animal?", winTitle: "Animal color ace! 🦁", gen() {
  const data = [["Lion", "Orange"], ["Penguin", "Black"], ["Frog", "Green"], ["Butterfly", "Purple"], ["Panda", "Black"], ["Parrot", "Green"]];
  const [animal, color] = pick(data);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is a " + animal + "?", stage: '<div class="qbig">' + animal + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is a " + animal + "?" };
}}); }
function startCNature() { quizStart({ mode: "c2-nature", title: "Nature Colors", hint: "Colors you see in nature!", winTitle: "Nature color pro! 🌿", gen() {
  const [obj, color] = pick([["Grass", "Green"], ["Sky", "Blue"], ["Sun", "Yellow"], ["Ocean", "Blue"], ["Leaf", "Green"], ["Snow", "White"]]);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is " + obj.toLowerCase() + "?", stage: '<div class="qbig">' + obj + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is " + obj.toLowerCase() + "?" };
}}); }
function startCClothing() { quizStart({ mode: "c2-clothing", title: "Clothing Colors", hint: "What color are the clothes?", winTitle: "Fashion color star! 👕", gen() {
  const [item, color] = pick([["Jeans", "Blue"], ["T-Shirt", "Red"], ["Shirt", "White"], ["Shorts", "Green"], ["Dress", "Pink"], ["Cap", "Orange"]]);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color are " + item.toLowerCase() + "?", stage: '<div class="qbig">' + item + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color are " + item.toLowerCase() + "?" };
}}); }
function startCFoodColor() { quizStart({ mode: "c2-foodc", title: "Food Colors", hint: "What color is the food?", winTitle: "Food color finder! 🍎", gen() {
  const [food, color] = pick([["Apple", "Red"], ["Banana", "Yellow"], ["Carrot", "Orange"], ["Grape", "Purple"], ["Lemon", "Yellow"], ["Chocolate", "Brown"]]);
  const others = pickFrom(COLORS.map((x) => x[0]).filter((x) => x !== color), 2);
  return { prompt: "What color is a " + food.toLowerCase() + "?", stage: '<div class="qbig">' + food + "</div>", options: wordOpts(color, [color, ...others], 3), correct: color, speak: "What color is a " + food.toLowerCase() + "?" };
}}); }
function startCShapeColor() { quizStart({ mode: "c2-shape", title: "Shape Colors", hint: "Which shape has the color you hear?", winTitle: "Shape color master! 🔶", gen() {
  const names = ["Circle", "Square", "Triangle", "Star"];
  const cols = pickFrom(COLORS.slice(0, 6), 4);
  const target = ri(0, 3);
  let stage = "";
  names.forEach((n, i) => { stage += '<span style="display:inline-flex;flex-direction:column;align-items:center;gap:4px">' + qShapeHTML(n, cols[i][1], 56) + "<small>" + n + "</small></span>"; });
  return { prompt: "Which shape is " + cols[target][0] + "?", stage, options: wordOpts(names[target], names, 3), correct: names[target], speak: "Which shape is " + cols[target][0] + "?" };
}}); }
function startCCountColors() { quizStart({ mode: "c2-count", title: "Count the Colors", hint: "How many dots of that color?", winTitle: "Color counter! 🔢", gen() {
  const [name, hex] = pick(COLORS.slice(0, 6));
  const target = ri(2, 6), other = ri(2, 5);
  const [oName, oHex] = pick(COLORS.slice(0, 6).filter((x) => x[0] !== name));
  const dots = shuffle([...Array(target).fill(hex), ...Array(other).fill(oHex)]);
  const stage = dots.map((d) => '<span class="quiz-dot" style="background:' + d + '"></span>').join("");
  return { prompt: "How many " + name + " dots?", stage, options: numOpts(target, 1, 7), correct: target, speak: "How many " + name + " dots?" };
}}); }
function startCSort2() { quizStart({ mode: "c2-sort2", title: "Color Sort 2", hint: "Which group is all one color?", winTitle: "Color sorter! 🗂️", gen() {
  const [name, hex] = pick(COLORS.slice(0, 6));
  const [o1, o2] = pickFrom(COLORS.slice(0, 6).filter((x) => x[0] !== name), 2);
  const groups = [
    { label: "All " + name, value: name, html: qDots(hex, 3) },
    { label: "Mixed", value: "mixed", html: qDots(hex, 2) + qDots(o1[1], 1) },
    { label: "All " + o2[0], value: o2[0], html: qDots(o2[1], 3) }
  ];
  return { prompt: "Which group is ALL " + name + "?", stage: '<div class="qbig">🗂️</div>', options: shuffle(groups).map((g) => qOpt(g.label, g.value)), correct: name, speak: "Which group is all " + name + "?" };
}}); }
function startCMemory2() { quizStart({ mode: "c2-memory2", title: "Color Memory 2", hint: "Remember the first color in the row!", winTitle: "Color memory master! 🧠", gen() {
  const seq = pickFrom(COLORS.slice(0, 6), 3);
  const correct = seq[0][0];
  const stage = seq.map((c) => '<div class="quiz-swatch" style="background:' + c[1] + '"></div>').join("");
  return { prompt: "Which color came FIRST?", stage, options: wordOpts(correct, seq.map((x) => x[0]), 3), correct, speak: "Which color came first?" };
}}); }

