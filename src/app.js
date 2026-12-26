import Lenis from 'lenis';
import gsap from 'gsap';
import { headMark, wordmark } from './lib/strut.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const root = document.documentElement;
const green = getComputedStyle(root).getPropertyValue('--green').trim();

const lenis = reduced || touch ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 1, autoRaf: false });
if (lenis) gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const PAGES = {
  home: () => import('./pages/home.js'), work: () => import('./pages/work.js'), case: () => import('./pages/case.js'),
  brand: () => import('./pages/brand.js'), redesign: () => import('./pages/redesign.js'), redesigns: null, play: () => import('./pages/play.js'), about: () => import('./pages/about.js'), worlds: () => import('./pages/worlds.js'), logos: () => import('./pages/logos.js'),
};
let leave = [], run = 0;

/* ---- header picks up black or white from whatever is under it ---- */
const head = document.querySelector('.head'); let zones = [];
const readZones = () => { zones = [...document.querySelectorAll('#main [data-head]')].map((el) => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY, el.dataset.head]; }); tone(); };
const tone = () => { const y = scrollY + 34; let t = 'k'; for (const z of zones) if (y >= z[0] && y < z[1]) t = z[2]; if (head.dataset.t !== t) head.dataset.t = t; };
// it steps aside while you read down and comes back as soon as you scroll up
let was = 0; const hide = () => { const y = scrollY, dive = document.querySelector('.dive.live'); if (Math.abs(y - was) < 6) return; head.classList.toggle('away', y > was && y > 160 && !(dive && y < dive.offsetTop + dive.offsetHeight - 40)); was = y; };
addEventListener('scroll', () => { tone(); hide(); }, { passive: true }); head.addEventListener('focusin', () => head.classList.remove('away'));
new ResizeObserver(() => readZones()).observe(document.body); addEventListener('retone', () => readZones());

headMark(document.querySelector('.me'), { gsap, reduced });

