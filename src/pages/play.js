import { wall } from '../lib/wall.js';
import { mix } from '../lib/mix.js';
import POSTERS from '../../data/posters.json';

export function init(main, ctx) {
  let gone = false; const { gsap, reduced, touch, lenis } = ctx, off = [], $ = (q) => main.querySelector(q), $$ = (q) => [...main.querySelectorAll(q)];

  /* posters */
  const box = $('.open'), pic = box.querySelector('.open-pic'), title = box.querySelector('h2'); let now = 0, from = null, back = null, closing = false;
  const put = (n, dir = 0) => { now = (n + POSTERS.length) % POSTERS.length; const p = POSTERS[now], im = new Image(p.w, p.h); im.src = `/img/${p.k}.webp`; im.alt = p.t; im.style.background = `url(/img/${p.k}-s.webp) 50%/100% 100%`; const old = pic.querySelector('img'); pic.append(im); title.textContent = p.t; const dark = parseInt(p.c.slice(1, 3), 16) * 0.3 + parseInt(p.c.slice(3, 5), 16) * 0.59 + parseInt(p.c.slice(5, 7), 16) * 0.11 < 130; box.style.setProperty('--ink', dark ? '#fff' : '#000'); if (old) { if (reduced) old.remove(); else { gsap.to(old, { xPercent: -dir * 130, rotate: -dir * 9, duration: 0.5, ease: 'power3.in', onComplete: () => old.remove() }); gsap.from(im, { xPercent: dir * 130, rotate: dir * 9, duration: 0.7, delay: 0.12, ease: 'expo.out' }); } gsap.to(box, { '--bg': p.c, duration: reduced ? 0 : 0.5 }); } else box.style.setProperty('--bg', p.c); return im; };
  const open = (n, rect, pt) => { from = rect; back = document.activeElement; pic.replaceChildren(); const im = put(n); box.showModal(); lenis?.stop(); if (reduced) return; const r = im.getBoundingClientRect(); gsap.fromTo(im, { x: rect.left - r.left, y: rect.top - r.top, scaleX: rect.width / r.width, scaleY: rect.height / r.height, transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: 'expo.inOut', clearProps: 'transform' }); const c = pt || { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }; box.style.setProperty('--cx', c.x + 'px'); box.style.setProperty('--cy', c.y + 'px'); gsap.fromTo(box, { '--q': 0 }, { '--q': 1, duration: 0.7, ease: 'expo.inOut' }); gsap.from(box.querySelector('.open-bar'), { y: 60, opacity: 0, duration: 0.5, delay: 0.5, ease: 'expo.out', clearProps: 'all' }); };
  const close = () => { if (closing) return; closing = true; const done = () => { closing = false; box.close(); lenis?.start(); back?.focus?.({ preventScroll: true }); }; if (reduced) return done(); gsap.to(pic, { scale: 0.2, opacity: 0, duration: 0.4, ease: 'power3.in' }); gsap.to(box, { '--q': 0, duration: 0.55, ease: 'expo.inOut', onComplete: () => { gsap.set(pic, { clearProps: 'all' }); done(); } }); };
  box.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); box.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) return +b.dataset.go ? put(now + +b.dataset.go, +b.dataset.go) : close(); if (!e.target.closest('img')) close(); }); box.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) put(now + d, d); });
  let sx = null; pic.addEventListener('pointerdown', (e) => { sx = e.clientX; }); pic.addEventListener('pointerup', (e) => { if (sx != null && Math.abs(e.clientX - sx) > 50) put(now + (e.clientX < sx ? 1 : -1), e.clientX < sx ? 1 : -1); sx = null; });
  let w = null; try { w = wall($('.wall-view'), { gsap, reduced, touch, onOpen: open }); } catch (e) { console.warn(e); } if (w) off.push(w.off);
  $$('.wall-list button').forEach((b) => { let r = null; b.addEventListener('focus', () => { if (w && b.matches(':focus-visible')) r = w.show(+b.dataset.i); }); b.addEventListener('click', () => open(+b.dataset.i, w && r ? r : b.getBoundingClientRect())); });

  /* decks: throw the top card, it goes to the bottom */
  $$('.deck').forEach((dk, di) => {
    const pile = dk.querySelector('.deck-pile'); let cards = [...pile.children], busy = false, x0 = null, dx = 0; const rest = (i) => ({ x: 0, y: 0, rotate: i ? ((i * 37 + di * 11) % 9) - 4 : 0, scale: 1 - Math.min(i, 3) * 0.012 });
    const lay = (d) => cards.forEach((c, i) => { c.style.zIndex = 20 - i; c.setAttribute('aria-hidden', i > 0); gsap.to(c, { ...rest(i), autoAlpha: i > 3 ? 0 : 1, duration: d, ease: 'expo.out', overwrite: 'auto' }); }); lay(0);
    const toss = (dir = 1) => { if (busy) return; busy = true; const c = cards[0]; const end = () => { cards = [...cards.slice(1), c]; busy = false; lay(0.5); }; if (reduced) return end(); gsap.to(c, { x: dir * pile.clientWidth * 1.25, y: -30, rotate: dir * 24, duration: 0.42, ease: 'power2.in', overwrite: 'auto', onComplete: () => { c.style.zIndex = 0; end(); } }); };
    pile.addEventListener('pointerdown', (e) => { if (busy || e.button) return; x0 = e.clientX; dx = 0; pile.setPointerCapture(e.pointerId); }); pile.addEventListener('pointermove', (e) => { if (x0 == null) return; dx = e.clientX - x0; gsap.set(cards[0], { x: dx, rotate: dx * 0.06 }); }); const up = (e) => { if (x0 == null) return; x0 = null; if (e.type === 'pointercancel') return lay(0.4); Math.abs(dx) > 60 ? toss(Math.sign(dx)) : Math.abs(dx) < 6 ? toss(di % 2 ? -1 : 1) : lay(0.4); }; pile.addEventListener('pointerup', up); pile.addEventListener('pointercancel', up); pile.addEventListener('dragstart', (e) => e.preventDefault());
    dk.querySelector('.deck-next').addEventListener('click', () => toss(di % 2 ? -1 : 1));
  });

  /* people, cut in three */
  const mx = $('.mix-in'); let mixed = null; const mo = new IntersectionObserver((es) => { if (!es.at(-1).isIntersecting || mixed) return; mo.disconnect(); mixed = mix(mx, { gsap, reduced, touch }); off.push(mixed.off); }, { rootMargin: '80% 0px' }); mo.observe(mx); off.push(() => mo.disconnect());

  /* posters that fly */
  const pl = $('.pl'), po = new IntersectionObserver((es) => { if (!es.at(-1).isIntersecting) return; po.disconnect(); import('../lib/planes.js').then((m) => { if (gone) return; try { const f = m.field(pl, { gsap, reduced }); off.push(f.off); pl.api = f.api; } catch (e) { console.warn(e); pl.classList.add('no3d'); pl.querySelector('.pl-say').textContent = 'The field needs 3D, and this browser has it turned off.'; } }); }, { rootMargin: '70% 0px' }); po.observe(pl); off.push(() => po.disconnect());

  /* the sketchbook and the van load when you get near them */
  let pressed = false; const by = new IntersectionObserver((es) => { const e = es.at(-1); if (!e.isIntersecting || pressed) return; pressed = true; by.disconnect(); import('../lib/press.js').then((m) => { if (gone) return; off.push(m.press($('.press'), { gsap, reduced })); }); }, { rootMargin: '60% 0px' }); by.observe($('.press')); off.push(() => by.disconnect());
  const near = new IntersectionObserver((es) => { const e = es.at(-1); if (!e.isIntersecting) return; near.disconnect(); import('../van/studio.js').then(async (m) => { if (gone) return; const end = await m.studio($('.van'), { gsap, reduced }); gone ? end() : off.push(end); }); }, { rootMargin: '60% 0px' }); near.observe($('.van')); off.push(() => near.disconnect());
  return () => { gone = true; off.forEach((f) => f()); if (box.open) box.close(); lenis?.start(); };
}
