import PINS from '../../data/pins.json' with { type: 'json' };
export { PINS };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const SHAPE = { round: ['Round', '<circle cx="20" cy="20" r="14"/>'], tall: ['Tall', '<path d="M13 4h14v32H13z"/>'], flow: ['Flowing', '<path d="M5 26C10 8 17 8 20 20s10 12 15-6" fill="none" stroke-width="6" stroke-linecap="round"/>'], grid: ['Angular', '<path d="M5 34 20 6l15 28Z"/>'] };
export const STUFF = { stone: 'Stone', light: 'Light', glass: 'Glass', paper: 'Paper', fabric: 'Fabric', metal: 'Metal', plant: 'Plants' };
export const feel = (f) => f < -0.65 ? 'Very calm' : f < -0.2 ? 'Calm' : f < 0.25 ? 'In between' : f < 0.7 ? 'Lively' : 'Loud';
const NEAR = { 'round-flow': 0.55, 'tall-grid': 0.6 }, KIN = { 'glass-light': 0.5, 'paper-fabric': 0.65, 'metal-stone': 0.7 };
const pair = (t, a, b) => a === b ? 0 : t[`${a}-${b}`] ?? t[`${b}-${a}`] ?? 1;

/** How far pin b is from the thing you said you like about pin a. 0 is the same, 1 is nothing alike. */
export function apart(a, b, why) {
  if (why === 'shape') return pair(NEAR, a.s, b.s); if (why === 'material') return pair(KIN, a.m, b.m); if (why === 'feeling') return clamp(Math.abs(a.f - b.f) / 1.1);
  // colour: every main colour of a looks for its closest partner in b, in a space that matches how eyes judge difference
  let d = 0, w = 0; for (const x of a.lab) { const chroma = Math.hypot(x[1], x[2]), k = x[3] * (0.35 + chroma / 45); let m = 1e9; for (const y of b.lab) { const e = Math.hypot((x[0] - y[0]) * 0.8, (x[1] - y[1]) * 1.25, (x[2] - y[2]) * 1.25) + (y[3] < 0.08 ? 14 : 0); if (e < m) m = e; } d += m * k; w += k; } return clamp(d / w / 48);
}
export const rank = (likes) => PINS.map((p, i) => ({ p, i, d: likes.length ? likes.reduce((s, l) => s + apart(PINS[l.i], p, l.why), 0) / likes.length : 0 }));
