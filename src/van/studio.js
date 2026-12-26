// The sketchbook on the left, the van on the right. They share one drawing.
import { W, H, BRANDS, load, paint, trace, stroke, seams, flat, OUTLINE } from './livery.js';
import { honk } from './horn.js';
const PRIMER = '#f3f3f0';

export async function studio(el, { gsap, reduced }) {
  const S = innerWidth < 700 ? 1 : 1.5, q = (s) => el.querySelector(s), all = (s) => [...el.querySelectorAll(s)], off = [];
  const cv = () => { const c = document.createElement('canvas'); c.width = W * S; c.height = H * S; const x = c.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); return [c, x]; };
  const pad = q('.pad canvas'); pad.width = W * S; pad.height = H * S; const px = pad.getContext('2d'); px.setTransform(S, 0, 0, S, 0, 0);
  const [cl, xl] = cv(), [cr, xr] = cv(), [mine, xm] = cv(), pencil = q('.pad-pencil'), say = q('.van-say');
  const st = { key: null, t: 0, wipe: 0, from: PRIMER, body: PRIMER }, strokes = []; let van = null, tool = 'pencil', colour = '#111111', tl, dead = false, want = false;
  await load(); const edge = OUTLINE();

  const side = (x, right) => { const b = BRANDS[st.key]; x.clearRect(0, 0, W, H); x.fillStyle = b ? PRIMER : st.body; x.fillRect(0, 0, W, H); if (b) { if (st.wipe < 1) trace(x, b, st.t, 4.2); if (st.wipe > 0) { x.save(); x.beginPath(); const w = W * st.wipe; x.rect(right ? W - w : 0, 0, w, H); x.clip(); x.fillStyle = b.body; x.fillRect(0, 0, W, H); paint(x, b, right); x.restore(); } }
    x.save(); if (right) x.translate(520, 0); x.drawImage(mine, 0, 0, W, H); x.restore(); seams(x, right); };
  const mix = gsap.utils.interpolate;
  const draw = () => { want = false; if (dead) return; const b = BRANDS[st.key]; px.clearRect(0, 0, W, H); let tip = null; if (b) { if (st.wipe > 0) { px.save(); px.beginPath(); px.rect(0, 0, W * st.wipe, H); px.clip(); px.clip(edge); px.fillStyle = b.body; px.fillRect(0, 0, W, H); paint(px, b); px.restore(); } if (st.wipe < 1) tip = trace(px, b, st.t); } px.drawImage(mine, 0, 0, W, H);
    if (tip && st.t < 1 && st.t > 0) { pencil.style.left = tip[0] / W * 100 + '%'; pencil.style.top = tip[1] / H * 100 + '%'; pencil.classList.add('on'); } else if (b) pencil.classList.remove('on');
    side(xl); side(xr, true); van?.paint(b ? mix(PRIMER, b.body)(st.wipe) : st.body); van?.refresh(); };
  const ask = () => { if (!want) { want = true; requestAnimationFrame(draw); } };

  const ground = (b) => { gsap.to(el, { '--bg': b ? b.bg : '#2a871c', '--ink': b ? b.ink : '#ffffff', duration: reduced ? 0 : 0.8, ease: 'power2.inOut' }); el.dataset.head = !b || ['#fff', '#ffe9ee', '#c8d983'].includes(b.ink) ? 'w' : 'k'; dispatchEvent(new Event('scroll')); };
  function pick(key) {
    tl?.kill(); all('.van-pick button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === key)); el.dataset.own = key === 'own' ? 1 : 0; const b = BRANDS[key]; clear(); st.key = b ? key : null; ground(b); q('.van-link').hidden = !b; if (b) { q('.van-link').href = b.href; q('.van-link').textContent = `See the ${b.name} project`; q('.van-link').dataset.c = b.body; }
    if (!b) { st.body = PRIMER; pencil.classList.remove('on'); say.textContent = 'The page is yours. Draw on it.'; van?.turn(0.35); ask(); return; }
    say.textContent = `${b.name}, ${b.kind.toLowerCase()}`; if (reduced) { st.t = st.wipe = 1; van?.turn(0.6); ask(); return; }
    st.t = st.wipe = 0; van?.turn(0.12, 0.05); tl = gsap.timeline({ onUpdate: ask, onComplete: ask }); tl.to(st, { t: 1, duration: 3.6, ease: 'sine.inOut' }, 0.35).to(st, { wipe: 1, duration: 1, ease: 'expo.inOut' }, '+=.1').add(() => { van?.turn(0.66); }, '-=.75').add(() => van?.bounce(), '-=.3');
  }
  const redo = () => { xm.clearRect(0, 0, W, H); strokes.forEach((s) => stroke(xm, s)); ask(); }, clear = () => { strokes.length = 0; xm.clearRect(0, 0, W, H); };
  const finish = () => { if (tl?.isActive()) { tl.progress(1); } };

  /* drawing */
  let now = null; const spot = (e) => { const r = pad.getBoundingClientRect(), a = innerWidth > 899 ? -1.4 * Math.PI / 180 : 0, dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; return [((dx * Math.cos(a) + dy * Math.sin(a)) / pad.offsetWidth + 0.5) * W, ((dy * Math.cos(a) - dx * Math.sin(a)) / pad.offsetHeight + 0.5) * H]; };
  pad.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); finish(); pad.setPointerCapture(e.pointerId); now = { tool, c: colour, w: tool === 'pencil' ? 5 : tool === 'rubber' ? 46 : 20, p: [spot(e)] }; strokes.push(now); redo(); });
  pad.addEventListener('pointermove', (e) => { const p = spot(e); if (tool !== 'rubber' && e.pointerType === 'mouse') { pencil.style.left = p[0] / W * 100 + '%'; pencil.style.top = p[1] / H * 100 + '%'; if (!tl?.isActive()) pencil.classList.add('on'); } if (!now) return; for (const ev of e.getCoalescedEvents?.() || [e]) now.p.push(spot(ev)); redo(); });
  const end = () => { if (!now) return; now = null; van?.bounce(0.4); }; pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('pointerleave', () => { if (!tl?.isActive()) pencil.classList.remove('on'); });

  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.k) return pick(d.k); if (d.tool) { tool = d.tool; el.dataset.tool = tool; all('[data-tool]').forEach((x) => x !== el && x.setAttribute('aria-pressed', x === b)); return; }
    if (d.c && b.closest('.van-inks')) { colour = d.c; if (tool !== 'marker') q('button[data-tool=marker]').click(); all('.van-inks button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pencil.style.setProperty('--c', colour); return; }
    if (d.body) { finish(); if (st.key) pick('own'); const a = st.body, o = { k: 0 }; all('.van-body button').forEach((x) => x.setAttribute('aria-pressed', x === b)); gsap.to(o, { k: 1, duration: reduced ? 0 : 0.5, onUpdate() { st.body = mix(a, d.body)(o.k); ask(); }, onComplete() { st.body = d.body; ask(); } }); return; }
    ({ undo() { strokes.pop(); redo(); }, clear() { clear(); ask(); }, honk() { honk(); van?.bounce(0.6); }, lamps() { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); van?.lamps(on); if (on) van?.turn(1.08, 0.08); }, send })[d.a]?.(); });
  let away = false; async function send() { if (away) return; away = true; finish(); draw(); honk(); try { const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; c.getContext('2d').drawImage(cl, 0, 0, W / 2, H / 2); localStorage.setItem('van', c.toDataURL('image/webp', 0.8)); dispatchEvent(new Event('van')); } catch {} van?.turn(0.2, 0.06); await van?.drive(); say.textContent = 'It’s on the road. Look at the bottom of any page.'; away = false; }
  el.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); strokes.pop(); redo(); } });

  pick('laundrygo'); draw(); const wide = () => innerWidth > 899;
  try { const { mountVan } = await import('./van3d.js'); if (dead) return () => {}; van = await mountVan(q('.van-stage'), { left: cl, right: cr, reduced, share: () => wide() ? 0.6 : 1, shift: () => wide() ? 0.222 : 0 }); if (dead) { van.off(); return () => {}; } el.classList.add('live'); draw(); van.turn(st.wipe < 1 ? 0.12 : 0.66); if (!reduced) { van.st.x = -9; van.st.roll = 0; gsap.to(van.st, { x: 0, roll: 30, duration: 1.9, ease: 'expo.out' }); } }
  catch (e) { console.info('no 3D here, using the flat van', e?.message); const im = new Image(); im.src = '/van/side.webp'; await im.decode(); const box = q('.van-stage'); const put = () => { box.replaceChildren(flat(im, cl, 0.7)); }; const old = draw; put(); const iv = setInterval(() => { if (tl?.isActive() || now) put(); }, 60); off.push(() => clearInterval(iv)); el.addEventListener('click', () => setTimeout(put, 700)); }
  return () => { dead = true; tl?.kill(); off.forEach((f) => f()); van?.off(); };
}
