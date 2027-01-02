/* 04-voice.js — Speech synthesis (kids voice selection and speak()). Load order matters: classic (non-module) scripts share one global scope. */
/* ---------------- voice (speech synthesis) ----------------
   Kids' voice: pick a young-sounding (female) voice when the device
   offers one, and pitch it up so it sounds childlike, not adult. */
const FEMALE_VOICE_HINTS = ["female", "samantha", "zira", "aria", "jenny", "karen", "moira", "tessa", "veena", "fiona", "susan", "allison", "ava", "serena", "lekha", "swara"];
const MALE_VOICE_HINTS = ["male", "david", "daniel", "george", "alex", "fred", "james", "mark", "matthew", "paul", "ryan"];

function scoreVoice(v, lang) {
  let score = 0;
  const name = (v.name || "").toLowerCase();
  const vLang = (v.lang || "").toLowerCase();
  if (vLang === lang.toLowerCase()) score += 10;
  else if (vLang.startsWith(lang.slice(0, 2))) score += 4;
  if (FEMALE_VOICE_HINTS.some(h => name.includes(h))) score += 6;
  if (MALE_VOICE_HINTS.some(h => name.includes(h))) score -= 10;
  if (name.includes("google")) score += 2;
  if (v.localService) score += 1;
  if (v.default) score += 1;
  return score;
}
function kidVoiceFor(lang) {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return voices
    .filter(v => (v.lang || "").toLowerCase().startsWith(lang.slice(0, 2)))
    .sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0] || null;
}

function speak(text, rate = 0.95, lang = "en-US") {
  if (!soundOn || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = kidVoiceFor(lang);
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = 1.7; /* child-like */
    u.volume = volumeLevel; /* master volume (grown-ups panel) */
    u.lang = lang;
    window.speechSynthesis.speak(u);
  } catch (e) { /* voice not available — game still works */ }
}

function syncSoundBtns() {
  /* swap only the icon span — the "Sound" label must stay visible */
  document.querySelectorAll(".sound-btn").forEach(b => {
    const ic = b.querySelector(".nav-ic");
    if (ic) ic.textContent = soundOn ? "🔊" : "🔇";
    b.classList.toggle("off", !soundOn);
    b.setAttribute("aria-pressed", soundOn ? "true" : "false");
  });
}

function toggleSound() {
  soundOn = !soundOn;
  if (!soundOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
  syncSoundBtns();
  if (soundOn) { ensureAudio(); sndPop(); }
  saveProgress();
}

