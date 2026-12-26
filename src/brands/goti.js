// Push the marble in. It falls through the word, the bottle fizzes, and the next flavour rises and floats it back home.
import { clamp, rnd, whileSeen, fit } from './kit.js';
const F = [['Kala khatta', '#4a0d4f', '#6d1a72'], ['Nimbu', '#3f7d00', '#5c9e0a'], ['Santra', '#d23c00', '#f05a14'], ['Gulab', '#c40d45', '#e42a62']];
export function hero(el, { gsap, reduced }) {
  const cv = el.querySelector('canvas'), b = el.querySelector('.goti-push'), svg = el.querySelector('svg'), m = svg.querySelector('.marble'), sw = m.querySelector('path'), say = el.querySelector('output'), c = fit(cv, el); let i = 0, next = 1, busy = false, down = 0;
  const st = { level: 0.0, amp: 3, y: 0, x: 0, r: 0, press: 0, fizz: 0 }, bub = [], ring = [];
  const bubble = (x, y, v = 0) => bub.length < 420 && bub.push({ x, y, r: rnd(1.5, 9) * (Math.random() < 0.08 ? 2 : 1), v: -rnd(60, 220) - v, p: rnd(6.3) });
  const place = () => { m.setAttribute('transform', `translate(${st.x.toFixed(1)} ${(st.y + st.press * 22).toFixed(1)}) rotate(${st.r.toFixed(1)} 206 86)`); };
  const U = () => svg.getScreenCTM().a, home = () => { const r = svg.getBoundingClientRect(), e = el.getBoundingClientRect(), k = U(); return { x: r.left - e.left + (206 - 8) * k, y: r.top - e.top + 96 * k, r: 60 * k }; };
  const draw = (dt, t) => { const { x, w, h } = c, y = h * (1 - st.level); x.fillStyle = F[i][1]; x.fillRect(0, 0, w, h);
    if (st.level > 0) { x.fillStyle = F[next][1]; x.beginPath(); x.moveTo(0, h); for (let q = 0; q <= w + 24; q += 24) x.lineTo(q, y + Math.sin(q * 0.011 + t * 3) * st.amp + Math.sin(q * 0.027 - t * 4.1) * st.amp * 0.5); x.lineTo(w, h); x.fill(); }
    if (st.fizz > 0) for (let n = 0; n < st.fizz * 7; n++) Math.random() < 0.7 && bubble(rnd(w), h + 10); else if (Math.random() < 0.10) bubble(rnd(w), h + 8);
    const top = st.level > 0 ? y : -20; for (let n = bub.length - 1; n >= 0; n--) { const q = bub[n]; q.y += q.v * dt; q.x += Math.sin(t * 5 + q.p) * 18 * dt; if (q.y < top) { bub.splice(n, 1); if (ring.length < 40 && top > 0) ring.push({ x: q.x, y: top, r: q.r, a: 0.8 }); continue; } x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fillStyle = 'rgba(255,255,255,.16)'; x.fill(); x.lineWidth = 1.3; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke(); }
    for (let n = ring.length - 1; n >= 0; n--) { const q = ring[n]; q.r += (q.big ? 900 : 60) * dt; q.a -= (q.big ? 1.5 : 2.6) * dt; if (q.a <= 0) { ring.splice(n, 1); continue; } x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.lineWidth = q.big ? 6 : 1.5; x.strokeStyle = `rgba(255,255,255,${q.a})`; x.stroke(); }
    if (down) st.press = clamp(st.press + dt * 2.3), place(), st.press >= 1 && pop(); };
  const settle = () => { i = next; next = (i + 1) % F.length; st.level = 0; busy = false; say.textContent = F[i][0]; sw.setAttribute('fill', F[i][1]); el.style.setProperty('--f', F[i][1]); };
  function pop() { if (busy) return; busy = true; down = 0; const h = home(), k = U(), fall = (c.h - h.y - h.r * 0.95) / k; ring.push({ x: h.x, y: h.y, r: h.r, a: 1, big: 1 }); for (let n = 0; n < 60; n++) bubble(h.x + rnd(-h.r, h.r), h.y + rnd(-h.r, h.r), rnd(300)); el.querySelector('.goti-hint').classList.add('gone');
    if (reduced) { settle(); st.press = 0; place(); draw(0.016, 0); return; }
    const tl = gsap.timeline({ onUpdate: place, onComplete: settle }); tl.to(st, { press: 0, duration: 0.08 }).to(st, { y: fall, duration: 0.72, ease: 'bounce.out' }, 0).to(st, { x: rnd() < 0.5 ? -120 : 130, r: 220, duration: 1.2, ease: 'power2.out' }, 0.3).to(st, { fizz: 1, duration: 0.3 }, 0.2).to(st, { level: 1.06, amp: 12, duration: 2.2, ease: 'sine.inOut' }, 0.8)
      .to(st, { y: 0, x: 0, r: 720, duration: 1.7, ease: 'sine.inOut' }, 1.28).to(st, { fizz: 0, amp: 3, duration: 0.6 }, 2.6).set(st, { r: 0 }); }
  const press = (e) => { if (busy || e.button) return; down = 1; }, lift = () => { if (!down) return; down = 0; gsap.to(st, { press: 0, duration: 0.5, ease: 'elastic.out(1,.35)', onUpdate: place }); };
  b.addEventListener('pointerdown', press); addEventListener('pointerup', lift); addEventListener('pointercancel', lift); b.addEventListener('click', (e) => { if (e.detail === 0 || st.press < 1) pop(); }); el.querySelectorAll('[data-pop]').forEach((q) => q.addEventListener('click', pop));
  draw(0.016, 0); const off = reduced ? () => {} : whileSeen(el, draw, gsap); return () => { off(); c.off(); gsap.killTweensOf(st); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); };
}
