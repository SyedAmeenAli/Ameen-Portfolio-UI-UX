import fs from 'node:fs';
import { layout, foot } from './lib.mjs';
import { LOGOS } from '../../data/logos.mjs';
import { markup } from '../lib/marks.js';
const L = JSON.parse(fs.readFileSync('data/logos.json')), NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
const REELS = fs.existsSync('data/reels.json') ? JSON.parse(fs.readFileSync('data/reels.json')) : [];
export const svgOf = (k, cls = '') => { const [box, inner] = markup(k, L); return `<svg viewBox="${box}" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><g class="mk">${inner}</g></svg>`; };
export const logosPage = (assets) => layout({ url: '/logos', title: 'Logos', desc: 'Twenty logos by Ameen Ali. They react when you come near, and each one goes back to pencil.', page: 'logos', cls: 'logos', assets, body: `
<header class="lg-top" data-head="k"><h1>Logos</h1><p>Twenty of them. They react when you come near, and if you open one you can take it back to pencil.</p></header>
<ul class="lg-wall" data-head="k">${LOGOS.map(([k, n, type, , , bg, ink, tc, size]) => `<li class="lt${size ? ' ' + size : ''}" style="--tb:${bg};--ti:${ink};--tc:${tc}"><button type="button" data-k="${k}" aria-label="${k === 'flares' ? 'My own logo' : n}, ${type.toLowerCase()}. Open it.">${svgOf(k)}<span>${k === 'flares' ? 'My own' : n}</span></button></li>`).join('')}</ul>
<dialog class="lo" aria-labelledby="lo-n" data-info='${JSON.stringify(LOGOS.map(([k, n, type, how, does, bg, ink, tc]) => ({ k, n: k === 'flares' ? 'My own' : n, type, how, does, bg, ink, tc }))).replace(/'/g, '&#39;')}'><canvas aria-hidden="true"></canvas><div class="lo-live"></div>
<div class="lo-say"><h2 id="lo-n"></h2><p class="lo-type"></p><p class="lo-how"></p><p class="lo-does"></p><label class="lo-in"><span>Pencil</span><input type="range" min="0" max="100" step="0.2" value="0" aria-label="From pencil to finished logo"><span>Finished</span></label></div>
<div class="lo-bar"><button type="button" data-go="-1">Previous</button><button type="button" data-go="1">Next</button><button type="button" data-go="0">Close</button></div></dialog>
${REELS.length ? `<section class="rl" data-head="k"><div class="rl-say"><h2>${NUM[REELS.length]} of them, out working</h2><p>Each one goes from the sketchbook to the thing it was made for. Press one to watch it big.</p></div><div class="rl-in">${REELS.map(([k, n, line, bg, ink]) => `<button type="button" class="reel" style="--bg:${bg};--ink:${ink}" data-reel="${k}"><span class="reel-v"><video data-src="/film/${k}.mp4" poster="/img/film/${k}.webp" muted loop playsinline preload="none"></video></span><b>${n}</b><span>${line}</span></button>`).join('')}</div>
<dialog class="rl-big" aria-label="Reel"><video playsinline loop muted controls></video><button type="button" class="btn inv">Close</button></dialog></section>` : ''}
${foot('ink')}` });
