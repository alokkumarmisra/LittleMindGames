/* 30-quiz-superstars.js — Quiz games: class 4-5 Superstars (adaptive, s-*). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   PHASE 3 — CLASS 4-5 SUPERSTARS (s-*) — 30 new adaptive games.
   gen(round, level): level 1..3 scales the ranges; the quiz
   engine steps level up after two first-try wins and down
   after a miss (still 10 rounds, no-fail retry).
   ============================================================ */
function startSMul67() { quizStart({ mode: "s-mul67", title: "Times 6 & 7", hint: "Multiply 6s and 7s!", winTitle: "Times 6 & 7 star! ✖️", adaptive: true, gen(round, level) {
  const m = pick([6, 7]), n = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 12), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 8, 84), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startSMul89() { quizStart({ mode: "s-mul89", title: "Times 8 & 9", hint: "Multiply 8s and 9s!", winTitle: "Times 8 & 9 master! ✖️", adaptive: true, gen(round, level) {
  const m = pick([8, 9]), n = level === 1 ? ri(2, 4) : level === 2 ? ri(2, 6) : ri(3, 12), c = m * n;
  return { prompt: m + " × " + n + " = ?", stage: '<div class="qbig">' + m + " × " + n + " = ?</div>", options: numOpts(c, 16, 108), correct: c, speak: m + " times " + n + " equals?" };
}}); }
function startSDiv45() { quizStart({ mode: "s-div45", title: "Division 4 & 5", hint: "Divide by 4 or 5!", winTitle: "Division 4 & 5 champ! ➗", adaptive: true, gen(round, level) {
  const d = pick([4, 5]), q = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 12), c = d * q;
  return { prompt: c + " ÷ " + d + " = ?", stage: '<div class="qbig">' + c + " ÷ " + d + " = ?</div>", options: numOpts(q, 2, 12), correct: q, speak: c + " divided by " + d + " equals?" };
}}); }
function startSAdd3() { quizStart({ mode: "s-add3", title: "Add 3-Digit Numbers", hint: "Add big numbers!", winTitle: "Big adder! ➕", adaptive: true, gen(round, level) {
  const hi = level === 1 ? 300 : level === 2 ? 600 : 900;
  const a = ri(100, hi), b = ri(100, hi), c = a + b;
  return { prompt: a + " + " + b + " = ?", stage: '<div class="qbig">' + a + " + " + b + " = ?</div>", options: numOpts(c, Math.max(1, c - 30), c + 30), correct: c, speak: a + " plus " + b + " equals?" };
}}); }
function startSSub3() { quizStart({ mode: "s-sub3", title: "Subtract 3-Digit", hint: "Take away big numbers!", winTitle: "Big subtractor! ➖", adaptive: true, gen(round, level) {
  const a = level === 1 ? ri(300, 500) : level === 2 ? ri(400, 700) : ri(500, 900);
  const b = level === 1 ? ri(100, 200) : level === 2 ? ri(100, 300) : ri(200, 400), c = a - b;
  return { prompt: a + " − " + b + " = ?", stage: '<div class="qbig">' + a + " − " + b + " = ?</div>", options: numOpts(c, Math.max(1, c - 30), c + 30), correct: c, speak: a + " minus " + b + " equals?" };
}}); }
function startSMul2D() { quizStart({ mode: "s-mul2d", title: "Multiply 2-Digit", hint: "Multiply a 2-digit number!", winTitle: "2-digit multiplier! ✖️", adaptive: true, gen(round, level) {
  const a = level === 1 ? ri(11, 20) : level === 2 ? ri(11, 30) : ri(21, 49);
  const b = level === 1 ? ri(2, 3) : level === 2 ? ri(2, 5) : ri(3, 9), c = a * b;
  return { prompt: a + " × " + b + " = ?", stage: '<div class="qbig">' + a + " × " + b + " = ?</div>", options: numOpts(c, Math.max(1, c - 20), c + 20), correct: c, speak: a + " times " + b + " equals?" };
}}); }
function startSFrac5() { quizStart({ mode: "s-frac5", title: "Fractions in Fifths", hint: "Count the fifths!", winTitle: "Fifths fraction star! 🍕", adaptive: true, gen(round, level) {
  const shaded = level === 1 ? pick([1, 2]) : ri(1, 4), pct = shaded * 20, frac = shaded + "/5";
  return { prompt: "What fraction of the bar is shaded?", stage: '<div style="width:220px;height:44px;border-radius:10px;background:linear-gradient(90deg,#72c9f5 ' + pct + "%,#eee " + pct + '%)"></div>', options: wordOpts(frac, ["1/5", "2/5", "3/5", "4/5"], 3), correct: frac, speak: "What fraction is shaded?" };
}}); }
function startSDecimal() { quizStart({ mode: "s-decimal", title: "Tenths & Decimals", hint: "Tenths are tenths!", winTitle: "Decimal detective! 🔟", adaptive: true, gen(round, level) {
  const n = ri(1, 9), correct = "0." + n;
  return { prompt: n + " tenths is written as...?", stage: '<div class="qbig">' + n + " tenths</div>", options: wordOpts(correct, [correct, "0.0" + n, n + ".0", "1." + n], 3), correct, speak: n + " tenths as a decimal?" };
}}); }
function startSRound100() { quizStart({ mode: "s-round100", title: "Round to 100", hint: "Round to the nearest hundred!", winTitle: "Rounding rocket! 💯", adaptive: true, gen(round, level) {
  const n = level === 1 ? ri(101, 499) : level === 2 ? ri(101, 899) : ri(101, 999);
  const correct = String(Math.round(n / 100) * 100);
  return { prompt: "Round " + n + " to the nearest 100.", stage: '<div class="qbig">' + n + "</div>", options: wordOpts(correct, [correct, String(+correct - 100), String(+correct + 100), String(n)], 3), correct, speak: "Round " + n + " to the nearest hundred." };
}}); }
function startSWord2() { quizStart({ mode: "s-word2", title: "2-Step Word Problems", hint: "Two steps! Read slowly.", winTitle: "2-step wizard! 📖", adaptive: true, gen(round, level) {
  const hi = level === 1 ? 20 : level === 2 ? 40 : 60;
  if (Math.random() < 0.5) {
    const a = ri(5, hi), b = ri(2, 4), c = ri(2, 5), ans = a + b * c;
    return { prompt: "Sara has " + a + " stickers. She buys " + b + " packs of " + c + ". How many now?", stage: '<div class="qbig">🧒 ' + a + " + " + b + " × " + c + "</div>", options: numOpts(ans, Math.max(1, ans - 10), ans + 10), correct: ans, speak: "Sara has " + a + " stickers. She buys " + b + " packs of " + c + ". How many now?" };
  }
  const a = ri(30, hi + 20), b = ri(5, 15), c = ri(3, 10), ans = a - b - c;
  return { prompt: "A shop has " + a + " apples. It sells " + b + ", then " + c + " more. How many left?", stage: '<div class="qbig">🍎 ' + a + " − " + b + " − " + c + "</div>", options: numOpts(ans, Math.max(1, ans - 10), ans + 10), correct: ans, speak: "A shop has " + a + " apples. It sells " + b + ", then " + c + " more. How many left?" };
}}); }
function startSSyn() { quizStart({ mode: "s-syn", title: "Synonyms", hint: "Same meaning, different word!", winTitle: "Synonym star! 🔄", adaptive: true, gen(round, level) {
  const data = [["Happy", "Joyful"], ["Fast", "Quick"], ["Big", "Huge"], ["Smart", "Clever"], ["Brave", "Bold"], ["Kind", "Gentle"], ["Bright", "Shiny"], ["Strong", "Mighty"]];
  const [word, correct] = pick(data);
  return { prompt: "Which word means the same as " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "Which word means the same as " + word + "?" };
}}); }
function startSAnt() { quizStart({ mode: "s-ant", title: "Opposites Challenge", hint: "Find the opposite!", winTitle: "Opposite oracle! ↔️", adaptive: true, gen(round, level) {
  const data = [["Hot", "Cold"], ["Happy", "Sad"], ["Tall", "Short"], ["Strong", "Weak"], ["Fast", "Slow"], ["Early", "Late"], ["Rich", "Poor"], ["Safe", "Dangerous"]];
  const [word, correct] = pick(data);
  return { prompt: "What is the opposite of " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What is the opposite of " + word + "?" };
}}); }
function startSSentence() { quizStart({ mode: "s-sentence", title: "Punctuation Pro", hint: "Pick the correctly punctuated sentence!", winTitle: "Punctuation pro! ✍️", adaptive: true, gen(round, level) {
  const data = [
    ["What is your name?", ["What is your name?", "What is your name", "What is your name!"]],
    ["I love reading books.", ["I love reading books.", "I love reading books", "i love reading books."]],
    /* Third option must be UNAMBIGUOUSLY wrong: "Wow, that was amazing."
       (period instead of !) is defensible punctuation, so a child tapping
       it was marked wrong unfairly. A missing comma after "Wow" is not. */
    ["Wow, that was amazing!", ["Wow, that was amazing!", "Wow that was amazing", "Wow that was amazing!"]],
    ["She runs every morning.", ["She runs every morning.", "She runs every morning", "she runs every morning."]]
  ];
  const [correct, opts] = pick(data);
  return { prompt: "Which sentence is punctuated correctly?", stage: '<div class="qbig">✍️</div>', options: wordOpts(correct, opts, 3), correct, speak: "Which sentence is punctuated correctly?" };
}}); }
function startSPlural2() { quizStart({ mode: "s-plural2", title: "Plurals Challenge", hint: "Make it plural!", winTitle: "Plural pro! 👯", adaptive: true, gen(round, level) {
  const data = [["CHILD", "CHILDREN"], ["FOOT", "FEET"], ["TOOTH", "TEETH"], ["GOOSE", "GEESE"], ["MAN", "MEN"], ["WOMAN", "WOMEN"], ["MOUSE", "MICE"], ["BOX", "BOXES"]];
  const [word, correct] = pick(data);
  return { prompt: "What is the plural of " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What is the plural of " + word + "?" };
}}); }
function startSSpell3() { quizStart({ mode: "s-spell3", title: "Spell It Perfect", hint: "Which spelling is correct?", winTitle: "Spelling perfectionist! ✏️", adaptive: true, gen(round, level) {
  const data = [
    ["BEAUTIFUL", ["BEAUTIFUL", "BEAUTIFULL", "BUEATIFUL"]],
    ["SCHOOL", ["SCHOOL", "SKOOL", "SCHOL"]],
    ["FRIEND", ["FRIEND", "FREND", "FRIENND"]],
    ["THANK", ["THANK", "THANGK", "THNK"]],
    ["WATER", ["WATER", "WAETR", "WATAR"]],
    ["GARDEN", ["GARDEN", "GARDEEN", "GARDENN"]]
  ];
  const [correct, opts] = pick(data);
  return { prompt: "Which word is spelled correctly?", stage: '<div class="qbig">✏️</div>', options: wordOpts(correct, opts, 3), correct, speak: "Which word is spelled correctly?" };
}}); }
function startSHindi3() { quizStart({ mode: "s-hindi3", title: "Hindi Consonants", hint: "Find the Hindi letter!", winTitle: "Hindi consonant champ! 🕉️", adaptive: true, gen(round, level) {
  const all = ["क", "ख", "ग", "घ", "च", "छ", "ट", "ड", "प", "फ", "ब", "म"];
  const correct = pick(all);
  return { prompt: "Find the letter: " + correct, stage: '<div class="qbig">' + correct + "</div>", options: wordOpts(correct, all, 3), correct, speak: "Find the letter." };
}}); }
function startSHindiWord2() { quizStart({ mode: "s-hindiword2", title: "Hindi Word Meanings", hint: "What does the Hindi word mean?", winTitle: "Hindi meaning master! 📖", adaptive: true, gen(round, level) {
  const data = [["सूरज", "Sun"], ["चाँद", "Moon"], ["पानी", "Water"], ["पेड़", "Tree"], ["फूल", "Flower"], ["रोटी", "Bread"], ["दूध", "Milk"], ["स्कूल", "School"]];
  const [word, correct] = pick(data);
  return { prompt: "What does " + word + " mean in English?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What does this Hindi word mean?" };
}}); }
function startSHindiGram() { quizStart({ mode: "s-hindigram", title: "Hindi Grammar", hint: "What kind of word is it?", winTitle: "Hindi grammar star! ✍️", adaptive: true, gen(round, level) {
  const data = [["पेन", "Noun (thing)"], ["खेलना", "Verb (action)"], ["मेरा", "Possessive (my)"], ["बहुत", "Adverb (how much)"], ["लड़का", "Noun (person)"], ["दौड़ना", "Verb (action)"]];
  const [word, correct] = pick(data);
  return { prompt: "What kind of word is " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, ["Noun (thing)", "Verb (action)", "Possessive (my)", "Adverb (how much)"], 3), correct, speak: "What kind of word is this?" };
}}); }
function startSHindiNums() { quizStart({ mode: "s-hindinums", title: "Hindi Numbers", hint: "How many is the Hindi number?", winTitle: "Hindi number ninja! 🔢", adaptive: true, gen(round, level) {
  const data = [["एक", "1"], ["दो", "2"], ["तीन", "3"], ["चार", "4"], ["पाँच", "5"], ["छह", "6"], ["सात", "7"], ["आठ", "8"], ["नौ", "9"], ["दस", "10"]];
  const [word, correct] = pick(data);
  return { prompt: "How many is " + word + "?", stage: '<div class="qbig">' + word + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "How many is this Hindi number?" };
}}); }
function startSHindiSent() { quizStart({ mode: "s-hindisent", title: "Hindi Sentences", hint: "What does the sentence mean?", winTitle: "Hindi sentence star! 💬", adaptive: true, gen(round, level) {
  const data = [["मैं स्कूल जाता हूँ।", "I go to school."], ["मुझे पानी चाहिए।", "I want water."], ["यह मेरा घर है।", "This is my house."], ["मैं खेलना चाहता हूँ।", "I want to play."]];
  const [sent, correct] = pick(data);
  return { prompt: "What does this sentence mean?", stage: '<div class="qbig">' + sent + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What does this sentence mean?" };
}}); }
function startSMix3() { quizStart({ mode: "s-mix3", title: "Colour Mixing Master", hint: "Mix two colours!", winTitle: "Colour mixing master! 🎨", adaptive: true, gen(round, level) {
  const [c1, c2, correct] = pick(Q_MIXES);
  return { prompt: "Mix " + c1 + " + " + c2 + " = ?", stage: '<div class="qbig">' + c1 + " + " + c2 + "</div>", options: wordOpts(correct, Q_MIXES.map(m => m[2]), 3), correct, speak: "Mix " + c1 + " and " + c2 + ". What colour?" };
}}); }
function startSShade() { quizStart({ mode: "s-shade", title: "Light & Shade", hint: "Is the colour light or dark?", winTitle: "Shade specialist! 🌗", adaptive: true, gen(round, level) {
  const data = [["#FFD9A0", "Light"], ["#B34700", "Dark"], ["#A8EFFF", "Light"], ["#1B4F72", "Dark"], ["#FF8EB5", "Light"], ["#7A1E3A", "Dark"]];
  const [hex, correct] = pick(data);
  return { prompt: "Is this colour light or dark?", stage: '<div style="width:120px;height:120px;border-radius:20px;background:' + hex + '"></div>', options: wordOpts(correct, ["Light", "Dark"], 2), correct, speak: "Is this colour light or dark?" };
}}); }
function startSPatternC() { quizStart({ mode: "s-patternc", title: "Colour Patterns", hint: "What colour comes next?", winTitle: "Pattern perfectionist! 🔁", adaptive: true, gen(round, level) {
  const pair = pick([["Red", "Blue"], ["Green", "Yellow"], ["Purple", "Orange"]]);
  const len = level === 1 ? 4 : level === 2 ? 5 : 6;
  const seq = []; for (let i = 0; i < len; i++) seq.push(pair[i % 2]);
  const correct = pair[len % 2];
  return { prompt: "What colour comes next?", stage: '<div class="qbig">' + seq.join(" → ") + " → ?</div>", options: wordOpts(correct, ["Red", "Blue", "Green", "Yellow", "Purple", "Orange"], 3), correct, speak: "What colour comes next?" };
}}); }
function startSPerim2() { quizStart({ mode: "s-perim2", title: "Perimeter Challenge", hint: "Perimeter = all the sides added!", winTitle: "Perimeter pro! 🔲", adaptive: true, gen(round, level) {
  const l = level === 1 ? ri(3, 6) : level === 2 ? ri(4, 9) : ri(5, 12);
  const w = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 11), c = 2 * (l + w);
  return { prompt: "Perimeter of a " + l + " by " + w + " rectangle?", stage: '<div class="qbig">' + l + " × " + w + "</div>", options: numOpts(c, Math.max(1, c - 6), c + 6), correct: c, speak: "Perimeter of a " + l + " by " + w + " rectangle?" };
}}); }
function startSArea2() { quizStart({ mode: "s-area2", title: "Area Challenge", hint: "Area = length × width!", winTitle: "Area ace! 🟦", adaptive: true, gen(round, level) {
  const l = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 8) : ri(4, 12);
  const w = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 7) : ri(4, 10), c = l * w;
  return { prompt: "Area of a " + l + " by " + w + " rectangle?", stage: '<div class="qbig">' + l + " × " + w + "</div>", options: numOpts(c, Math.max(1, c - 10), c + 10), correct: c, speak: "Area of a " + l + " by " + w + " rectangle?" };
}}); }
function startS3D2() { quizStart({ mode: "s-3d2", title: "3D Shapes Challenge", hint: "How many faces does it have?", winTitle: "3D shape scholar! 🧊", adaptive: true, gen(round, level) {
  const data = [["Cube", "6 square faces"], ["Cuboid", "6 rectangular faces"], ["Cone", "1 circular base"], ["Cylinder", "2 circular bases"], ["Sphere", "No flat faces"], ["Pyramid", "4 triangular sides"]];
  const [shape, correct] = pick(data);
  return { prompt: "What is special about a " + shape + "?", stage: '<div class="qbig">' + shape + "</div>", options: wordOpts(correct, data.map(d => d[1]), 3), correct, speak: "What is special about a " + shape + "?" };
}}); }
function startSAngle() { quizStart({ mode: "s-angle", title: "Angle Types", hint: "Right, acute or obtuse?", winTitle: "Angle expert! 📐", adaptive: true, gen(round, level) {
  const data = [["90°", "Right angle"], ["45°", "Acute angle"], ["135°", "Obtuse angle"], ["30°", "Acute angle"], ["120°", "Obtuse angle"], ["90°", "Right angle"]];
  const [deg, correct] = pick(data);
  return { prompt: "What type of angle is " + deg + "?", stage: '<div class="qbig">' + deg + "</div>", options: wordOpts(correct, ["Right angle", "Acute angle", "Obtuse angle"], 3), correct, speak: "What type of angle is " + deg + "?" };
}}); }
function startSSeq() { quizStart({ mode: "s-seq", title: "Number Sequences", hint: "Find the pattern!", winTitle: "Sequence solver! 🔢", adaptive: true, gen(round, level) {
  const start = ri(2, 20), step = level === 1 ? ri(2, 5) : level === 2 ? ri(3, 9) : ri(4, 12);
  const seq = [start, start + step, start + step * 2, start + step * 3], correct = start + step * 4;
  return { prompt: "What comes next?", stage: '<div class="qbig">' + seq.join(", ") + ", ?</div>", options: numOpts(correct, Math.max(1, correct - 10), correct + 10), correct, speak: "What comes next in the sequence?" };
}}); }
function startSOdd2() { quizStart({ mode: "s-odd2", title: "Odd One Out Pro", hint: "Which one does not belong?", winTitle: "Odd-one-out oracle! 👀", adaptive: true, gen(round, level) {
  const data = [
    ["🍎 🍎 🍎 🍇", "🍇", ["🍎", "🍇", "🍌"]],
    ["🐶 🐶 🐱 🐶", "🐱", ["🐶", "🐱", "🐘"]],
    /* 2/4/6 are even, 7 is odd — one unambiguous odd-one-out. (The old
       "1 2 3 5" row had TWO defensible answers: 5 breaks the run, but 1/3/5
       are all odd and 2 the only even — a child tapping 2 was marked wrong.) */
    ["2 4 6 7", "7", ["2", "4", "7"]],
    ["🚗 🚗 🛫 🚗", "🛫", ["🚗", "🛫", "🚂"]]
  ];
  const [stage, correct, pool] = pick(data);
  return { prompt: "Which one is the odd one out?", stage: '<div class="qbig">' + stage + "</div>", options: wordOpts(correct, pool, 3), correct, speak: "Which one is the odd one out?" };
}}); }
function startSReason() { quizStart({ mode: "s-reason", title: "Reasoning Riddles", hint: "Think it through!", winTitle: "Reasoning superstar! 🧠", adaptive: true, gen(round, level) {
  const data = [
    ["If all cats are animals, and Milo is a cat, Milo is a...", "Animal", ["Animal", "Rock", "Cloud"]],
    ["If today is Monday, tomorrow is...", "Tuesday", ["Tuesday", "Sunday", "Friday"]],
    ["A square has 4 equal sides. A shape with 4 equal sides is a...", "Square", ["Square", "Triangle", "Circle"]],
    ["If it rains, the ground gets wet. It is raining. The ground is...", "Wet", ["Wet", "Dry", "Hot"]]
  ];
  const [q, correct, opts] = pick(data);
  return { prompt: q, stage: '<div class="qbig">🧠</div>', options: wordOpts(correct, opts, 3), correct, speak: q };
}}); }
