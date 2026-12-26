/** How wide each picture in the gallery is, out of twelve, so every row is full however many there are. */
export function spans(n) {
  const out = [], rows = [[7, 5], [5, 7], [4, 4, 4]]; let i = 0;
  while (n - out.length > 4) out.push(...rows[i++ % 3]);
  const left = n - out.length; out.push(...{ 0: [], 1: [12], 2: i % 2 ? [5, 7] : [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7] }[left] ?? []); return out;
}
