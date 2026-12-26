// Small loops made in the browser, one per song, so nothing here is anybody's recording.
let ctx, out, timer, step = 0, song, next = 0;
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const SCALES = [[0, 3, 5, 7, 10], [0, 2, 4, 7, 9], [0, 2, 3, 7, 8], [0, 2, 5, 7, 9]];
function make(seed) {
  const r = rnd(seed * 7919 + 13); for (let i = 0; i < 5; i++) r(); const sc = SCALES[(r() * 4) | 0], root = 40 + ((r() * 9) | 0), bpm = 78 + ((r() * 44) | 0);
  const deg = (n) => root + sc[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5); const prog = [0, 1, 2, 3].map((i) => i ? (r() * 5) | 0 : 0);
  return { bpm, prog, deg, lead: Array.from({ length: 32 }, () => r() > 0.55 ? 10 + ((r() * 7) | 0) : null), kick: Array.from({ length: 16 }, (_, i) => i % 8 === 0 || r() > 0.86), hat: Array.from({ length: 16 }, (_, i) => i % 2 === 1 ? r() > 0.25 : r() > 0.8), wave: r() > 0.5 ? 'triangle' : 'sine' };
}
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
function tone(n, t, len, vol, type, cut) { const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = type; o.frequency.value = hz(n); f.type = 'lowpass'; f.frequency.value = cut; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + len + 0.05); }
function hit(t, low) { if (low) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g).connect(out); o.start(t); o.stop(t + 0.26); return; }
  const n = ctx.createBufferSource(), b = ctx.createBuffer(1, 1800, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 1800; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 1800) ** 3; const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 7000; g.gain.value = 0.09; n.buffer = b; n.connect(f).connect(g).connect(out); n.start(t); }
function pump() { while (next < ctx.currentTime + 0.15) { const s = song, q = 60 / s.bpm / 4, b = step % 16, c = s.prog[Math.floor(step / 16) % 4]; if (b === 0) [0, 2, 4].forEach((k) => tone(s.deg(c + k + 5), next, q * 17, 0.07, 'sawtooth', 700)); if (b % 4 === 0) tone(s.deg(c) - 12 + 12, next, q * 3.4, 0.2, 'triangle', 420); if (s.kick[b]) hit(next, true); if (s.hat[b]) hit(next); const l = s.lead[step % 32]; if (l != null) tone(s.deg(l + c), next, q * 2.6, 0.085, s.wave, 2600); step++; next += q; } }
export const sound = {
  play(seed) { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (!out) { out = ctx.createGain(); const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); } ctx.resume(); out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(0.7, ctx.currentTime, 0.05); song = make(seed); step = 0; next = ctx.currentTime + 0.06; clearInterval(timer); timer = setInterval(pump, 50); pump(); },
  stop() { clearInterval(timer); timer = 0; if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, 0.06); } },
};
