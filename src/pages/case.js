import { TOYS as BASE } from '../lib/toys.js';
import { MORE } from '../lib/more.js';
import { dragScroll } from '../lib/drag.js';
import { bands } from '../lib/worldbox.js';
const TOYS = { ...BASE, ...MORE };

export function init(main, ctx) {
  const { gsap, reduced, how, lenis } = ctx, off = [bands(main, ctx)];
  main.querySelectorAll('[data-toy]').forEach((el) => { const end = TOYS[el.dataset.toy]?.(el, ctx); if (end) off.push(end); });
  main.querySelectorAll('.flow-in,.phones-in,.lineup').forEach((el) => off.push(dragScroll(el)));
  // "Use it here" sits at the top, the site opens in the film below it
  const far = main.querySelector('[data-live]'), stage = main.querySelector('.stage');
  if (far && stage) far.addEventListener('click', () => { lenis ? lenis.scrollTo(stage, { duration: 0.9 }) : stage.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    if (stage.classList.contains('using')) return; const f = document.createElement('iframe'); f.src = far.dataset.live; f.title = far.dataset.title; f.allow = 'fullscreen'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups'); stage.classList.add('using'); stage.append(f);
    const shut = stage.querySelector('.shut'); shut.hidden = false; shut.onclick = () => { f.remove(); shut.hidden = true; stage.classList.remove('using'); far.focus({ preventScroll: true }); }; });
  // the film starts inside the page and opens to the edges as you scroll into it
  if (stage && !reduced) { const open = () => { const r = stage.getBoundingClientRect(); if (r.bottom < 0) return; stage.style.setProperty('--in', Math.min(1, Math.max(0, (r.top - innerHeight * 0.08) / (innerHeight * 0.42))).toFixed(3)); }; addEventListener('scroll', open, { passive: true }); addEventListener('resize', open); open(); off.push(() => { removeEventListener('scroll', open); removeEventListener('resize', open); }); }
  if (!reduced && how !== 'back') { const ph = main.querySelectorAll('.lead-phones span'); if (ph.length) gsap.from(ph, { yPercent: 70, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: 0.1, clearProps: 'transform' }); }
  return () => off.forEach((f) => f());
}
