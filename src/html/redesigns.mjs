import { layout, foot, img, esc, has, REDESIGNS } from './lib.mjs';
import { STUDIES } from '../../data/redesigns.mjs';
import { logo } from '../apps/icons.mjs';

const tone = (c) => c === '#ffffff' ? 'w' : 'k';
const pair = (slug, scr, name, live) => `<figure class="was"><figcaption>${name} today</figcaption><div class="device" data-today="${slug}:${scr}" role="img" aria-label="${name} today, redrawn: ${scr}"></div></figure>
<figure class="now"><figcaption>My redesign</figcaption><div class="device" data-app="${slug}:${scr}" role="group" aria-label="My ${name} redesign, a working phone: ${scr}"></div>${live || ''}</figure>`;

export const redesignPage = (r) => (assets) => {
  const s = STUDIES[r.slug], i = REDESIGNS.findIndex((x) => x.slug === r.slug), next = REDESIGNS[(i + 1) % REDESIGNS.length], t = tone(r.ink);
  return layout({ url: '/redesign/' + r.slug, title: `${r.name} redesign`, desc: s.intro, page: 'redesign', cls: 'redesign rd-' + r.slug, assets, bg: r.bg, ink: r.ink, body: `
<section class="r-hero" data-head="${t}"><div class="r-say"><i class="r-logo">${logo(r.slug, 64, '#fff')}</i><h1>${r.name}, redesigned</h1><p class="r-intro">${s.intro}</p><p class="r-not">A practice project. ${r.name} didn’t ask for it and isn’t involved.</p><a class="btn" href="#use">Use my version</a></div>
<div class="r-pair">${pair(r.slug, 'home', r.name)}</div></section>
${s.screens.map(([k, name, lead, notes], j) => `<section class="cmp${j % 2 ? ' flip' : ''}" data-cmp="${k}" data-head="k" style="--tone:${s.tones[j]}"><header><h2>${name}</h2><p>${lead}</p></header>
<div class="cmp-pair">${pair(r.slug, k, r.name)}</div>
<div class="cmp-notes"><p class="cmp-how">What changed. Tap a line to see where it is.</p><ol>${notes.map(([a, b, is], n) => `<li><button type="button" data-note="${n + 1}" aria-pressed="false"><b>${n + 1}</b><span><strong>${a}</strong>${b}</span>${is ? `<em>${is === 'new' ? 'New' : 'Removed'}</em>` : ''}</button></li>`).join('')}</ol>${j ? '' : `<button type="button" class="cmp-taps link" data-taps aria-pressed="false">Light up everything you can tap</button><p class="cmp-count" role="status"></p>`}</div></section>`).join('\n')}
<section class="use" id="use" data-head="${t}"><div class="use-say"><h2>Now you try it</h2><p>It’s a working phone. Here are three small jobs. Each one ticks itself off.</p><ol class="use-jobs">${s.tasks.map(([a, b, c], n) => `<li data-job="${n}"><i aria-hidden="true"></i><div><h3>${a}</h3><p>${b}</p><details><summary>Give me a hint</summary>${c}</details></div></li>`).join('')}</ol><p class="use-done" role="status"></p></div>
<div class="use-phone"><div class="device" data-app="${r.slug}:home" data-main role="group" aria-label="My ${r.name} redesign, a working phone"></div></div>
<div class="use-jump"><h3>Or jump to a screen</h3><div role="group" aria-label="Screens">${s.jump.map(([k, n], x) => `<button type="button" data-jump="${k}" aria-pressed="${!x}">${n}</button>`).join('')}</div><p>${s.sound}</p></div></section>
<section class="kit" data-head="k"><div class="kit-say"><h2>What it’s made of</h2><div class="kit-colours">${s.colours.map(([c, n, w]) => `<div class="${c === 'cover' ? 'cv' : ''}" style="--c:${c === 'cover' ? '#7a41b0' : c}"><i></i><p><b>${n}</b>${c === 'cover' ? '' : `<span>${c}</span>`}<br>${w}</p></div>`).join('')}</div>
<div class="kit-type" style="font-family:${s.font[0]}"><p>${s.font[3]}</p></div><p class="kit-font"><b>${s.font[1]}</b>${s.font[2]}</p></div>
<div class="kit-ray"><div class="device" data-app="${r.slug}:home" data-ray role="img" aria-label="The home screen with its measurements"></div><button type="button" class="btn" data-xray aria-pressed="false">Show the measurements</button></div></section>
<section class="honest" data-head="k"><div><h2>${s.why[0]}</h2><p>${s.why[1]}</p><a class="link" href="${s.why[2][1]}" target="_blank" rel="noopener">${s.why[2][0]}</a></div><div><h2>${s.cost[0]}</h2><p>${s.cost[1]}</p></div><div><h2>${s.test[0]}</h2><p>${s.test[1]}</p></div></section>
<a class="r-next" href="/redesign/${next.slug}" data-c="${next.bg}" data-head="${tone(next.ink)}" style="--c:${next.bg};--i:${next.ink}"><span>Next redesign</span><b>${next.name}</b>${has('stills/' + next.slug) ? img('stills/' + next.slug, '', { sizes: '40vw', bare: true }) : ''}</a>
${foot('ink')}` });
};

export const redesignsPage = (assets) => layout({ url: '/redesigns', title: 'Redesigns', desc: 'Five apps, redrawn. Each one shows today’s app next to a version you can use.', page: 'redesigns', cls: 'reds', assets, body: `
<header class="reds-top" data-head="k"><h1>Redesigns</h1><p>Five apps, drawn as they are now and as I’d make them. My versions work, so you can use them.</p></header><div class="reds-in">${REDESIGNS.map((r) => `<a class="red" href="/redesign/${r.slug}" data-c="${r.bg}" data-head="${tone(r.ink)}" style="--c:${r.bg};--i:${r.ink}"><div class="red-say"><i>${logo(r.slug, 44, r.ink === '#ffffff' ? '#fff' : '#000')}</i><h2>${r.name}</h2><p>${r.line}</p><span class="link">See today and my version</span></div>${has('stills/' + r.slug) ? `<div class="red-pix">${img(`stills/${r.slug}-today`, `${r.name} today`, { sizes: '30vw', bare: true })}${img(`stills/${r.slug}`, `My ${r.name} redesign`, { sizes: '30vw', bare: true })}</div>` : ''}</a>`).join('')}</div>${foot()}` });
