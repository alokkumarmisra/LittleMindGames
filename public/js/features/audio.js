/* 03-audio.js — Web Audio sound effects and generated background music. Load order matters: classic (non-module) scripts share one global scope. */
/* ---------------- sound effects (Web Audio, no files) ---------------- */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    const p = audioCtx.resume();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }
}

function tone(freq, start, dur, type = "sine", vol = 0.25) {
  if (!audioCtx || !soundOn || volumeLevel <= 0) return;
  const t0 = audioCtx.currentTime + start;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol * volumeLevel, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function sndPop()     { tone(600, 0, 0.09, "triangle", 0.2); }
function sndYay()     { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.25)); }
function sndBoop()    { tone(180, 0, 0.25, "sawtooth", 0.12); tone(140, 0.05, 0.2, "sawtooth", 0.1); }
function sndStep(n)   { tone(330 + n * 55, 0, 0.15, "triangle", 0.25); }
function sndFlip()    { tone(500, 0, 0.07, "triangle", 0.18); tone(700, 0.05, 0.07, "triangle", 0.15); }
function sndMatch()   { [660, 880].forEach((f, i) => tone(f, i * 0.1, 0.18, "triangle", 0.25)); }
function sndFanfare() {
  [523, 523, 523, 659, 784, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.25, "triangle", 0.28));
}

/* ---------------- background music (generated, no files) ----------------
   Slow, gentle looping music per game type. Kept at low volume so the
   game sound effects (sndPop/sndYay/sndStep...) always stay on top. */
let musicTimer = null;     // lookahead scheduler interval
let musicGain = null;      // dedicated bus so music never ducks the effects
let musicTrackGain = null; // per-track bus — faded out on stop so long pad
                           // chords (up to ~9s) don't bleed into next track
let musicTrack = null;     // currently playing track
let musicStep = 0;         // next step index to schedule
let musicNextTime = 0;     // audio-clock time of the next step
let userGestured = false;  // audio may only start after a user gesture

const MUSIC_TRACKS = {
  /*  bpm | melody notes (0 = rest) over an 8-note bar | pad chord per bar
      wave = lead timbre. Home music is the slowest & softest.            */
  home:    { bpm: 52,  wave: "sine",     vol: 0.045,
             melody: [262, 0, 330, 0, 392, 0, 330, 0],
             pad: [131, 165, 196], padWave: "sine", padVol: 0.03 },
  numbers: { bpm: 66,  wave: "triangle", vol: 0.05,
             melody: [262, 294, 330, 349, 392, 349, 330, 294],
             pad: [131, 165, 196], padWave: "sine", padVol: 0.028 },
  letters: { bpm: 72,  wave: "sine",     vol: 0.05,
             melody: [392, 0, 440, 494, 0, 523, 494, 440],
             pad: [196, 247, 294], padWave: "triangle", padVol: 0.024 },
  fun:     { bpm: 80,  wave: "triangle", vol: 0.05,
             melody: [330, 392, 440, 494, 440, 392, 330, 294],
             pad: [165, 196, 247], padWave: "sine", padVol: 0.024 },
};

function ensureMusicBus() {
  if (!audioCtx) return;
  if (!musicGain) {
    musicGain = audioCtx.createGain();
    musicGain.gain.value = musicOn ? volumeLevel : 0;
    musicGain.connect(audioCtx.destination);
  }
}

/* one soft note of the music bus (separate from the effect `tone()`) */
function musicNote(freq, when, dur, type, vol) {
  if (!audioCtx || !musicTrackGain) return;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g).connect(musicTrackGain);
  osc.start(when);
  osc.stop(when + dur + 0.1);
}

/* scheduler: runs every 120ms and queues notes ~0.35s ahead */
function musicSchedule() {
  if (!musicTrack || !audioCtx) return;
  if (document.hidden) { musicNextTime = audioCtx.currentTime + 0.1; return; }
  const t = MUSIC_TRACKS[musicTrack] || MUSIC_TRACKS.home;
  const stepDur = 60 / t.bpm;                       // seconds per step
  while (musicNextTime < audioCtx.currentTime + 0.35) {
    const m = t.melody[musicStep % t.melody.length];
    if (m > 0) musicNote(m, musicNextTime, stepDur * 1.6, t.wave, t.vol);
    if (musicStep % 8 === 0) {
      // gentle pad chord at the start of every bar
      const padDur = stepDur * 8;
      t.pad.forEach(f => musicNote(f, musicNextTime, padDur * 0.95, t.padWave, t.padVol));
    }
    musicStep++;
    musicNextTime += stepDur;
  }
}

function startMusic(trackName) {
  ensureAudio();
  ensureMusicBus();
  if (!audioCtx) return;               // no Web Audio -> no music, game still works
  const safeTrack = MUSIC_TRACKS[trackName] ? trackName : "home";
  if (!musicOn || musicTrack === safeTrack) return;
  stopMusic();
  musicTrack = safeTrack;
  musicTrackGain = audioCtx.createGain(); // fresh bus for the new track
  musicTrackGain.gain.value = 1;
  musicTrackGain.connect(musicGain);
  musicStep = 0;
  musicNextTime = audioCtx.currentTime + 0.1;
  musicTimer = setInterval(musicSchedule, 120);
  musicSchedule();
}

function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  /* Fade + detach the current track's bus. Notes are scheduled up to ~0.35s
     ahead, but pad chords sound for up to ~9s — without this they would keep
     ringing over the next track on every screen change. */
  const g = musicTrackGain;
  musicTrackGain = null;
  musicTrack = null;
  if (g && audioCtx) {
    const t = audioCtx.currentTime;
    try {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.12);
    } catch (e) { /* already torn down */ }
    setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 250);
  }
}

function syncMusicBtns() {
  const mb = $("music-btn");
  if (mb) {
    mb.textContent = musicOn ? "🎵" : "🔕";
    mb.classList.toggle("off", !musicOn);
    mb.setAttribute("aria-pressed", musicOn ? "true" : "false");
  }
  document.querySelectorAll(".music-toggle-btn").forEach(b => {
    const ic = b.querySelector(".nav-ic");
    if (ic) ic.textContent = musicOn ? "🎵" : "🔕";
    b.classList.toggle("off", !musicOn);
    b.setAttribute("aria-pressed", musicOn ? "true" : "false");
  });
}

function toggleMusicBtn() {
  musicOn = !musicOn;
  syncMusicBtns();
  ensureMusicBus();
  if (musicGain) musicGain.gain.value = musicOn ? volumeLevel : 0;
  if (musicOn) updateMusicForScreen();  // resume current screen's track
  else stopMusic();
  saveProgress();
}

/* Master volume (grown-ups panel): scales SFX + music + speech together.
   soundOn/musicOn remain the individual on/off toggles. */
function setVolume(v) {
  volumeLevel = Math.min(1, Math.max(0, Number(v) || 0));
  if (musicGain) musicGain.gain.value = musicOn ? volumeLevel : 0;
  if (volumeLevel <= 0 && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

/* Background-music tracks are derived from the GAMES registry (see below). */

function updateMusicForScreen() {
  if (!musicOn || !userGestured) return; /* no AudioContext before a gesture
                                             (autoplay policy → console warning) */
  ensureAudio();
  ensureMusicBus();
  const track = (mode && MUSIC_FOR_MODE[mode]) || "home";
  startMusic(track);
}

/* browsers block audio until the first user gesture — start music on it */
window.addEventListener("pointerdown", function firstTap() {
  window.removeEventListener("pointerdown", firstTap);
  userGestured = true;
  updateMusicForScreen();
});


