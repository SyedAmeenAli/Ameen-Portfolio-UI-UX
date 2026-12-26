import { initDive } from '../dive/index.js';

export function init(main, ctx) {
  const { gsap, reduced } = ctx, off = [initDive(main.querySelector('.dive'), ctx)];
  // one door is always open: the one you point at, or on a phone the one nearest the middle of the screen
  const doors = [...main.querySelectorAll('.door')], open = (d) => doors.forEach((x) => x.classList.toggle('on', x === d));
  doors.forEach((d) => { d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(d); }); d.addEventListener('focus', () => open(d)); });
  if (ctx.touch || innerWidth < 900) { const look = () => { const box = doors[0].parentElement.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return; const t = Math.min(0.999, Math.max(0, (innerHeight * 0.55 - box.top) / box.height)); open(doors[(t * doors.length) | 0]); }; addEventListener('scroll', look, { passive: true }); off.push(() => removeEventListener('scroll', look)); }
  if (reduced) return () => off.forEach((f) => f());

  // pitch lines are painted as you arrive
  const pitch = main.querySelector('.pitch'), lines = pitch.querySelector('.lines');
  const draw = () => { const r = pitch.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; lines.style.setProperty('--draw', Math.min(1, Math.max(0, 1 - r.top / innerHeight) * 1.15).toFixed(3)); };
  addEventListener('scroll', draw, { passive: true }); draw(); off.push(() => removeEventListener('scroll', draw));

  // the crowd does a wave when it comes into view, and anyone you touch hops
  const crowd = [...main.querySelectorAll('.crowd-line span')];
  const hop = (el, h = 34) => { if (gsap.isTweening(el)) return; gsap.timeline().to(el, { scaleY: 0.94, scaleX: 1.03, duration: 0.1, ease: 'power1.out' }).to(el, { y: -h, scaleY: 1.03, scaleX: 0.99, duration: 0.24, ease: 'power2.out' }).to(el, { y: 0, duration: 0.22, ease: 'power2.in' }).to(el, { scaleY: 0.95, scaleX: 1.02, duration: 0.07 }).to(el, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' }); };
  const io = new IntersectionObserver((es) => { const e = es.at(-1); if (e.isIntersecting) { crowd.forEach((c, i) => gsap.delayedCall(i * 0.07, () => hop(c, 46))); io.disconnect(); } }, { threshold: 0.45 });
  io.observe(main.querySelector('.crowd-line')); crowd.forEach((c) => c.addEventListener('pointerenter', () => hop(c)));
  off.push(() => { io.disconnect(); gsap.killTweensOf(crowd); });
  return () => off.forEach((f) => f());
}
