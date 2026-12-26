// The colour wall and the page picker.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const inkOn = (bg, set = []) => { const own = set.filter((c) => ratio(c, bg) >= 4.5).sort((a, b) => ratio(b, bg) - ratio(a, bg))[0]; return own || (ratio('#000000', bg) > ratio('#ffffff', bg) ? '#000000' : '#ffffff'); };
/** Runs fn every frame, only while the element is on screen. */
const whileSeen = (el, fn, gsap) => { let on = false; const io = new IntersectionObserver((es) => { const e = es.at(-1); if (e.isIntersecting === on) return; on = e.isIntersecting; on ? gsap.ticker.add(fn) : gsap.ticker.remove(fn); }); io.observe(el); return () => { io.disconnect(); gsap.ticker.remove(fn); }; };

export const MORE = {
  wada(el, { gsap, reduced }) {
    const box = el.querySelector('.wada'), sw = [...box.querySelectorAll('.wada-wall button')], say = box.querySelector('.wada-say'), names = box.querySelector('.wada-names'), next = box.querySelector('[data-next]'); let D, pick = -1, sets = [], at = 0, dead = false, touched = false;
    const cols = () => getComputedStyle(sw[0].parentElement).gridTemplateColumns.split(' ').length;
    const show = (n) => { const set = D.s[n], c = set.map((i) => D.c[i][1]), big = [...c].sort((a, b) => lum(b) - lum(a)); const w = [big[0], ...c.filter((x) => x !== big[0])]; while (w.length < 4) w.push(w[w.length - 2]);
      w.slice(0, 4).forEach((h, i) => { box.style.setProperty('--w' + i, h); box.style.setProperty('--t' + i, inkOn(h, c)); }); box.style.setProperty('--ink', ratio('#000000', w[0]) > ratio('#ffffff', w[0]) ? '#000' : '#fff');
      sw.forEach((b, i) => b.classList.toggle('in', set.includes(i)));
      say.textContent = `${D.c[pick][0]} is in ${sets.length} of the 348 sets. This is set ${n + 1}.`; next.hidden = sets.length < 2;
      names.replaceChildren(...set.map((i) => { const li = document.createElement('li'), b = document.createElement('button'), dot = document.createElement('i'), t = document.createElement('span'), h = document.createElement('small'); b.type = 'button'; dot.style.background = D.c[i][1]; t.textContent = D.c[i][0]; h.textContent = D.c[i][1]; b.append(dot, t, h); b.addEventListener('click', () => choose(i)); li.append(b); return li; })); };
    const choose = (i, n) => { if (!D || dead) return; pick = i; sets = D.s.map((s, k) => s.includes(i) ? k : -1).filter((k) => k >= 0); at = n === undefined ? 0 : Math.max(0, sets.indexOf(n)); const mates = new Set(sets.flatMap((k) => D.s[k])), N = cols(), cx = i % N, cy = (i / N) | 0; box.classList.add('picked');
      sw.forEach((b, k) => { b.style.transitionDelay = reduced ? '0s' : (Math.hypot(k % N - cx, ((k / N) | 0) - cy) * 0.022).toFixed(3) + 's'; b.classList.toggle('mate', mates.has(k)); b.classList.toggle('me', k === i); b.setAttribute('aria-pressed', k === i); b.tabIndex = k === i ? 0 : -1; }); show(sets[at]); };
    const any = () => { const n = (Math.random() * D.s.length) | 0; choose(D.s[n][0], n); };
    fetch('/wada.json').then((r) => r.json()).then((d) => { if (dead) return; D = d; choose(58, d.s.findIndex((s) => s.length === 4 && s.includes(58))); });
    box.querySelector('.wada-wall').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { touched = true; choose(+b.dataset.i); } });
    box.querySelector('.wada-wall').addEventListener('keydown', (e) => { const i = sw.indexOf(document.activeElement), N = cols(), to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + N, ArrowUp: i - N }[e.key]; if (to === undefined || !sw[to]) return; e.preventDefault(); sw[i].tabIndex = -1; sw[to].tabIndex = 0; sw[to].focus(); });
    next.addEventListener('click', () => { touched = true; at = (at + 1) % sets.length; show(sets[at]); }); box.querySelector('[data-any]').addEventListener('click', () => { touched = true; any(); });
    const tabs = [...box.querySelectorAll('.wada-as button')], pics = [...box.querySelectorAll('.wada-pic svg')]; tabs.forEach((b) => b.addEventListener('click', () => { tabs.forEach((x) => x.setAttribute('aria-pressed', x === b)); pics.forEach((p) => { const on = p.dataset.as === b.dataset.as; p.toggleAttribute('hidden', !on); if (on && !reduced) gsap.fromTo(p, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'expo.out' }); }); }));
    // the first time you see it, it changes its mind twice so you know it can
    const calls = []; const io = new IntersectionObserver((es) => { const e = es.at(-1); if (!e.isIntersecting) return; io.disconnect(); if (!reduced) [1.1, 2.5].forEach((t) => calls.push(gsap.delayedCall(t, () => { if (!touched && D) any(); }))); }, { threshold: 0.5 }); io.observe(box);
    return () => { dead = true; io.disconnect(); calls.forEach((c) => c.kill()); };
  },

  rooms(el, { gsap, reduced }) {
    const D = JSON.parse(el.querySelector('script').textContent), bs = [...el.querySelectorAll('[data-room]')], a = el.querySelector('.rooms-pic a'), line = el.querySelector('.rooms-line'), pics = Object.fromEntries([...el.querySelectorAll('[data-pic]')].map((p) => [p.dataset.pic, p])); let now = bs[0].dataset.room, z = 1;
    const open = (b) => { const k = b.dataset.room; if (k === now) return; const down = bs.indexOf(b) > bs.findIndex((x) => x.dataset.room === now), old = pics[now], p = pics[k]; now = k; bs.forEach((x) => x.setAttribute('aria-pressed', x === b)); line.textContent = D[k][0]; a.href = D[k][1]; p.hidden = false; p.style.zIndex = ++z; const im = p.querySelector('img'); im.loading = 'eager'; if (innerWidth < 900) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' });
      if (reduced) { Object.values(pics).forEach((x) => { x.hidden = x !== p; }); return; }
      gsap.fromTo(p, { clipPath: down ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 0.75, ease: 'expo.out', overwrite: true }); gsap.fromTo(im, { yPercent: down ? 14 : -14 }, { yPercent: 0, duration: 0.75, ease: 'expo.out', overwrite: true }); gsap.to(old.querySelector('img'), { yPercent: down ? -9 : 9, duration: 0.75, ease: 'expo.out', overwrite: true, onComplete() { if (now !== old.dataset.pic) old.hidden = true; gsap.set(old.querySelector('img'), { yPercent: 0 }); } }); };
    bs.forEach((b) => { b.addEventListener('click', () => open(b)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(b); }); }); return () => {};
  },
};
