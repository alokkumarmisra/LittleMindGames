/* css-coverage.mjs — quick static check: CSS classes referenced in
   templates/JS but never defined in any stylesheet (and vice versa).
   Usage: node tests/css-coverage.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { getManifest, renderIndex } = require("../server/render");
const { publicDir, templatesDir } = require("../server/config");

const html = renderIndex();

/* classes defined in stylesheets */
const defined = new Set();
const manifest = getManifest();
for (const s of manifest.styles) {
  const css = fs.readFileSync(path.join(publicDir, s), "utf8");
  for (const m of css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) defined.add(m[1]);
}

/* classes referenced: class="..." in html, className/classList in js, template strings */
const referenced = new Map(); /* cls -> where */
function addRef(cls, where) {
  if (!referenced.has(cls)) referenced.set(cls, where);
}
for (const m of html.matchAll(/class="([^"]+)"/g)) {
  for (const c of m[1].split(/\s+/)) if (c && !c.startsWith("$")) addRef(c, "html");
}
const jsFiles = manifest.scripts.filter((f) => f.endsWith(".js") && !f.startsWith("vendor/"));
for (const f of jsFiles) {
  const js = fs.readFileSync(path.join(publicDir, f), "utf8");
  for (const m of js.matchAll(/className\s*=\s*"([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (c) addRef(c, f);
  for (const m of js.matchAll(/classList\.(?:add|toggle|remove)\(\s*"([^"]+)"/g)) addRef(m[1], f);
  for (const m of js.matchAll(/"game-card "\s*\+\s*g\.color/g)) { /* color classes come from registry */ }
}
/* game card color classes from registry */
for (const f of jsFiles.filter((f) => f.includes("registry"))) {
  const js = fs.readFileSync(path.join(publicDir, f), "utf8");
  for (const m of js.matchAll(/color:\s*"([\w-]+)"/g)) addRef(m[1], f);
}

const missing = [...referenced.keys()].filter((c) => !defined.has(c)).sort();
console.log("defined classes: " + defined.size);
console.log("referenced classes: " + referenced.size);
console.log("referenced but NOT defined (" + missing.length + "):");
for (const c of missing) console.log("  ." + c + "  (first seen: " + referenced.get(c) + ")");