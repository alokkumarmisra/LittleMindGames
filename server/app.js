"use strict";

const http = require("node:http");
const { publicDir } = require("./config");
const { renderIndex, renderServiceWorker } = require("./render");
const { serveStatic } = require("./static");

function send(req, res, status, body, contentType) {
  const payload = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.statusCode = status;
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Length", payload.length);
  res.setHeader("Cache-Control", "no-store");
  res.end(req.method === "HEAD" ? undefined : payload);
}

function createApp() {
  return http.createServer(async (req, res) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.setHeader("Allow", "GET, HEAD");
        send(req, res, 405, "Method not allowed\n", "text/plain; charset=utf-8");
        return;
      }

      const pathname = new URL(req.url, "http://localhost").pathname;

      if (pathname === "/api/health") {
        send(req, res, 200, JSON.stringify({ status: "ok", app: "Little Mind Games" }), "application/json; charset=utf-8");
        return;
      }

      if (pathname === "/" || pathname === "/index.html") {
        send(req, res, 200, renderIndex(), "text/html; charset=utf-8");
        return;
      }

      if (pathname === "/sw.js") {
        send(req, res, 200, renderServiceWorker(), "text/javascript; charset=utf-8");
        return;
      }

      const served = await serveStatic(req, res, pathname, publicDir);
      if (!served) send(req, res, 404, "Not found\n", "text/plain; charset=utf-8");
    } catch (error) {
      console.error(error);
      if (!res.headersSent) {
        send(req, res, 500, "Internal server error\n", "text/plain; charset=utf-8");
      } else {
        res.end();
      }
    }
  });
}

module.exports = { createApp };
