/* letters game catalog. Add, remove, or edit entries here. */
/* Rows are validated and auto-numbered by registerCategory (registry/base.js):
   serial is per-category in file order; dedicated rows key on their screen, quiz
   rows key on their mode and share screen-quiz. Keep one row per game, in the
   order you want its card shown. */
registerCategory("letters", { music: "letters" }, [
  { screen: "screen-alphabet", mode: "alphabet", starter: "startAlphabet", title: "Alphabet ABC", emoji: "🔤", color: "gc-gold", bands: [0, 1], skill: "Phonics & Alphabet", difficulty: 1, subject: "english" },
  { screen: "screen-words", mode: "words", starter: "startWords", title: "Word Bug", emoji: "🍎", color: "gc-rose", bands: [1, 2], skill: "Phonics & Alphabet", difficulty: 1, subject: "english" },
  { screen: "screen-tracing", mode: "tracing", starter: "startTracing", title: "Letter Tracing", emoji: "✏️", color: "gc-peach", bands: [0, 1], skill: "Phonics & Alphabet", difficulty: 1, subject: "english" },
  { screen: "screen-hindi", mode: "hindi", starter: "startHindi", title: "हिंदी अक्षर", emoji: "🕉️", color: "gc-pink", bands: [0, 1], skill: "Hindi Letters & Sounds", difficulty: 1, subject: "hindi" },
  { screen: "screen-hindi-trace", mode: "hinditrace", starter: "startHindiTrace", title: "हिंदी लेखन", emoji: "✍️", color: "gc-mint", bands: [0, 1], skill: "Hindi Letters & Sounds", difficulty: 1, subject: "hindi" },
  { screen: "screen-rhymes", mode: "rhymes", starter: "startRhymes", title: "Rhyme Time", emoji: "🎵", color: "gc-blue", bands: [0, 1], skill: "Phonics & Alphabet", difficulty: 1, subject: "english" },
  { screen: "screen-fillin", mode: "fillin", starter: "startFillIn", title: "Missing Letter", emoji: "🧩", color: "gc-lime", bands: [1, 2], skill: "Phonics & Alphabet", difficulty: 1, subject: "english" },
  { screen: "screen-abcorder", mode: "abcorder", starter: "startAbcOrder", title: "ABC Train", emoji: "🚂", color: "gc-rose", bands: [0, 1], skill: "Words & Reading", difficulty: 1, subject: "english" },
  { screen: "screen-vowels", mode: "vowels", starter: "startVowels", title: "Vowel Pop", emoji: "🎈", color: "gc-peach", bands: [1, 2], skill: "Words & Reading", difficulty: 1, subject: "english" },
  { screen: "screen-hunt", mode: "hunt", starter: "startHunt", title: "Letter Hunt", emoji: "🔍", color: "gc-indigo", bands: [0, 1], skill: "Words & Reading", difficulty: 1, subject: "english" },
  { screen: "screen-case", mode: "case", starter: "startCaseMatch", title: "Big & Small", emoji: "🔠", color: "gc-teal", bands: [0, 1], skill: "Words & Reading", difficulty: 1, subject: "english" },
  { mode: "l-first", starter: "startLFirst", title: "First Letter", emoji: "🔤", color: "gc-pink", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-last", starter: "startLLast", title: "Last Letter", emoji: "🔡", color: "gc-purple", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-vowelword", starter: "startLVowelWord", title: "Vowel in Word", emoji: "🎈", color: "gc-orange", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-rhyme2", starter: "startLRhyme2", title: "Rhyme Match", emoji: "🎵", color: "gc-blue", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-opposite", starter: "startLOpposite", title: "Opposites", emoji: "🔄", color: "gc-green", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-animal", starter: "startLAnimal", title: "Animal Words", emoji: "🐾", color: "gc-red", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-food", starter: "startLFood", title: "Food Words", emoji: "🍽️", color: "gc-navy", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-vehicle", starter: "startLVehicle", title: "Vehicles", emoji: "🚗", color: "gc-mint", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-abc2", starter: "startLABC2", title: "ABC Order 2", emoji: "🔡", color: "gc-peach", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-before", starter: "startLBefore", title: "Before Letter", emoji: "⏮️", color: "gc-teal", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-wordlen", starter: "startLWordLen", title: "Word Length", emoji: "📏", color: "gc-gold", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-sentence", starter: "startLSentence", title: "Sentence Start", emoji: "✍️", color: "gc-lime", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-hindi2", starter: "startLHindi2", title: "Hindi Vowels 2", emoji: "🕉️", color: "gc-indigo", bands: [1, 2], skill: "Hindi Letters & Sounds", difficulty: 2, subject: "hindi" },
  { mode: "l-hindiword", starter: "startLHindiWord", title: "Hindi Words", emoji: "📖", color: "gc-pink", bands: [1, 2], skill: "Hindi Letters & Sounds", difficulty: 2, subject: "hindi" },
  { mode: "l-sound", starter: "startLSound", title: "Sound Start", emoji: "👂", color: "gc-purple", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-plural", starter: "startLPlural", title: "Plurals", emoji: "👯", color: "gc-orange", bands: [2, 3], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-bigword", starter: "startLBigWord", title: "Biggest Word", emoji: "📚", color: "gc-blue", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-colorword", starter: "startLColorWord", title: "Color Words", emoji: "🎨", color: "gc-green", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" },
  { mode: "l-body", starter: "startLBody", title: "Body Parts", emoji: "🧍", color: "gc-red", bands: [1, 2], skill: "Words & Reading", difficulty: 2, subject: "english" }
]);
