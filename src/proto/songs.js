import PINS from '../../data/pins.json' with { type: 'json' };

// song, who made it (invented), length in seconds. The covers are Ameen's own posters.
export const SONGS = [['Afterlight', 'Nila', 222], ['Phantom Radio', 'Old Harbour', 245], ['Synesthesia', 'Kestrel', 178], ['Dream State', 'Ravi and the Lifts', 312], ['Neon Botanica', 'Nila', 201], ['The Sound of Color', 'Mono Mango', 216], ['Somewhere Between', 'Old Harbour', 258], ['Orbital Memory', 'Long Division', 362], ['Do Not Wake the City', 'Charminar Nights', 229], ['Echoes of Tomorrow', 'Kestrel', 280], ['The Last Flower', 'Sana Wells', 188], ['The Weight of Light', 'Long Division', 267], ['Before the First Human', 'Deccan Slow', 334], ['After the Flood', 'Sana Wells', 235], ['Error / Beauty', 'Mono Mango', 161], ['Parallel City', 'Charminar Nights', 195], ['Memory Has a Texture', 'Deccan Slow', 241], ['Do Not Disturb', 'Kestrel', 153], ['Take the Long Way Down', 'Ravi and the Lifts', 292], ['Sleep Above Everything', 'Long Division', 305], ['Your Room Is Somewhere Else', 'Nila', 207], ['Grow Gently', 'Sana Wells', 169], ['Stay in Motion', 'Charminar Nights', 192], ['1% Further', 'Mono Mango', 146], ['Follow the Smell', 'Old Harbour', 183], ['One Drop. Whole World.', 'Deccan Slow', 274]]
  .map(([t, a, s], i) => { const p = PINS.find((x) => x.t === t); return { i, t, a, s, k: p.k, c: p.c }; });
export const len = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Keep the order people already saw, and only change the last few songs so the total lands on the target. */
export function pack(order, target, fixed = new Set()) {
  const keep = []; let left = target;
  for (const s of order) { if (left - s.s < 520 && !fixed.has(s.i)) break; if (left - s.s < 0) break; keep.push(s); left -= s.s; }
  const rest = order.filter((s) => !keep.includes(s)); let best = [1e9, []];
  const go = (from, need, got) => { const off = Math.abs(need); if (off < best[0]) best = [off, got.slice()]; if (best[0] === 0 || got.length === 4 || need <= 0) return; for (let i = from; i < rest.length && best[0] > 0; i++) { if (rest[i].s > need + 4) continue; got.push(rest[i]); go(i + 1, need - rest[i].s, got); got.pop(); } };
  go(0, left, []); return [...keep, ...best[1]];
}
