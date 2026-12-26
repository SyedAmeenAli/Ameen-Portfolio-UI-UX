import { layout, foot, img, src, SHOWN, REDESIGNS, has } from './lib.mjs';
import fs from 'node:fs';

const spot = (stop, k, x, y, href, name, face, c, extra = '') => `<a class="spot f-${face}" href="${href}" data-stop="${stop}" data-k="${k}" data-x="${x}" data-y="${y}" data-c="${c}" ${extra}><b>${name}</b></a>`;
const dive = JSON.parse(fs.readFileSync('data/dive.json'));
const icon = (i, href, name, c) => `<a class="spot icon" href="${href}" data-stop="5" data-k="5" data-x="${dive.icons[i][0]}" data-y="${dive.icons[i][1]}" data-w="${dive.iconSize}" data-h="${dive.iconSize}" data-c="${c}" aria-label="${name}"></a>`;
const stop = (name, face, line, href, c, cta) => `<div class="stop"><a class="stop-in" href="${href}" data-c="${c}"><span class="stop-name f-${face}">${name}</span><span class="stop-line">${line}</span><span class="link">${cta}</span></a></div>`;

const people = fs.readdirSync('public/img/people').map((f) => 'people/' + f.replace('.webp', ''));
const crowd = ['stylish-man-in-black-suit', 'woman-holding-motorcycle-helmet', 'lemon-woman-posing-in-couture', 'retired-boxer-in-relaxed-stance', 'anthropomorphic-fish-chef-holdin', 'woman-wearing-mask-coat', 'elegant-cake-lady-posing', 'muscular-butcher-holding-cleaver', 'fashion-girl-standing-confidently', 'pizza-slice-standing-confidently', 'man-holding-document-folder', 'chaotic-artist-girl-holding-pain', 'bird-man-leaning-forward', 'woman-in-red-dress-illustration'].map((n) => 'people/' + n).filter((k) => people.includes(k));

const deep = SHOWN.filter((p) => p.depth).length;
const DOORS = [
  ['/work', 'Projects', `${deep} websites, apps and brands with the full story, and ${SHOWN.filter((p) => !p.depth && !p.redesign).length} more to open.`, '#1c2f8a', '#fff', ['still/stadium-4', 'still/overripe-1', 'monas/tower', 'goti/row', 'still/fixwell-1', 'still/nida-2', 'still/biais-1'], ''],
  ['/redesigns', 'Redesigns', 'Spotify, Pinterest, Facebook, YouTube and WhatsApp. Today’s app next to mine, and mine works.', '#e60023', '#fff', ['stills/spotify', 'stills/pinterest', 'stills/facebook', 'stills/spotify-today', 'stills/pinterest-today', 'stills/facebook-today'], 'door-tall'],
  ['/logos', 'Logos', 'Twenty of them. They move when you get close, and you can take any of them back to pencil.', '#ff5c4d', '#000', ['fluidra', 'geo-fox', 'octopus', 'altivia', 'castle-flag', 'oculis', 'heron', 'zayka'].map((k) => 'door/lg-' + k), ''],
  ['/worlds', 'QR worlds', 'Codes that grow into small places. They still scan, and you can grow one from your own link.', '#9fd4ff', '#000', ['garden', 'monas', 'dheel', 'goti', 'amelio', 'khara', 'tilli'].map((k) => 'door/wd-' + k), ''],
  ['/work/atlas', 'Amelio Atlas', 'My own design library, free to use. Books, colours, fonts, effects and studios.', '#f7c93b', '#000', ['atlas/home', 'atlas/colours', 'atlas/books', 'atlas/looks', 'atlas/rules', 'atlas/effects'], ''],
  ['/play', 'Playground', 'Fold a poster into a plane and throw it. Mix up my characters. Load the press.', '#ff8fb3', '#000', crowd.slice(0, 10), 'door-people'],
];

