// The side of the van as a flat drawing: 400 pixels to the metre, back doors on the left, headlights on the right.
export const W = 1480, H = 640;
// how the drawing sits on side.webp, which is also 400 pixels to the metre
export const SIDE = { w: 1680, h: 840, x: 102, y: 28, wheels: [[374, 684], [1290, 684]], r: 122 };

const T = (x, y, k = 1, ky = k) => [k, 0, 0, ky, x, y];
const petal = (s) => `M0 ${s}A${s} ${s} 0 0 1 ${s} 0A${s} ${s} 0 0 1 0 ${s}Z`;
const crack = [[0, 262], [96, 300], [176, 236], [250, 318], [352, 270], [430, 330], [540, 262], [640, 322], [742, 286], [836, 352], [930, 326], [1040, 388], [1150, 340], [1260, 392], [1370, 350], [1480, 378]];
const jag = 'M' + crack.map((p) => p.join(' ')).join('L');

/* every brand is a list of shapes, back to front. draw: the pencil follows it. flip: may be mirrored on the other side */
export const BRANDS = {
  laundrygo: { name: 'LaundryGo', kind: 'Laundry pickup app', body: '#fbf3e6', bg: '#c62828', ink: '#fff', href: '/work/laundrygo', make: (m) => [
    { d: 'M0 548H1480V640H0Z', fill: '#1d7a3c', flip: 1 }, ...m.laundrygo.layers.map((l) => ({ d: l.d, at: T(-88, -80, 2.35), fill: l.c, draw: 1, box: [-20, -4, 592, 556] })),
    { d: m.laundrygo.word.d, at: T(596, 452, 1.12), fill: '#c62828', draw: 1, box: [596, 360, 632, 120] }] },
  fixwell: { name: 'Fixwell', kind: 'Phone repair shop', body: '#ff5a1f', bg: '#d9c8f5', ink: '#210a33', href: '/work/fixwell', make: (m) => [
    { d: jag + 'V640H0Z', fill: '#210a33', flip: 1 }, { d: jag, line: 13, stroke: '#ffffff', draw: 1, flip: 1 },
    { d: m.fixwell.word.d, at: T(64, 224, 2.42), fill: '#210a33', draw: 1, box: [64, 40, 806, 190] },
    ...m.fixwell.layers.map((l, i) => ({ d: l.d, at: T(652, 376, 2.35), fill: i ? '#ff5a1f' : '#ffffff', draw: 1, box: [652, 376, 100, 150] }))] },
  monas: { name: 'Mona’s Baking', kind: 'Home bakery', body: '#fbd3dd', bg: '#5c2a1f', ink: '#ffe9ee', href: '/work/monas', make: (m) => [
    ...Array.from({ length: 20 }, (_, i) => ({ d: `M${i * 74} 0H${i * 74 + 74}V108A37 37 0 0 1 ${i * 74} 108Z`, fill: i % 2 ? '#ffffff' : '#ee7f9b', draw: i < 13, flip: 1 })),
    ...Array.from({ length: 40 }, (_, i) => ({ d: `M${i * 37} ${i % 2 ? 536 : 573}h37v37h-37z`, fill: 'rgba(238,127,155,.55)', flip: 1 })), { d: 'M0 610H1480V640H0Z', fill: '#ee7f9b', flip: 1 },
    ...m.monas.layers.map((l, i) => ({ d: l.d, at: T(196, 152, 0.555), fill: l.c, draw: i === 3, rule: 'evenodd', box: [196, 152, 655, 355] }))] },
  overripe: { name: 'Overripe', kind: 'Restaurant', body: '#c8d983', bg: '#270011', ink: '#c8d983', href: '/work/overripe', make: (m) => m.overripe.words.map((w, i) => ({ d: w.d, at: T(66, 128 + i * 95, 1.105, 1.14), fill: '#270011', draw: 1, box: [66, 60 + i * 93, 822, 76] })) },
  motif: { name: 'Motif', kind: 'Coffee brand', body: '#2b4bff', bg: '#f3b08c', ink: '#141a33', href: '/work/motif', make: (m) => [
    ...Array.from({ length: 24 }, (_, i) => { const s = 143, c = i % 6, r = (i / 6) | 0, a = (c + r) % 2; return { d: petal(s), at: a ? [1, 0, 0, 1, c * s + 10, r * s - 2] : [-1, 0, 0, 1, c * s + s + 10, r * s - 2], fill: r === 1 && c === 3 ? '#ff7a45' : '#f6ead9', draw: 1, flip: 1 }; }),
    { d: m.motif.word.d, at: T(926, 414, 0.92), fill: '#f6ead9', draw: 1, box: [926, 346, 326, 70] }] },
};

let marks; export const load = () => marks ||= fetch('/van/marks.json').then((r) => r.json()).then((m) => { for (const b of Object.values(BRANDS)) { b.shapes = b.make(m); b.shapes.forEach((s) => { s.p = new Path2D(s.d); }); } return m; });

const measure = (b) => { if (b.runs) return b.runs; const runs = []; let all = 0; for (const s of b.shapes) if (s.draw) for (const d of s.d.match(/^m[^M]*|M[^M]*/g)) { const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d); const L = el.getTotalLength(), k = s.at ? Math.hypot(s.at[0], s.at[1]) : 1; if (L * k < 14) continue; runs.push({ el, p: new Path2D(d), L, k, at: s.at, from: all }); all += (L * k) ** 0.8; } runs.forEach((r) => { r.from /= all; r.len = (r.L * r.k) ** 0.8 / all; }); return b.runs = runs; };
const at = (x, s) => s.at && x.transform(...s.at);

