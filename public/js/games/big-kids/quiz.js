/* 29-quiz-bigkids.js — Quiz games: class 1-3 big kids (b-*). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   CLASS 1–3 BIG KIDS — 16 new games (b-*)
   ============================================================ */
function startBMul45() { quizStart({ mode: "b-mul45", title: "Times 4 & 5", hint: "Multiply 4s and 5s!", winTitle: "Times tables pro! ✖️", gen() {
  const m = pick([4, 5]), n = ri(2, 8), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 8, 40), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startBDiv3() { quizStart({ mode: "b-div3", title: "Division by 3", hint: "Share into 3 equal groups!", winTitle: "Division champ! ➗", gen() {
  const n = ri(2, 9), c = 3 * n;
  return { prompt: c + " ÷ 3 = ?", stage: '<div class="qbig">' + c + " ÷ 3 = ?</div>", options: numOpts(n, 2, 9), correct: n, speak: c + " divided by 3 equals?" };
}}); }
function startBAdd100() { quizStart({ mode: "b-add100", title: "Add Hundreds", hint: "Add big round numbers!", winTitle: "Hundreds hero! 💯", gen() {
  const a = ri(1, 8) * 100, b = ri(1, 8) * 100, c = a + b;
  return { prompt: a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + " = ?</div>", options: optsFrom(c, [200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1400, 1500, 1600]).map((v) => qOpt(v, v)), correct: c, speak: a + " plus " + b + " equals?" };
}}); }
function startBSub100() { quizStart({ mode: "b-sub100", title: "Subtract Hundreds", hint: "Take away hundreds!", winTitle: "Hundreds subtractor! 🧮", gen() {
  const a = ri(4, 9) * 100, b = ri(1, 3) * 100, c = a - b;
  return { prompt: a + " − " + b + " = ?", stage: '<div class="qbig">' + a + " − " + b + " = ?</div>", options: optsFrom(c, [100, 200, 300, 400, 500, 600, 700, 800]).map((v) => qOpt(v, v)), correct: c, speak: a + " minus " + b + " equals?" };
}}); }
function startBMoney2() { quizStart({ mode: "b-money2", title: "Money Change", hint: "How much change do you get back?", winTitle: "Change champ! 💰", gen() {
  const price = ri(2, 9) * 5, paid = Math.ceil((price + ri(1, 15)) / 10) * 10, c = paid - price;
  return { prompt: "Item costs " + price + "¢. You pay " + paid + "¢. Change?", stage: '<div class="qbig">💰 ' + price + "¢ → " + paid + "¢</div>", options: numOpts(c, 1, 18), correct: c, speak: "How much change?" };
}}); }
function startBClock2() { quizStart({ mode: "b-clock2", title: "Clock Minutes", hint: "Half past the hour!", winTitle: "Clock minutes master! 🕐", gen() {
  const h = ri(1, 12);
  const correct = h + ":30";
  return { prompt: "The hour hand is just past " + h + " and the minute hand is on 6. What time is it?", stage: '<div class="qbig">🕐</div>', options: wordOpts(correct, [correct, h + ":00", ((h % 12) + 1) + ":30", h + ":15"], 3), correct, speak: "What time is it?" };
}}); }
function startBFrac2() { quizStart({ mode: "b-frac2", title: "Fraction Halves", hint: "What fraction is shaded?", winTitle: "Fraction half hero! 🍰", gen() {
  return { prompt: "What fraction of the circle is shaded?", stage: '<div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(90deg,#ff8eb5 50%,#eee 50%)"></div>', options: wordOpts("1/2", ["1/2", "1/4", "1/3", "3/4"], 3), correct: "1/2", speak: "What fraction is shaded?" };
}}); }
function startBFrac3() { quizStart({ mode: "b-frac3", title: "Fraction Quarters", hint: "Count the equal parts!", winTitle: "Quarter fraction star! 🍕", gen() {
  const shaded = pick([1, 2, 3]);
  const pct = shaded * 25;
  const frac = shaded + "/4";
  return { prompt: "What fraction is shaded?", stage: '<div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(90deg,#72c9f5 ' + pct + "%,#eee " + pct + '%)"></div>', options: wordOpts(frac, ["1/4", "2/4", "3/4", "4/4"], 3), correct: frac, speak: "What fraction is shaded?" };
}}); }
function startBWordProb() { quizStart({ mode: "b-word", title: "Word Problems", hint: "Read carefully, then solve!", winTitle: "Word problem wizard! 📖", gen() {
  const a = ri(4, 12), b = ri(2, a - 2);
  if (Math.random() < 0.5) {
    return { prompt: "Sara has " + a + " apples and gets " + b + " more. How many now?", stage: '<div class="qbig">🍎 ' + a + " + " + b + "</div>", options: numOpts(a + b, a - 2, a + b + 3), correct: a + b, speak: "Sara has " + a + " apples and gets " + b + " more. How many now?" };
  }
  return { prompt: "Tom had " + a + " balloons and gave " + b + " away. How many left?", stage: '<div class="qbig">🎈 ' + a + " − " + b + "</div>", options: numOpts(a - b, Math.max(1, a - b - 3), a - b + 3), correct: a - b, speak: "Tom had " + a + " balloons and gave " + b + " away. How many left?" };
}}); }
function startBMeasure2() { quizStart({ mode: "b-measure2", title: "Measure cm", hint: "Compare lengths in centimetres!", winTitle: "Measure master! 📐", gen() {
  let a = ri(8, 20), b = ri(8, 20); if (a === b) b = a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which length is LONGER?", stage: '<div class="quiz-bar" style="width:' + (a * 8) + 'px"></div><div class="quiz-bar" style="width:' + (b * 8) + 'px;background:#ff8eb5"></div><div class="qbig">' + a + " cm &nbsp;vs&nbsp; " + b + " cm</div>", options: [qOpt(a + " cm", a), qOpt(b + " cm", b)], correct, speak: "Which length is longer?" };
}}); }
function startBArea() { quizStart({ mode: "b-area", title: "Area Explorer", hint: "Area = length × width!", winTitle: "Area ace! 🟦", gen() {
  const l = ri(2, 5), w = ri(2, 5), c = l * w;
  return { prompt: "What is the area of a " + l + " × " + w + " rectangle?", stage: '<div class="qbig">' + l + " × " + w + "</div>", options: numOpts(c, 4, 25), correct: c, speak: "What is the area?" };
}}); }
function startBPerim() { quizStart({ mode: "b-perim", title: "Perimeter", hint: "Perimeter of a square = side × 4!", winTitle: "Perimeter pro! 🔲", gen() {
  const s = ri(2, 6), c = s * 4;
  return { prompt: "A square has sides of " + s + " cm. What is its perimeter?", stage: '<div class="qbig">⬜ ' + s + " cm</div>", options: numOpts(c, 6, 26), correct: c, speak: "What is the perimeter?" };
}}); }
function startBData() { quizStart({ mode: "b-data", title: "Data Chart", hint: "Which bar is the tallest?", winTitle: "Data detective! 📊", gen() {
  const items = ["🍎 Apples", "🍌 Bananas", "🍇 Grapes"];
  const heights = shuffle([45, 70, 95]);
  const correct = items[heights.indexOf(Math.max(...heights))];
  /* Slim vertical bars (quiz-vbar) bottom-aligned on one baseline by the
     quiz-barchart flex container — never the 999px-radius .quiz-bar pill. */
  const stage = '<div class="quiz-barchart">' + items.map((it, i) => '<div class="quiz-bcol"><div class="quiz-vbar" style="height:' + heights[i] + 'px"></div><span class="quiz-blabel">' + it + "</span></div>").join("") + "</div>";
  return { prompt: "Which bar is the TALLEST?", stage, options: wordOpts(correct, items, 3), correct, speak: "Which bar is the tallest?" };
}}); }
function startBLogic2() { quizStart({ mode: "b-logic2", title: "Logic Puzzle", hint: "Think step by step!", winTitle: "Logic legend! 🧠", gen() {
  const data = [
    ["All cats are animals. A cat is...", "An animal", ["An animal", "A chair", "A car"]],
    ["Which is heavier: a kilo of feathers or a kilo of bricks?", "Same weight", ["Same weight", "Feathers", "Bricks"]],
    ["If it rains, the ground gets wet. It is raining. The ground is...", "Wet", ["Wet", "Dry", "Hot"]],
    ["A triangle has 3 sides. A square has...", "4 sides", ["4 sides", "3 sides", "5 sides"]]
  ];
  const [q, correct, opts] = pick(data);
  return { prompt: q, stage: '<div class="qbig">🧩</div>', options: wordOpts(correct, opts, 3), correct, speak: q };
}}); }
function startBSpell2() { quizStart({ mode: "b-spell2", title: "Spell It Right", hint: "Which spelling is correct?", winTitle: "Spelling superstar! ✏️", gen() {
  const data = [["CAT", ["CAT", "CTA", "TAC"]], ["DOG", ["DOG", "DGO", "OGD"]], ["SUN", ["SUN", "SNU", "NSU"]], ["FISH", ["FISH", "FIHS", "SHIF"]], ["BIRD", ["BIRD", "BRID", "DBIR"]]];
  const [correct, opts] = pick(data);
  return { prompt: "Which word is spelled RIGHT?", stage: '<div class="qbig">✏️</div>', options: wordOpts(correct, opts, 3), correct, speak: "Which word is spelled right?" };
}}); }
function startBScramble2() { quizStart({ mode: "b-scramble2", title: "Scramble 2", hint: "Unscramble the letters to make a word!", winTitle: "Scramble solver! 🔤", gen() {
  const data = [["APPLE", "🍎"], ["BANANA", "🍌"], ["TIGER", "🐯"], ["HORSE", "🐴"], ["HOUSE", "🏠"]];
  const [word, emoji] = pick(data);
  let scrambled = shuffle(word.split("")).join("");
  while (scrambled === word) scrambled = shuffle(word.split("")).join("");
  const others = pickFrom(data.filter((x) => x[0] !== word).map((x) => x[0]), 2);
  return { prompt: "Unscramble: " + scrambled, stage: '<div class="qbig">' + emoji + " " + scrambled + "</div>", options: wordOpts(word, [word, ...others], 3), correct: word, speak: "Unscramble the letters." };
}}); }

function startSBig() { quizStart({ mode: "s-big", title: "Big or Small", hint: "Count only the BIG shapes!", winTitle: "Big shape boss! 🐘", gen() {
  const name = pick(["Circle", "Square", "Star", "Heart"]);
  const nBig = ri(2, 4), nSmall = ri(2, 4);
  const items = [];
  for (let i = 0; i < nBig; i++) items.push(90);
  for (let i = 0; i < nSmall; i++) items.push(40);
  const stage = shuffle(items).map((sz) => qShapeHTML(name, null, sz)).join("");
  return { prompt: "How many BIG " + name.toLowerCase() + "s are there?", stage, options: numOpts(nBig, 1, 5), correct: nBig, speak: "How many big shapes are there?" };
}}); }

