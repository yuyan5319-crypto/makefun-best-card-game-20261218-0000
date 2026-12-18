// Tiny WebAudio synth: card snaps, hits, coins and fanfares. No audio files.
let ctx = null; let enabled = true;
export function setSound(on) { enabled = on; }
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
export const sfx = {
  play: () => tone(620, 0.09, 'triangle', 0.07, 240),
  hit: () => tone(180, 0.16, 'sawtooth', 0.06, -110),
  block: () => tone(320, 0.12, 'square', 0.04, -60),
  coin: () => { tone(990, 0.08, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); },
  heal: () => tone(520, 0.25, 'sine', 0.05, 260),
  turn: () => tone(440, 0.1, 'triangle', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.07), i * 160)),
};
