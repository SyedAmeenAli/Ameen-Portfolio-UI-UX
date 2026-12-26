import { box } from '../lib/worldbox.js';
import { flat, qr, MAX, bytes } from '../lib/qr.js';
export function init(main, ctx) {
  const $ = (q) => main.querySelector(q), sec = $('.ww'), W = JSON.parse(sec.dataset.worlds), host = $('.ww-stage'), line = $('.ww-line'), note = $('.ww-note'), form = $('.ww-own'), inp = form.querySelector('input'), picks = [...main.querySelectorAll('.ww-pick button')]; let now = W.find((w) => w.k === location.hash.slice(1)) || W[0], mine = '';
  const text = () => mine || now.t;
  const paint = () => { main.style.setProperty('--bg', now.bg); main.style.setProperty('--ink', now.ink); picks.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === now.k)); host.querySelector('.wb-flat').innerHTML = flat(text(), now.ink, '#fff', 3); line.textContent = mine ? `This one opens ${mine.replace(/^https?:\/\//, '')}` : now.l; };
  const b = box(host, ctx, { scan: $('[data-scan]'), now: () => ({ kind: now.k, text: text() }), shift: () => (innerWidth > 900 ? 0.37 : 0), onFlat: (on) => sec.classList.toggle('is-flat', on), onFail: () => { $('[data-save=place]').hidden = true; } });
  const go = () => { paint(); b.up(); b.api?.set(now.k, text()); };
  $('.ww-pick').addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; now = W.find((w) => w.k === t.dataset.k); history.replaceState(history.state, '', '#' + now.k); go(); const p = t.parentElement; p.scrollTo({ left: t.offsetLeft - (p.clientWidth - t.offsetWidth) / 2, behavior: ctx.reduced ? 'auto' : 'smooth' }); });
  form.addEventListener('submit', (e) => { e.preventDefault(); let v = inp.value.trim(); if (!v) { if (mine) { mine = ''; note.textContent = ''; go(); return; } note.textContent = 'Type a link first, like yourname.com'; inp.focus(); return; } if (/^[^\s:/]+\.[a-z]{2,}([/?#]\S*)?$/i.test(v)) v = 'https://' + v; if (!qr(v)) { note.textContent = `That’s ${bytes(v).length} characters long. It needs to be ${MAX} or fewer.`; return; } mine = v; note.textContent = 'Growing it. Empty the box to go back.'; go(); if (innerWidth <= 900) sec.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' }); });
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  $('.ww-do').addEventListener('click', async (e) => { const t = e.target.closest('[data-save]'); if (!t) return; if (t.dataset.save === 'code') return save(new Blob([flat(text(), now.ink, '#fff', 3).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" ')], { type: 'image/svg+xml' }), `${now.k}-qr.svg`); if (b.api) save(await b.api.shot(false, 1800, now.bg), `${now.k}-world.png`); });
  paint(); return () => b.off();
}
