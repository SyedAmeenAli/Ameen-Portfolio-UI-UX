/** Grab and throw any sideways strip with a mouse. Touch keeps its native scrolling. */
export function dragScroll(el) {
  let down = false, x = 0, v = 0, moved = 0, raf = 0;
  const glide = () => { v *= 0.94; el.scrollLeft -= v; if (Math.abs(v) > 0.3) raf = requestAnimationFrame(glide); };
  const a = (e) => { if (e.pointerType !== 'mouse' || e.button || e.target.closest('button,a,input')) return; down = true; moved = 0; x = e.clientX; v = 0; cancelAnimationFrame(raf); el.classList.add('held'); };
  const b = (e) => { if (!down) return; const d = e.clientX - x; x = e.clientX; v = d; moved += Math.abs(d); el.scrollLeft -= d; };
  const c = () => { if (!down) return; down = false; el.classList.remove('held'); raf = requestAnimationFrame(glide); };
  el.addEventListener('pointerdown', a); addEventListener('pointermove', b); addEventListener('pointerup', c); el.addEventListener('dragstart', (e) => e.preventDefault());
  return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', b); removeEventListener('pointerup', c); };
}
