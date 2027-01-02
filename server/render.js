"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { templatesDir, manifestPath } = require("./config");

/* The manifest, shell, screen partials and worker template only change with a
   code change, and a deploy restarts this process (deploy.sh restarts the
   service; `npm run dev` restarts on source edits). Serving therefore reads
   every file exactly once — lazily, on first use — and keeps the rendered
   outputs in memory. An fs.watch on the templates/ and config/ directories
   drops the cache whenever a file changes, so edits made while the server is
   running are picked up on the next request without a restart. */

let cache = null;
let watching = false;

function readTemplate(name) {
  return fs.readFileSync(path.join(templatesDir, name), "utf8");
}

function buildCache() {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  const screens = manifest.screens
    .map((screen) => readTemplate(screen.partial))
    .join("\n\n");
  const styles = manifest.styles
    .map((src) => `<link rel="stylesheet" href="${src}">`)
    .join("\n");
  const scripts = manifest.scripts
    .map((src) => `<script src="${src}"></script>`)
    .join("\n");

  let html = readTemplate("app-shell.html");
  html = html.replace("{{styles}}", () => styles);
  html = html.replace("{{screens}}", () => screens);
  html = html.replace("{{scripts}}", () => scripts);

  const coreAssets = [
    "./",
    "./index.html",
    ...manifest.styles.map((src) => `./${src}`),
    ...manifest.scripts.map((src) => `./${src}`),
    ...manifest.assets.map((src) => `./${src}`),
  ];
  const sw = readTemplate("sw.js").replace(
    "{{coreAssets}}",
    () => JSON.stringify(coreAssets, null, 2),
  );

  return { manifest, html, sw };
}

function getCache() {
  if (!cache) {
    cache = buildCache();
    startWatching();
  }
  return cache;
}

/* Best-effort cache invalidation. unref() keeps the watcher from holding the
   process (or the test runner) open. Platforms or filesystems where fs.watch
   is unavailable simply keep the cache until the next restart. */
function startWatching() {
  if (watching) return;
  watching = true;
  for (const dir of [templatesDir, path.dirname(manifestPath)]) {
    try {
      const watcher = fs.watch(dir, { recursive: true }, () => { cache = null; });
      watcher.on("error", () => {});
      watcher.unref();
    } catch {
      /* no watcher here — the cache stays valid until the process restarts */
    }
  }
}

function getManifest() {
  return getCache().manifest;
}

function renderIndex() {
  return getCache().html;
}

function renderServiceWorker() {
  return getCache().sw;
}

module.exports = { getManifest, renderIndex, renderServiceWorker };