import { spans } from '../lib/spans.js';

/** The gallery: filter it, let the films play under the pointer, or see everything at its real size. */
export function init(main, { gsap, reduced, touch, how, lenis }) {
  const gal = main.querySelector('.gal'), tiles = [...gal.children], tabs = [...main.querySelectorAll('.filt button')], size = main.querySelector('.work-size'), list = main.querySelector('.by-size'); let kind = 'all', run = 0;
  const box = (t) => t.querySelector('.tile-pic').getBoundingClientRect();

  function filter(g) {
    if (g === kind) return; kind = g; const id = ++run; tabs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === g)); gsap.killTweensOf(tiles.map((t) => t.querySelector('.tile-pic')).concat(tiles)); gsap.set(tiles, { clearProps: 'opacity,transform' }); tiles.forEach((t) => gsap.set(t.querySelector('.tile-pic'), { clearProps: 'transform,clipPath' }));
    const was = new Map(tiles.filter((t) => !t.hidden).map((t) => [t, box(t)])), stay = tiles.filter((t) => g === 'all' || t.dataset.g === g), s = spans(stay.length);
    stay.forEach((t) => t.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; })); tiles.forEach((t) => { const i = stay.indexOf(t); t.hidden = i < 0; t.className = 'tile' + (i < 0 ? '' : ' s' + s[i]); });
    lenis?.resize(); if (reduced) return; const H = innerHeight;
    stay.forEach((t, i) => { const pic = t.querySelector('.tile-pic'), a = was.get(t), b = box(t); if (b.top > H * 1.3 && (!a || a.top > H * 1.3)) return;
      if (!a || a.top > H * 0.92 || a.bottom < 0) { gsap.fromTo(pic, { clipPath: 'inset(16% 12% 16% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65, delay: Math.min(0.2, i * 0.03), ease: 'expo.out', clearProps: 'clipPath' }); return; }
      // slide and scale from where it was, and hide whatever the old shape didn't show
      const k = a.width / b.width, cut = Math.max(0, 1 - a.height / (b.height * k)) * 100; gsap.fromTo(pic, { x: a.left - b.left, y: a.top - b.top, scale: k, clipPath: `inset(0% 0% ${cut.toFixed(2)}% 0%)` }, { x: 0, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.out', clearProps: 'transform,clipPath' }); });
    gsap.fromTo(stay.map((t) => t.querySelector('.tile-cap')), { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.25, clearProps: 'opacity', onComplete() { if (id === run) return; } });
  }
  tabs.forEach((b) => b.addEventListener('pointerenter', () => tiles.forEach((t) => { if (t.dataset.g === b.dataset.g) t.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; }); })));
  tabs.forEach((b) => b.addEventListener('click', () => { if (!gal.hidden) filter(b.dataset.g); else { toggle(false); filter(b.dataset.g); } }));

  function toggle(on) {
    size.setAttribute('aria-pressed', on); size.textContent = on ? 'Back to pictures' : 'List them by real size'; gal.hidden = on; list.hidden = !on; lenis?.resize(); if (reduced) return;
    if (on) gsap.fromTo([...list.querySelectorAll('.row-name')].slice(0, 9), { fontSize: 19 }, { fontSize: (i, el) => { el.style.fontSize = ''; const f = getComputedStyle(el).fontSize; el.style.fontSize = '19px'; return f; }, duration: 0.9, ease: 'expo.out', stagger: 0.02, clearProps: 'fontSize' });
    else gsap.from(tiles.filter((t) => !t.hidden).slice(0, 7).map((t) => t.querySelector('.tile-pic')), { clipPath: 'inset(50% 50% 50% 50%)', duration: 0.7, ease: 'expo.out', stagger: 0.04, clearProps: 'clipPath' });
  }
  size.addEventListener('click', () => toggle(gal.hidden === false));

  // point at a film to play it. on a phone, the one in the middle of the screen plays
  const play = (t, on) => { const v = t.querySelector('video'); if (!v || reduced) return; if (on) { if (!v.src) v.src = v.dataset.hover; v.play().then(() => t.classList.add('on')).catch(() => {}); } else { t.classList.remove('on'); v.pause(); } };
  const off = [];
  if (touch) { const io = new IntersectionObserver((es) => es.forEach((e) => play(e.target, e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' }); tiles.forEach((t) => io.observe(t)); off.push(() => io.disconnect()); }
  else tiles.forEach((t) => { t.addEventListener('pointerenter', () => play(t, true)); t.addEventListener('pointerleave', () => play(t, false)); t.addEventListener('focusin', () => play(t, true)); t.addEventListener('focusout', () => play(t, false)); });
  if (!reduced && how !== 'back') gsap.fromTo(tiles.slice(0, 5).map((t) => t.querySelector('.tile-pic')), { clipPath: 'inset(16% 12% 16% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', stagger: 0.07, clearProps: 'clipPath' });
  return () => off.forEach((f) => f());
}
