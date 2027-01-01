/* 26-quiz-letters.js — Quiz games: letters & words (l-*). Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   LETTERS & WORDS — 19 new games (l-*)
   ============================================================ */
function startLFirst() { quizStart({ mode: "l-first", title: "First Letter", hint: "Which letter starts the word?", winTitle: "First letter hero! 🔤", gen() {
  const [w, e] = pick(Q_WORDS);
  return { prompt: "Which letter starts " + w + "?", stage: '<div class="qbig">' + e + " " + w + "</div>", options: wordOpts(w[0], shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")).slice(0, 6), 3).map((o) => qOpt(o.label, o.label)), correct: w[0], speak: "Which letter starts " + w + "?" };
}}); }
function startLLast() { quizStart({ mode: "l-last", title: "Last Letter", hint: "Which letter ends the word?", winTitle: "Last letter star! 🌟", gen() {
  const [w, e] = pick(Q_WORDS);
  return { prompt: "Which letter ENDS " + w + "?", stage: '<div class="qbig">' + e + " " + w + "</div>", options: wordOpts(w[w.length - 1], shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")).slice(0, 6), 3), correct: w[w.length - 1], speak: "Which letter ends " + w + "?" };
}}); }
function startLVowelWord() { quizStart({ mode: "l-vowelword", title: "Vowel in Word", hint: "Find the vowel hiding in the word!", winTitle: "Vowel hunter! 🎈", gen() {
  const [w, e] = pick(Q_WORDS.filter((x) => /[AEIOU]/.test(x[0])));
  const vowelsIn = [...new Set(w.match(/[AEIOU]/g) || [])];
  const correct = pick(vowelsIn);
  /* Distractors must be vowels NOT in the word — otherwise a second
     correct vowel (e.g. E in CAKE) would be marked wrong. */
  const notIn = ["A", "E", "I", "O", "U"].filter((v) => !vowelsIn.includes(v));
  return { prompt: "Which vowel is in " + w + "?", stage: '<div class="qbig">' + e + " " + w + "</div>", options: wordOpts(correct, notIn, 3), correct, speak: "Which vowel is in " + w + "?" };
}}); }
function startLRhyme2() { quizStart({ mode: "l-rhyme2", title: "Rhyme Match", hint: "Which word rhymes?", winTitle: "Rhyme time champ! 🎵", gen() {
  const pair = pick(RHYME_PAIRS); /* [emoji, word, emoji, rhymingWord] */
  const others = shuffle(RHYME_PAIRS.filter((r) => r !== pair).map((r) => r[1])).slice(0, 2);
  return { prompt: "Which word rhymes with " + pair[1] + "?", stage: '<div class="qbig">' + pair[0] + " " + pair[1] + "</div>", options: wordOpts(pair[3], [pair[3], ...others], 3), correct: pair[3], speak: "Which word rhymes with " + pair[1] + "?" };
}}); }
function startLOpposite() { quizStart({ mode: "l-opposite", title: "Opposites", hint: "Find the opposite word!", winTitle: "Opposite master! 🔄", gen() {
  const [w, opp] = pick(Q_OPPOSITES);
  const others = shuffle(Q_OPPOSITES.filter((x) => x[0] !== w).map((x) => x[1])).slice(0, 2);
  return { prompt: "What is the OPPOSITE of " + w + "?", stage: '<div class="qbig">' + w + " ↔ ?</div>", options: wordOpts(opp, [opp, ...others], 3), correct: opp, speak: "What is the opposite of " + w + "?" };
}}); }
function startLAnimal() { quizStart({ mode: "l-animal", title: "Animal Words", hint: "Which one is an animal?", winTitle: "Animal expert! 🐾", gen() {
  const correct = pick(Q_ANIMALS);
  const others = pickFrom(Q_FOODS, 2);
  return { prompt: "Which one is an ANIMAL?", stage: '<div class="qbig">🐾</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is an animal?" };
}}); }
function startLFood() { quizStart({ mode: "l-food", title: "Food Words", hint: "Which one is food?", winTitle: "Food finder! 🍽️", gen() {
  const correct = pick(Q_FOODS);
  const others = pickFrom(Q_ANIMALS, 2);
  return { prompt: "Which one is FOOD?", stage: '<div class="qbig">🍽️</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is food?" };
}}); }
function startLVehicle() { quizStart({ mode: "l-vehicle", title: "Vehicles", hint: "Which one is a vehicle?", winTitle: "Vehicle expert! 🚗", gen() {
  const correct = pick(Q_VEHICLES);
  const others = pickFrom([...Q_ANIMALS, ...Q_FOODS], 2);
  return { prompt: "Which one is a VEHICLE?", stage: '<div class="qbig">🚗</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is a vehicle?" };
}}); }
function startLABC2() { quizStart({ mode: "l-abc2", title: "ABC Order 2", hint: "Which letter comes next in the alphabet?", winTitle: "Alphabet ace! 🔡", gen() {
  const idx = ri(0, 23), correct = String.fromCharCode(65 + idx + 1);
  return { prompt: "Which letter comes AFTER " + String.fromCharCode(65 + idx) + "?", stage: '<div class="qbig">' + String.fromCharCode(65 + idx) + " → ?</div>", options: wordOpts(correct, [correct, String.fromCharCode(65 + idx), String.fromCharCode(65 + idx + 2)], 3), correct, speak: "Which letter comes after " + String.fromCharCode(65 + idx) + "?" };
}}); }
function startLBefore() { quizStart({ mode: "l-before", title: "Before Letter", hint: "Which letter comes just before?", winTitle: "Before letter pro! ⏮️", gen() {
  /* Cap at 24 so the "next letter" distractor stays a letter (idx 25 gave "["). */
  const idx = ri(1, 24), correct = String.fromCharCode(65 + idx - 1);
  return { prompt: "Which letter comes BEFORE " + String.fromCharCode(65 + idx) + "?", stage: '<div class="qbig">? → ' + String.fromCharCode(65 + idx) + "</div>", options: wordOpts(correct, [correct, String.fromCharCode(65 + idx), String.fromCharCode(65 + idx + 1)], 3), correct, speak: "Which letter comes before " + String.fromCharCode(65 + idx) + "?" };
}}); }
function startLWordLen() { quizStart({ mode: "l-wordlen", title: "Word Length", hint: "Which word has exactly 3 letters?", winTitle: "Word length wizard! 📏", gen() {
  const correct = pick(Q_WORDS.filter((x) => x[0].length === 3))[0];
  const others = pickFrom(Q_WORDS.filter((x) => x[0].length >= 4).map((x) => x[0]), 2);
  return { prompt: "Which word has exactly 3 letters?", stage: '<div class="qbig">3 letters</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which word has exactly three letters?" };
}}); }
function startLSentence() { quizStart({ mode: "l-sentence", title: "Sentence Start", hint: "Sentences start with a capital letter!", winTitle: "Sentence star! ✍️", gen() {
  const [w, e] = pick(Q_WORDS);
  /* Exclude the same word by name — comparing x !== [w, e] against a fresh
     array literal is always true, which let a lowercase twin of w (e.g.
     "cat" next to "CAT") become a distractor that is marked wrong. */
  const others = pickFrom(Q_WORDS.filter((x) => x[0] !== w).map((x) => x[0].toLowerCase()), 2);
  return { prompt: "Which word can START a sentence?", stage: '<div class="qbig">' + e + "</div>", options: wordOpts(w, [w, ...others], 3), correct: w, speak: "Which word can start a sentence?" };
}}); }
function startLHindi2() { quizStart({ mode: "l-hindi2", title: "Hindi Vowels 2", hint: "Tap the Hindi vowel shown!", winTitle: "Hindi vowel hero! 🕉️", gen() {
  const correct = pick(HINDI_VOWELS)[0];
  const others = pickFrom(HINDI_VOWELS.filter((x) => x[0] !== correct).map((x) => x[0]), 2);
  return { prompt: "Tap: " + correct, stage: '<div class="qbig">' + correct + "</div>", options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Tap the vowel shown." };
}}); }
function startLHindiWord() { quizStart({ mode: "l-hindiword", title: "Hindi Words", hint: "Which picture matches the Hindi word?", winTitle: "Hindi word champ! 📖", gen() {
  const [letter, word, emoji] = pick(HINDI_CONSONANTS);
  const others = pickFrom([...new Set(HINDI_CONSONANTS.filter((x) => x[2] !== emoji).map((x) => x[2]))], 2);
  return { prompt: "Which picture is " + word + "?", stage: '<div class="qbig">' + letter + " " + word + "</div>", options: wordOpts(emoji, [emoji, ...others], 3), correct: emoji, speak: "Which picture matches?" };
}}); }
function startLSound() { quizStart({ mode: "l-sound", title: "Sound Start", hint: "Which word starts with that sound?", winTitle: "Sound detective! 👂", gen() {
  const letter = pick(["B", "C", "D", "F", "M", "S", "T"]);
  const matches = Q_WORDS.filter((x) => x[0][0] === letter);
  if (!matches.length) return { prompt: "Which word starts with 'B'?", stage: '<div class="qbig">/B/</div>', options: wordOpts("BALL", ["BALL", "CAT", "DOG"], 3), correct: "BALL", speak: "Which word starts with B?" };
  const [w, e] = pick(matches);
  const others = pickFrom(Q_WORDS.filter((x) => x[0][0] !== letter).map((x) => x[0]), 2);
  return { prompt: "Which word starts with the sound '" + letter + "'?", stage: '<div class="qbig">/' + letter + "/</div>", options: wordOpts(w, [w, ...others], 3), correct: w, speak: "Which word starts with " + letter + "?" };
}}); }
function startLPlural() { quizStart({ mode: "l-plural", title: "Plurals", hint: "What is the plural of the word?", winTitle: "Plural pro! 👯", gen() {
  const [w, plural] = pick(Q_PLURALS);
  const others = pickFrom(Q_PLURALS.filter((x) => x[0] !== w).map((x) => x[1]), 2);
  return { prompt: "What is the plural of " + w + "?", stage: '<div class="qbig">' + w + " → ?</div>", options: wordOpts(plural, [plural, ...others], 3), correct: plural, speak: "What is the plural of " + w + "?" };
}}); }
function startLBigWord() { quizStart({ mode: "l-bigword", title: "Biggest Word", hint: "Which word is the longest?", winTitle: "Long word legend! 📚", gen() {
  const byLen = {};
  Q_WORDS.forEach((x) => { if (!byLen[x[0].length]) byLen[x[0].length] = x[0]; });
  const pool = shuffle(Object.values(byLen)).slice(0, 3);
  const correct = pool.reduce((a, b) => (b.length > a.length ? b : a));
  return { prompt: "Which word is the LONGEST?", stage: '<div class="qbig">📏</div>', options: wordOpts(correct, pool, 3), correct, speak: "Which word is the longest?" };
}}); }
function startLColorWord() { quizStart({ mode: "l-colorword", title: "Color Words", hint: "Which word is a color?", winTitle: "Color word wizard! 🎨", gen() {
  const correct = pick(COLORS)[0];
  const others = pickFrom(Q_WORDS.map((x) => x[0]), 2);
  return { prompt: "Which word is a COLOR?", stage: '<div class="qbig">🎨</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which word is a color?" };
}}); }
function startLBody() { quizStart({ mode: "l-body", title: "Body Parts", hint: "Which one is a body part?", winTitle: "Body part boss! 🧍", gen() {
  const correct = pick(Q_BODY);
  const others = pickFrom([...Q_ANIMALS, ...Q_FOODS], 2);
  return { prompt: "Which one is a BODY PART?", stage: '<div class="qbig">🧍</div>', options: wordOpts(correct, [correct, ...others], 3), correct, speak: "Which one is a body part?" };
}}); }

