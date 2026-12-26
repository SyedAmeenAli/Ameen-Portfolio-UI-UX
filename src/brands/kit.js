// Small helpers every brand page shares.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
/** Runs fn(dt, t) every frame, only while the element is on screen. */
export const whileSeen = (el, fn, gsap) => { let on = false, last = 0; const go = (t) => { const d = Math.min(0.05, t - last || 0.016); last = t; fn(d, t); }; const io = new IntersectionObserver((es) => { const e = es.at(-1); if (e.isIntersecting === on) return; on = e.isIntersecting; if (on) { last = gsap.ticker.time; gsap.ticker.add(go); } else gsap.ticker.remove(go); }); io.observe(el); return () => { io.disconnect(); gsap.ticker.remove(go); }; };
/** Once, when the element is well in view. */
export const once = (el, fn, threshold = 0.45) => { const io = new IntersectionObserver((es) => { if (es.at(-1).isIntersecting) { io.disconnect(); fn(); } }, { threshold }); io.observe(el); return () => io.disconnect(); };
/** A canvas that fills its box, in css pixels. */
export function fit(cv, box, on, cap = 2) { const x = cv.getContext('2d'), o = { x, w: 0, h: 0 }; const size = () => { const w = box.clientWidth, h = box.clientHeight, d = Math.min(devicePixelRatio, cap); if (!w || !h || (w === o.w && h === o.h)) return; o.w = w; o.h = h; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); on?.(w, h); }; size(); const ro = new ResizeObserver(size); ro.observe(box); o.off = () => ro.disconnect(); return o; }
export const spot = (el, e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
