/* 28-quiz-shapes.js — Quiz games: shapes & fun (s-*, incl. hunt helper). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   SHAPES & FUN — 16 new games (s-*)
   ============================================================ */
function huntGame(mode, title, target) {
  return { mode, title, hint: "Find the " + target + "!", winTitle: target + " hunter! 🏆", gen() {
    const names = ["Circle", "Square", "Triangle", "Star", "Heart", "Diamond"];
    const others = pickFrom(names.filter((x) => x !== target), 3);
    const all = shuffle([target, ...others]);
    const stage = all.map((n) => qShapeHTML(n, null, 60)).join("");
    return { prompt: "Tap the " + target + "!", stage, options: wordOpts(target, all, 4), correct: target, speak: "Find the " + target };
  }};
}
function startSTri() { quizStart(huntGame("s-tri", "Triangle Hunt", "Triangle")); }
function startSCirc() { quizStart(huntGame("s-circ", "Circle Hunt", "Circle")); }
function startSSquare() { quizStart(huntGame("s-square", "Square Hunt", "Square")); }
function startSStar() { quizStart(huntGame("s-star", "Star Hunt", "Star")); }
function startSHeart() { quizStart(huntGame("s-heart", "Heart Hunt", "Heart")); }
function startSNames() { quizStart({ mode: "s-names", title: "Shape Names", hint: "What shape is this?", winTitle: "Shape name master! 🏷️", gen() {
  const name = pick(["Circle", "Square", "Triangle", "Star", "Heart", "Diamond"]);
  return { prompt: "What shape is this?", stage: qShapeHTML(name, null, 110), options: wordOpts(name, ["Circle", "Square", "Triangle", "Star", "Heart", "Diamond"], 3), correct: name, speak: "What shape is this?" };
}}); }
function startSSides() { quizStart({ mode: "s-sides", title: "Count Sides", hint: "How many sides does the shape have?", winTitle: "Side counter! 📐", gen() {
  const data = [["Triangle", 3, "polygon(50% 0,100% 100%,0 100%)"], ["Square", 4, ""], ["Rectangle", 4, "inset(20% 0 20% 0 round 8px)"], ["Pentagon", 5, "polygon(50% 0,100% 38%,81% 100%,19% 100%,0 38%)"], ["Hexagon", 6, "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)"]];
  const [name, sides, clip] = pick(data);
  const stage = '<div style="width:110px;height:110px;background:#3aa0e8;border-radius:10px' + (clip ? ';clip-path:' + clip : "") + '"></div>';
  return { prompt: "How many sides does a " + name + " have?", stage, options: numOpts(sides, 3, 6), correct: sides, speak: "How many sides does a " + name + " have?" };
}}); }
function startSCorners() { quizStart({ mode: "s-corners", title: "Count Corners", hint: "How many corners?", winTitle: "Corner counter! 🔲", gen() {
  const data = [["Triangle", 3], ["Square", 4], ["Rectangle", 4], ["Pentagon", 5], ["Hexagon", 6]];
  const [name, corners] = pick(data);
  return { prompt: "How many corners does a " + name + " have?", stage: '<div class="qbig">' + name + "</div>", options: numOpts(corners, 3, 6), correct: corners, speak: "How many corners does a " + name + " have?" };
}}); }
function startSCount2() { quizStart({ mode: "s-count2", title: "Shape Count 2", hint: "Count the shapes in the row!", winTitle: "Shape counter! 🔢", gen() {
  const name = pick(["Circle", "Square", "Triangle", "Star"]);
  const n = ri(3, 8);
  let stage = "";
  for (let i = 0; i < n; i++) stage += qShapeHTML(name, null, 40);
  return { prompt: "How many " + name.toLowerCase() + "s are there?", stage, options: numOpts(n, 2, 9), correct: n, speak: "How many shapes are there?" };
}}); }
function startSPattern2() { quizStart({ mode: "s-pattern2", title: "Pattern Shapes", hint: "What shape comes next in the pattern?", winTitle: "Pattern master! 🔁", gen() {
  const a = pick(["Circle", "Square", "Triangle", "Star"]);
  const b = pick(["Circle", "Square", "Triangle", "Star"].filter((x) => x !== a));
  const seq = [a, b, a, b], correct = a;
  const stage = seq.map((n) => qShapeHTML(n, null, 44)).join("") + '<div class="qbig">?</div>';
  return { prompt: "What shape comes next?", stage, options: wordOpts(correct, ["Circle", "Square", "Triangle", "Star"], 3), correct, speak: "What shape comes next?" };
}}); }
function startSShadow() { quizStart({ mode: "s-shadow", title: "Shape Shadows", hint: "Which shape makes this shadow?", winTitle: "Shadow shape star! 👤", gen() {
  const name = pick(["Circle", "Square", "Triangle", "Star", "Heart"]);
  const stage = qShapeHTML(name, "rgba(0,0,0,0.35)", 110);
  return { prompt: "Which shape makes this shadow?", stage, options: wordOpts(name, ["Circle", "Square", "Triangle", "Star", "Heart"], 3), correct: name, speak: "Which shape makes this shadow?" };
}}); }
function startS3D() { quizStart({ mode: "s-3d", title: "3D Shapes", hint: "Which one is a 3D shape?", winTitle: "3D shape expert! 🧊", gen() {
  const data = [["Cube", "🧊"], ["Sphere", "⚽"], ["Cone", "🍦"], ["Pyramid", "🔺"]];
  const [name, emoji] = pick(data);
  return { prompt: "Which 3D shape is this?", stage: '<div class="qbig">' + emoji + "</div>", options: wordOpts(name, data.map((x) => x[0]), 3), correct: name, speak: "Which 3D shape is this?" };
}}); }
function startSHalf2() { quizStart({ mode: "s-half2", title: "Half Shapes", hint: "Which shape is a half?", winTitle: "Half shape hero! 🪵", gen() {
  return { prompt: "Which is HALF of a circle?", stage: '<div class="qbig">⦿</div>', options: wordOpts("Half Circle", ["Half Circle", "Full Circle", "Square", "Triangle"], 3), correct: "Half Circle", speak: "Which is half of a circle?" };
}}); }
function startSHouse() { quizStart({ mode: "s-house", title: "Build a House", hint: "Which shape is the roof?", winTitle: "House builder! 🏠", gen() {
  return { prompt: "Which shape is the ROOF of a house?", stage: '<div class="qbig">🏠</div>', options: wordOpts("Triangle", ["Triangle", "Square", "Circle", "Rectangle"], 3), correct: "Triangle", speak: "Which shape is the roof of a house?" };
}}); }
function startSSort2() { quizStart({ mode: "s-sort2", title: "Shape Sort 2", hint: "Which shape has that many sides?", winTitle: "Shape sorter! 📦", gen() {
  const data = [["Triangle", 3], ["Square", 4], ["Pentagon", 5], ["Hexagon", 6]];
  const [name, sides] = pick(data);
  return { prompt: "Which shape has " + sides + " sides?", stage: '<div class="qbig">' + sides + " sides</div>", options: wordOpts(name, data.map((x) => x[0]), 3), correct: name, speak: "Which shape has " + sides + " sides?" };
}}); }

