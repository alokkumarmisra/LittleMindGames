/* arcade (Game Zone) game catalog. Add, remove, or edit entries here. */
/* Tier-1 fix: the six arcade games used to live outside the registry — no
   cards/progress in the Game Zone, no class-path or Daily inclusion, no hub
   stars, no gamesWon credit, and no analytics identity. They are now registered
   like every other game: the Game Zone grid renders from them (renderGameCards
   targets [data-grid="arcade"]), ARCADE_SHELL.awardHub feeds hub stars /
   gamesWon / daily credit when a run finishes, and analytics.js picks their
   identity up from GAMES automatically.
   Bands follow each game's printed age range (Ages 3–8 → Nursery..Class 2);
   modes match the names the games already set for `mode` + MUSIC_FOR_MODE. */
registerCategory("arcade", { subject: "english", music: "letters" }, [
  { screen: "screen-catch-alphabet", mode: "catch-alphabet", starter: "startCatchAlphabet", title: "Catch the Correct Alphabet", emoji: "🧺", color: "gc-pink", bands: [0, 1], skill: "Arcade Letter Fun", difficulty: 1 },
  { screen: "screen-touch-blast", mode: "touch-blast", starter: "startTouchBlast", title: "Touch & Blast Alphabet", emoji: "🎈", color: "gc-purple", bands: [0, 1, 2], skill: "Arcade Letter Fun", difficulty: 1 },
  { screen: "screen-alphabet-match", mode: "alphabet-match", starter: "startAlphabetMatch", title: "Alphabet Match", emoji: "🧩", color: "gc-blue", bands: [0, 1, 2], skill: "Arcade Letter Fun", difficulty: 1 },
  { screen: "screen-alphabet-train", mode: "alphabet-train", starter: "startAlphabetTrain", title: "Alphabet Train", emoji: "🚂", color: "gc-lime", bands: [0, 1, 2], skill: "Arcade Letter Fun", difficulty: 2 },
  { screen: "screen-find-the-letter", mode: "find-the-letter", starter: "startFindTheLetter", title: "Find the Letter", emoji: "🔍", color: "gc-orange", bands: [0, 1], skill: "Arcade Letter Fun", difficulty: 1 },
  { screen: "screen-number-bubble-pop", mode: "number-bubble-pop", starter: "startNumberBubblePop", title: "Number Bubble Pop", emoji: "🫧", color: "gc-navy", bands: [0, 1, 2], skill: "Arcade Number Fun", difficulty: 2, subject: "maths", music: "numbers" }
]);