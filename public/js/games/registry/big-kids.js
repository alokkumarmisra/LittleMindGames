/* big-kids game catalog. Add, remove, or edit entries here. */
/* Rows are validated and auto-numbered by registerCategory (registry/base.js):
   serial is per-category in file order; dedicated rows key on their screen, quiz
   rows key on their mode and share screen-quiz. Keep one row per game, in the
   order you want its card shown. */
registerCategory("bigkids", {  }, [
  { screen: "screen-sprint", mode: "sprint", starter: "startSprint", title: "Math Sprint", emoji: "⚡", color: "gc-red", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-tables", mode: "tables", starter: "startTables", title: "Table Time", emoji: "✖️", color: "gc-navy", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-compare", mode: "compare", starter: "startCompare", title: "Big or Small", emoji: "🐘", color: "gc-blue", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-clock", mode: "clock", starter: "startClock", title: "Clock Smart", emoji: "🕐", color: "gc-gold", bands: [1, 2], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-money", mode: "money", starter: "startMoney", title: "Money Money", emoji: "🪙", color: "gc-mint", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-spell", mode: "spell", starter: "startSpell", title: "Word Builder", emoji: "🔡", color: "gc-rose", bands: [2, 3], skill: "Spelling & Word Play", difficulty: 3, subject: "english", music: "letters" },
  { screen: "screen-fraction", mode: "fraction", starter: "startFractionFun", title: "Fraction Fun", emoji: "🍰", color: "gc-mint", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-shapepuz", mode: "shapepuzzle", starter: "startShapePuzzles", title: "Shape Puzzles", emoji: "🧩", color: "gc-navy", bands: [2, 3], skill: "Logic & Puzzles", difficulty: 3, subject: "logic", music: "fun" },
  { screen: "screen-logicgrid", mode: "logicgrid", starter: "startLogicGrid", title: "Logic Grid", emoji: "🔍", color: "gc-gold", bands: [2, 3], skill: "Logic & Puzzles", difficulty: 3, subject: "logic", music: "fun" },
  { screen: "screen-numgrid", mode: "numgrid", starter: "startNumberGrid", title: "Number Grid", emoji: "🔢", color: "gc-red", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-division", mode: "division", starter: "startDivisionDash", title: "Division Dash", emoji: "➗", color: "gc-mint", bands: [3, 4], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-measure", mode: "measurement", starter: "startMeasurementMagic", title: "Measurement", emoji: "📏", color: "gc-indigo", bands: [2, 3], skill: "Maths Challenge", difficulty: 3, subject: "maths", music: "numbers" },
  { screen: "screen-patfinder", mode: "patfinder", starter: "startPatternFinder", title: "Pattern Finder", emoji: "🔍", color: "gc-peach", bands: [2, 3], skill: "Logic & Puzzles", difficulty: 3, subject: "logic", music: "fun" },
  { screen: "screen-wscramble", mode: "wordscramble", starter: "startWordScramble", title: "Word Scramble", emoji: "🔤", color: "gc-lime", bands: [2, 3], skill: "Spelling & Word Play", difficulty: 3, subject: "english", music: "letters" },
  { mode: "b-mul45", starter: "startBMul45", title: "Times 4 & 5", emoji: "✖️", color: "gc-pink", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-div3", starter: "startBDiv3", title: "Division by 3", emoji: "➗", color: "gc-purple", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-add100", starter: "startBAdd100", title: "Add Hundreds", emoji: "💯", color: "gc-orange", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-sub100", starter: "startBSub100", title: "Subtract Hundreds", emoji: "🧮", color: "gc-blue", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-money2", starter: "startBMoney2", title: "Money Change", emoji: "💰", color: "gc-green", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-clock2", starter: "startBClock2", title: "Clock Minutes", emoji: "🕐", color: "gc-red", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-frac2", starter: "startBFrac2", title: "Fraction Halves", emoji: "🍰", color: "gc-navy", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-frac3", starter: "startBFrac3", title: "Fraction Quarters", emoji: "🍕", color: "gc-mint", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-word", starter: "startBWordProb", title: "Word Problems", emoji: "📖", color: "gc-peach", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-measure2", starter: "startBMeasure2", title: "Measure cm", emoji: "📐", color: "gc-teal", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-area", starter: "startBArea", title: "Area Explorer", emoji: "🟦", color: "gc-gold", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-perim", starter: "startBPerim", title: "Perimeter", emoji: "🔲", color: "gc-lime", bands: [3, 4], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "numbers" },
  { mode: "b-data", starter: "startBData", title: "Data Chart", emoji: "📊", color: "gc-indigo", bands: [2, 3], skill: "Maths Challenge", difficulty: 4, subject: "maths", music: "fun" },
  { mode: "b-logic2", starter: "startBLogic2", title: "Logic Puzzle", emoji: "🧩", color: "gc-pink", bands: [3, 4], skill: "Logic & Puzzles", difficulty: 4, subject: "logic", music: "fun" },
  { mode: "b-spell2", starter: "startBSpell2", title: "Spell It Right", emoji: "✏️", color: "gc-purple", bands: [2, 3], skill: "Spelling & Word Play", difficulty: 4, subject: "english", music: "letters" },
  { mode: "b-scramble2", starter: "startBScramble2", title: "Scramble 2", emoji: "🔤", color: "gc-orange", bands: [2, 3], skill: "Spelling & Word Play", difficulty: 4, subject: "english", music: "letters" }
]);
