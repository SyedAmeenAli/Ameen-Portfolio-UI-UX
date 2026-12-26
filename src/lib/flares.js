// The logo: an A in flared trousers. Two legs with knees, drawn as outlines, so it can stand still as a letter or walk.
// Units: the letter is 220 wide and 220 tall, feet on y = 220.
const TH = 91.5, SH = 91.5; // thigh, shin
const n1 = (v) => +v.toFixed(1);
export const REST = { x: 110, y: 26, tilt: 0, l: { x: 44, y: 205, dir: -1, sw: 0, up: 0, bend: -1 }, r: { x: 176, y: 205, dir: 1, sw: 0, up: 0, bend: 1 } };

/** Smooth closed outline through points. A point with .c is a corner. */
function smooth(P, k = .5) {
  const n = P.length; let d = `M${n1(P[0].x)} ${n1(P[0].y)}`;
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n], t = k / 1.5;
    const c1 = b.c ? { x: b.x + (c.x - b.x) * .22, y: b.y + (c.y - b.y) * .22 } : { x: b.x + (c.x - a.x) * t / 2, y: b.y + (c.y - a.y) * t / 2 };
    const c2 = c.c ? { x: c.x - (c.x - b.x) * .22, y: c.y - (c.y - b.y) * .22 } : { x: c.x - (e.x - b.x) * t / 2, y: c.y - (e.y - b.y) * t / 2 };
    d += `C${n1(c1.x)} ${n1(c1.y)} ${n1(c2.x)} ${n1(c2.y)} ${n1(c.x)} ${n1(c.y)}`;
  }
  return d + 'Z';
}
/** Knee from hip and ankle. bend = which way the knee goes. */
function knee(h, f, bend) {
  const dx = f.x - h.x, dy = f.y - h.y, D = Math.hypot(dx, dy), d = Math.min(D, TH + SH - .5), a = Math.acos(Math.max(-1, Math.min(1, (TH * TH + d * d - SH * SH) / (2 * TH * d)))), t = Math.atan2(dy, dx) - a * bend;
  return { x: h.x + Math.cos(t) * TH, y: h.y + Math.sin(t) * TH };
}
function leg(hip, f, side, o) {
  const k = f.k ?? knee(hip, f, f.bend ?? side), W = o.hem ?? 37, sw = f.sw || 0;
  const at = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }), nrm = (p, q) => { const l = Math.hypot(q.x - p.x, q.y - p.y) || 1; return { x: -(q.y - p.y) / l, y: (q.x - p.x) / l }; };
  const n0 = nrm(hip, k), n2 = nrm(k, f), n = { x: (n0.x + n2.x) / 2, y: (n0.y + n2.y) / 2 }, off = (p, v, w, c) => ({ x: p.x + v.x * w, y: p.y + v.y * w, c });
  // the hem hangs level with the floor more than it follows the shin
  let h = { x: n2.x * .4 - .6, y: n2.y * .4 }; const hl = Math.hypot(h.x, h.y); h = { x: h.x / hl, y: h.y / hl };
  const m = at(k, f, .42), hem = { x: f.x, y: f.y + 5 }, A = off(hem, h, W + sw * .5, 1), B = off(hem, h, -W + sw * .5, 1), mid = { x: hem.x + sw * .3, y: hem.y + 5.5 };
  const up = { x: hip.x + (hip.x - k.x) * .06, y: hip.y + (hip.y - k.y) * .06 };
  return smooth([off(up, n0, 11), off(at(hip, k, .16), n0, 17), off(at(hip, k, .5), n0, 15.5), off(k, n, 11.5), off(m, n2, 15.5 + sw * .12), A, mid, B, off(m, n2, -15.5 + sw * .12), off(k, n, -11.5), off(at(hip, k, .5), n0, -15.5), off(at(hip, k, .16), n0, -17), off(up, n0, -11)], .62);
}
const shoe = (f) => { const d = f.dir, x = f.x + (f.sw || 0) * .2, y = f.y, a = f.up || 0, R = (px, py) => { const c = Math.cos(a * d), s = Math.sin(a * d); return `${n1(x + px * d * c - py * s)} ${n1(y + px * d * s + py * c)}`; }; return `M${R(-20, -6)}L${R(-19, 14)}L${R(-7, 14)}L${R(-4, 8)}C${R(8, 9)} ${R(16, 14)} ${R(30, 14)}L${R(50, 14)}C${R(50, 9)} ${R(36, 5)} ${R(24, -6)}Z`; };
/** Everything as path strings: back leg, front leg, waist and shoes. */
export function flares(s = REST, o = {}) {
  const c = Math.cos(s.tilt), q = Math.sin(s.tilt), J = (dx, dy) => ({ x: s.x + dx * c - dy * q, y: s.y + dx * q + dy * c }), hl = J(-7, 6), hr = J(7, 6);
  const w = [J(-20, -26), J(20, -26), J(23, -4), J(24, 14), J(0, 36), J(-24, 14), J(-23, -4)]; w[0].c = w[1].c = 1;
  return { l: leg(hl, s.l, -1, o), r: leg(hr, s.r, 1, o), w: smooth(w, .5), sl: shoe(s.l), sr: shoe(s.r) };
}
/** The pressed line down the front of each leg. */
export const crease = (s) => ['l', 'r'].map((w) => { const c = Math.cos(s.tilt), q = Math.sin(s.tilt), h = { x: s.x + (w === 'l' ? -9 : 9) * c - 14 * q, y: s.y + (w === 'l' ? -9 : 9) * q + 14 * c }, f = s[w], k = knee(h, f, f.bend ?? (w === 'l' ? -1 : 1)); return `M${n1(h.x)} ${n1(h.y)}Q${n1(k.x)} ${n1(k.y)} ${n1(f.x + (f.sw || 0) * .4)} ${n1(f.y + 8)}`; }).join('');
/** The letter standing still, for places that cannot move. */
export const still = (shoes = 'var(--shoe,#ff2e63)') => { const f = flares(); return `<path class="sh" d="${f.sl}${f.sr}" fill="${shoes}"/><path d="${f.l}${f.w}${f.r}" fill="currentColor"/>`; };
/** A walk on the spot. p goes 0..1 for two steps, k is how much swagger. */
export function walk(p, k = 1, dir = 1) {
  const T = Math.PI * 2, foot = (q) => { q = (q % 1 + 1) % 1; const st = .58; if (q < st) { const t = q / st; return { x: 46 - 92 * t, lift: 0, up: 0 }; } const t = (q - st) / (1 - st), e = t * t * (3 - 2 * t); return { x: -46 + 92 * e, lift: Math.sin(Math.PI * t) * 34, up: Math.sin(Math.PI * t) * -.5 + (1 - t) * .5 * Math.sin(Math.PI * t) }; };
  const a = foot(p), b = foot(p + .5), hx = 110 + Math.sin(p * T) * 9 * k, y = 27 + Math.abs(Math.cos(p * T)) * 7 * k;
  const F = (f, ph) => ({ x: 110 + dir * f.x * 1.05, y: 205 - f.lift, dir, up: f.up, sw: -dir * Math.cos((p + ph) * T) * 12 * k, bend: dir });
  return { x: hx, y, tilt: Math.sin(p * T) * .13 * k, l: F(a, 0), r: F(b, .5) };
}
export const mix = (a, b, t) => { const L = (x, y) => x + (y - x) * t, F = (f, g) => ({ x: L(f.x, g.x), y: L(f.y, g.y), sw: L(f.sw || 0, g.sw || 0), up: L(f.up || 0, g.up || 0), dir: t < .5 ? f.dir : g.dir, bend: L(f.bend ?? 0, g.bend ?? 0) || undefined }); return { x: L(a.x, b.x), y: L(a.y, b.y), tilt: L(a.tilt, b.tilt), l: F(a.l, b.l), r: F(a.r, b.r) }; };
