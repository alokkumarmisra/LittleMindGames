/* browser-audit.mjs — REAL-BROWSER UI audit (puppeteer-core + headless Chrome).
   Usage: node tests/browser-audit.mjs [--shots] [--mobile]

   Complements tests/prod-audit.mjs (jsdom logic audit) with things jsdom
   cannot see:
     - real layout: zero-size/clipped/overflowing controls, horizontal page
       overflow, elements painted off-screen
     - real rendering: screenshots of every category + sample games
     - real console/pageerror capture across all 180 games

   Writes tests/browser-report.txt; exits 1 if any issue is found. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SHOT_DIR = path.join(ROOT, "tests", "shots");
const REPORT = path.join(__dirname, "browser-report.txt");
const BASE = process.env.BASE_URL || "http://localhost:8000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const out = [];
const issues = []; /* {scope, msg} */
const log = (s) => out.push(s);
const addIssue = (scope, msg) => issues.push({ scope, msg });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--mute-audio", "--autoplay-policy=no-user-gesture-required"],
});

async function newPage(viewport) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errs.push("console.error: " + m.text()); });
  page.on("requestfailed", (r) => {
    const u = r.url();
    if (u.startsWith(BASE)) errs.push("requestfailed: " + u + " " + (r.failure() || {}).errorText);
  });
  return { page, errs };
}

/* Layout probe run inside the page for a given screen element. */
const LAYOUT_PROBE = `(screenId) => {
  const problems = [];
  const scr = document.getElementById(screenId);
  if (!scr || !scr.classList.contains("active")) { problems.push("screen not active"); return problems; }
  const vw = window.innerWidth, vh = window.innerHeight;
  const tol = 2;
  /* horizontal document overflow */
  const de = document.documentElement;
  if (de.scrollWidth > vw + 8) problems.push("page horizontal overflow: scrollWidth " + de.scrollWidth + " > viewport " + vw);
  /* every interactive control on the active screen */
  const controls = [...scr.querySelectorAll("button, [role=button], a, input, select, textarea, canvas")]
    .filter((el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed");
  for (const el of controls) {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) { problems.push("zero-size control: <" + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\\s+/).join(".") : "") + "> " + Math.round(r.width) + "x" + Math.round(r.height)); continue; }
    /* clipped horizontally by the viewport (ignoring vertical scroll) —
       unless the control sits inside an intentionally scrollable strip
       (e.g. the tracing letter rows), where off-view is by design */
    let inScrollable = false;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const ox = getComputedStyle(a).overflowX;
      if ((ox === "auto" || ox === "scroll") && a.scrollWidth > a.clientWidth + 2) { inScrollable = true; break; }
    }
    if (!inScrollable && (r.right < tol || r.left > vw - tol)) problems.push("control off-screen horizontally: <" + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "> left=" + Math.round(r.left) + " right=" + Math.round(r.right) + " vw=" + vw);
    /* text clipped inside its own box */
    if (el.children.length === 0 && el.textContent.trim() && el.scrollWidth > el.clientWidth + 4 && getComputedStyle(el).overflow !== "visible") {
      problems.push("text clipped in control: <" + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "> '" + el.textContent.trim().slice(0, 30) + "' scrollW=" + el.scrollWidth + " clientW=" + el.clientWidth);
    }
  }
  /* visible text nodes rendering undefined/NaN */
  const txt = scr.innerText || "";
  const bad = txt.match(/\\bundefined\\b|\\bNaN\\b|\\[object Object\\]/);
  if (bad) problems.push("bad text on screen: '" + bad[0] + "'");
  return problems;
}`;

async function probe(page, screenId) {
  /* LAYOUT_PROBE is a stringified arrow function; wrap it so puppeteer
     evaluates the call expression rather than the bare function object. */
  const result = await page.evaluate("(" + LAYOUT_PROBE + ")(" + JSON.stringify(screenId) + ")");
  return Array.isArray(result) ? result : [String(result)];
}

async function shot(page, name) {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOT_DIR, name + ".png") });
}

