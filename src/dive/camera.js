// The camera falls through a stack of square pictures. Each one sits inside the one before it.
// rect = where the next picture sits in this one: [x, y, size], origin top left, 0 to 1.

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Frame at depth d: which picture is the base, and the centre and size of the window on it. */
export function frameAt(levels, d) {
  const last = levels.length - 1;
  const k = clamp(Math.floor(d), 0, last);
  const t = k === last ? 0 : d - k;
  const r = levels[k].rect;
  if (!r || t <= 0) return { k, x: 0.5, y: 0.5, s: 1 };
  // zooming about one fixed point keeps the fall perfectly straight
  const s = Math.pow(r[2], t);
  const fx = r[0] / (1 - r[2]), fy = r[1] / (1 - r[2]);
  return { k, x: fx + (0.5 - fx) * s, y: fy + (0.5 - fy) * s, s };
}

/** Window size on the base picture for a viewport, so the picture always covers the screen. */
export function windowSize(frame, w, h) {
  const a = w / h;
  return a >= 1 ? [frame.s, frame.s / a] : [frame.s * a, frame.s];
}

/** Where a point of picture `level` lands on the screen, in pixels, plus how wide that picture is drawn. */
export function project(levels, frame, level, u, v, w, h) {
  let x = u, y = v, size = 1;
  if (level >= frame.k) {
    for (let i = level - 1; i >= frame.k; i--) { const r = levels[i].rect; x = r[0] + x * r[2]; y = r[1] + y * r[2]; size *= r[2]; }
  } else {
    for (let i = level; i < frame.k; i++) { const r = levels[i].rect; x = (x - r[0]) / r[2]; y = (y - r[1]) / r[2]; size /= r[2]; }
  }
  const [ww, wh] = windowSize(frame, w, h);
  return { x: ((x - frame.x) / ww + 0.5) * w, y: ((y - frame.y) / wh + 0.5) * h, size: (size / ww) * w };
}

/** Depth at which a part of picture k (needW by needH, as shares of it) just fits the screen, whatever its shape. */
export function depthFor(levels, k, needW, needH, w, h) {
  const a = w / h, S = a >= 1 ? Math.max(needW, needH * a) : Math.max(needW / a, needH);
  if (k === 0 || S <= 1) return k;
  return k - Math.log(S) / Math.log(1 / levels[k - 1].rect[2]);
}

/** Real width of the view in metres. Anchored at every picture and even in between, like a map scale. */
export function metresAt(levels, d, w = 1, h = 1) {
  const k = clamp(Math.floor(d), 0, levels.length - 1), n = Math.min(k + 1, levels.length - 1);
  return Math.exp(mix(Math.log(levels[k].metres), Math.log(levels[n].metres), d - k)) * Math.min(1, w / h);
}

/** Scroll progress to depth. stops: [{ d, w }] where w is how much scroll the leg after it takes. Rests at every stop. */
export function track(p, stops, hold = 0.3) {
  const total = stops.slice(0, -1).reduce((s, x) => s + x.w, 0);
  let left = clamp(p) * total;
  for (let i = 0; i < stops.length - 1; i++) {
    const { d, w } = stops[i], end = stops[i + 1].d;
    if (left <= w || i === stops.length - 2) {
      const t = clamp(left / w), last = i === stops.length - 2;
      const u = clamp((t - hold / 2) / (1 - (last ? hold / 2 : hold)));
      const e = last ? u * u * (1.6 - 0.6 * u) : u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
      return mix(d, end, mix(e, t, 0.08));
    }
    left -= w;
  }
}
/** The scroll progress at which stop i sits. */
export function progressOf(i, stops) {
  const total = stops.slice(0, -1).reduce((s, x) => s + x.w, 0);
  return stops.slice(0, i).reduce((s, x) => s + x.w, 0) / total;
}

/** A map scale bar: the largest round length that fits in maxPx. */
export function scaleBar(metresPerPx, maxPx) {
  const m = metresPerPx * maxPx, p = Math.pow(10, Math.floor(Math.log10(m) + 1e-9)), n = m / p;
  const v = (n >= 5 ? 5 : n >= 2 ? 2 : 1) * p;
  return { metres: v, px: v / metresPerPx, label: label(v) };
}
const trim = (v) => +v.toPrecision(2);
export const label = (m) => m >= 0.995 ? trim(m) + ' m' : m >= 0.00995 ? trim(m * 100) + ' cm' : m >= 0.000995 ? trim(m * 1000) + ' mm' : trim(m * 1e6) + ' µm';
