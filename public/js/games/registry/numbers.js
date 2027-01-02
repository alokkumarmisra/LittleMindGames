/* numbers game catalog. Add, remove, or edit entries here. */
/* Rows are validated and auto-numbered by registerCategory (registry/base.js):
   serial is per-category in file order; dedicated rows key on their screen, quiz
   rows key on their mode and share screen-quiz. Keep one row per game, in the
   order you want its card shown. */
registerCategory("numbers", { subject: "maths", music: "numbers" }, [
  { screen: "screen-count", mode: "count", starter: "startCount", title: "Count Stuff", emoji: "🔢", color: "gc-pink", bands: [0, 1], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-order", mode: "order", starter: "startOrder", title: "Numbers in Order", emoji: "🧩", color: "gc-purple", bands: [0, 1], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-moreless", mode: "moreless", starter: "startMoreLess", title: "More or Less?", emoji: "⚖️", color: "gc-orange", bands: [0, 1], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-missing", mode: "missing", starter: "startMissing", title: "Missing Number", emoji: "🔍", color: "gc-blue", bands: [1, 2], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-add", mode: "add", starter: "startAdd", title: "Happy Adding", emoji: "➕", color: "gc-green", bands: [1, 2], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-sub", mode: "sub", starter: "startSub", title: "Take Away", emoji: "➖", color: "gc-red", bands: [1, 2], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-hundred", mode: "hundred", starter: "startHundred", title: "Count to 100", emoji: "💯", color: "gc-navy", bands: [1, 2], skill: "Counting & Number Sense", difficulty: 1 },
  { screen: "screen-logic", mode: "logic", starter: "startLogic", title: "Logic Trains", emoji: "🧠", color: "gc-mint", bands: [1, 2], skill: "Operations & Place Value", difficulty: 1 },
  { screen: "screen-teen", mode: "teen", starter: "startTeen", title: "Teen Numbers", emoji: "🔟", color: "gc-peach", bands: [1, 2], skill: "Operations & Place Value", difficulty: 1 },
  { screen: "screen-neighbors", mode: "neighbors", starter: "startNeighbors", title: "Number Neighbors", emoji: "🏠", color: "gc-teal", bands: [1, 2], skill: "Operations & Place Value", difficulty: 1 },
  { screen: "screen-evenodd", mode: "evenodd", starter: "startEvenOdd", title: "Even or Odd", emoji: "⚖️", color: "gc-gold", bands: [2, 3], skill: "Operations & Place Value", difficulty: 1 },
  { screen: "screen-skip", mode: "skip", starter: "startSkip", title: "Skip Counting", emoji: "🐸", color: "gc-lime", bands: [2, 3], skill: "Operations & Place Value", difficulty: 1 },
  { screen: "screen-bonds", mode: "bonds", starter: "startBonds", title: "Number Bonds", emoji: "🧩", color: "gc-indigo", bands: [1, 2], skill: "Operations & Place Value", difficulty: 1 },
  { screen: "screen-place", mode: "place", starter: "startPlace", title: "Place Value", emoji: "🏗️", color: "gc-navy", bands: [1, 2], skill: "Operations & Place Value", difficulty: 1 },
  { mode: "n-count20", starter: "startNCount20", title: "Count to 20", emoji: "🔢", color: "gc-pink", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-add20", starter: "startNAdd20", title: "Add to 20", emoji: "➕", color: "gc-purple", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-sub20", starter: "startNSub20", title: "Take Away 20", emoji: "➖", color: "gc-orange", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-mul3", starter: "startNMul3", title: "Times Tables 2 & 3", emoji: "✖️", color: "gc-blue", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-div2", starter: "startNDiv2", title: "Division by 2", emoji: "➗", color: "gc-green", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-tens", starter: "startNTens", title: "Tens & Ones", emoji: "🔟", color: "gc-red", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-hundreds", starter: "startNHundreds", title: "Count by 10s", emoji: "💯", color: "gc-navy", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-odd20", starter: "startNOdd20", title: "Odd or Even 20", emoji: "⚖️", color: "gc-mint", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-greater", starter: "startNGreater", title: "Greater Than", emoji: "🏆", color: "gc-peach", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-less", starter: "startNLess", title: "Less Than", emoji: "🐭", color: "gc-teal", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-round", starter: "startNRound", title: "Round to 10", emoji: "🧙", color: "gc-gold", bands: [3, 4], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-money10", starter: "startNMoney10", title: "Money 10s", emoji: "🪙", color: "gc-lime", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-measure", starter: "startNMeasure", title: "Length Challenge", emoji: "📏", color: "gc-indigo", bands: [2, 3], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-pattern123", starter: "startNPattern123", title: "Number Pattern", emoji: "🔍", color: "gc-pink", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-missing20", starter: "startNMissing20", title: "Missing Number 20", emoji: "🔎", color: "gc-purple", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 },
  { mode: "n-compare20", starter: "startNCompare20", title: "Big or Small 20", emoji: "🐘", color: "gc-orange", bands: [1, 2], skill: "Operations & Place Value", difficulty: 2 }
]);
