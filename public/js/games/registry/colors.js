/* colors game catalog. Add, remove, or edit entries here. */
/* Rows are validated and auto-numbered by registerCategory (registry/base.js):
   serial is per-category in file order; dedicated rows key on their screen, quiz
   rows key on their mode and share screen-quiz. Keep one row per game, in the
   order you want its card shown. */
registerCategory("color", { subject: "art", music: "fun" }, [
  { screen: "screen-colors", mode: "colors", starter: "startColors", title: "Color Fun", emoji: "🎨", color: "gc-indigo", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-colorsplash", mode: "csplash", starter: "startColorSplash", title: "Color Splash", emoji: "🖌️", color: "gc-orange", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-mixedmatch", mode: "mmatch", starter: "startMixedMatch", title: "Mixed Match", emoji: "🔀", color: "gc-lime", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-shadow", mode: "shadow", starter: "startShadowColors", title: "Shadow Colors", emoji: "👤", color: "gc-slate", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-rainbow", mode: "rainbow", starter: "startRainbowOrder", title: "Rainbow Order", emoji: "🌈", color: "gc-red", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-csort", mode: "csort", starter: "startColorSort", title: "Color Sort", emoji: "🗂️", color: "gc-rose", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cmaze", mode: "cmaze", starter: "startColorMaze", title: "Color Maze", emoji: "🔴", color: "gc-blue", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cbingo", mode: "cbingo", starter: "startColorBingo", title: "Color Bingo", emoji: "🎯", color: "gc-gold", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cwheel", mode: "cwheel", starter: "startColorWheel", title: "Color Wheel", emoji: "🎨", color: "gc-navy", bands: [1, 2], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cpattern", mode: "cpattern", starter: "startColorPattern", title: "Color Pattern", emoji: "🔁", color: "gc-teal", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cguess", mode: "colorguess", starter: "startColorGuess", title: "Color Guess", emoji: "🤔", color: "gc-purple", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cmix", mode: "colormix", starter: "startColorMix", title: "Color Mix", emoji: "🎨", color: "gc-gold", bands: [1, 2], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cmemory", mode: "colormemory", starter: "startColorMemory", title: "Color Memory", emoji: "🧠", color: "gc-lime", bands: [0, 1], skill: "Colours & Mixing", difficulty: 1 },
  { screen: "screen-cspeed", mode: "colorspeed", starter: "startColorSpeed", title: "Color Speed", emoji: "⚡", color: "gc-peach", bands: [1, 2], skill: "Colours & Mixing", difficulty: 1 },
  { mode: "c2-name", starter: "startC2Name", title: "Color Name", emoji: "🎨", color: "gc-pink", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-what", starter: "startC2What", title: "What Color?", emoji: "👀", color: "gc-purple", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-mix2", starter: "startC2Mix2", title: "Mix It Up", emoji: "🖌️", color: "gc-orange", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-rainbow2", starter: "startC2Rainbow2", title: "Rainbow Colors", emoji: "🌈", color: "gc-blue", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-warm", starter: "startCWarm", title: "Warm Colors", emoji: "☀️", color: "gc-green", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-cool", starter: "startCCool", title: "Cool Colors", emoji: "❄️", color: "gc-red", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-bright", starter: "startCBright", title: "Bright or Dark", emoji: "💡", color: "gc-navy", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-object", starter: "startC2Object", title: "Object Colors", emoji: "🎯", color: "gc-mint", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-animal", starter: "startC2Animal", title: "Animal Colors", emoji: "🦁", color: "gc-peach", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-nature", starter: "startCNature", title: "Nature Colors", emoji: "🌿", color: "gc-teal", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-clothing", starter: "startCClothing", title: "Clothing Colors", emoji: "👕", color: "gc-gold", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-foodc", starter: "startCFoodColor", title: "Food Colors", emoji: "🍎", color: "gc-lime", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-shape", starter: "startCShapeColor", title: "Shape Colors", emoji: "🔶", color: "gc-indigo", bands: [0, 1], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-count", starter: "startCCountColors", title: "Count the Colors", emoji: "🔢", color: "gc-pink", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-sort2", starter: "startCSort2", title: "Color Sort 2", emoji: "🗂️", color: "gc-purple", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 },
  { mode: "c2-memory2", starter: "startCMemory2", title: "Color Memory 2", emoji: "🧠", color: "gc-orange", bands: [1, 2], skill: "Colours & Mixing", difficulty: 2 }
]);
