"use strict";

/* Shared response helper: one place decides how every buffered HTTP response
   is written (status, content type, length, cache policy, HEAD support).
   Static file responses stream instead — see static.js. */

function send(req, res, status, body, contentType) {
  const payload = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.statusCode = status;
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Length", payload.length);
  res.setHeader("Cache-Control", "no-store");
  res.end(req.method === "HEAD" ? undefined : payload);
}

module.exports = { send };