export const home = (assets) => layout({
  url: '/', title: '', page: 'home', cls: 'home', assets, bg: '#2a871c', ink: '#fff',
  desc: 'Ameen Ali designs websites, apps, brands and packaging, from a stadium down to a single pixel. Based in Hyderabad.',
  body: `
<section class="dive" data-head="w" aria-label="My work, from a stadium to a pixel">
<div class="dive-pin">
<canvas aria-hidden="true"></canvas>
<div class="stops">
<div class="stop first"><div class="stop-in"><h1><span>I design at every size,</span> <span>from a stadium</span> <span>to a pixel.</span></h1><p class="stop-line">I’m Ameen Ali, a UI/UX designer in Hyderabad. I make websites, apps and brands. Scroll to fall through some of them.</p><a class="link" href="#here">Or skip to what’s here</a></div></div>
${stop('Nīḍa', 'anybody', 'A website for an architecture studio that draws with shade.', '/work/nida', '#2536d8', 'See the project')}
${stop('BIAIS', 'jost', 'An online clothing shop that opens like a night out.', '/work/biais', '#1d0f09', 'See the project')}
${stop('OVER<br>RIPE', 'climate', 'A restaurant website that ripens as you scroll.', '/work/overripe', '#c8d983', 'See the project')}
${stop('Fixwell', 'funnel', 'A phone repair website that shows the price first.', '/work/fixwell', '#ff7a2b', 'See the project')}
<div class="stop slim"><div class="stop-in"><span class="stop-name f-special">Every icon opens a project</span><span class="stop-line">Including Spotify, Pinterest and Facebook, which I redesigned. Tap one.</span></div></div>
<div class="stop last"></div>
</div>
${spot(0, 0, 0.5, 0.262, '/work/gachibowli-stadium', 'Gachibowli Stadium', 'anek', '#1c2f8a')}
${spot(3, 3, 0.405, 0.29, '/work/motif', 'Motif', 'special', '#d01245')}
${spot(3, 3, 0.79, 0.335, '/work/monas', 'Mona’s', 'special', '#f58fb0')}
${icon(0, '/work/motif', 'Motif', '#d01245')}${icon(1, '/work/fixwell', 'Fixwell', '#ff7a2b')}${icon(2, '/work/monas', 'Mona’s Baking', '#f58fb0')}
${icon(3, '/redesign/pinterest', 'Pinterest, redesigned', '#e60023')}${icon(4, '/redesign/spotify', 'Spotify, redesigned', '#1ed760')}${icon(5, '/redesign/facebook', 'Facebook, redesigned', '#0866ff')}
${icon(6, '/work/aqarati', 'Aqarati', '#825c3f')}${icon(7, '/work/laundrygo', 'LaundryGo', '#c62828')}${icon(8, '/work/tilli', 'Tilli', '#ffd400')}
<div class="scale" aria-hidden="true"><span>285 m</span><i></i></div>
<nav class="ruler" aria-label="Jump to a size">${[['240 m', 'Stadium'], ['30 m', 'House'], ['1.8 m', 'Person'], ['28 cm', 'Plate'], ['15 cm', 'Phone'], ['1 cm', 'Icon'], ['55 µm', 'Pixel']].map(([s, n]) => `<button type="button"><b>${n}</b><span>${s}</span></button>`).join('')}</nav>
</div>
</section>

<section class="pitch" data-head="w">
<svg class="lines" viewBox="0 0 1200 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3.2"><path pathLength="1" d="M600 -10V790"/><circle pathLength="1" cx="600" cy="390" r="183"/><circle cx="600" cy="390" r="4" fill="#fff"/></g></svg>
<h2>That green is one pixel. It sits in an icon, on a phone, in a hand, at a table, in a house, on a football pitch. I design for all of them.</h2>
<p>I design websites and build them, and I make apps, brands, packaging and drawings. I’m studying graphic design, and I take freelance work.</p>
</section>

<section class="doors" id="here" data-head="k" aria-label="What’s here">
${DOORS.map(([href, name, line, bg, ink, pics, cls], i) => `<a class="door ${cls}${i ? '' : ' on'}" href="${href}" data-c="${bg}" data-head="${ink === '#fff' ? 'w' : 'k'}" style="--bg:${bg};--ink:${ink}"><span class="door-say"><b>${name}</b><span>${line}</span></span><span class="door-pics" aria-hidden="true"><span>${[0, 1].map(() => pics.map((k) => img(k, '', { sizes: '400px', bare: cls !== '' })).join('')).join('')}</span></span></a>`).join('\n')}
</section>

<section class="three" aria-label="Redesigns">
${REDESIGNS.map((r) => `<a class="pane" data-head="${r.slug === 'spotify' ? 'k' : 'w'}" href="/redesign/${r.slug}" data-c="${r.bg}" style="--bg:${r.bg};--ink:${r.ink}"><h2>${r.name},<br>redesigned</h2><p>${r.line}</p><span class="link">Use my version</span><span class="pane-phone">${img('stills/' + r.slug, '', { sizes: '340px', bare: true })}</span></a>`).join('')}
</section>

<section class="crowd" data-head="k">
<div class="crowd-top"><h2>I also draw the people who’d show up.</h2><p>Twenty-five of them, in ink. They live in the playground, where you can cut them up and mix their heads, bodies and legs.</p><a class="btn" href="/play">Go to the playground</a></div>
<div class="crowd-line">${crowd.map((k) => `<span>${img(k, '', { sizes: '200px' })}</span>`).join('')}</div>
</section>
${foot()}`,
});
