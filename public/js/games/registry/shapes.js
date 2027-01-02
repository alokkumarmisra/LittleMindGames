/* shapes game catalog. Add, remove, or edit entries here. */
/* Rows are validated and auto-numbered by registerCategory (registry/base.js):
   serial is per-category in file order; dedicated rows key on their screen, quiz
   rows key on their mode and share screen-quiz. Keep one row per game, in the
   order you want its card shown. */
registerCategory("shapes", { subject: "shapes", music: "fun" }, [
  { screen: "screen-shapes", mode: "shapes", starter: "startShapes", title: "Shape Safari", emoji: "🔺", color: "gc-lime", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-patterns", mode: "patterns", starter: "startPatterns", title: "Pattern Party", emoji: "🧵", color: "gc-teal", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-odd", mode: "odd", starter: "startOdd", title: "Odd One Out", emoji: "👀", color: "gc-slate", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-memory", mode: "memory", starter: "startMemory", title: "Memory Match", emoji: "🐾", color: "gc-teal", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-daysmonths", mode: "daysmonths", starter: "startDaysMonths", title: "Days & Months", emoji: "📅", color: "gc-indigo", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-shapebuild", mode: "shapebuild", starter: "startShapeBuilder", title: "Shape Builder", emoji: "🔧", color: "gc-indigo", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-symmetry", mode: "symmetry", starter: "startSymmetry", title: "Symmetry Match", emoji: "🪞", color: "gc-rose", bands: [2, 3], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-shapemem", mode: "shapememory", starter: "startShapeMemory", title: "Shape Memory", emoji: "🔷", color: "gc-red", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-buildpat", mode: "buildpattern", starter: "startBuildPattern", title: "Build Pattern", emoji: "🔺", color: "gc-orange", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-shapesort", mode: "shapesort", starter: "startShapeSort", title: "Shape Sort", emoji: "📦", color: "gc-lime", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-shtracing", mode: "shapetracing", starter: "startShapeTracing", title: "Shape Tracing", emoji: "✏️", color: "gc-purple", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-shcount", mode: "shapecount", starter: "startShapeCount", title: "Shape Count", emoji: "🔢", color: "gc-gold", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-shmaze", mode: "shapemaze", starter: "startShapeMaze", title: "Shape Maze", emoji: "🔀", color: "gc-red", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 1 },
  { screen: "screen-halveshape", mode: "halveshape", starter: "startShapeSymmetry", title: "Half Shape", emoji: "🪞", color: "gc-teal", bands: [2, 3], skill: "Shapes & Patterns", difficulty: 1 },
  { mode: "s-tri", starter: "startSTri", title: "Triangle Hunt", emoji: "🔺", color: "gc-pink", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-circ", starter: "startSCirc", title: "Circle Hunt", emoji: "⭕", color: "gc-purple", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-square", starter: "startSSquare", title: "Square Hunt", emoji: "🟦", color: "gc-orange", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-star", starter: "startSStar", title: "Star Hunt", emoji: "⭐", color: "gc-blue", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-heart", starter: "startSHeart", title: "Heart Hunt", emoji: "❤️", color: "gc-green", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-names", starter: "startSNames", title: "Shape Names", emoji: "🏷️", color: "gc-red", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-sides", starter: "startSSides", title: "Count Sides", emoji: "📐", color: "gc-navy", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-corners", starter: "startSCorners", title: "Count Corners", emoji: "🔲", color: "gc-mint", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-count2", starter: "startSCount2", title: "Shape Count 2", emoji: "🔢", color: "gc-peach", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-pattern2", starter: "startSPattern2", title: "Pattern Shapes", emoji: "🔁", color: "gc-teal", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-shadow", starter: "startSShadow", title: "Shape Shadows", emoji: "👤", color: "gc-gold", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-3d", starter: "startS3D", title: "3D Shapes", emoji: "🧊", color: "gc-lime", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-half2", starter: "startSHalf2", title: "Half Shapes", emoji: "🪵", color: "gc-indigo", bands: [2, 3], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-house", starter: "startSHouse", title: "Build a House", emoji: "🏠", color: "gc-pink", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-sort2", starter: "startSSort2", title: "Shape Sort 2", emoji: "📦", color: "gc-purple", bands: [1, 2], skill: "Shapes & Patterns", difficulty: 2 },
  { mode: "s-big", starter: "startSBig", title: "Big or Small", emoji: "🐘", color: "gc-teal", bands: [0, 1], skill: "Shapes & Patterns", difficulty: 2 }
]);