/** The finished paintwork. right: the other side of the van, where everything moves over but no letter is turned back to front. */
export function paint(x, b, right) {
  for (const s of b.shapes) { x.save(); if (right) { if (s.flip) x.transform(-1, 0, 0, 1, W, 0); else if (s.box) x.translate(W - 2 * s.box[0] - s.box[2], 0); } at(x, s); if (s.line) { x.lineWidth = s.line; x.lineJoin = 'miter'; x.strokeStyle = s.stroke; x.stroke(s.p); } else { x.fillStyle = s.fill; x.fill(s.p, s.rule || 'nonzero'); } x.restore(); }
}

let grain; const lead = (x) => { if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 160; const g = grain.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const n = Math.random(); d.data[i] = 46; d.data[i + 1] = 48; d.data[i + 2] = 56; d.data[i + 3] = n < 0.28 ? 30 : n < 0.55 ? 130 : 225; } g.putImageData(d, 0, 0); } return x.createPattern(grain, 'repeat'); };
/** The same shapes in pencil, up to t of the way through. Gives back where the point of the pencil is. */
export function trace(x, b, t, width = 3.4) {
  const runs = measure(b); let tip = null; x.save(); x.strokeStyle = lead(x); x.lineCap = 'round'; x.lineJoin = 'round';
  for (const r of runs) { const q = Math.min(1, (t - r.from) / r.len); if (q <= 0) break; x.save(); r.at && x.transform(...r.at); x.lineWidth = width / r.k; if (q < 1) x.setLineDash([r.L * q, r.L * 2]); x.stroke(r.p); x.restore(); if (q < 1 || r === runs[runs.length - 1]) { const p = r.el.getPointAtLength(r.L * q), a = r.at || [1, 0, 0, 1, 0, 0]; tip = [a[0] * p.x + a[2] * p.y + a[4], a[1] * p.x + a[3] * p.y + a[5]]; } }
  x.restore(); return tip;
}

/** One line drawn by a visitor. */
export function stroke(x, s) {
  const p = s.p; x.save(); x.lineCap = x.lineJoin = 'round'; x.lineWidth = s.w; if (s.tool === 'rubber') { x.globalCompositeOperation = 'destination-out'; x.strokeStyle = '#000'; } else x.strokeStyle = s.tool === 'pencil' ? lead(x) : s.c;
  x.beginPath(); x.moveTo(p[0][0], p[0][1]); if (p.length < 3) x.lineTo(p[p.length - 1][0] + 0.1, p[p.length - 1][1]); else { for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(...p[p.length - 1]); } x.stroke(); x.restore();
}
/* the gaps around the doors, so the paint sits on a van and not on a box */
const DOOR = 'M908 78H1068Q1092 78 1104 96L1262 330V452Q1262 470 1242 480Q1092 392 1036 540H908Z', LOAD = 'M452 78V540M452 104H908';
export function seams(x, right) { const a = new Path2D(DOOR), b = new Path2D(LOAD); x.save(); if (right) x.transform(-1, 0, 0, 1, W, 0); for (const [o, c, w] of [[1.8, 'rgba(255,255,255,.35)', 2], [0, 'rgba(0,0,0,.5)', 2.6]]) { x.save(); x.translate(o, o); x.strokeStyle = c; x.lineWidth = w; x.stroke(a); x.stroke(b); x.restore(); } x.restore(); }

export const OUTLINE = () => new Path2D('M416 640H1044A145 145 0 0 1 1332 640H1430Q1466 640 1464 600L1444 402Q1440 374 1412 362L1340 334Q1316 326 1300 306L1136 74Q1108 30 1060 30H90Q26 30 24 90L12 600Q12 640 50 640H128A145 145 0 0 1 416 640Z');
/** The van from the side, in paint, for the bottom of every page. */
export function flat(side, art, k = 0.5) {
  const mk = () => { const c = document.createElement('canvas'); c.width = SIDE.w * k; c.height = SIDE.h * k; const x = c.getContext('2d'); x.scale(k, k); return [c, x]; }; const [c, x] = mk();
  x.drawImage(art, SIDE.x, SIDE.y, W, H); x.globalCompositeOperation = 'multiply'; x.drawImage(side, 0, 0, SIDE.w, SIDE.h); x.globalCompositeOperation = 'destination-in'; x.drawImage(side, 0, 0, SIDE.w, SIDE.h); x.globalCompositeOperation = 'source-over';
  x.save(); x.beginPath(); SIDE.wheels.forEach(([a, b]) => { x.moveTo(a + SIDE.r, b); x.arc(a, b, SIDE.r, 0, 7); }); x.rect(1522, 340, 80, 130); x.rect(0, 540, 128, 150); x.rect(1510, 540, 170, 150); x.rect(1330, 170, 90, 200); x.rect(1410, 400, 60, 40); x.rect(90, 370, 40, 160); x.clip(); x.drawImage(side, 0, 0, SIDE.w, SIDE.h); x.restore(); return c;
}
