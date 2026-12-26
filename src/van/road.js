import { flat, load, paint, BRANDS, SIDE, W, H } from './livery.js';
import { honk } from './horn.js';

/** The van that drives along the top of every footer, in whatever the visitor last painted on it. */
export function drive(road, { gsap, reduced }) {
  const b = road.querySelector('button'), cv = b.querySelector('canvas'), x = cv.getContext('2d'); let dead = false, body, turn = 0, pos = 0, speed = 0, boost = 0, hop = 0, w = 0, len = 0, on = false, k = 0.4, n = 0; const names = Object.keys(BRANDS);
  const pic = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const art = async (i) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const y = c.getContext('2d'); let own = null; try { own = localStorage.getItem('van'); } catch { /* private window */ } if (own && i % 2 === 0) { try { y.drawImage(await pic(own), 0, 0, W, H); return c; } catch { /* fall through to a brand */ } } const br = BRANDS[names[(i + 1) % names.length]]; y.fillStyle = br.body; y.fillRect(0, 0, W, H); paint(y, br); return c; };
  let side; const dress = async () => { body = flat(side, await art(n), k); };
  // wheels are cut out of the drawing and turned on their own
  const draw = () => { if (!body) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(body, 0, 0); SIDE.wheels.forEach(([a, c]) => { const r = SIDE.r * k * 0.8; x.save(); x.translate(a * k, c * k); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); x.rotate(turn); x.drawImage(body, -a * k, -c * k); x.restore(); }); };
  const place = () => { cv.style.transform = `translate(${pos.toFixed(1)}px,${(-Math.abs(Math.sin(hop * Math.PI)) * 9 + Math.sin(pos * 0.05) * 0.5).toFixed(1)}px) rotate(${(-boost * 0.7).toFixed(2)}deg)`; };
  const size = () => { w = road.clientWidth; len = cv.clientHeight * SIDE.w / SIDE.h; };
  const tick = (t, dt) => { if (!on || !body) return; const s = dt / 1000; boost *= 0.985; speed += ((w * 0.075 + 40) * (1 + boost * 5) - speed) * 0.06; pos += speed * s; turn += speed * s / (len * SIDE.r / SIDE.w); hop = Math.max(0, hop - s * 3); if (pos > w + 20) { pos = -len - 40; n++; dress(); } draw(); place(); };
  const io = new IntersectionObserver((es) => { const e = es.at(-1); on = e.isIntersecting; }, { rootMargin: '60px' });
  const beep = () => { honk(); boost = 1; hop = 1; if (reduced) { draw(); } };
  (async () => { try { [side] = await Promise.all([pic('/van/side.webp'), load()]); await dress(); } catch { return; } if (dead) return; cv.width = SIDE.w * k; cv.height = SIDE.h * k; size(); pos = reduced ? w * 0.06 : -len * 0.6; draw(); place(); io.observe(road); if (!reduced) gsap.ticker.add(tick); })();
  b.addEventListener('click', beep); const ro = new ResizeObserver(size); ro.observe(road); const fresh = () => { n = 0; dress().then(draw); }; addEventListener('van', fresh);
  return () => { dead = true; io.disconnect(); ro.disconnect(); gsap.ticker.remove(tick); removeEventListener('van', fresh); };
}
