import { layout, foot, esc, SITE } from './lib.mjs';
import { flat } from '../lib/qr.js';
/* kind, name, what it opens, the line about it, background, ink */
export const WORLDS = [
  ['garden', 'Garden', SITE, 'The dark squares are hedges, and one tree won’t stop dropping petals. It opens this site.', '#bfe3f5', '#0d3a22'],
  ['stadium', 'Matchday', 'https://3d-stadium-xi.vercel.app', 'The squares near the edge climb into stands, and everyone in them does the wave. It opens the stadium.', '#a9d4ff', '#101c5c'],
  ['monas', 'Cake town', SITE + '/work/monas', 'Four tall cakes, a lot of small ones, and candles somebody has to blow out. It opens Mona’s Baking.', '#ffc3d6', '#3f150c'],
  ['dheel', 'Rooftops', SITE + '/work/dheel', 'An old city on the fourteenth of January. Follow a thread down to see whose kite it is. It opens Dheel.', '#9fd4ff', '#2a0016'],
  ['motif', 'Coffee hill', SITE + '/work/motif', 'The code is wrapped over a hill and planted with coffee. It opens Motif.', '#ffd9a8', '#3a1408'],
  ['goti', 'Bottling yard', SITE + '/work/goti', 'Bottles wait on the dark squares and marbles run down the light ones. It opens Goti.', '#b8f0c8', '#06352a'],
  ['khara', 'Salt pans', SITE + '/work/khara', 'The dark squares are water and the light ones are salt, drying in heaps. It opens Khara.', '#ffb59e', '#0c2c40'],
  ['tilli', 'Matchbox camp', SITE + '/work/tilli', 'Four matchboxes pitched like tents, in a field of matches. A few of them are lit. It opens Tilli.', '#ffd400', '#231400'],
  ['aqarati', 'New town', 'https://aqarati-final-ui-ux.vercel.app', 'Villas, palms and one tower that turns as it goes up. It opens the real Aqarati.', '#c9ecf2', '#0b343a'],
  ['amelio', 'My block', SITE + '/about', 'My logo, larger than life, and the people who live around its feet. It opens the page about me.', '#ff5c86', '#170309'],
];
const W = Object.fromEntries(WORLDS.map((w) => [w[0], w]));
export const TITLES = { stadium: 'The stadium grows out of its own code', monas: 'Mona’s code is a town made of cake', dheel: 'Dheel’s code is a street on kite day', motif: 'Motif’s code is a hill of coffee', goti: 'Goti’s code is a bottling yard', khara: 'Khara’s code is a salt pan', tilli: 'Tilli’s code is a campsite', aqarati: 'Aqarati’s code is a new town' };
/** The band on a project's own page. */
export const worldBand = (k) => { const w = W[k]; return `<section class="wb" data-world="${k}" data-text="${esc(w[2])}" data-head="k" style="--bg:${w[4]};--ink:${w[5]}"><div class="wb-stage" tabindex="0" role="group" aria-label="${w[1]}, a QR code in 3D. The left and right arrow keys turn it."><span class="wb-flat">${flat(w[2], w[5], '#fff', 3)}</span></div><div class="wb-say"><h2>${TITLES[k]}</h2><p>${w[3]} Drag to turn it.</p><div><button type="button" class="btn" data-scan aria-pressed="false">Lay it flat to scan</button><a class="link" href="/worlds">Make one from your own link</a></div></div></section>`; };

export const worldsPage = (assets) => layout({ url: '/worlds', title: 'QR worlds', desc: 'QR codes by Ameen Ali that grow into small 3D places. They still scan, and you can make one from your own link.', page: 'worlds', cls: 'worlds', assets, bg: WORLDS[0][4], ink: WORLDS[0][5], body: `
<section class="ww" data-head="k" data-worlds='${JSON.stringify(WORLDS.map(([k, n, t, l, bg, ink]) => ({ k, n, t, l, bg, ink }))).replace(/'/g, '&#39;')}'>
<div class="ww-stage" tabindex="0" role="group" aria-label="A QR code in 3D. The left and right arrow keys turn it."><span class="wb-flat">${flat(WORLDS[0][2], WORLDS[0][5], '#fff', 3)}</span></div>
<div class="ww-say"><h1>Every one of these is a QR code</h1><p class="ww-line" role="status">${WORLDS[0][3]}</p>
<div class="ww-do"><button type="button" class="btn" data-scan aria-pressed="false">Lay it flat to scan</button><button type="button" class="link" data-save="code">Save the code</button><button type="button" class="link" data-save="place">Save the place</button></div>
<form class="ww-own"><label for="own">Grow one from your own link</label><div><input id="own" type="text" inputmode="url" autocomplete="off" spellcheck="false" maxlength="106" placeholder="yourname.com"><button type="submit">Grow it</button></div><p class="ww-note" role="status"></p></form></div>
<div class="ww-pick" role="group" aria-label="Places">${WORLDS.map(([k, n, , , bg, ink], i) => `<button type="button" data-k="${k}" aria-pressed="${!i}" style="--c:${bg};--i:${ink}">${n}</button>`).join('')}</div>
</section>
<section class="ww-how" data-head="k"><h2>How a code turns into a place</h2><div><p>A QR code is a grid of dark and light squares. I give every square a height. The dark ones become hedges or houses or water, and the light ones become the streets between them.</p><p>The three big corner squares are how a phone finds the code, so nothing else is allowed to stand near them. When you lay it flat, the place folds away and what’s left is the plain code, seen from straight above.</p></div></section>
${foot('ink')}` });
