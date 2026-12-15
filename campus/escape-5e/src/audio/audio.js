// Sons 100 % originaux synthétisés en direct (Web Audio) : aucun fichier externe, son désactivé par défaut.
// Aucune information indispensable n'est transmise uniquement par le son.
let ctx = null, enabled = false, musicTimer = null, master = null;
const NOTES = { C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784 };

function ensure() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0.25; master.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); }
function tone(freq, t0, dur, type = 'sine', vol = 0.3) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
const SFX = {
  ok: () => { const t = ctx.currentTime; ['C5', 'E5', 'G5'].forEach((n, i) => tone(NOTES[n], t + i * 0.08, 0.35, 'triangle')); },
  ko: () => { const t = ctx.currentTime; tone(220, t, 0.25, 'sine', 0.2); tone(196, t + 0.12, 0.3, 'sine', 0.2); },
  hint: () => { const t = ctx.currentTime; tone(NOTES.A4, t, 0.3, 'sine', 0.15); tone(NOTES.D5, t + 0.1, 0.4, 'sine', 0.15); },
  bell: () => { const t = ctx.currentTime; [1, 2.76, 5.4].forEach((m, i) => tone(880 * m, t, 1.2 / (i + 1), 'sine', 0.12 / (i + 1))); },
  crystal: () => { const t = ctx.currentTime; ['C5', 'E5', 'G5', 'C5'].forEach((n, i) => tone(NOTES[n] * (i === 3 ? 2 : 1), t + i * 0.12, 0.6, 'triangle', 0.22)); },
  jump: () => { const t = ctx.currentTime; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.15); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25); },
  throw: () => { const t = ctx.currentTime; tone(500, t, 0.1, 'square', 0.04); },
  door: () => { const t = ctx.currentTime; tone(150, t, 0.2, 'sawtooth', 0.05); tone(110, t + 0.1, 0.3, 'sawtooth', 0.05); },
  fanfare: () => { const t = ctx.currentTime; ['C4', 'E4', 'G4', 'C5', 'G4', 'C5', 'E5'].forEach((n, i) => tone(NOTES[n], t + i * 0.15, 0.5, 'triangle', 0.25)); },
};
const TUNE = ['E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'E4', 'C4', 'D4', 'E4', 'G4', 'E4', 'D4', 'C4', 'D4', 'G4'];
function startMusic() {
  stopMusic(); let i = 0;
  musicTimer = setInterval(() => { if (!enabled) return; const t = ctx.currentTime; tone(NOTES[TUNE[i % TUNE.length]], t, 0.5, 'sine', 0.06); if (i % 4 === 0) tone(NOTES[TUNE[i % TUNE.length]] / 2, t, 0.9, 'triangle', 0.04); i++; }, 420);
}
function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }

export const audio = {
  setEnabled(v) { enabled = v; if (v) { ensure(); startMusic(); } else stopMusic(); },
  isEnabled: () => enabled,
  play(name) { if (!enabled) return; ensure(); SFX[name] && SFX[name](); },
};
