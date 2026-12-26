import fs from 'node:fs';
import { PROJECTS, REDESIGNS, ORDER, fmtSize } from '../../data/projects.mjs';
import { spans } from '../lib/spans.js';
import { flares } from '../lib/flares.js';
const LOGO = flares(); export const mark = `<svg viewBox="-12 -2 244 224" aria-hidden="true">${['sl', 'sr', 'l', 'w', 'r'].map((k) => `<path data-l="${k}"${k[0] === 's' ? ' class="shoe"' : ''} d="${LOGO[k]}"/>`).join('')}</svg>`;
const letters = (t, w) => [...t].map((c) => `<span class="fw-l" data-w="${w}">${c}</span>`).join('');
export { spans };
export { PROJECTS, REDESIGNS, fmtSize };
const media = {}; for (const f of fs.readdirSync('data').filter((f) => /^media-.*\.json$/.test(f))) Object.assign(media, JSON.parse(fs.readFileSync('data/' + f)));
export const has = (k) => !!media[k];
export const dim = (k) => media[k];
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const src = (k, small) => `/img/${k}${small && media[k]?.s ? '-s' : ''}.webp`;
export const SITE = 'https://ameen-portfolio-sable.vercel.app', MAIL = 'amelio123ali@gmail.com';

/** Picture by key, with both sizes, its own colour behind it and real dimensions. */
export function img(k, alt = '', { sizes = '100vw', cls = '', eager = false, bare = false } = {}) {
  const m = media[k]; if (!m) throw new Error('no picture ' + k);
  return `<img src="/img/${k}.webp"${m.s ? ` srcset="/img/${k}-s.webp ${m.s}w, /img/${k}.webp ${m.w}w" sizes="${sizes}"` : ''} width="${m.w}" height="${m.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${bare ? '' : ` style="background:${m.c}"`}${cls ? ` class="${cls}"` : ''}>`;
}
export const fig = (k, cap, o = {}) => `<figure class="fig ${o.wide ? 'wide' : ''} ${o.cls || ''}">${img(k, o.alt || cap, { sizes: o.sizes || (o.wide ? '100vw' : '(min-width:900px) 60vw, 100vw') })}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

export const ALL = [...PROJECTS, ...REDESIGNS.map((r) => ({ ...r, kind: 'Redesign', year: 2026, sizeOf: 'an app icon', still: 'stills/' + r.slug, redesign: true, tall: true }))].sort((a, b) => b.size - a.size);
export const hrefOf = (p) => p.redesign ? `/redesign/${p.slug}` : p.depth ? `/work/${p.slug}` : p.live;
export const stillOf = (p) => p.still.includes('/') ? p.still : ({ 'laundrygo-1': 'laundrygo/02-home' }[p.still] || 'still/' + p.still);

export const SHOWN = ORDER.map((k) => ALL.find((p) => p.slug === k));
export const GROUPS = [['web', 'Websites'], ['app', 'Apps'], ['brand', 'Brands'], ['re', 'Redesigns']];
const PHONES = { laundrygo: ['laundrygo/01-onboarding-fresh', 'laundrygo/02-home', 'laundrygo/04-schedule-pickup'], aqarati: ['aqarati/home', 'aqarati/property', 'aqarati/map'], spotify: ['stills/spotify-today', 'stills/spotify'], pinterest: ['stills/pinterest-today', 'stills/pinterest'], facebook: ['stills/facebook-today', 'stills/facebook'] };
/** One picture in the gallery. Films play while you point at them. */
export function tile(p, span) {
  const out = !p.depth && !p.redesign, sz = { sizes: '(min-width:900px) 58vw, 100vw' };
  const pic = PHONES[p.slug] ? `<span class="tile-phones${p.redesign ? ' bare' : ''}">${PHONES[p.slug].map((k) => img(k, '', { sizes: '260px', bare: !!p.redesign })).join('')}</span>` : img(stillOf(p), '', { ...sz, cls: 'fly' });
  return `<li class="tile s${span}" data-g="${p.group}"><a href="${hrefOf(p)}"${out ? ' target="_blank" rel="noopener"' : ''} data-c="${p.bg}"><span class="tile-pic" style="background:${p.bg}">${pic}${p.film ? `<video data-hover="/film/${p.film}-m.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>` : ''}</span><span class="tile-cap"><b>${p.name}</b><span>${p.what}</span>${out ? '<i>Opens the real site</i>' : ''}</span></a></li>`;
}

/** One row of the "by size" list. The name is set in proportion to the real thing, on a log scale. */
export function row(p, i) {
  const t = (Math.log10(p.size) + 3.1) / (Math.log10(240) + 3.1); const out = !p.depth && !p.redesign; const k = stillOf(p);
  return `<li><a class="row" href="${hrefOf(p)}"${out ? ' target="_blank" rel="noopener"' : ''} data-c="${p.bg}" ${has(k) ? `data-peek="${src(k, true)}"` : ''} style="--t:${t.toFixed(3)};--c:${p.bg}"><span class="row-name f-${p.face || 'special'}">${p.name}</span><span class="row-size">${fmtSize(p.size)}</span><span class="row-line">${p.redesign ? 'Redesign. ' : ''}${p.line}${out ? ' <i>Opens the live site</i>' : ''}</span></a></li>`;
}

const NAV = [['/work', 'Projects', '#1c2f8a'], ['/redesigns', 'Redesigns', '#e60023'], ['/logos', 'Logos', '#ff7a2b'], ['/play', 'Playground', '#ff8fb3'], ['/worlds', 'QR worlds', '#bfe3f5'], ['/about', 'About', '#ffffff']];

export function layout({ url, title, desc, page, body, bg = '#fff', ink = '#000', cls = '', assets, share = 'share', attr = '' }) {
  const full = title ? `${title}, Ameen Ali` : 'Ameen Ali, UI/UX designer in Hyderabad';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="${bg}"><link rel="canonical" href="${SITE}${url === '/' ? '' : url}">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}/${share}.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/touch.png">
<link rel="preload" href="/fonts/special-gothic.woff2" as="font" type="font/woff2" crossorigin>${page === 'home' ? '<link rel="preload" href="/img/dive/0.webp" as="image" media="(min-width:760px)"><link rel="preload" href="/img/dive/0-s.webp" as="image" media="(max-width:759px)">' : ''}
<link rel="stylesheet" href="${assets.css}"><script>document.documentElement.classList.add('js')</script><script type="module" src="${assets.js}"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="head" data-t="k"><a class="me" href="/">${mark}<b>Ameen Ali</b><span>UI/UX designer, Hyderabad</span></a><nav aria-label="Main">${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}</nav><button type="button" class="menu-b" aria-haspopup="dialog">Menu</button></header>
<dialog class="menu" aria-label="Menu"><button type="button" class="menu-x">Close</button><nav aria-label="Menu">${[['/', 'Home', '#2a871c'], ...NAV].map(([h, n, c]) => `<a href="${h}" data-c="${c}">${n}</a>`).join('')}</nav><p><a class="link" href="mailto:${MAIL}">${MAIL}</a></p></dialog>
<main id="main" class="${cls}" data-page="${page}"${attr} style="--bg:${bg};--ink:${ink}">
${body}
</main>
</body>
</html>`;
}

export const foot = (tone = 'green') => `<footer class="foot ${tone}" data-head="w">
<div class="road"><button type="button" class="road-van" aria-label="A small delivery van. Press it to honk."><canvas></canvas></button></div>
<p class="foot-ask">Have something that needs designing? Write to me.</p>
<a class="foot-mail" href="mailto:${MAIL}">${MAIL.replace('@', '<wbr>@')}</a>
<div class="foot-end"><button type="button" class="btn line" data-copy="${MAIL}">Copy the address</button><p>Most of the shops, studios and brands here are made up, and each page says so. The van isn’t for hire, but you can <a class="link" href="/play#van">paint it yourself</a>.</p><nav aria-label="Pages">${NAV.map(([h, n]) => `<a class="link" href="${h}">${n}</a>`).join('')}</nav></div>
<div class="foot-word" aria-hidden="true"><span class="fw-a">${mark}</span>${letters('meen', 0)}<span class="fw-s"></span><span class="fw-a">${mark}</span>${letters('li', 1)}</div>
</footer>`;