/* ---------------- desktop pass: play every game ---------------- */
{
  const { page, errs } = await newPage({ width: 1280, height: 800 });
  await page.goto(BASE, { waitUntil: "networkidle0", timeout: 30000 });
  await sleep(500);

  const games = await page.evaluate(() => GAMES.map((g) => ({ key: g.key, category: g.category, screen: g.screen, starter: g.starter, title: g.title, emoji: g.emoji })));
  log("games loaded: " + games.length);

  const catScreen = (cat) => (cat === "color" ? "screen-color-cat" : cat === "shapes" ? "screen-shapes-cat" : "screen-" + cat);

  /* welcome + home + categories */
  for (const [id, name] of [["screen-welcome", "welcome"], ["screen-home", "home"]]) {
    await page.evaluate((i) => show(i), id);
    await sleep(400);
    const p = await probe(page, id);
    for (const m of p) addIssue(id, m);
    if (process.argv.includes("--shots")) await shot(page, "desktop-" + name);
  }
  for (const cat of ["numbers", "letters", "color", "shapes", "bigkids", "superstars"]) {
    await page.evaluate((c) => show(c === "color" ? "screen-color-cat" : c === "shapes" ? "screen-shapes-cat" : "screen-" + c), cat);
    await sleep(400);
    const sid = catScreen(cat);
    const p = await probe(page, sid);
    for (const m of p) addIssue(sid, m);
    if (process.argv.includes("--shots")) await shot(page, "desktop-cat-" + cat);
  }

  /* every game: enter via category card, probe, click buttons, probe again */
  let done = 0;
  for (const g of games) {
    const scope = g.key;
    const errMark = errs.length;
    try {
      await page.evaluate((c) => show(c), catScreen(g.category));
      await sleep(120);
      const clicked = await page.evaluate((k) => {
        const card = document.querySelector('.game-card[data-progress-for="' + k + '"]');
        if (!card) return false;
        card.click();
        return true;
      }, g.key);
      if (!clicked) { addIssue(scope, "card missing on category screen"); continue; }
      await sleep(450);
      let active = await page.evaluate((s) => { const el = document.getElementById(s); return !!el && el.classList.contains("active"); }, g.screen);
      if (!active) addIssue(scope, "card click did not activate #" + g.screen);
      else {
        for (const m of await probe(page, g.screen)) addIssue(scope, m);
        /* click up to 8 in-screen buttons, probing after each */
        for (let k = 0; k < 8; k++) {
          const still = await page.evaluate((s) => document.getElementById(s).classList.contains("active"), g.screen);
          if (!still) break;
          const ok = await page.evaluate((s) => {
            const scr = document.getElementById(s);
            const btns = [...scr.querySelectorAll("button")].filter((b) => !b.closest(".topbar") && b.id !== "music-btn" && !b.closest(".sw-update-btn") && !b.closest(".footer-chips") && b.offsetParent !== null);
            if (!btns.length) return false;
            btns[0].click();
            return true;
          }, g.screen);
          if (!ok) break;
          await sleep(250);
          for (const m of await probe(page, g.screen)) addIssue(scope, m);
        }
        await sleep(900); /* let win screens / timers settle */
        const win = await page.evaluate(() => { const w = document.getElementById("screen-win"); return w && w.classList.contains("active"); });
        if (win) for (const m of await probe(page, "screen-win")) addIssue(scope, m);
      }
    } catch (e) {
      addIssue(scope, "THREW: " + e.message);
    }
    const newErrs = errs.slice(errMark);
    for (const e of newErrs.slice(0, 3)) addIssue(scope, e.slice(0, 250));
    done++;
    if (done % 30 === 0) log("played " + done + "/" + games.length + " games, " + issues.length + " issues");
  }
  log("desktop pass complete: " + done + " games");
  await page.close();
}

/* ---------------- mobile pass: screenshots + layout at 390x844 ---------------- */
if (process.argv.includes("--shots")) {
  const { page, errs } = await newPage({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(BASE, { waitUntil: "networkidle0", timeout: 30000 });
  await sleep(500);
  await shot(page, "mobile-welcome");
  await page.evaluate(() => show("screen-home")); await sleep(400);
  for (const m of await probe(page, "screen-home")) addIssue("mobile-screen-home", m);
  await shot(page, "mobile-home");
  for (const cat of ["numbers", "letters", "color", "shapes", "bigkids", "superstars"]) {
    const sid = cat === "color" ? "screen-color-cat" : cat === "shapes" ? "screen-shapes-cat" : "screen-" + cat;
    await page.evaluate((c) => show(c), sid); await sleep(400);
    for (const m of await probe(page, sid)) addIssue("mobile-" + sid, m);
    await shot(page, "mobile-cat-" + cat);
  }
  /* sample games: first 2 of each category */
  const samples = await page.evaluate(() => {
    const seen = {};
    const res = [];
    for (const g of GAMES) { seen[g.category] = (seen[g.category] || 0) + 1; if (seen[g.category] <= 2) res.push({ key: g.key, category: g.category, screen: g.screen }); }
    return res;
  });
  for (const g of samples) {
    const sid = g.category === "color" ? "screen-color-cat" : g.category === "shapes" ? "screen-shapes-cat" : "screen-" + g.category;
    await page.evaluate((c) => show(c), sid); await sleep(200);
    await page.evaluate((k) => { const card = document.querySelector('.game-card[data-progress-for="' + k + '"]'); if (card) card.click(); }, g.key);
    await sleep(600);
    for (const m of await probe(page, g.screen)) addIssue("mobile-" + g.key, m);
    await shot(page, "mobile-game-" + g.key);
    await page.evaluate(() => goBack()); await sleep(300);
    /* mid-game exit confirmation (backlog fix): goBack from a game screen
       now asks first — pick "Leave game" so the sampling tour continues. */
    await page.evaluate(() => { const b = document.querySelector("#exit-confirm .exit-leave"); if (b) b.click(); });
    await sleep(150);
  }
  for (const e of errs.slice(0, 10)) addIssue("mobile-page", e.slice(0, 250));
  await page.close();
  log("mobile pass complete");
}

await browser.close();

/* ---------------- report ---------------- */
log("");
log("=== ISSUES: " + issues.length + " ===");
for (const i of issues) log("  [" + i.scope + "] " + i.msg);
log("RESULT: " + (issues.length === 0 ? "CLEAN" : "ISSUES FOUND"));
fs.writeFileSync(REPORT, out.join("\n"));
console.log(out.slice(-60).join("\n"));
process.exitCode = issues.length === 0 ? 0 : 1;