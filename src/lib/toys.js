const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
const clock = (h, twelve) => { let m = Math.round(h * 60 / 5) * 5, H = Math.floor(m / 60) % 24; m %= 60; const mm = String(m).padStart(2, '0'); return twelve ? `${H % 12 || 12}:${mm} ${H < 12 ? 'am' : 'pm'}` : `${H}:${mm}`; };
/** Show the visitor the control moves by nudging it once, the first time it is seen. */
function nudge(el, input, gsap, reduced, from, to, set) {
  if (reduced) return () => {}; let touched = false, t; const stop = () => { touched = true; t?.kill(); }; input.addEventListener('pointerdown', stop); input.addEventListener('keydown', stop);
  const io = new IntersectionObserver((es) => { const e = es.at(-1); if (e.isIntersecting && !touched) { io.disconnect(); const o = { v: from }; t = gsap.to(o, { v: to, duration: 1.9, ease: 'power2.inOut', delay: 0.25, onUpdate: () => { input.value = o.v; set(o.v); } }); } }, { threshold: 0.5 });
  io.observe(el); return () => { io.disconnect(); t?.kill(); };
}

export const TOYS = {
  lights(el, { gsap, reduced }) {
    const box = el.querySelector('.lights'), n = box.querySelector('.night'), b = box.querySelector('button'); let on = false, tl;
    b.addEventListener('click', () => { on = !on; b.setAttribute('aria-pressed', on); box.dataset.on = +on; tl?.kill();
      // big lamps strike, flicker, then settle
      tl = gsap.timeline(); if (reduced) tl.set(n, { opacity: +on }); else if (on) tl.set(n, { filter: 'brightness(.25)' }).to(n, { opacity: 1, duration: 0.7, ease: 'power2.in' }).set(n, { filter: 'brightness(1.5)' }, '+=.12').set(n, { filter: 'brightness(.35)' }, '+=.06').set(n, { filter: 'brightness(1.25)' }, '+=.14').set(n, { filter: 'brightness(.6)' }, '+=.05').to(n, { filter: 'brightness(1)', duration: 0.9, ease: 'power2.out' }); else tl.to(n, { filter: 'brightness(.25)', duration: 0.25 }).to(n, { opacity: 0, duration: 0.9, ease: 'power2.inOut' }); });
    return () => tl?.kill();
  },

  sun(el, { gsap, reduced }) {
    const input = el.querySelector('input'), out = el.querySelector('output'), say = el.querySelector('.sun-say'), word = el.querySelector('.sun-floor span'), im = [2, 3, 4].map((n) => el.querySelector('.sun-' + n));
    const W = [['cook', 7.8, 'Breakfast. The word lands by the counter, so that’s where everyone is.'], ['learn', 10.3, 'The light has walked across the floor, and the books and cushions went with it.'], ['sleep', 13.1, 'Noon, the worst of it outside. The roof says the only sensible thing.'], ['talk', 16.4, 'The sun comes in low from the west and people come back.']];
    let last = '';
    const set = (v) => { const h = +v; im[0].style.opacity = smooth(8.4, 10.4, h); im[1].style.opacity = smooth(14, 16.6, h); im[2].style.opacity = smooth(17.6, 19.2, h);
      let k = 0; W.forEach((w, i) => { if (Math.abs(w[1] - h) < Math.abs(W[k][1] - h)) k = i; }); const near = Math.abs(W[k][1] - h), show = h < 6.6 || h > 18.2 ? 0 : 1 - smooth(0.55, 1.2, near), lean = (12.2 - h) * 7.5;
      if (word.textContent !== W[k][0]) word.textContent = W[k][0];
      word.style.opacity = (show * 0.95).toFixed(3); word.style.setProperty('--b', (0.6 + (1 - show) * 14 + near * 1.5).toFixed(1) + 'px'); word.style.transform = `translateX(${(-lean * 0.34).toFixed(2)}vw) rotateX(64deg) skewX(${lean.toFixed(1)}deg) scaleY(${(1 + Math.abs(lean) * 0.012).toFixed(3)})`;
      const text = h > 18.2 ? 'After dark the roof has nothing to say. You decide.' : show < 0.12 ? (h < 6.8 ? 'The sun isn’t over the hill yet.' : 'The light is on its way to the next word.') : W[k][2]; if (text !== last) say.textContent = last = text;
      out.textContent = clock(h, true); input.setAttribute('aria-valuetext', `${clock(h, true)}, ${show > 0.3 ? W[k][0] : 'no word'}`); };
    input.addEventListener('input', () => set(input.value)); set(input.value); return nudge(el.querySelector('.sun'), input, gsap, reduced, 7.8, 10.3, set);
  },

  lineup(el, { gsap, reduced }) {
    const lift = []; el.querySelectorAll('.look').forEach((l) => { const pic = l.querySelector('.look-pic'), name = l.querySelector('p span');
      l.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return; l.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); const c = b.getAttribute('aria-label'); name.textContent = c[0].toUpperCase() + c.slice(1);
        const old = pic.querySelector('img:last-of-type'), im = new Image(); im.src = b.dataset.k; im.alt = old.alt; await im.decode().catch(() => {}); if (b.getAttribute('aria-pressed') !== 'true') return; pic.append(im);
        // the colour runs down the cloth
        gsap.fromTo(im, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduced ? 0 : 0.75, ease: 'power2.inOut', onComplete() { [...pic.querySelectorAll('img')].slice(0, -1).forEach((x) => x.remove()); } }); lift.push(im); }); });
    return () => gsap.killTweensOf(lift);
  },

  ripe(el, { gsap, reduced }) {
    const box = el.querySelector('.ripe'), input = el.querySelector('input'), word = el.querySelector('.ripe-word'), out = el.querySelector('output'), dish = el.querySelector('.ripe-dish');
    // stage: word, from hour, background, ink, dish
    const G = [['Unripe', 8, '#c8d983', '#270011', 'Green eggs, running'], ['Blush', 12, '#fe9c4e', '#270011', 'Burrata over hot apricots'], ['Ripe', 17, '#e42e06', '#ffe9d6', 'Spaghetti, ruined tomatoes'], ['Overripe', 22, '#270011', '#ff6a3c', 'Black cherry and fig tart']]; let now = 'Unripe', spans = [...word.children];
    const set = (v) => { const h = +v; let k = 0; G.forEach((g, i) => { if (h >= g[1]) k = i; }); const n = G[Math.min(k + 1, 3)], t = k < 3 ? smooth(n[1] - 1.1, n[1], h) : 0, dark = k === 2 ? t > 0.5 : k > 1;
      box.style.setProperty('--rb', blend(G[k][2], n[2], t)); box.style.setProperty('--ri', k < 3 && t > 0.5 ? n[3] : G[k][3]);
      if (now !== G[k][0]) { now = G[k][0]; word.innerHTML = [...now].map((c) => `<span>${c}</span>`).join(''); spans = [...word.children]; dish.textContent = G[k][4]; }
      const fit = { Unripe: 1, Blush: 1.08, Ripe: 1.5, Overripe: 0.74 }[now]; word.style.fontSize = `min(${(20.5 * fit).toFixed(2)}vw,${(58 * Math.min(1, fit)).toFixed(1)}svh)`;
      const y = 1979 + clamp((h - 8) / 17) * 71; spans.forEach((s, i) => { const q = Math.round(clamp(y + Math.sin(i * 2.3 + h) * 7, 1979, 2050) / 2.5) * 2.5; if (s._y !== q) { s._y = q; s.style.fontVariationSettings = `'YEAR' ${q}`; } });
      out.textContent = clock(h); input.setAttribute('aria-valuetext', `${clock(h)}, ${now}`); };
    input.addEventListener('input', () => set(input.value)); set(input.value); return nudge(box, input, gsap, reduced, 8, 18.6, set);
  },

  heal(el, { gsap, reduced }) {
    const box = el.querySelector('.heal'), b = box.querySelector('button'), h = box.querySelector('.healed'), say = box.querySelector('.heal-say'), o = { r: 0 }; let done = false, t;
    const put = () => h.style.setProperty('--r', o.r); const talk = (s) => { if (say.textContent !== s) say.textContent = s; };
    const press = (e) => { if (e.type === 'keydown' && (e.repeat || ![' ', 'Enter'].includes(e.key))) return; if (e.type === 'keydown') e.preventDefault(); t?.kill(); if (done) { done = false; o.r = 0; put(); talk('Dropped it again'); return; } talk('Keep holding'); t = gsap.to(o, { r: 62, duration: reduced ? 0.3 : 1.7 * (1 - o.r / 62), ease: 'power1.in', onUpdate: put, onComplete() { done = true; talk('Fixed by lunch'); } }); };
    const let_ = () => { if (done || !o.r) return; t?.kill(); talk('Let go too early'); t = gsap.to(o, { r: 0, duration: 0.5, ease: 'power3.out', onUpdate: put }); };
    b.addEventListener('pointerdown', press); b.addEventListener('keydown', press); b.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('pointerup', let_); addEventListener('pointercancel', let_); b.addEventListener('keyup', let_); b.addEventListener('blur', let_); put();
    return () => { t?.kill(); removeEventListener('pointerup', let_); removeEventListener('pointercancel', let_); };
  },

  spin(el, { reduced }) {
    const b = el.querySelector('.spin'), im = [...el.querySelectorAll('img')]; let a = 0, v = 0, raf = 0, last = null, seen = false, moved = 0;
    const ang = (e) => { const r = b.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    const step = () => { a += v; if (last == null) v *= 0.985; im.forEach((x, i) => { x.style.transform = `rotate(${(a - i * v * 0.55).toFixed(2)}deg)`; if (i) x.style.opacity = Math.min(0.34, Math.abs(v) * 0.035) * (1 - i / 7); }); raf = Math.abs(v) > 0.02 || last != null ? requestAnimationFrame(step) : 0; }; const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    const kick = (n) => { if (reduced) { a += 60; v = 0; } else v = Math.max(-34, Math.min(34, v + n)); go(); };
    b.addEventListener('pointerdown', (e) => { last = ang(e); moved = 0; b.setPointerCapture(e.pointerId); }); b.addEventListener('pointermove', (e) => { if (last == null) return; let d = ang(e) - last; d = ((d + 540) % 360) - 180; last = ang(e); moved += Math.abs(d); a += d * 0.4; v = v * 0.6 + d * 0.4; go(); });
    const up = () => { last = null; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('click', () => { if (moved < 4) kick(16); });
    const io = new IntersectionObserver((es) => { const e = es.at(-1); if (e.isIntersecting && !seen) { seen = true; io.disconnect(); if (!reduced) kick(13); } }, { threshold: 0.4 }); io.observe(b); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  },

  /* one phone, two versions of the same screen, and a line you drag between them */
  wipe(el, { gsap, reduced }) {
    const box = el.querySelector('.wipe'), ph = box.querySelector('.wipe-phone'), input = box.querySelector('input'), pics = [...ph.querySelectorAll('span')]; let s = 'home', p = 'ar', on = false;
    const show = () => pics.forEach((q) => { q.hidden = q.dataset.pic !== s || !(q.classList.contains('en') || q.classList.contains(p)); }), set = (v) => { ph.style.setProperty('--w', v + '%'); input.setAttribute('aria-valuetext', Math.round(v) + ' percent'); };
    box.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { s = b.dataset.s; show(); box.querySelectorAll('[data-s]').forEach((q) => q.setAttribute('aria-pressed', q === b)); })); box.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { p = b.dataset.p; box.dataset.pair = p; show(); box.querySelectorAll('[data-p]').forEach((q) => q.setAttribute('aria-pressed', q === b)); if (!reduced) { const o = { v: 0 }; gsap.to(o, { v: 62, duration: 0.8, ease: 'power3.out', onUpdate: () => { input.value = o.v; set(o.v); } }); } }));
    const at = (e) => { const r = ph.getBoundingClientRect(), v = clamp((e.clientX - r.left) / r.width) * 100; input.value = v; set(v); }; ph.addEventListener('pointerdown', (e) => { on = true; ph.setPointerCapture(e.pointerId); at(e); }); ph.addEventListener('pointermove', (e) => on && at(e)); const up = () => { on = false; }; ph.addEventListener('pointerup', up); ph.addEventListener('pointercancel', up);
    input.addEventListener('input', () => set(+input.value)); show(); set(46); return nudge(el, input, gsap, reduced, 100, 46, set);
  },
  /* the real app, running in a phone on this page */
  aqlive(el) { const ph = el.querySelector('.aqlive-phone'), b = ph.querySelector('button'); b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = 'https://aqarati-final-ui-ux.vercel.app'; f.title = 'Aqarati, the working app'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups'); ph.append(f); ph.classList.add('on'); b.textContent = 'Starting'; f.addEventListener('load', () => { b.hidden = true; f.focus(); }); }); return () => ph.querySelector('iframe')?.remove(); },
};
