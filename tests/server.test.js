"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../server/app");

test("Node server renders the app and serves modular routes", async (t) => {
  const server = createApp();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type"), /text\/html/);
  const html = await home.text();
  assert.match(html, /id="screen-welcome"/);
  assert.match(html, /src="js\/features\/core\.js"/);
  assert.doesNotMatch(html, /\{\{(?:styles|screens|scripts)\}\}/);
  /* Google Tag Manager is CONSENT-GATED (backlog fix): the shell must NOT
     carry a static container tag anymore (it tracked minors with no gate).
     The dataLayer stub stays, and analytics.js injects the container only
     after a grown-up opts in. */
  assert.doesNotMatch(html, /googletagmanager\.com\/gtm\.js/);
  assert.match(html, /window\.dataLayer/);
  const analytics = await (await fetch(`${base}/js/features/analytics.js`)).text();
  assert.match(analytics, /GTM-W3QBHLXG/);
  assert.match(analytics, /function injectGtmContainer/);

  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", app: "Little Mind Games" });

  const css = await fetch(`${base}/styles/base/01-base.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get("content-type"), /text\/css/);

  const sw = await fetch(`${base}/sw.js`);
  assert.equal(sw.status, 200);
  /* version-agnostic: any littlemindgames-modular-vN cache name is fine */
  assert.match(await sw.text(), /littlemindgames-modular-v\d+/);

  const head = await fetch(`${base}/manifest.json`, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");

  const missing = await fetch(`${base}/does-not-exist`);
  assert.equal(missing.status, 404);
});
