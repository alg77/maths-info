let engine, loop;
export function chime(notes = [523, 659, 784]) {
  if (!engine || !loop) return;
  notes.forEach((f, i) => {
    const osc = engine.createOscillator(),
      gain = engine.createGain(),
      t = engine.currentTime + 0.14 * i;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.043, t + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.88);
    osc.connect(gain);
    gain.connect(engine.destination);
    osc.start(t);
    osc.stop(t + 0.9);
  });
}
export function sound(on) {
  if (loop) clearInterval(loop);
  loop = null;
  if (!on) return;
  engine ??= new AudioContext();
  engine.resume();
  let i = 0,
    melody = [
      [523, 659, 784, 988],
      [880, 784, 659],
      [587, 698, 880, 1047],
      [988, 784, 659, 523],
    ];
  loop = setInterval(() => chime(melody[i++ % 4]), 4200);
  chime();
}
