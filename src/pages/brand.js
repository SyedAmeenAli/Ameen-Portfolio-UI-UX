import { once } from '../brands/kit.js';
import { sketch } from '../lib/sketch.js';
import { bands } from '../lib/worldbox.js';
const T = { goti: () => import('../brands/goti.js'), dheel: () => import('../brands/dheel.js'), khara: () => import('../brands/khara.js'), tilli: () => import('../brands/tilli.js'), monas: () => import('../brands/monas.js'), motif: () => import('../brands/motif.js') };
export async function init(main, ctx) {
  const { gsap, reduced } = ctx, off = [bands(main, ctx)]; let gone = false; const slug = main.dataset.brand;
  main.querySelectorAll('[data-sketch]').forEach((el) => off.push(sketch(el, ctx)));
  // the wordmark is piped or printed on as you arrive
  const pipe = main.querySelectorAll('.bh-word path[pathLength]'); if (pipe.length && !reduced && ctx.how !== 'back') gsap.fromTo(pipe, { strokeDasharray: '1 1.2', strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: (i) => [0.7, 0.45, 0.6, 0.7, 0.4, 0.25][i] || 0.5, stagger: { each: 0.42 }, ease: 'power1.inOut', delay: 0.25, onComplete: () => pipe.forEach((p) => p.removeAttribute('style')) });
  const boxes = [...main.querySelectorAll('[data-brand-toy]')]; for (const el of boxes) { const near = new IntersectionObserver(async (es) => { if (!es.at(-1).isIntersecting) return; near.disconnect(); const m = await T[slug](); if (gone) return; try { const end = m[el.dataset.brandToy](el, ctx); el.classList.add('live'); if (end) off.push(end); } catch (e) { el.classList.add('flat'); console.warn(e); } }, { rootMargin: '500px' }); near.observe(el); off.push(() => near.disconnect()); }
  return () => { gone = true; off.forEach((f) => f()); };
}
export { once };
