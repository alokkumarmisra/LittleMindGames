"use strict";
/* analytics.js — Google Tag Manager dataLayer tracking for the single-page app.
   Load AFTER navigation.js, effects.js and daily-adventure.js (it wraps show,
   addStar and winGame) and BEFORE bootstrap.js (so the very first show() is
   already tracked).

   The GTM container is CONSENT-GATED (backlog fix: the old static tag in
   app-shell.html tracked minors with no gate). analytics.js now injects it
   only after a grown-up opts in under "For Grown-Ups" (analyticsConsent in
   localStorage); until then push() is a no-op — no analytics data leaves the
   device. The dataLayer stub stays in app-shell.html: it is harmless offline
   and lets events queue from the moment consent exists.
   Because every "page" here is a div that show() swaps in place, the browser
   never navigates and GTM sees no page views on its own — this module pushes
   one event per view/game action so the GTM/GA4 container gets complete
   tracking:

     page_view    every screen the child lands on (screen id/title, game,
                  category, page_location hash)
     screen_exit  the screen they left + exact ms_on_screen (stay time)
     game_start   a game screen became active (game key/title/category)
     game_win     a game was completed (ms_in_game, total stars)
     star_earned  one star awarded (game key, running total)
     page_hide    tab/app backgrounded or closed (stay time so far)

   No personal data is ever sent — screen ids, game keys and durations only.
   If the GTM snippet is missing (dataLayer undefined) this module stays
   completely silent, so the app never breaks because of analytics. */
/* No-op stub — replaced inside the IIFE below when GTM is present, so
   ARCADE_SHELL.awardHub can always call window.trackArcadeWin (the six arcade
   games finish on their own win cards, so winGame — and with it the game_win
   event — never fires for them). */
window.trackArcadeWin = function () {};

