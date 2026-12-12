// Tiny procedural WebAudio blips — no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.05),
  card: () => tone(440, 0.09, 'triangle', 0.06, 660),
  hit: () => tone(180, 0.14, 'sawtooth', 0.07, 70),
  block: () => tone(320, 0.1, 'square', 0.04, 240),
  hurt: () => tone(140, 0.18, 'sawtooth', 0.08, 60),
  heal: () => { tone(523, 0.12, 'sine', 0.06); setTimeout(() => tone(784, 0.16, 'sine', 0.06), 90); },
  gold: () => { tone(988, 0.08, 'triangle', 0.06); setTimeout(() => tone(1319, 0.12, 'triangle', 0.06), 70); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'sine', 0.07), i * 160)),
};
