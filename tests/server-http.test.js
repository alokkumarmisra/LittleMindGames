"use strict";

/* server-http.test.js — HTTP-layer behavior of the Node server: cache
   policies per route class, ETag/304 conditional requests, streamed bodies,
   and HEAD handling. */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createApp } = require("../server/app");
const { publicDir } = require("../server/config");

async function withServer(run) {
  const server = createApp();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}

test("dynamic routes are no-store; static assets are revalidatable", async () => {
  await withServer(async (base) => {
    for (const url of ["/", "/index.html", "/sw.js", "/api/health"]) {
      const res = await fetch(base + url);
      assert.equal(res.headers.get("cache-control"), "no-store", url + " must be no-store");
      await res.text();
    }
    const css = await fetch(base + "/styles/base/01-base.css");
    assert.equal(css.status, 200);
    assert.match(css.headers.get("cache-control"), /public/);
    assert.match(css.headers.get("cache-control"), /max-age=\d+/);
    assert.ok(css.headers.get("etag"), "static assets must carry an ETag");
    assert.ok(css.headers.get("last-modified"), "static assets must carry Last-Modified");
    await css.text();
  });
});

test("static assets answer conditional requests with 304", async () => {
  await withServer(async (base) => {
    const url = base + "/js/features/core.js";
    const first = await fetch(url);
    assert.equal(first.status, 200);
    const etag = first.headers.get("etag");
    assert.ok(etag);
    await first.arrayBuffer();

    const revalidated = await fetch(url, { headers: { "If-None-Match": etag } });
    assert.equal(revalidated.status, 304);
    assert.equal(revalidated.headers.get("etag"), etag);
    assert.equal(await revalidated.text(), "");

    /* A weak-validator form of the same ETag must also match (RFC 9110). */
    const weak = await fetch(url, { headers: { "If-None-Match": "W/" + etag } });
    assert.equal(weak.status, 304);
    await weak.arrayBuffer();

    /* A stale validator must get the full body again. */
    const stale = await fetch(url, { headers: { "If-None-Match": '"stale-validator"' } });
    assert.equal(stale.status, 200);
    assert.ok((await stale.text()).length > 0);
  });
});

test("streamed responses transfer the exact file bytes", async () => {
  await withServer(async (base) => {
    const name = "js/games/registry/base.js";
    const res = await fetch(base + "/" + name);
    assert.equal(res.status, 200);
    const body = await res.text();
    const file = fs.readFileSync(path.join(publicDir, name), "utf8");
    assert.equal(body, file);
    assert.equal(Number(res.headers.get("content-length")), Buffer.byteLength(file));
  });
});

test("HEAD on a static asset sends validators but no body", async () => {
  await withServer(async (base) => {
    const res = await fetch(base + "/manifest.json", { method: "HEAD" });
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("etag"));
    assert.ok(res.headers.get("last-modified"));
    assert.equal(await res.text(), "");
  });
});

test("route table keeps method and path guards intact", async () => {
  await withServer(async (base) => {
    const post = await fetch(base + "/api/health", { method: "POST" });
    assert.equal(post.status, 405);
    assert.equal(post.headers.get("allow"), "GET, HEAD");
    await post.text();

    const missing = await fetch(base + "/does-not-exist");
    assert.equal(missing.status, 404);
    await missing.text();

    /* Query strings and trailing index.html still resolve to the shell. */
    const withQuery = await fetch(base + "/?v=2");
    assert.equal(withQuery.status, 200);
    assert.match(await withQuery.text(), /id="screen-welcome"/);
  });
});