/* ---- things every page uses ---- */
function common(main) {
  const off = [];
  // films load when near and play only while seen
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = innerWidth < 700 ? v.dataset.src.replace('.mp4', '-m.mp4') : v.dataset.src; if (!reduced) v.play?.().catch(() => {}); } else v.pause?.(); }), { rootMargin: '15% 0px' });
  main.querySelectorAll('video[data-src]').forEach((v) => io.observe(v)); off.push(() => io.disconnect());
  // a small picture follows the pointer over any list row that has one
  const rows = main.querySelectorAll('[data-peek]');
  if (rows.length && !touch) {
    const box = document.createElement('div'); box.className = 'peek'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    let x = 0, y = 0, cx = 0, cy = 0, on = false, now = null;
    const step = () => { const vx = x - cx; cx += vx * 0.16; cy += (y - cy) * 0.16; if (on || Math.abs(vx) > 0.4) box.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) translate(-50%,-50%) rotate(${gsap.utils.clamp(-7, 7, vx * 0.05).toFixed(2)}deg)`; };
    gsap.ticker.add(step);
    const over = (e) => { const r = e.target.closest?.('[data-peek]'); if (r === now) return; now = r; if (!r) { on = false; box.classList.remove('on'); return; } if (!on) { cx = x = e.clientX; cy = y = e.clientY; } on = true;
      const im = new Image(); im.src = r.dataset.peek; im.alt = ''; box.append(im); im.decode?.().catch(() => {}).finally(() => { im.classList.add('in'); setTimeout(() => { while (box.children.length > 1 && box.firstChild !== im) box.firstChild.remove(); }, 380); }); box.classList.add('on'); };
    const move = (e) => { x = Math.min(innerWidth - 190, Math.max(190, e.clientX + 40)); y = e.clientY; };
    main.addEventListener('pointerover', over); main.addEventListener('pointermove', move); main.addEventListener('pointerleave', () => { on = false; now = null; box.classList.remove('on'); });
    off.push(() => { gsap.ticker.remove(step); box.remove(); });
  }
  const road = main.querySelector('.road'); if (road) { let end, gone = false; const near = new IntersectionObserver((es) => { const e = es.at(-1); if (!e.isIntersecting) return; near.disconnect(); import('./van/road.js').then((m) => { if (!gone) end = m.drive(road, { gsap, reduced }); }).catch(() => {}); }, { rootMargin: '700px' }); near.observe(road); off.push(() => { gone = true; near.disconnect(); end?.(); }); }
  const word = main.querySelector('.foot-word'); if (word) off.push(wordmark(word, { gsap, reduced, touch }));
  main.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); const t = b.textContent; b.textContent = 'Copied'; setTimeout(() => { b.textContent = t; }, 1600); } catch { location.href = 'mailto:' + b.dataset.copy; } }));
  return () => off.forEach((f) => f());
}

async function start(main, how) {
  const name = main.querySelector('.top-name'); if (name && !reduced && how !== 'back') gsap.fromTo(name, { scale: 0.12 }, { scale: 1, duration: 0.9, ease: 'expo.out', clearProps: 'transform' });
  const id = ++run; leave = [common(main)];
  document.querySelectorAll('.head a').forEach((a) => { const p = new URL(a.href).pathname, here = location.pathname; const on = p === here || (p === '/work' && here.startsWith('/work/')) || (p === '/redesigns' && here.startsWith('/redesign/')); on ? a.setAttribute('aria-current', p === here ? 'page' : 'true') : a.removeAttribute('aria-current'); });
  readZones();
  const mod = await PAGES[main.dataset.page]?.(); if (id !== run) return;
  const end = await mod?.init?.(main, { lenis, reduced, touch, gsap, green, how }); if (end) id === run ? leave.push(end) : end();
  readZones();
}

/* ---- moving between pages: zoom in to go deeper, zoom out to go back ---- */
const cache = new Map();
// a project's name should arrive in its own lettering, so that font comes along with the page
const FACE = { anybody: '800 expanded 20px Anybody', climate: '20px Climate', jost: '500 20px Jost', funnel: '700 20px Funnel', archivo: '700 20px Archivo', anek: '800 20px Anek' };
const lettering = (t) => { const m = t.match(/class="f-(\w+) top-name"/), f = m && FACE[m[1]]; return f ? Promise.race([document.fonts.load(f), new Promise((r) => setTimeout(r, 700))]).then(() => t, () => t) : t; };
const get = (url) => { const k = url.pathname; if (!cache.has(k)) cache.set(k, fetch(url.pathname).then((r) => { if (!r.ok && r.status !== 404) throw new Error(r.status); return r.text(); }).then(lettering).catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
const parse = (html) => { const d = new DOMParser().parseFromString(html, 'text/html'); return { main: d.querySelector('#main'), title: d.title, theme: d.querySelector('meta[name=theme-color]')?.content }; };
let busy = false, waiting = null, shown = location.pathname;

function swap(next, y) {
  leave.forEach((f) => f()); leave = [];
  const old = document.querySelector('#main'); old.id = ''; old.replaceWith(next.main);
  document.title = next.title; if (next.theme) document.querySelector('meta[name=theme-color]').content = next.theme;
  lenis?.resize(); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); return old;
}
/** The picture inside a link, lifted off the page so it can travel. */
function lift(link) {
  const pic = link?.querySelector('.fly'); if (!pic || reduced) return null; const r = (pic.closest('.tile-pic,.nextp-pic') || pic).getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return null;
  const g = document.createElement('div'); g.className = 'ghost'; const im = new Image(); im.src = pic.currentSrc || pic.src; im.alt = ''; g.append(im); Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(g); return g;
}
async function land(g, main) {
  const el = main.querySelector('[data-land]'), r = el?.getBoundingClientRect(); if (!r || r.top > innerHeight * 0.96) { await gsap.to(g, { opacity: 0, duration: 0.25 }); g.remove(); return; }
  const pad = el.classList.contains('stage') ? parseFloat(getComputedStyle(main.querySelector('.top')).paddingLeft) : 0;
  el.style.visibility = 'hidden'; await gsap.fromTo(g, { clipPath: 'inset(0px 0px)' }, { left: r.left, top: r.top, width: r.width, height: r.height, clipPath: `inset(0px ${pad}px)`, duration: 0.8, ease: 'expo.inOut' }); el.style.visibility = ''; await gsap.to(g, { opacity: 0, duration: 0.25 }); g.remove();
}
async function go(url, { from, colour, push = true, back = false, y = 0, link } = {}) {
  if (busy) { waiting = [url, { from, colour, push, back, y }]; return; } busy = true; shown = url.pathname;
  try {
    const page = get(url);
    if (menu.open && !reduced) {
      // the menu is already covering the page, so it takes the colour of where you're going and closes onto it
      if (colour) menu.style.setProperty('--m', colour); menu.classList.add('gone'); const [html] = await Promise.all([page, new Promise((r) => setTimeout(r, 280))]); const n = parse(html);
      history.replaceState({ ...(history.state || {}), y: scrollY }, ''); if (push) history.pushState({ y: 0 }, '', url); swap(n, y); const run_ = start(n.main, 'cut'); await shut(); await run_;
    }
    else if (reduced) { if (menu.open) menu.close(); const n = parse(await page); if (push) history.pushState({ y: 0 }, '', url); swap(n, y); await start(n.main, 'cut'); }
    else if (back) {
      const n = parse(await page); const at = scrollY, was = location.pathname; if (push) history.pushState({ y: 0 }, '', url);
      const shell = document.createElement('div'); shell.className = 'leaving'; const old = document.querySelector('#main'); const key = go.was || was; const w = innerWidth, h = innerHeight;
      leave.forEach((f) => f()); leave = []; old.id = ''; old.after(n.main); old.style.top = -at + 'px'; shell.append(old); document.body.append(shell);
      document.title = n.title; if (n.theme) document.querySelector('meta[name=theme-color]').content = n.theme;
      lenis?.resize(); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
      start(n.main, 'back'); const links = [...n.main.querySelectorAll('a[href]')].filter((a) => new URL(a.href).pathname === key), pic = links.map((a) => a.querySelector('.tile-pic,.nextp-pic')?.getBoundingClientRect()).find((b) => b && b.bottom > 60 && b.top < h - 60 && b.width); const r = links.map((a) => a.getBoundingClientRect()).find((b) => b.top > 0 && b.bottom < h && b.width);
      const cx = r ? r.left + Math.min(r.width / 2, 140) : w / 2, cy = r ? r.top + r.height / 2 : h / 2, box = { t: 0, r: 0, b: 0, l: 0 };
      await gsap.to(box, { ...(pic ? { t: Math.max(0, pic.top), b: Math.max(0, h - pic.bottom), l: pic.left, r: w - pic.right } : { t: cy - 5, b: h - cy - 5, l: cx - 5, r: w - cx - 5 }), duration: 0.75, ease: 'expo.inOut', onUpdate: () => { shell.style.clipPath = `inset(${box.t}px ${box.r}px ${box.b}px ${box.l}px)`; } });
      if (pic) await gsap.to(shell, { opacity: 0, duration: 0.22 });
      shell.remove();
    } else {
      const px = document.createElement('div'); px.className = 'px'; px.style.background = colour || green; const p = from || { x: innerWidth / 2, y: innerHeight / 2 };
      const reach = 2 * Math.max(p.x, innerWidth - p.x, p.y, innerHeight - p.y) + 4; Object.assign(px.style, { width: reach + 'px', height: reach + 'px', left: p.x - reach / 2 + 'px', top: p.y - reach / 2 + 'px' }); document.body.append(px);
      const ghost = lift(link); lenis?.stop(); const grow = gsap.fromTo(px, { scale: 10 / reach }, { scale: 1, duration: 0.62, ease: 'expo.in' });
      const [html] = await Promise.all([page, grow]); const n = parse(html); const bg = n.main.style.getPropertyValue('--bg'); if (bg && bg !== colour) await gsap.to(px, { backgroundColor: bg, duration: 0.18 });
      const st = history.state || {}; history.replaceState({ ...st, y: scrollY }, ''); if (push) history.pushState({ y: 0 }, '', url);
      swap(n, y); lenis?.start(); const run_ = start(n.main, ghost ? 'fly' : 'in'); px.remove(); if (ghost) land(ghost, n.main); await run_;
    }
    const mark = url.hash.length > 1 && !back && document.getElementById(url.hash.slice(1)); if (mark) lenis ? lenis.scrollTo(mark, { duration: 1.1, force: true }) : mark.scrollIntoView();
    const h = document.querySelector('#main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  } catch (e) { console.warn(e); location.href = url; return; } finally { busy = false; }
  // A link was pressed while the page was still moving: go there now
  const w = waiting; waiting = null; if (w && w[0].pathname !== shown) { go.was = shown; return void go(...w); }
  // Back was pressed again while the page was still moving: catch up with the address
  if (location.pathname !== shown) go(new URL(location.href), { push: false, back: true, y: history.state?.y || 0 });
}

/* ---- the menu on small screens: it opens out of its button and closes back into it ---- */
const menu = document.querySelector('.menu'), menuB = document.querySelector('.menu-b'), M = { r: 0 };
const cut = () => menu.style.setProperty('--r', M.r + 'px');
menuB.addEventListener('click', () => { menu.showModal(); lenis?.stop(); const far = Math.hypot(innerWidth, innerHeight) * 1.05; gsap.killTweensOf(M); if (reduced) { M.r = far; cut(); return; } gsap.to(M, { r: far, duration: 0.6, ease: 'expo.inOut', onUpdate: cut }); gsap.fromTo('.menu nav a', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: 'expo.out', stagger: 0.05, delay: 0.22 }); });
async function shut() { if (!menu.open) return; gsap.killTweensOf(M); if (!reduced) await gsap.to(M, { r: 0, duration: 0.5, ease: 'expo.inOut', onUpdate: cut }); menu.close(); menu.classList.remove('gone'); menu.style.removeProperty('--m'); M.r = 0; lenis?.start(); }
menu.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); menu.querySelector('.menu-x').addEventListener('click', () => shut()); matchMedia('(min-width:760px)').addEventListener('change', (e) => { if (e.matches && menu.open) { menu.close(); M.r = 0; lenis?.start(); } });

const inside = (a) => a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && !/\.\w+$/.test(a.pathname);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]'); if (!inside(a) || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  if (a.pathname === location.pathname) { const spot = a.hash.length > 1 && document.getElementById(a.hash.slice(1)); if (a.hash && !spot) return; e.preventDefault(); shut(); if (spot) { lenis ? lenis.scrollTo(spot, { duration: 1.5, force: true }) : spot.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; } lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); return; }
  e.preventDefault(); const r = a.getBoundingClientRect(); const key = e.detail === 0; go.was = location.pathname;
  go(new URL(a.href), { link: a, from: key ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: e.clientX, y: e.clientY }, colour: a.dataset.c, back: a.hasAttribute('data-up') || a.pathname === '/' || (a.pathname === '/work' && location.pathname.startsWith('/work/')) || (a.pathname === '/redesigns' && location.pathname.startsWith('/redesign/')) });
});
document.addEventListener('pointerover', (e) => { const a = e.target.closest?.('a[href]'); if (inside(a) && a.pathname !== location.pathname) get(new URL(a.href)).catch(() => {}); }, { passive: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('popstate', (e) => { waiting = null; if (busy || location.pathname === shown) return; go.was = shown; go(new URL(location.href), { push: false, back: true, y: e.state?.y || 0 }); });
addEventListener('pagehide', () => history.replaceState({ ...(history.state || {}), y: scrollY }, ''));

if (history.state?.y) (lenis ? lenis.scrollTo(history.state.y, { immediate: true, force: true }) : scrollTo(0, history.state.y));
document.fonts?.ready.then(readZones);
start(document.querySelector('#main'), 'load');
