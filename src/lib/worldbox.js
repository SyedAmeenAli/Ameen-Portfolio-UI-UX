// The buttons, keys and loading around a world. The 3D only arrives when you get near it.
export function box(host, ctx, opts) {
  let api = null, dead = false; const b = opts.scan; let flat = false;
  const press = () => { flat = !flat; b.setAttribute('aria-pressed', flat); b.textContent = flat ? 'Grow it back' : 'Lay it flat to scan'; opts.onFlat?.(flat); api?.scan(flat); if (innerWidth <= 900) { const y = host.getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.3) scrollTo({ top: scrollY + y - 60, behavior: ctx.reduced ? 'auto' : 'smooth' }); } };
  const up = () => { if (flat) press(); };
  b.addEventListener('click', press); host.addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d && api && !flat) { e.preventDefault(); api.spin(d * 0.5); } });
  const io = new IntersectionObserver(async (es) => { if (!es.at(-1).isIntersecting) return; io.disconnect(); try { const m = await import('./world.js'); if (dead) return; const now = opts.now(); api = m.world(host, ctx, { ...now, shift: opts.shift || 0, fill: opts.fill || 1 }); host.classList.add('live'); if (flat) api.scan(true); opts.onLive?.(api); } catch (e) { console.warn(e); host.classList.add('flat'); b.hidden = true; opts.onFail?.(); } }, { rootMargin: '300px' }); io.observe(host);
  return { get api() { return api; }, up, off() { dead = true; io.disconnect(); api?.off(); } };
}
/** Every band on a project's own page. */
export const bands = (main, ctx) => { const l = [...main.querySelectorAll('[data-world]')].map((el) => box(el.querySelector('.wb-stage'), ctx, { scan: el.querySelector('[data-scan]'), now: () => ({ kind: el.dataset.world, text: el.dataset.text }), shift: () => (innerWidth > 900 ? -0.4 : 0) })); return () => l.forEach((x) => x.off()); };
