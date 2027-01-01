"use strict";

const path = require("node:path");

const root = path.resolve(__dirname, "..");

module.exports = Object.freeze({
  root,
  publicDir: path.join(root, "public"),
  templatesDir: path.join(root, "templates"),
  manifestPath: path.join(root, "config", "app-manifest.json"),
});
