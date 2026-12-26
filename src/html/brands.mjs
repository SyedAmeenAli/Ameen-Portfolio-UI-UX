import { layout, foot, img, src, esc, SHOWN } from './lib.mjs';
import { BRANDS, SKETCH } from '../../data/brands.mjs';
import { MARKS, bean, mark } from '../../data/marks.mjs';
import { nextUp } from './cases.mjs';
import { worldBand } from './worlds.mjs';
const INKS = [['#d01245', 'Red'], ['#00623b', 'Green'], ['#1b3bc0', 'Blue'], ['#3b0f45', 'Plum'], ['#ff6420', 'Orange'], ['#ffb300', 'Mango'], ['#c9dc2c', 'Lime'], ['#ff86ae', 'Pink']];
const M = { ...MARKS, goti: { box: MARKS.goti.box, svg: () => MARKS.goti.svg('currentColor', '#fbfaf6') }, motif: { box: '0 0 100 100', svg: () => bean('sk-b') } };
/** A mark with its pencil work, ready for lib/sketch.js. pad leaves room around it for the drawing. */
export const sketchBox = (k, s, m = M[k], pad = 0.34) => { const [x, y, w, h] = m.box.split(' ').map(Number), px = w * pad * (w > h * 2 ? 0.28 : 1), py = h * pad * (w > h * 2 ? 1.1 : 1); return `<svg viewBox="${[x - px, y - py, w + 2 * px, h + 2 * py].map((v) => +v.toFixed(2)).join(' ')}" aria-hidden="true"><g class="idea" fill="none" stroke="currentColor">${s.idea || ''}</g><g class="lines" fill="none" stroke="currentColor">${s.lines || ''}</g><g class="mark">${m.svg()}</g></svg>`; };
const HERO = {
  goti: () => `<canvas aria-hidden="true"></canvas><h1 class="bh-word" aria-label="Goti">${mark('goti', '', '#fff', '#4a0d4f')}</h1><button type="button" class="goti-push" aria-label="Push the marble in"></button><p class="goti-hint" aria-hidden="true">Push the marble</p><p class="bh-now"><output>Kala khatta</output><button type="button" class="chip" data-pop>Open another</button></p>`,
  dheel: () => `<canvas aria-hidden="true"></canvas><h1 class="bh-word" aria-label="Dheel">${mark('dheel')}</h1><div class="dheel-pad" tabindex="0" role="group" aria-label="Fly the kite with the arrow keys"></div><p class="bh-now"><output>Cross a string to cut it</output><button type="button" class="chip" data-swap>Change kite</button></p>`,
  khara: () => `<canvas aria-hidden="true"></canvas><h1 class="vh">Khara</h1><p class="bh-now"><span class="chips" role="group" aria-label="Pick a salt">${[['plain', 'Plain'], ['mirchi', 'Mirchi'], ['smoke', 'Smoke'], ['nimbu', 'Nimbu']].map(([k, n], i) => `<button type="button" class="chip" data-salt="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</span><button type="button" class="chip" data-shake>Shake it off</button></p>`,
  tilli: () => `<canvas aria-hidden="true"></canvas><h1 class="bh-word" aria-label="Tilli">${mark('tilli')}</h1><p class="bh-now"><output>Drag along the strip to strike</output><button type="button" class="chip" data-light>Light it for me</button></p><span class="tilli-strike" aria-hidden="true"></span>`,
  monas: () => `${img('monas/tower', '', { eager: true, cls: 'bh-pic wide' })}${img('monas/tower-tall', '', { eager: true, cls: 'bh-pic tall' })}<h1 class="bh-word" aria-label="Mona’s Baking">${mark('monas')}</h1>${img('monas/tower-cut', '', { eager: true, bare: true, cls: 'bh-cut' })}`,
  motif: () => `${img('motif/row', '', { eager: true, cls: 'bh-pic' })}<h1 class="bh-word motif-word" aria-label="Motif"><span aria-hidden="true">M<svg viewBox="0 0 100 100">${bean('hb')}</svg>TIF</span></h1>${img('motif/row-cut', '', { eager: true, bare: true, cls: 'bh-cut' })}`,
};
const TOY = {
  monas: () => `<div class="stack"><div class="stack-view" role="img" aria-label="A tower of Mona’s cake boxes. Drag to turn and shove it."></div><div class="stack-do"><p><output>3 boxes</output></p><div role="group" aria-label="Add a box">${[['cocoa', 'Chocolate', '#5c2417'], ['vanilla', 'Vanilla', '#f3c766'], ['pistachio', 'Pistachio', '#8fb84e'], ['berry', 'Strawberry', '#ef5b87']].map(([k, n, c]) => `<button type="button" class="slab" data-box="${k}" style="--c:${c}"><b>${n}</b></button>`).join('')}</div><button type="button" class="link" data-clear>Start again</button></div></div>`,
  motif: () => `<div class="print"><div><button type="button" class="print-pad" aria-label="Printing sheet, four by four. Arrow keys move, Enter turns a block."><canvas></canvas></button><div class="print-inks">${[0, 1].map((n) => `<div class="inks" role="group" aria-label="${n ? 'Second ink' : 'First ink'}">${INKS.slice(n * 4, n * 4 + 4).map(([c, l]) => `<button type="button" data-ink="${c}" style="--c:${c}" aria-label="${l}" aria-pressed="${c === ['#1b3bc0', '#ff86ae'][n]}"></button>`).join('')}</div>`).join('')}<button type="button" class="link" data-mix>Surprise me</button></div></div><div class="print-bag" role="img" aria-label="A coffee bag printed with your pattern. Drag to turn it."></div></div>`,
};
const say = (h, t, c = '') => `<section class="bsay ${c}"><h2>${h}</h2><p>${t}</p></section>`;
const block = (slug) => ([t, ...a]) => ({
  full: () => `<figure class="bfull">${img(a[0], a[1])}<figcaption>${a[1]}</figcaption></figure>`,
  say: () => say(a[0], a[1]),
  duo: () => `<figure class="bduo">${img(a[0], '', { sizes: '(min-width:900px) 50vw, 100vw' })}${img(a[1], '', { sizes: '(min-width:900px) 50vw, 100vw' })}<figcaption>${a[2]}</figcaption></figure>`,
  split: () => `<section class="bsplit">${img(a[0], a[1], { sizes: '(min-width:900px) 50vw, 100vw' })}<div><h2>${a[1]}</h2><p>${a[2]}</p><ul class="pots">${a[3].map(([n, c]) => `<li style="--c:${c}">${n}</li>`).join('')}</ul></div></section>`,
  sketch: () => `<section class="bsk" data-sketch="${a[0]}"><div class="bsk-say"><h2>${a[1]}</h2><p>${a[2]}</p><label class="bsk-in"><span>Pencil</span><input type="range" min="0" max="100" step="0.5" value="100" aria-label="From pencil to ink"><span>Ink</span></label></div><div class="paper">${sketchBox(a[0], SKETCH[a[0]])}</div></section>`,
  toy: () => `<section class="btoy" data-brand-toy="${a[0]}"><header><h2>${a[1]}</h2><p>${a[2]}</p></header>${TOY[slug]()}</section>`,
  kites: () => `<section class="kites"><header><h2>${a[0]}</h2><p>${a[1]}</p></header><ul>${Array.from({ length: 9 }, (_, i) => `<li><button type="button" aria-label="Kite ${i + 1}"><span>${img('dheel/kite-' + i, '', { sizes: '300px', bare: true })}</span></button></li>`).join('')}</ul></section>`,
  tins: () => `<section class="tins"><header><h2>${a[0]}</h2><p>${a[1]}</p></header><ul>${a[2].map(([k, n, l]) => `<li>${img('khara/' + k, `${n}, ${l}`, { sizes: '(min-width:900px) 25vw, 70vw' })}</li>`).join('')}</ul></section>`,
  labels: () => `<section class="labels"><header><h2>${a[0]}</h2><p>${a[1]}</p></header><ul>${a[2].map(([k, n]) => `<li>${img('tilli/' + k, n + ' label', { sizes: '(min-width:900px) 25vw, 70vw' })}</li>`).join('')}</ul></section>`,
})[t]();
export const brandPage = (p) => (assets) => { const b = BRANDS[p.slug], deep = SHOWN.filter((x) => x.depth || x.redesign), next = deep[(deep.findIndex((x) => x.slug === p.slug) + 1) % deep.length], toy = ['goti', 'dheel', 'khara', 'tilli'].includes(p.slug), tone = p.heroTone || 'w';
  return layout({ url: '/work/' + p.slug, title: p.name, desc: p.line + ' ' + p.intro, page: 'brand', cls: `brand b-${p.slug} e-${b.edge}`, assets, bg: p.bg, ink: p.ink, attr: ` data-brand="${p.slug}"`, body: `
<header class="bh" data-head="${tone}"${toy ? ' data-brand-toy="hero"' : ''} data-land>${HERO[p.slug]()}</header>
<section class="bintro" data-head="${p.tone || 'w'}"><p class="bintro-what">${p.what}</p><div><p>${p.intro}</p><p class="bintro-note">${p.note}</p></div></section>
<div class="bbody" data-head="${p.tone || 'w'}">${b.blocks.map(block(p.slug)).join('\n')}</div>
${worldBand(p.slug)}
${nextUp(next)}
${foot('ink')}` }); };
