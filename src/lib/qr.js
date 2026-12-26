// A small QR code maker: plain text in, a grid of dark and light squares out.
// Medium error correction (about 15% of it can be dirty and it still scans), sizes 1 to 6.
const V = [null, [10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]]], ALIGN = [0, 0, 18, 22, 26, 30, 34];
export const MAX = 106;

const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
/** The spare bytes that let a scanner repair damage. */
function spare(data, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = new Array(g.length + 1).fill(0); g.forEach((c, j) => { h[j] ^= c; h[j + 1] ^= mul(c, EXP[i]); }); g = h; }
  const r = [...data, ...new Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const k = r[i]; if (k) g.forEach((c, j) => { r[i + j] ^= mul(c, k); }); } return r.slice(data.length);
}
const MASK = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + ((c / 3) | 0)) % 2, (r, c) => (r * c) % 2 + (r * c) % 3, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2];

export const bytes = (text) => new TextEncoder().encode(text);
/** Returns { n, at(row, col) } or null when the text is too long. */
export function qr(text, least = 1) {
  const b = bytes(text); let v = Math.max(1, least); const room = (k) => V[k][1].reduce((a, x) => a + x, 0) - 2; while (v < 7 && room(v) < b.length) v++; if (v > 6) return null;
  const [ec, blocks] = V[v], total = blocks.reduce((a, x) => a + x, 0), bits = []; const push = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1); };
  push(4, 4); push(b.length, 8); b.forEach((x) => push(x, 8)); push(0, Math.min(4, total * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, x) => a * 2 + x, 0)); for (let p = 0; data.length < total; p++) data.push(p % 2 ? 17 : 236);
  const D = []; let o = 0; blocks.forEach((k) => { D.push(data.slice(o, o + k)); o += k; }); const E = D.map((d) => spare(d, ec)), out = [];
  for (let i = 0; i < Math.max(...blocks); i++) D.forEach((d) => i < d.length && out.push(d[i])); for (let i = 0; i < ec; i++) E.forEach((e) => out.push(e[i]));

  const n = 17 + v * 4, g = Array.from({ length: n }, () => new Int8Array(n).fill(-1)), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) g[r][c] = x ? 1 : 0; };
  const eye = (r, c) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5))); };
  eye(0, 0); eye(0, n - 7); eye(n - 7, 0); if (v > 1) { const a = ALIGN[v]; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(a + i, a + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }
  for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); } set(n - 8, 8, 1);
  const spots = [[], []]; for (let i = 0; i < 15; i++) { spots[0].push(i < 6 ? [i, 8] : i < 8 ? [i + 1, 8] : i === 8 ? [8, 7] : [8, 14 - i]); spots[1].push(i < 8 ? [8, n - 1 - i] : [n - 15 + i, 8]); } spots.flat().forEach(([r, c]) => g[r][c] < 0 && set(r, c, 0));
  const free = g.map((r) => [...r].map((x) => x < 0)), path = []; for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; [c, c - 1].forEach((x) => free[r][x] && path.push([r, x])); } }
  const wire = out.flatMap((x) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (x >> i) & 1));

  let best = null; for (let m = 0; m < 8; m++) {
    const h = g.map((r) => Uint8Array.from(r)); path.forEach(([r, c], i) => { h[r][c] = (wire[i] || 0) ^ (MASK[m](r, c) === 0 ? 1 : 0); });
    let f = m << 10; for (let i = 14; i >= 10; i--) if ((f >> i) & 1) f ^= 0x537 << (i - 10); f = ((m << 10) | f) ^ 0x5412; spots.forEach((s) => s.forEach(([r, c], i) => { h[r][c] = (f >> i) & 1; })); h[n - 8][8] = 1;
    let p = 0, dark = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { let run = 1, line = ''; for (let j = 0; j < n; j++) { const x = k ? h[j][i] : h[i][j]; line += x; if (!k) dark += x; if (j && x === (k ? h[j - 1][i] : h[i][j - 1])) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } for (const w of ['10111010000', '00001011101']) for (let q = line.indexOf(w); q >= 0; q = line.indexOf(w, q + 1)) p += 40; }
    for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) if (h[i][j] === h[i - 1][j] && h[i][j] === h[i][j - 1] && h[i][j] === h[i - 1][j - 1]) p += 3; p += Math.floor(Math.abs(dark * 20 / (n * n) - 10)) * 10; if (!best || p < best.p) best = { p, h };
  }
  return { n, v, at: (r, c) => !!best.h[r]?.[c] };
}

/** The same code as one flat svg path, with the four squares of white it needs around it. */
export function flat(text, ink = '#000', paper = '#fff', least = 1) {
  const q = qr(text, least); if (!q) return ''; let d = ''; for (let r = 0; r < q.n; r++) for (let c = 0; c < q.n; c++) if (q.at(r, c)) { let w = 1; while (q.at(r, c + w)) w++; d += `M${c + 4} ${r + 4}h${w}v1h-${w}z`; c += w; }
  const s = q.n + 8; return `<svg viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><path d="M0 0h${s}v${s}H0z" fill="${paper}"/><path d="${d}" fill="${ink}"/></svg>`;
}
