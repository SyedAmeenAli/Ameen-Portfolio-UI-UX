import fs from 'node:fs';
import { layout, foot, img, esc, src, dim } from './lib.mjs';
import { vanSection } from './van.mjs';
import { pressSection } from './press.mjs';
import { DECKS } from '../../data/play.mjs';
import { svgOf } from './logos.mjs';
import { flat } from '../lib/qr.js';
const THROW = [0, 4, 11, 8, 2, 18, 13, 20], ROWS = ['Heads', 'Bodies', 'Legs'];
const POSTERS = JSON.parse(fs.readFileSync('data/posters.json', 'utf8'));

export const playPage = (assets) => layout({
  url: '/play', title: 'Playground', desc: 'Throw a poster as a paper plane, swap people’s heads, draw on a van. Things Ameen Ali makes for fun.', page: 'play', cls: 'play', assets,
  body: `
<section class="wall" data-head="k">
<div class="wall-top"><h1>Playground</h1><p>Things I make for fun. First, ${POSTERS.length} posters. Drag the wall, and press one to open it.</p><nav class="play-jump" aria-label="On this page">${[['throw', 'Throw a poster'], ['mix', 'Mix people up'], ['press', 'Make a poster'], ['van', 'Draw on the van'], ['posts', 'Posts']].map(([h, n]) => `<a class="link" href="#${h}">${n}</a>`).join('')}</nav></div>
<div class="wall-view"><canvas aria-hidden="true"></canvas><p class="wall-name" aria-hidden="true"></p>
<ul class="wall-list">${POSTERS.map((p, i) => `<li><button type="button" data-i="${i}" aria-label="Open ${esc(p.t)}">${img(p.k, '', { sizes: '(max-width:700px) 140px, 300px' })}</button></li>`).join('')}</ul></div>
</section>
<dialog class="open" aria-label="Poster"><div class="open-pic"></div><div class="open-bar"><h2></h2><div><button type="button" data-go="-1">Previous</button><button type="button" data-go="1">Next</button><button type="button" data-go="0">Close</button></div></div></dialog>

<section class="pl" id="throw" data-head="k">
<div class="pl-view"></div>
<div class="pl-text"><h2>Throw a poster</h2><p class="pl-say" role="status">Pick a poster and it folds itself.</p></div>
<div class="pl-far" aria-hidden="true"><b><span class="pl-num">0.0</span> m</b><span class="pl-best"></span></div>
<button type="button" class="pl-grab" aria-label="Hold the plane and flick it upwards, or press Enter to throw it"></button>
<div class="pl-foot"><div class="pl-pick" role="group" aria-label="Posters to throw">${THROW.map((i, n) => `<button type="button" data-i="${i}" aria-pressed="${n === 0}" aria-label="${esc(POSTERS[i].t)}">${img(POSTERS[i].k, '', { sizes: '70px' })}</button>`).join('')}</div><div class="pl-do"><button type="button" class="btn" data-do="throw">Throw it for me</button><button type="button" class="btn" data-do="again">Fold another</button></div></div>
</section>

<section class="mix" id="mix" data-head="k"><div class="play-head"><h2>Mix people up</h2><p>Twenty people I drew, cut in three. Drag the heads, the bodies or the legs. Tap somebody to make them jump.</p></div>
<div class="mix-in"><div class="mix-view"><canvas aria-hidden="true"></canvas>${ROWS.map((n) => `<div class="mix-row" role="slider" tabindex="0" aria-label="${n}" aria-valuemin="1" aria-valuemax="20" aria-valuenow="1"></div>`).join('')}</div>
<div class="mix-bar"><p class="mix-say" aria-live="polite"></p><div><button type="button" class="btn" data-do="spin">Spin all three</button><button type="button" class="btn" data-do="whole">Put them back</button><button type="button" class="btn" data-do="keep">Save the picture</button></div></div></div></section>

${pressSection()}

${vanSection()}

<section class="decks" id="posts" data-head="k"><div class="play-head"><h2>Posts for four made-up brands</h2><p>Throw the top one away to see the next one.</p></div>
<div class="decks-in">${DECKS.map(([n, l, bg, ink, ks]) => `<div class="deck" style="--bg:${bg};--ink:${ink}"><div class="deck-pile" role="group" aria-label="${n}, ${ks.length} posters">${ks.map((k, i) => `<div class="card" data-n="${i}">${img('social/' + k, `${n} poster ${i + 1}`, { sizes: '(min-width:900px) 18vw, 35vw' })}</div>`).join('')}</div><h3>${n}</h3><p>${l}</p><button type="button" class="deck-next">Next poster</button></div>`).join('')}</div></section>

<section class="next2" data-head="k"><a href="/logos" style="--bg:#ff7a2b;--ink:#1f0d05"><span class="next2-pic">${svgOf('geo-fox')}</span><b>Logos</b><i>They look back at you.</i></a><a href="/worlds" style="--bg:#2ec4b6;--ink:#06231f"><span class="next2-pic">${flat('https://ameen-portfolio-sable.vercel.app/about', '#06231f', '#2ec4b6', 1)}</span><b>QR worlds</b><i>Codes that grow into places.</i></a></section>

${foot()}` });
