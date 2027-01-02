"use strict";

const fs = require("node:fs");
const path = require("node:path");

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

/* Assets are not content-hashed, so they stay revalidatable instead of
   immutable: fresh for 5 minutes, then a conditional request that usually
   answers 304. (Service-worker-controlled pages bypass the HTTP cache
   entirely — every SW fetch uses cache:"reload" — so this policy only
   affects first loads and non-SW contexts.) */
const STATIC_CACHE_CONTROL = "public, max-age=300";

function etagFor(stat) {
  return `"${stat.size}-${Math.round(stat.mtimeMs)}"`;
}

/* RFC 9110 If-None-Match: "*", a comma-separated list, optional W/ prefix. */
function etagMatches(headerValue, etag) {
  if (!headerValue) return false;
  if (headerValue.trim() === "*") return true;
  return headerValue.split(",").some((candidate) =>
    candidate.trim().replace(/^W\//, "") === etag);
}

async function serveStatic(req, res, pathname, publicDir) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return false;
  }

  const relativePath = decodedPath.replace(/^\/+/, "");
  if (!relativePath) return false;

  const publicRoot = path.resolve(publicDir);
  const filePath = path.resolve(publicRoot, relativePath);
  if (!filePath.startsWith(publicRoot + path.sep)) return false;

  let stat;
  try {
    stat = await fs.promises.stat(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;

  const etag = etagFor(stat);
  const lastModified = stat.mtime.toUTCString();

  /* Conditional request: the client's cached copy is still current. */
  if (etagMatches(req.headers["if-none-match"], etag)) {
    res.statusCode = 304;
    res.setHeader("ETag", etag);
    res.setHeader("Cache-Control", STATIC_CACHE_CONTROL);
    res.setHeader("Last-Modified", lastModified);
    res.end(); /* Node sends no body (and no length headers) for 304 */
    return true;
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream");
  res.setHeader("Cache-Control", STATIC_CACHE_CONTROL);
  res.setHeader("ETag", etag);
  res.setHeader("Last-Modified", lastModified);
  res.setHeader("Content-Length", stat.size);

  if (req.method === "HEAD") {
    res.end();
    return true;
  }

  /* Stream the file instead of buffering it all in memory. */
  res.on("error", () => {}); /* client aborts are routine; never crash on them */
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
  return true;
}

module.exports = { serveStatic };