(function () {
  if (typeof window.dataLayer === "undefined") return;

  function push(obj) {
    /* OPT-IN: usage data flows only after a grown-up enabled it in the
       For Grown-Ups panel. Everything else stays on the device. */
    if (typeof analyticsConsent === "undefined" || analyticsConsent !== true) return;
    try { window.dataLayer.push(obj); } catch (e) { /* never break the app */ }
  }

  /* The GTM container tag, injected only with consent (bootstrap calls this
     after loadProgress; the consent toggle calls it again when switched on). */
  const GTM_ID = "GTM-W3QBHLXG";
  function injectGtmContainer() {
    if (typeof analyticsConsent === "undefined" || analyticsConsent !== true) return;
    if (window.__gtmLoaded) return;
    window.__gtmLoaded = true;
    try {
      window.dataLayer.push(["js", new Date()]);
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
      document.head.appendChild(s);
    } catch (e) { /* never break the app */ }
  }
  window.injectGtmContainer = injectGtmContainer;

  const now = () => (window.performance && performance.now) ? performance.now() : Date.now();

  /* ---------- game identity ---------- */
  /* mode -> game entry (quiz games share screen-quiz) and
     dedicated screen id -> game entry. Built from the GAMES catalog. */
  const MODE_GAME = {};
  const SCREEN_GAME = {};
  if (typeof GAMES !== "undefined") {
    for (const g of GAMES) {
      MODE_GAME[g.mode] = g;
      if (g.screen !== "screen-quiz") SCREEN_GAME[g.screen] = g;
    }
  }

  /* Friendly titles for the non-game screens (games take .game-name). */
  const SCREEN_TITLES = {
    "screen-welcome": "Welcome",
    "screen-home": "All Games — Categories",
    "screen-class": "My Class",
    "screen-subject": "Subjects",
    "screen-path": "Skill Path",
    "screen-daily": "Daily Adventure",
    "screen-more": "More & Settings",
    "screen-grownups": "For Grown-Ups",
    "screen-more-games": "Game Zone",
    "screen-win": "Victory",
    "screen-cert": "Certificate",
  };

  function screenTitle(el, id) {
    if (!el) return SCREEN_TITLES[id] || id;
    const name = el.querySelector(".game-name");
    if (name && name.textContent.trim()) return name.textContent.trim();
    const cat = el.querySelector(".cat-title");
    if (cat && cat.textContent.trim()) return cat.textContent.trim();
    return SCREEN_TITLES[id] || id;
  }

  /* Describe whatever game (if any) the given screen id represents. */
  function gameFor(id) {
    if (id === "screen-quiz") return (typeof mode !== "undefined" && MODE_GAME[mode]) || null;
    return SCREEN_GAME[id] || null;
  }

  function pageLocation(id) {
    try {
      if (typeof viewHash === "function") {
        return location.origin + location.pathname + viewHash(id);
      }
    } catch (e) { /* file:// etc. */ }
    return location.href;
  }

  /* ---------- stay-time state ---------- */
  let curScreen = null;      /* id of the screen currently shown */
  let curGame = null;        /* game entry for curScreen (or null) */
  let since = 0;             /* performance.now() when the visible stretch started */
  let accum = 0;             /* accumulated visible ms on curScreen */
  let lastViewKey = null;    /* screen|game change detection */

  function elapsed() {
    return accum + (since ? now() - since : 0);
  }
  function pauseClock() {
    if (since) { accum += now() - since; since = 0; }
    return accum;
  }
  function resumeClock() {
    if (!since) since = now();
  }

  function viewKey(id, game) {
    return id + "|" + (game ? game.key : "");
  }

  function describe(id) {
    const el = document.getElementById(id);
    const isGame = !!(el && el.classList.contains("game"));
    const game = isGame ? gameFor(id) : null;
    return {
      id,
      el,
      isGame,
      game,
      title: screenTitle(el, id),
    };
  }

  /* ---------- track one arrival on a screen ---------- */
  function trackArrival(d) {
    const key = viewKey(d.id, d.game);
    const changed = key !== lastViewKey;
    lastViewKey = key;
    const base = {
      screen_id: d.id,
      screen_title: d.title,
      page_location: pageLocation(d.id),
      is_game: d.isGame,
      game_key: d.game ? d.game.key : "",
      game_title: d.game ? d.game.title : "",
      category: d.game ? d.game.category : "",
    };
    if (d.game) {
      base.serial = d.game.serial;
    }
    push(Object.assign({ event: "page_view" }, base));
    if (d.isGame && d.game && changed) {
      push(Object.assign({ event: "game_start" }, base));
    }
  }

  /* ---------- wrap show(): screen_exit + page_view + game_start ---------- */
  const _show = window.show;
  if (typeof _show === "function") {
    window.show = function (id, opts) {
      /* Leaving the current screen? Report its stay time first. */
      if (curScreen && curScreen !== id) {
        const ms = Math.round(pauseClock());
        const out = describe(curScreen);
        push({
          event: "screen_exit",
          screen_id: out.id,
          screen_title: out.title,
          is_game: out.isGame,
          game_key: out.game ? out.game.key : "",
          game_title: out.game ? out.game.title : "",
          category: out.game ? out.game.category : "",
          ms_on_screen: ms,
          seconds_on_screen: Math.round(ms / 100) / 10,
        });
      }
      const res = _show.apply(this, arguments);
      /* Restart the stay-time clock for the (possibly new) screen. */
      if (curScreen !== id) {
        accum = 0;
        since = now();
        curScreen = id;
        curGame = gameFor(id);
      } else {
        resumeClock();
      }
      const d = describe(id);
      curGame = d.game;
      trackArrival(d);
      return res;
    };
  }

  /* ---------- wrap winGame(): game_win ---------- */
  const _winGame = window.winGame;
  if (typeof _winGame === "function") {
    window.winGame = function (title, sub) {
      const g = curGame;
      if (g) {
        push({
          event: "game_win",
          game_key: g.key,
          game_title: g.title,
          category: g.category,
          screen_id: curScreen,
          ms_in_game: curScreen && SCREEN_GAME[curScreen] || curScreen === "screen-quiz"
            ? Math.round(elapsedSinceGameStart()) : 0,
          stars_total: typeof stars === "number" ? stars : 0,
          win_title: title || "",
        });
      }
      gameStartAt = 0;
      return _winGame.apply(this, arguments);
    };
  }

  /* Time inside the current game session (reset on each game_start). */
  let gameStartAt = 0;
  function elapsedSinceGameStart() {
    return gameStartAt ? now() - gameStartAt : 0;
  }

  /* ---------- game_win for the six arcade games ----------
     They complete runs on their own win cards instead of the hub win screen,
     so the winGame wrap above never sees them. ARCADE_SHELL.awardHub calls
     this once per completed run with the registry entry. */
  window.trackArcadeWin = function (g) {
    if (!g) return;
    push({
      event: "game_win",
      game_key: g.key,
      game_title: g.title,
      category: g.category,
      screen_id: curScreen,
      ms_in_game: Math.round(elapsedSinceGameStart()),
      stars_total: typeof stars === "number" ? stars : 0,
    });
  };

  /* ---------- wrap addStar(): star_earned ---------- */
  const _addStar = window.addStar;
  if (typeof _addStar === "function") {
    window.addStar = function (e) {
      const res = _addStar.apply(this, arguments);
      const g = curGame;
      push({
        event: "star_earned",
        game_key: g ? g.key : (curScreen || ""),
        game_title: g ? g.title : "",
        category: g ? g.category : "",
        screen_id: curScreen || "",
        stars_total: typeof stars === "number" ? stars : 0,
      });
      return res;
    };
  }

  /* ---------- stay-time flush when the tab/app is backgrounded ---------- */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (curScreen) {
        const ms = Math.round(pauseClock());
        const out = describe(curScreen);
        push({
          event: "page_hide",
          screen_id: out.id,
          screen_title: out.title,
          is_game: out.isGame,
          game_key: out.game ? out.game.key : "",
          game_title: out.game ? out.game.title : "",
          category: out.game ? out.game.category : "",
          ms_on_screen: ms,
        });
      }
    } else {
      resumeClock();
      gameStartAt = now(); /* a fresh visible stretch — keep game time honest */
    }
  });
  window.addEventListener("pagehide", () => {
    if (curScreen) {
      const ms = Math.round(pauseClock());
      push({
        event: "page_hide",
        screen_id: curScreen,
        ms_on_screen: ms,
      });
    }
  });

  /* Mark the start of the current game whenever game_start fires, so
     game_win can report ms_in_game. Done by watching our own pushes:
     simplest is to set it in trackArrival when a game screen is entered. */
  const _trackArrival = trackArrival;
  trackArrival = function (d) {
    if (d.isGame && d.game) gameStartAt = now();
    return _trackArrival(d);
  };
})();