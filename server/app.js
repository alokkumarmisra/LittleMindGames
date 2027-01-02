"use strict";

const http = require("node:http");
const { publicDir } = require("./config");
const { renderIndex, renderServiceWorker } = require("./render");
const { serveStatic } = require("./static");
const { send } = require("./response");

const HTML = "text/html; charset=utf-8";
const TEXT = "text/plain; charset=utf-8";

/* Exact-match routes, tried before the static-file fallback. Adding an API
   or dynamic route is adding an entry here — createApp() never changes. */
const routes = [
  {
    path: "/api/health",
    handler(req, res) {
      send(req, res, 200, JSON.stringify({ status: "ok", app: "Little Mind Games" }), "application/json; charset=utf-8");
    },
  },
  {
    path: "/",
    handler(req, res) {
      send(req, res, 200, renderIndex(), HTML);
    },
  },
  {
    path: "/index.html",
    handler(req, res) {
      send(req, res, 200, renderIndex(), HTML);
    },
  },
  {
    path: "/sw.js",
    handler(req, res) {
      send(req, res, 200, renderServiceWorker(), "text/javascript; charset=utf-8");
    },
  },
];

function createApp() {
  return http.createServer(async (req, res) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.setHeader("Allow", "GET, HEAD");
        send(req, res, 405, "Method not allowed\n", TEXT);
        return;
      }

      const pathname = new URL(req.url, "http://localhost").pathname;
      const route = routes.find((r) => r.path === pathname);
      if (route) {
        route.handler(req, res);
        return;
      }

      const served = await serveStatic(req, res, pathname, publicDir);
      if (!served) send(req, res, 404, "Not found\n", TEXT);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) {
        send(req, res, 500, "Internal server error\n", TEXT);
      } else {
        res.end();
      }
    }
  });
}

module.exports = { createApp };