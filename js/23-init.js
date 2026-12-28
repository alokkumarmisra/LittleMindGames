/* 23-init.js — Boot: restore progress, sync toggles, history, PWA install prompt. Load order matters: classic (non-module) scripts share one global scope. */
/* ============================================================
   INIT: restore saved progress, sync toggles, enable offline PWA
   ============================================================ */
loadProgress();
syncSoundBtns();
syncMusicBtns();
initHistory();
updateMyClassBanner();
updateDailyBanner();
updateStars();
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
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* offline caching is optional — games still work normally */
    });
  });
}

