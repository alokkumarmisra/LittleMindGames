/* 25-quiz-numbers.js — Quiz games: numbers & math (n-*). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   NUMBER & MATH — 16 new games (n-*)
   ============================================================ */
function startNCount20() { quizStart({ mode: "n-count20", title: "Count to 20", hint: "Count the things, then tap the number!", winTitle: "You counted to 20! 🎉", gen() {
  const n = ri(11, 20), kind = pick(["🍎", "🐶", "⭐", "🚗", "🍦"]);
  return { prompt: "How many " + kind + " can you see?", stage: qObjs(kind, n, 34), options: numOpts(n, 11, 20), correct: n, speak: "How many can you see?" };
}}); }
function startNAdd20() { quizStart({ mode: "n-add20", title: "Add to 20", hint: "Add the numbers together!", winTitle: "Adding superstar! ➕", gen() {
  const a = ri(6, 12), b = ri(3, 20 - a), c = a + b;
  return { prompt: a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + " = ?</div>", options: numOpts(c, 9, 20), correct: c, speak: a + " plus " + b + " equals?" };
}}); }
function startNSub20() { quizStart({ mode: "n-sub20", title: "Take Away 20", hint: "Take away and count what's left!", winTitle: "Great subtracting! ➖", gen() {
  const a = ri(12, 20), b = ri(3, a - 3), c = a - b;
  return { prompt: a + " − " + b + " = ?", stage: '<div class="qbig">' + a + " − " + b + " = ?</div>", options: numOpts(c, 2, 17), correct: c, speak: a + " minus " + b + " equals?" };
}}); }
function startNMul3() { quizStart({ mode: "n-mul3", title: "Times Tables 2 & 3", hint: "Skip count and multiply!", winTitle: "Times tables hero! ✖️", gen() {
  const m = pick([2, 3]), n = ri(2, 6), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 4, 18), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startNDiv2() { quizStart({ mode: "n-div2", title: "Division by 2", hint: "Share equally into 2 groups!", winTitle: "Sharing superstar! ➗", gen() {
  const n = ri(2, 9), c = 2 * n;
  return { prompt: "2 groups of " + n + " make how many?", stage: qObjs("🍪", c, 30), options: numOpts(c, 4, 18), correct: c, speak: "Two groups of " + n + " make how many?" };
}}); }
function startNTens() { quizStart({ mode: "n-tens", title: "Tens & Ones", hint: "How many tens are in the number?", winTitle: "Tens master! 🔟", gen() {
  const t = ri(1, 9), o = ri(0, 9), num = t * 10 + o;
  return { prompt: "How many tens are in " + num + "?", stage: '<div class="qbig">' + num + "</div>", options: numOpts(t, 1, 9), correct: t, speak: "How many tens are in " + num + "?" };
}}); }
function startNHundreds() { quizStart({ mode: "n-hundreds", title: "Count by 10s", hint: "Count 10, 20, 30... what comes next?", winTitle: "Counting by 10s! 💯", gen() {
  const start = ri(1, 6) * 10, c = start + 20;
  return { prompt: "What comes next: " + start + ", " + (start + 10) + ", ?", stage: '<div class="qbig">' + start + " → " + (start + 10) + " → ?</div>", options: numOpts(c, 10, 90), correct: c, speak: "What comes next after " + (start + 10) + "?" };
}}); }
function startNOdd20() { quizStart({ mode: "n-odd20", title: "Odd or Even 20", hint: "Is the number odd or even?", winTitle: "Odd & Even expert! ⚖️", gen() {
  const n = ri(11, 20);
  const correct = n % 2 === 0 ? "Even" : "Odd";
  return { prompt: "Is " + n + " odd or even?", stage: '<div class="qbig">' + n + "</div>", options: [qOpt("Odd", "Odd"), qOpt("Even", "Even")], correct, speak: "Is " + n + " odd or even?" };
}}); }
function startNGreater() { quizStart({ mode: "n-greater", title: "Greater Than", hint: "Tap the bigger number!", winTitle: "Bigger number boss! 🏆", gen() {
  let a = ri(2, 19), b = ri(2, 19); if (a === b) b = a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which number is GREATER?", stage: '<div class="qbig">' + a + " &nbsp;vs&nbsp; " + b + "</div>", options: [qOpt(a, a), qOpt(b, b)], correct, speak: "Which number is greater?" };
}}); }
function startNLess() { quizStart({ mode: "n-less", title: "Less Than", hint: "Tap the smaller number!", winTitle: "Smaller number star! ⭐", gen() {
  let a = ri(2, 19), b = ri(2, 19); if (a === b) b = a + 1;
  const correct = Math.min(a, b);
  return { prompt: "Which number is SMALLER?", stage: '<div class="qbig">' + a + " &nbsp;vs&nbsp; " + b + "</div>", options: [qOpt(a, a), qOpt(b, b)], correct, speak: "Which number is smaller?" };
}}); }
function startNRound() { quizStart({ mode: "n-round", title: "Round to 10", hint: "Round the number to the nearest 10!", winTitle: "Rounding wizard! 🧙", gen() {
  let n = ri(11, 89); if (n % 10 === 0) n += 1;
  const c = Math.round(n / 10) * 10;
  return { prompt: "Round " + n + " to the nearest 10.", stage: '<div class="qbig">' + n + "</div>", options: optsFrom(c, [10, 20, 30, 40, 50, 60, 70, 80, 90]).map((v) => qOpt(v, v)), correct: c, speak: "Round " + n + " to the nearest ten." };
}}); }
function startNMoney10() { quizStart({ mode: "n-money10", title: "Money 10s", hint: "Count the 10 coins!", winTitle: "Money master! 🪙", gen() {
  const k = ri(2, 9), c = k * 10;
  return { prompt: "How much money is this?", stage: qObjs("🪙", k, 40) + '<div class="qbig">10¢ each</div>', options: numOpts(c, 10, 90).map((o) => { o.label = o.label + "¢"; return o; }), correct: c, speak: "How much money is this?" };
}}); }
function startNMeasure() { quizStart({ mode: "n-measure", title: "Length Challenge", hint: "Which length is longer?", winTitle: "Measuring master! 📏", gen() {
  let a = ri(2, 9), b = ri(2, 9); if (a === b) b = a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which is LONGER?", stage: '<div class="quiz-bar" style="width:' + (a * 14) + 'px"></div><div class="quiz-bar" style="width:' + (b * 14) + 'px;background:#ff8eb5"></div><div class="qbig">' + a + " cm &nbsp;vs&nbsp; " + b + " cm</div>", options: [qOpt(a + " cm", a), qOpt(b + " cm", b)], correct, speak: "Which is longer?" };
}}); }
function startNPattern123() { quizStart({ mode: "n-pattern123", title: "Number Pattern", hint: "Find the pattern and continue!", winTitle: "Pattern detective! 🔍", gen() {
  const step = pick([2, 3, 4, 5]), start = ri(1, 9);
  const seq = [start, start + step, start + 2 * step], c = start + 3 * step;
  return { prompt: "What comes next?", stage: '<div class="qbig">' + seq.join(" → ") + " → ?</div>", options: numOpts(c, Math.max(1, c - 6), c + 6), correct: c, speak: "What comes next in the pattern?" };
}}); }
function startNMissing20() { quizStart({ mode: "n-missing20", title: "Missing Number 20", hint: "Find the missing number in the pattern!", winTitle: "Missing number finder! 🔎", gen() {
  const start = ri(5, 14), step = pick([2, 3]);
  const seq = [start, start + step, null, start + 3 * step], c = start + 2 * step;
  return { prompt: "Which number is missing?", stage: '<div class="qbig">' + seq.map((x) => x === null ? "?" : x).join(" → ") + "</div>", options: numOpts(c, Math.max(1, c - 5), c + 5), correct: c, speak: "Which number is missing?" };
}}); }
function startNCompare20() { quizStart({ mode: "n-compare20", title: "Big or Small 20", hint: "Tap the bigger number!", winTitle: "Big number boss! 🐘", gen() {
  let a = ri(11, 20), b = ri(11, 20); if (a === b) b = a === 20 ? 11 : a + 1;
  const correct = Math.max(a, b);
  return { prompt: "Which number is BIGGER?", stage: '<div class="qbig">' + a + " &nbsp;vs&nbsp; " + b + "</div>", options: [qOpt(a, a), qOpt(b, b)], correct, speak: "Which number is bigger?" };
}}); }

