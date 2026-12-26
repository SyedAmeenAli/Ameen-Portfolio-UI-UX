import { layout, foot, img, fig, src, esc, has, PROJECTS, SHOWN, hrefOf, stillOf, row, ALL, tile, spans, GROUPS } from './lib.mjs';
import { CASES } from '../../data/cases.mjs';
import { TOYS as BASE } from './toys.mjs';
import { MORE, rooms } from './more.mjs';
import { worldBand } from './worlds.mjs';
const TOYS = { ...BASE, ...MORE };

const block = (p) => ([t, ...a]) => ({
  h: () => `<section class="say"><h2>${a[0]}</h2><p>${a[1]}</p></section>`,
  big: () => fig(a[0], a[1], { wide: true, cls: 'big' }),
  pair: () => `<div class="pair">${fig(a[0], a[1], { sizes: '(min-width:900px) 50vw, 100vw' })}${fig(a[2], a[3], { sizes: '(min-width:900px) 50vw, 100vw' })}</div>`,
  flow: () => `<div class="flow"><div class="flow-in" tabindex="0" role="group" aria-label="${esc(a[1])}">${a[0].map((k) => img(k, '', { sizes: '(min-width:900px) 46vw, 80vw' })).join('')}</div><p>${a[1]}</p></div>`,
  phones: () => `<div class="phones"><div class="phones-in" tabindex="0" role="group" aria-label="App screens">${a[0].map((k) => `<span>${img(k, '', { sizes: '300px' })}</span>`).join('')}</div><p>${a[1]}</p></div>`,
  toy: () => `<section class="toy toy-${a[0]}" data-toy="${a[0]}"><div class="toy-head"><h2>${a[1]}</h2><p>${a[2]}</p></div>${TOYS[a[0]]()}</section>`,
  rooms: () => rooms(a, p.live),
})[t]();

const SCREENS = { aqarati: ['aqarati/ar-home', 'aqarati/home', 'aqarati/property', 'aqarati/dark-home'], laundrygo: ['laundrygo/01-onboarding-fresh', 'laundrygo/02-home', 'laundrygo/04-schedule-pickup'] };
const show = (p, tone) => {
  if (p.film) return `<section class="stage" data-head="w" data-land><video data-src="/film/${p.film}.mp4" poster="${src(stillOf(p))}" muted loop playsinline aria-label="A recording of ${esc(p.name)} being used"></video><button type="button" class="shut btn" hidden>Close the site</button></section>`;
  if (SCREENS[p.slug]) return `<div class="lead-phones" data-head="${tone}">${SCREENS[p.slug].map((k) => `<span>${img(k, '', { sizes: '260px', eager: true })}</span>`).join('')}</div>`;
  return `<div class="lead" data-head="${tone}" data-land>${img(stillOf(p), p.name, { eager: true })}</div>`;
};
export const nextUp = (p, label = 'Next project') => `<nav class="nextp" data-head="${p.ink.startsWith('#f') || p.ink.startsWith('#e') ? 'w' : 'k'}" aria-label="${label}" style="--c:${p.bg};--i:${p.ink}"><a href="${hrefOf(p)}" data-c="${p.bg}"><span class="nextp-say"><span>${label}</span><b class="f-${p.face || 'special'}">${p.name}</b><span>${p.what}</span></span><span class="nextp-pic${p.redesign || p.tall ? ' tall' : ''}">${img(stillOf(p), '', { sizes: '50vw', cls: 'fly' })}</span></a></nav>`;

export const casePage = (p) => (assets) => {
  const deep = SHOWN.filter((x) => x.depth || x.redesign), next = deep[(deep.findIndex((x) => x.slug === p.slug) + 1) % deep.length], tone = p.ink === '#ffffff' || p.ink.startsWith('#f') || p.ink.startsWith('#e') ? 'w' : 'k';
  return layout({
    url: '/work/' + p.slug, title: p.name, desc: p.line + ' ' + p.intro, page: 'case', cls: 'case case-' + p.slug, assets, bg: p.bg, ink: p.ink, share: 'share',
    body: `
<header class="top" data-head="${tone}">
<h1 class="f-${p.face} top-name">${p.name}</h1>
<p class="top-kind">${p.what}</p>
<div class="top-text"><p>${p.intro}</p>${p.live ? `<p class="top-act"><a class="btn" href="${p.live}" target="_blank" rel="noopener">Open the real site</a>${p.film ? `<button type="button" class="link" data-live="${p.live}" data-title="${esc(p.name)}, live">Use it on this page</button>` : ''}</p>` : ''}</div>
</header>
${show(p, tone)}
<dl class="facts" data-head="${tone}"><div><dt>What I made</dt><dd>${p.kind}, ${p.year}</dd></div><div><dt>Made with</dt><dd>${p.made.join('. ')}</dd></div>${p.note ? `<div><dt>Good to know</dt><dd>${p.note}</dd></div>` : ''}${p.code ? `<div><dt>Code</dt><dd><a class="link" href="${p.code}" target="_blank" rel="noopener">Read it on GitHub</a></dd></div>` : ''}</dl>
<div class="body" data-head="${tone}">${(CASES[p.slug] || []).map(block(p)).join('\n')}</div>
${{ 'gachibowli-stadium': 'stadium', aqarati: 'aqarati' }[p.slug] ? worldBand({ 'gachibowli-stadium': 'stadium', aqarati: 'aqarati' }[p.slug]) : ''}
${nextUp(next)}
${foot('ink')}` });
};

export const workPage = (assets) => {
  const n = (g) => SHOWN.filter((p) => p.group === g).length;
  return layout({
    url: '/work', title: 'Projects', desc: 'Every project by Ameen Ali: websites, apps, brands and redesigns.', page: 'work', cls: 'work', assets, bg: '#fff', ink: '#000',
    body: `<header class="work-top" data-head="k"><h1>Projects</h1><p>${SHOWN.length} things I’ve designed. The first ${SHOWN.filter((p) => p.depth || p.redesign).length} have a full story behind them, the rest open the real site.</p></header>
<div class="work-bar" data-head="k"><div class="filt" role="group" aria-label="Show">${[['all', 'All', SHOWN.length], ...GROUPS.map(([g, l]) => [g, l, n(g)])].map(([g, l, c], i) => `<button type="button" data-g="${g}" aria-pressed="${!i}">${l}<sup>${c}</sup></button>`).join('')}</div><button type="button" class="link work-size" aria-pressed="false">List them by real size</button></div>
<ul class="gal" data-head="k">${((s) => SHOWN.map((p, i) => tile(p, s[i])).join(''))(spans(SHOWN.length))}</ul>
<div class="by-size" data-head="k" hidden><p>Each name is as big as the real thing it’s about, from a stadium down to one printed dot.</p><ol class="rows all">${ALL.map(row).join('')}</ol></div>${foot()}` });
};
