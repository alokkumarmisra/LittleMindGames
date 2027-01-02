/* 23-init.js — Boot: restore progress, sync toggles, history, PWA install prompt. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   INIT: restore saved progress, sync toggles, enable offline PWA
   ============================================================ */
loadProgress();
/* Consent-gated analytics: inject the GTM container only if a grown-up
   already opted in on this device (defined by analytics.js; silent otherwise,
   and silent when the GTM stub was stripped, e.g. in tests). */
if (typeof injectGtmContainer === "function") injectGtmContainer();
syncSoundBtns();
syncMusicBtns();
initHistory();
updateMyClassBanner();
updateDailyBanner();
updateStars();
/* Welcome-screen game count: the registry is the source of truth, so the pill
   never goes stale when games are added or removed. Same for every
   .js-games-count span (welcome pill, class-picker skip link, More footer). */
document.querySelectorAll(".js-games-count").forEach((el) => { el.textContent = String(GAMES.length); });
const musicBtn = $("music-btn");
if (musicBtn) {
  musicBtn.textContent = musicOn ? "🎵" : "🔕";
  musicBtn.classList.toggle("off", !musicOn);
  musicBtn.setAttribute("aria-pressed", musicOn ? "true" : "false");
  musicBtn.setAttribute("aria-label", "Toggle background music");
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  } else if (!document.hidden) {
    /* The app may have been left open across midnight — refresh the daily
       banner/streak so it doesn't keep showing yesterday's "X/3 done". */
    updateDailyBanner();
  }
});


/* ============================================================
   APP INSTALL (PWA) ? Android / iOS download buttons
   ============================================================ */
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  showInstallNote("✅ App installed! You can open it from your home screen.");
});

function isStandaloneApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function showInstallNote(msg) {
  const el = document.getElementById("install-note");
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("show", !!msg);
}

async function installForAndroid() {
  if (isStandaloneApp()) {
    showInstallNote("✅ This app is already installed on your device.");
    return;
  }
  if (deferredInstallPrompt) {
    const promptEvent = deferredInstallPrompt;
    try {
      // prompt() returns a promise that rejects (NotAllowedError) when called
      // without a user gesture or if the prompt was already used — fall back
      // to manual instructions. It can also stay pending forever when the
      // browser suppresses the dialog (webviews, headless), and userChoice
      // never settles if prompt() fails, so bound both: never hang silently.
      const prompted = await Promise.race([
        promptEvent.prompt().then(() => true, () => false),
        new Promise((resolve) => setTimeout(() => resolve(false), 2000)),
      ]);
      if (!prompted) {
        showInstallNote("To install: open browser menu (⋮) and tap \"Install app\" or \"Add to Home screen\".");
        return;
      }
      const choice = await Promise.race([
        promptEvent.userChoice,
        new Promise((resolve) => setTimeout(() => resolve({ outcome: "timeout" }), 10000)),
      ]);
      if (choice && choice.outcome === "accepted") {
        showInstallNote("✅ Installing... Find Little Mind Games on your home screen.");
      } else if (choice && choice.outcome === "dismissed") {
        showInstallNote("No worries! You can install anytime from the browser menu (⋮) → \"Install app\".");
      } else {
        showInstallNote("To install: open browser menu (⋮) and tap \"Install app\" or \"Add to Home screen\".");
      }
    } catch (e) {
      showInstallNote("To install: open browser menu (⋮) and tap \"Install app\" or \"Add to Home screen\".");
    } finally {
      deferredInstallPrompt = null;
    }
    return;
  }
  showInstallNote("To download/install on Android:\n1. Open this page in Chrome.\n2. Tap the menu (⋮) at top-right.\n3. Tap \"Install app\" or \"Add to Home screen\".\n4. Confirm to install.");
}

function installForIOS() {
  if (isStandaloneApp()) {
    showInstallNote("✅ This app is already installed on your device.");
    return;
  }
  const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isiOS) {
    showInstallNote("To download/install on iPhone/iPad:\n1. Open this page in Safari.\n2. Tap the Share button (⬆️).\n3. Scroll down and tap \"Add to Home Screen\".\n4. Tap \"Add\".");
  } else {
    showInstallNote("To install on iPhone/iPad:\n1. Open this page in Safari on your iPhone/iPad.\n2. Tap Share (⬆️).\n3. Tap \"Add to Home Screen\".\n4. Tap \"Add\".\n\nOn Android, use the Android button instead.");
  }
}
/* ============================================================
   SERVICE-WORKER UPDATES: prompt before activating a new build.
   The worker no longer skipWaits on install, so a new deployment
   waits until the user taps "Update now" in the banner below.
   ============================================================ */
let swWaitingWorker = null;
let swUpdateAccepted = false;

function showSwUpdateBanner() {
  const el = document.getElementById("sw-update-banner");
  if (el) el.hidden = false;
}
function dismissSwUpdate() {
  const el = document.getElementById("sw-update-banner");
  if (el) el.hidden = true;
}
function applySwUpdate() {
  if (!swWaitingWorker) { dismissSwUpdate(); return; }
  if (swWaitingWorker.state !== "installed") {
    /* The worker already moved past "installed" — e.g. another tab applied
       the update and this page was taken over by the new build (or it is
       mid-activation). Posting SKIP_WAITING now would be a no-op with no
       controllerchange to reload on, leaving a dead banner. Just dismiss. */
    dismissSwUpdate();
    return;
  }
  swUpdateAccepted = true; /* controllerchange below reloads only after this */
  dismissSwUpdate();
  swWaitingWorker.postMessage({ type: "SKIP_WAITING" });
}

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swUpdateAccepted) location.reload();
  });
  window.addEventListener("load", () => {
    /* updateViaCache "none": the update check must ALWAYS fetch sw.js from
       the network. Dev servers (python -m http.server) send no Cache-Control,
       so Chrome's heuristic HTTP cache can hold a stale sw.js as "fresh" —
       the byte-diff then never runs, no update is ever offered, and the page
       keeps serving the old build indefinitely. */
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((reg) => {
      const offerUpdate = (worker) => {
        if (worker && navigator.serviceWorker.controller) {
          swWaitingWorker = worker;
          showSwUpdateBanner();
        }
      };
      /* An update may already be waiting from a previous session. */
      offerUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener("statechange", () => {
          if (nw.state === "installed") offerUpdate(nw);
        });
      });
      /* Re-check whenever the app returns to the foreground and
         periodically while it stays open, so a new deployment is
         offered without waiting for a manual refresh. */
      reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
      setInterval(() => { if (!document.hidden) reg.update().catch(() => {}); }, 60000);
    }).catch(() => {
      /* offline caching is optional — games still work normally */
    });
  });
}

