import data from '../../data/dive.json';

// metres = real width of each picture. The photos were staged, so the numbers between stops are eased, like a map.
const metres = [285, 40, 6, 0.95, 0.275, 0.066, 0.0192, 0.00385, 0.00064, 0.000014];
export const PIXELS = 72, INNER = 12;
const rects = [...data.rects, [30 / PIXELS, 6 / PIXELS, INNER / PIXELS], [5.5 / INNER - 0.009, 5.5 / INNER - 0.009, 0.018]];
export const LEVELS = metres.map((m, i) => ({ metres: m, rect: rects[i] }));
// the lounge fills the roof opening first, then its sharper roof spreads outwards
Object.assign(LEVELS[2], { open: [0.25, 0.5], window: [0.228, 0.147, 0.94, 0.255, 0.785, 0.815, 0.052, 0.7] });
Object.assign(LEVELS[4], { hit: data.hit, heal: [1.02, 1.62] });   // the crack heals from where it was hit
LEVELS[7].open = [0.3, 0.85];    // smooth colour breaks into pixels
LEVELS[9].open = [0.12, 0.6];

/** Screen pixels, drawn from the picture above: every pixel is a red, a green and a blue bar. */
export function drawPixels(source, rect, n, size) {
  const s = document.createElement('canvas'); s.width = s.height = n;
  const sx = s.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high';
  const W = source.width; sx.drawImage(source, rect[0] * W, rect[1] * W, rect[2] * W, rect[2] * W, 0, 0, n, n);
  const px = sx.getImageData(0, 0, n, n).data;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = '#020403'; g.fillRect(0, 0, size, size);
  const u = size / n, bw = u * 0.25, bh = u * 0.82, r = bw * 0.34;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    for (let k = 0; k < 3; k++) {
      const v = Math.min(255, px[i + k] * 1.12 + 6) | 0;
      g.fillStyle = k === 0 ? `rgb(${v},${v * 0.12 | 0},${v * 0.1 | 0})` : k === 1 ? `rgb(${v * 0.12 | 0},${v},${v * 0.16 | 0})` : `rgb(${v * 0.08 | 0},${v * 0.22 | 0},${v})`;
      g.beginPath(); g.roundRect(x * u + u * (0.055 + k * 0.315), y * u + u * 0.09, bw, bh, r); g.fill();
    }
  }
  return c;
}
export function solid(colour) { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = colour; g.fillRect(0, 0, 4, 4); return c; }
