// A sheet of paper that really folds into a dart. The creases are worked out on the flat sheet, so the print goes where it would on real paper.
import { BufferGeometry, BufferAttribute, Mesh, MeshStandardMaterial, Group, FrontSide, BackSide, Vector3 } from 'three';
const S8 = Math.sin(Math.PI / 8), C8 = Math.cos(Math.PI / 8), H = Math.SQRT1_2, ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
/** ar = width / height of the poster. The sheet is one unit tall. */
export function paper(ar, map, back = '#f4f4f2') {
  const w = ar / 2, h = 1, d = Math.min(0.085, w * 0.3), L = [{ p: [0, h], u: [H, -H] }, { p: [0, h], u: [S8, -C8] }, { p: [d, h], u: [0, -1] }];
  const side = (l, q) => l.u[0] * (q[1] - l.p[1]) - l.u[1] * (q[0] - l.p[0]), flip = (l, q) => { const k = side(l, q); return [q[0] + 2 * k * l.u[1], q[1] - 2 * k * l.u[0]]; };
  let P = [{ v: [[0, 0], [w, 0], [w, h], [0, h]].map((q) => ({ q, o: q })), f: [] }];
  L.forEach((l, n) => { const out = []; for (const f of P) { const a = [], b = []; f.v.forEach((v, i) => { const z = f.v[(i + 1) % f.v.length], s = side(l, v.q), t = side(l, z.q); (s > 1e-9 ? b : s < -1e-9 ? a : null)?.push(v); if (Math.abs(s) <= 1e-9) { a.push(v); b.push(v); } if ((s > 1e-9 && t < -1e-9) || (s < -1e-9 && t > 1e-9)) { const k = s / (s - t), m = (x, y) => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k], c = { q: m(v.q, z.q), o: m(v.o, z.o) }; a.push(c); b.push(c); } }); if (a.length > 2) out.push({ v: a, f: f.f }); if (b.length > 2) out.push({ v: n < 2 ? b.map((v) => ({ q: flip(l, v.q), o: v.o })) : b, f: [...f.f, n] }); } P = out; });
  const T = []; for (const m of [1, -1]) for (const f of P) for (let i = 1; i < f.v.length - 1; i++) T.push([m > 0 ? [f.v[0], f.v[i], f.v[i + 1]] : [f.v[0], f.v[i + 1], f.v[i]], f.f, m]);
  const pos = new Float32Array(T.length * 9), uv = new Float32Array(T.length * 6); T.forEach(([t, , m], i) => t.forEach((v, j) => { uv[i * 6 + j * 2] = 0.5 + m * v.o[0] / ar; uv[i * 6 + j * 2 + 1] = v.o[1]; }));
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2));
  const turn = (q, l, a) => { const c = Math.cos(a), s = Math.sin(a), x = q[0] - l.p[0], y = q[1] - l.p[1], z = q[2], [ux, uy] = l.u, k = (x * ux + y * uy) * (1 - c); return [l.p[0] + x * c + uy * z * s + ux * k, l.p[1] + y * c - ux * z * s + uy * k, z * c + (ux * y - uy * x) * s]; };
  const mid = { p: [0, 0], u: [0, -1] }, group = new Group(); let now = -1;
  /** 0 = flat poster, 1 = ready to throw */
  const set = (t) => { if (t === now) return; now = t; const A = [-ease(t / 0.3) * Math.PI * 0.982, -ease((t - 0.26) / 0.3) * Math.PI * 0.984, -ease((t - 0.72) / 0.28) * 1.27], C = ease((t - 0.52) / 0.28) * 1.4; let i = 0; for (const [tri, f, m] of T) for (const v of tri) { let q = [v.o[0], v.o[1], 0]; for (const n of f) q = turn(q, L[n], A[n]); q = turn(q, mid, C); pos[i++] = q[0] * m; pos[i++] = q[1] - 0.5; pos[i++] = q[2]; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  const a = new Mesh(g, new MeshStandardMaterial({ map, roughness: 0.62, side: FrontSide })), b = new Mesh(g, new MeshStandardMaterial({ color: back, roughness: 0.8, side: BackSide })); a.castShadow = b.castShadow = a.receiveShadow = true; group.add(a, b); set(0);
  return { group, set, get t() { return now; }, tris: T.length };
}
