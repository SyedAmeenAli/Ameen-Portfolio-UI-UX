import gsap from 'gsap';
import { createGL } from './gl.js';
import { LEVELS, PIXELS, INNER, drawPixels, solid } from './levels.js';
import { frameAt, project, depthFor, metresAt, track, progressOf, scaleBar, clamp, smooth } from './camera.js';

// k = picture, the part of it that has to fit on the screen, how much scroll the leg after it takes, width on tall screens
const STOPS = [[0, 1, 0, 1], [1, 0.86, 0.72, 1, 0.74], [2, 0.93, 0.7, 1, 0.74], [3, 0.98, 0.84, 0.9], [4, 0.6, 0.66, 0.9], [5, 0.92, 1.02, 2.1]];
const END = LEVELS.length - 1;

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });

export function initDive(root, { lenis, reduced, green }) {
  const canvas = root.querySelector('canvas'), pin = root.querySelector('.dive-pin');
  let gl = null; if (!reduced) { try { gl = createGL(canvas); } catch (e) { console.warn(e); } }
  if (!gl) { root.classList.add('flat'); return () => {}; }
  root.classList.add('live');
  const layers = [...root.querySelectorAll('.stop')], spots = [...root.querySelectorAll('.spot')], marks = [...root.querySelectorAll('.ruler button')];
  const bar = root.querySelector('.scale i'), barText = root.querySelector('.scale span');
  const S = { d: 0, drawn: -1, intro: false, dead: false, v: 0, lx: 0, ly: 0, tx: 0, ty: 0, w: 1, h: 1, stops: [], dirty: true, ready: false };

  function size() {
    S.w = pin.clientWidth; S.h = pin.clientHeight; const dpr = Math.min(devicePixelRatio || 1, S.w < 700 ? 1.6 : 1.5);
    gl.size(S.w, S.h, dpr);
    S.stops = STOPS.map(([k, nw, nh, w, tall]) => ({ d: depthFor(LEVELS, k, S.w < S.h && tall || nw, nh, S.w, S.h), w })); S.stops.push({ d: END, w: 0 }); S.dirty = true;
    // a caption is gone before the next one starts, however close the two stops are
    S.stops.forEach((t, i) => { const near = Math.min(...[S.stops[i - 1], S.stops[i + 1]].filter(Boolean).map((n) => Math.abs(n.d - t.d))); t.out = Math.min(0.42, near * 0.46); });
  }
  const span = () => root.offsetHeight - S.h;
  const progress = () => clamp((scrollY - root.offsetTop) / span());

  async function fetchAll() {
    const s = Math.max(S.w, S.h) * Math.min(devicePixelRatio || 1, 1.5) < 1150 ? '-s' : '';
    const imgs = [0, 1, 2, 3, 4, 5, 6, '4h'].map((i) => load(`/img/dive/${i}${s}.webp`));
    const first = await imgs[0]; if (S.dead) return; gl.set(0, first); S.dirty = true;
    const all = await Promise.all(imgs); if (S.dead) return;
    all.forEach((im, i) => i && gl.set(i === 7 ? 10 : i, im)); // 10 = the repaired phone
    const seven = drawPixels(all[6], LEVELS[6].rect, PIXELS, 2016); gl.set(7, seven);
    const g = document.createElement('canvas'); g.width = g.height = PIXELS; const gx = g.getContext('2d'); gx.imageSmoothingQuality = 'high'; const r = LEVELS[6].rect, W = all[6].width; gx.drawImage(all[6], r[0] * W, r[1] * W, r[2] * W, r[2] * W, 0, 0, PIXELS, PIXELS);
    gl.set(8, drawPixels(g, LEVELS[7].rect, INNER, 1200)); gl.set(9, solid(green)); S.ready = true; S.dirty = true;
  }

  function paint() {
    const d = S.d, f = frameAt(LEVELS, d);
    gl.draw(LEVELS, f, S.w, S.h, [S.lx * 0.012, S.ly * 0.012], Math.min(0.42, Math.abs(S.v) * (S.intro ? 1.6 : 4)));
    layers.forEach((el, i) => {
      const z = d - S.stops[i].d, o = S.intro && !S.landing ? 0 : 1 - smooth(S.stops[i].out * 0.25, S.stops[i].out, Math.abs(z));
      if (o <= 0.001) { if (el.style.visibility !== 'hidden') { el.style.visibility = 'hidden'; el.inert = true; } return; }
      if (el.style.visibility !== 'visible') el.style.visibility = 'visible';
      const off = o < 0.6; if (el.inert !== off) el.inert = off;
      el.style.opacity = o; el.style.transform = `scale(${Math.exp(z * 1.25).toFixed(4)})`;
    });
    spots.forEach((el) => {
      const k = +el.dataset.k, p = project(LEVELS, f, k, +el.dataset.x, +el.dataset.y, S.w, S.h), z = Math.abs(d - S.stops[+el.dataset.stop].d);
      const on = z < 0.3 && !S.intro; el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
      if (el.dataset.w) { el.style.setProperty('--w', (p.size * el.dataset.w).toFixed(1) + 'px'); el.style.setProperty('--h', (p.size * el.dataset.h).toFixed(1) + 'px'); }
      if (el.classList.contains('on') !== on) { el.classList.toggle('on', on); el.inert = !on; }
    });
    const b = scaleBar(metresAt(LEVELS, d, S.w, S.h) / S.w, Math.min(190, S.w * 0.36));
    bar.style.width = b.px.toFixed(1) + 'px'; if (barText.textContent !== b.label) barText.textContent = b.label;
    let near = 0; S.stops.forEach((s, i) => { if (Math.abs(s.d - d) < Math.abs(S.stops[near].d - d)) near = i; });
    if (S.near !== near) { S.near = near; marks.forEach((m, i) => m.toggleAttribute('data-on', i === near)); }
  }

  let last = performance.now(), raf;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(64, now - last) / 16.67; last = now;
    if (scrollY > root.offsetTop + root.offsetHeight + 50) return;
    const goal = S.intro ? S.d : track(progress(), S.stops);
    const before = S.prev ?? goal; if (!S.intro) S.d = goal; S.v += ((S.d - before) / dt - S.v) * 0.35; S.prev = S.d; if (Math.abs(S.v) < 1e-5) S.v = 0;
    S.lx += (S.tx - S.lx) * 0.05 * dt; S.ly += (S.ty - S.ly) * 0.05 * dt;
    const key = S.d.toFixed(5) + (S.v ? S.v.toFixed(4) : '') + S.lx.toFixed(3) + S.ly.toFixed(3);
    if (key === S.key && !S.dirty) return; S.key = key; S.dirty = false; paint();
  }

  const to = (i, quick) => { const y = root.offsetTop + progressOf(i, S.stops) * span(); lenis ? lenis.scrollTo(y, { duration: quick ? 1.1 : 1.8, force: true }) : scrollTo({ top: y, behavior: 'smooth' }); };
  const onMove = (e) => { if (e.pointerType === 'touch') return; S.tx = e.clientX / S.w - 0.5; S.ty = e.clientY / S.h - 0.5; };
  const onKey = (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const p = progress(); if (scrollY > root.offsetTop + span() + 4) return;
    const at = S.stops.findIndex((_, i) => i === S.stops.length - 1 || progressOf(i + 1, S.stops) > p + 0.012);
    const next = e.key === 'ArrowDown' ? at + 1 : p > progressOf(at, S.stops) + 0.012 ? at : at - 1;
    if (next < 0 || next > S.stops.length - 1) return; e.preventDefault(); to(next, true);
  };
  marks.forEach((m, i) => m.addEventListener('click', () => to(i)));
  addEventListener('pointermove', onMove, { passive: true }); addEventListener('keydown', onKey);
  const ro = new ResizeObserver(size); ro.observe(pin); size();

  let tween; const rush = () => tween?.timeScale(3.5);
  const wantsIntro = scrollY < 8 && !sessionStorage.getItem('zoomed') && !location.hash;
  if (wantsIntro) { S.intro = true; S.d = END; S.prev = END; root.classList.add('intro'); lenis?.stop(); }
  raf = requestAnimationFrame(tick);
  fetchAll().then(() => {
    if (S.dead || !S.intro) return;
    sessionStorage.setItem('zoomed', '1'); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((n) => addEventListener(n, rush, { passive: true }));
    tween = gsap.to(S, { d: 0, duration: 4.6, ease: 'power2.inOut', delay: 0.15, onUpdate() { if (S.d < 0.45 && !S.landing) { S.landing = true; root.classList.remove('intro'); } }, onComplete() { S.intro = false; S.d = 0; S.dirty = true; lenis?.start(); drop(); } });
  }).catch(() => { S.intro = false; root.classList.remove('intro', 'live'); root.classList.add('flat'); lenis?.start(); });
  const drop = () => ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((n) => removeEventListener(n, rush));

  return () => { S.dead = true; cancelAnimationFrame(raf); tween?.kill(); drop(); ro.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('keydown', onKey); lenis?.start(); gl.destroy(); };
}
