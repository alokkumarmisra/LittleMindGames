"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { templatesDir, manifestPath } = require("./config");

function getManifest() {
  return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
}

function readTemplate(name) {
  return fs.readFileSync(path.join(templatesDir, name), "utf8");
}

function renderIndex() {
  const manifest = getManifest();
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
  return html;
}

function renderServiceWorker() {
  const manifest = getManifest();
  const coreAssets = [
    "./",
    "./index.html",
    ...manifest.styles.map((src) => `./${src}`),
    ...manifest.scripts.map((src) => `./${src}`),
    ...manifest.assets.map((src) => `./${src}`),
  ];
  return readTemplate("sw.js").replace(
    "{{coreAssets}}",
    () => JSON.stringify(coreAssets, null, 2),
  );
}

module.exports = { getManifest, renderIndex, renderServiceWorker };
