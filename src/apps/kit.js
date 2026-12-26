import { status } from './icons.mjs';
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const at941 = (min) => { const t = 9 * 60 + 41 + min; return `${Math.floor(t / 60) % 24}:${String(Math.floor(t) % 60).padStart(2, '0')}`; };

/** A 390 by 844 phone that scales itself to its host. */
export function phone(host, cls, inner = '') {
  const ph = el(`<div class="ph ${cls}"><div class="ph-s">${inner}</div></div>`); host.replaceChildren(ph); let k = 1;
  const fit = () => { k = Math.min(host.clientWidth / 412, host.clientHeight / 866) || 1; ph.style.setProperty('--k', k.toFixed(4)); }; const ro = new ResizeObserver(fit); ro.observe(host); fit();
  return { ph, s: ph.firstElementChild, k: () => k, off: () => ro.disconnect() };
}

/** Tab screens that slide past each other in the direction you're going. */
export function screens(root, names, { gsap, reduced }, onShow) {
  let now = names[0]; const get = (n) => root.querySelector(`.scr[data-s="${n}"]`); names.forEach((n) => { get(n).inert = n !== now; get(n).style.visibility = n === now ? '' : 'hidden'; });
  return { get now() { return now; }, go(n, quick) { if (n === now) { get(n).scrollTo({ top: 0, behavior: 'smooth' }); return; } const a = get(now), b = get(n), d = names.indexOf(n) > names.indexOf(now) ? 1 : -1; now = n; a.inert = true; b.inert = false; b.scrollTop = 0; onShow?.(n);
    if (reduced || quick) { a.style.visibility = 'hidden'; b.style.visibility = ''; gsap.set([a, b], { x: 0, opacity: 1 }); return; }
    b.style.visibility = ''; gsap.fromTo(b, { x: 60 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, ease: 'expo.out', clearProps: 'transform', overwrite: true }); gsap.to(a, { x: -40 * d, opacity: 0, duration: 0.18, ease: 'power2.in', overwrite: true, onComplete: () => { if (now !== a.dataset.s) a.style.visibility = 'hidden'; gsap.set(a, { x: 0, opacity: 1 }); } }); } };
}

/** Follow a sideways or free drag, in the phone's own pixels. */
export function drag(node, k, { start, move, end, free }) {
  let p = null; node.style.touchAction = free ? 'none' : 'pan-y';
  node.addEventListener('pointerdown', (e) => { if (e.button) return; p = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: e.timeStamp, v: 0 }; if (start?.(e) === false) { p = null; return; } });
  node.addEventListener('pointermove', (e) => { if (!p) return; const dx = (e.clientX - p.x) / k(), dy = (e.clientY - p.y) / k(); if (!p.on) { if (Math.hypot(dx, dy) < 5) return; if (!free && Math.abs(dy) > Math.abs(dx)) { p = null; return; } p.on = true; node.setPointerCapture(e.pointerId); } p.v = (dx - p.dx) / Math.max(1, e.timeStamp - p.t); p.t = e.timeStamp; p.dx = dx; p.dy = dy; move?.(dx, dy, e); });
  const up = (e) => { if (!p) return; const q = p; p = null; end?.(q.on ? q.dx : 0, q.v, !q.on, e); if (q.on) { const stop = (c) => { c.stopPropagation(); c.preventDefault(); }; node.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => node.removeEventListener('click', stop, { capture: true }), 60); } };
  node.addEventListener('pointerup', up); node.addEventListener('pointercancel', () => { if (p?.on) { const q = p; p = null; end?.(q.dx, 0, false); } p = null; });
}
/** Move things to where they now belong instead of jumping there. */
export function flip(nodes, change, { gsap, reduced }, opt = {}) {
  const was = new Map(nodes.map((n) => [n, n.offsetParent ? [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight] : null])); change(); if (reduced) return;
  nodes.forEach((n, i) => { const a = was.get(n); if (!n.isConnected || !n.offsetParent) return; const b = [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight]; if (!a) return gsap.fromTo(n, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'expo.out', clearProps: 'all', overwrite: true }); if (a.every((v, j) => Math.abs(v - b[j]) < 1)) return; gsap.fromTo(n, { x: a[0] - b[0], y: a[1] - b[1], scaleX: a[2] / b[2], scaleY: a[3] / b[3], transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: opt.d || 0.7, delay: (i % 12) * 0.012, ease: 'expo.inOut', clearProps: 'transform,transformOrigin', overwrite: true }); });
}
export const bar = status;
export function events() { const f = []; return { on: (g) => f.push(g), say: (n, v) => f.forEach((g) => g(n, v)) }; }

/** One full-screen layer at a time. It can grow out of whatever was tapped. */
export function layers(P, tabs, { gsap, reduced }) {
  let cur = null; const rest = (v) => [...P.s.children].forEach((c) => { if (!c.classList.contains('lay')) c.inert = v || (c.classList.contains('scr') && c.dataset.s !== tabs.now); });
  const clip = (e) => { const a = P.s.getBoundingClientRect(), b = e.getBoundingClientRect(), k = P.k(); return `inset(${Math.max(0, (b.top - a.top) / k).toFixed(0)}px ${Math.max(0, (a.right - b.right) / k).toFixed(0)}px ${Math.max(0, (a.bottom - b.bottom) / k).toFixed(0)}px ${Math.max(0, (b.left - a.left) / k).toFixed(0)}px)`; };
  return { get now() { return cur; }, open(l, { from, quick } = {}) { cur = l; l.inert = false; rest(true); gsap.set(l, { visibility: 'visible', yPercent: 0 }); if (!quick && !reduced) from ? gsap.fromTo(l, { clipPath: clip(from) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.6, ease: 'expo.inOut', clearProps: 'clipPath' }) : gsap.fromTo(l, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }); if (!quick) l.querySelector('[data-a=shut]')?.focus({ preventScroll: true }); },
    shut(to, quick) { if (!cur) return; const l = cur; cur = null; l.inert = true; rest(false); const end = () => gsap.set(l, { visibility: 'hidden', clearProps: 'clipPath' }); if (quick || reduced) return end(); to ? gsap.fromTo(l, { clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: clip(to), duration: 0.45, ease: 'expo.inOut', onComplete: end }) : gsap.to(l, { yPercent: 100, duration: 0.35, ease: 'power3.in', onComplete: end }); } };
}
