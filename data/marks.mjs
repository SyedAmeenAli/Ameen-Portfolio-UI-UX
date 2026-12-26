// The logos of the invented brands, drawn as plain shapes so pages, prints and films all use the same ones.
const bez = (d, w, o = '') => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;

// Goti: every letter is a glass marble and the neck it sits in
export const goti = { box: '8 -10 430 236', svg: (m = '#fff', s = '#0a7d5a') => `<g>${bez('M118 34V162A44 44 0 0 1 74 206H52', 34)}<circle cx="74" cy="86" r="43" fill="none" stroke="currentColor" stroke-width="34"/><g class="marble"><circle cx="206" cy="86" r="60" fill="${m}"/><path d="M160 104C176 58 214 62 208 92C202 120 244 118 254 74C256 112 232 140 200 138C178 136 164 122 160 104Z" fill="${s}"/><ellipse cx="186" cy="54" rx="15" ry="9" transform="rotate(-32 186 54)" fill="#fff" opacity=".9"/></g>${bez('M310 22V92A38 38 0 0 0 348 130H358', 34)}${bez('M286 58H352', 30)}${bez('M412 62V130', 34)}<circle cx="412" cy="14" r="20" fill="currentColor"/></g>` };

// Dheel: letters folded out of kite paper
const poly = (p, o = 1) => `<path d="M${p}Z" fill="currentColor"${o < 1 ? ` opacity="${o}"` : ''}/>`;
export const dheel = { box: '0 0 620 210', svg: () => { const bowl = (x) => poly(`${x} 130L${x + 50} 80L${x + 50} 180`) + poly(`${x + 50} 80L${x + 100} 130L${x + 50} 180`, .62), ee = (x) => poly(`${x} 130L${x + 50} 80L${x + 100} 130`) + poly(`${x} 130L${x + 50} 180L${x + 50} 130`, .62) + poly(`${x + 50} 180L${x + 88} 142L${x + 62} 142L${x + 50} 154`, .62);
  return poly('80 10L110 40V180L80 180') + bowl(4) + poly('140 40L170 10V180H140', .62) + poly('170 118L208 80L240 112V180H210V124L204 118L170 152') + ee(262) + ee(378) + poly('500 40L530 10V180H500', .62) + poly('530 180L590 180L530 120'); } };

// Khara: one square crystal, stacked
const PX = { k: ['1000', '1000', '1001', '1010', '1100', '1010', '1001'], h: ['1000', '1000', '1110', '1001', '1001', '1001', '1001'], a: ['0000', '0000', '0110', '0001', '0111', '1001', '0111'], r: ['0000', '0000', '1011', '1100', '1000', '1000', '1000'] };
export const KHARA = (() => { const o = []; let x = 0; for (const c of 'khara') { PX[c].forEach((r, j) => [...r].forEach((v, i) => v === '1' && o.push([x + i, j]))); x += 5; } return o; })();
export const khara = { box: '-0.2 -0.2 24.4 7.4', svg: () => KHARA.map(([x, y]) => `<rect x="${x + .04}" y="${y + .04}" width=".92" height=".92" rx=".07" fill="currentColor"/>`).join('') };

// Tilli: five matches
export const tilli = { box: '6 -14 330 228', svg: (head = '#e2231a') => { const st = (x, y0, o = '') => `<g class="stick" ${o}><rect x="${x - 9}" y="${y0}" width="18" height="${210 - y0}" rx="3" fill="currentColor"/>`, hd = (x, y) => `<ellipse class="tip" cx="${x}" cy="${y}" rx="17" ry="24" fill="${head}"/></g>`;
  return st(48, 34) + `<rect x="14" y="92" width="80" height="17" rx="3" fill="currentColor"/><rect x="39" y="193" width="52" height="17" rx="3" fill="currentColor"/>` + hd(48, 24) + st(138, 104) + hd(138, 94) + st(200, 24) + hd(200, 14) + st(254, 24) + hd(254, 14) + st(312, 104) + hd(312, 94); } };

export const mona = { box: '-68 -66 648 196', svg: () => ['M-46 78C-26 80 -6 50 6 14C8 6 12 2 14 6C18 26 12 66 6 100C14 58 32 4 58 2C80 2 74 44 66 100C74 58 92 4 118 2C142 2 134 46 129 74C126 94 136 106 152 98C164 91 168 80 168 64', 'M232 14C204 -6 170 20 168 58C167 88 186 104 208 102C238 98 254 66 246 34C241 14 226 2 212 6C204 10 212 30 236 32C254 32 268 22 280 8', 'M280 8C288 2 291 8 289 20C287 48 282 76 277 100C284 58 304 4 332 2C356 2 348 46 343 74C340 94 350 106 366 98C376 92 380 80 380 64', 'M446 20C424 -8 384 14 380 56C378 86 396 106 416 100C438 92 450 56 454 10C450 40 444 66 446 82C449 104 468 106 484 92C500 78 512 46 520 14', 'M520 14C528 -8 532 -2 530 10C528 32 556 46 556 72C556 100 520 112 498 92', 'M500 -44C506 -36 504 -22 492 -10'].map((d) => bez(d, 22, 'pathLength="1"')).join('') };

const LEAF = 'M0 0Q100 0 100 100Q0 100 0 0Z', SLIT = 'M16 16C62 30 38 70 84 84';
export const bean = (id = 'b') => `<mask id="${id}"><rect x="-5" y="-5" width="110" height="110" fill="#fff"/><path d="${SLIT}" fill="none" stroke="#000" stroke-width="8.5" stroke-linecap="round"/></mask><g mask="url(#${id})"><path d="${LEAF}" fill="currentColor"/></g><path d="M100 24A24 24 0 0 1 76 0H100ZM24 100A24 24 0 0 0 0 76V100Z" fill="currentColor"/>`;
export const MARKS = { goti, dheel, khara, tilli, monas: mona };
export const mark = (k, cls = '', ...a) => `<svg class="mk mk-${k} ${cls}" viewBox="${MARKS[k].box}" aria-hidden="true">${MARKS[k].svg(...a)}</svg>`;
