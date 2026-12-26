import POSTERS from '../../data/posters.json';
// An endless wall of posters. Each one has its own way of waking up.
const VERT = `#version 300 es
in vec2 p; out vec2 uv; uniform vec4 box; uniform vec2 vel; uniform float asp;
void main(){ uv = p; vec2 q = box.xy + p * box.zw; vec2 c = vec2(q.x*2.-1., 1.-q.y*2.);
  float r = dot(c, c); c *= 1. - min(.16, length(vel)) * r * .5; c.y += vel.y * (1. - c.x*c.x) * .28; c.x += vel.x * (1. - c.y*c.y) * .28; gl_Position = vec4(c, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic; uniform float w, t, on, dim; uniform int mode; uniform vec2 at; uniform vec4 crop; uniform vec3 col;
float hash(float n){ return fract(sin(n*91.7)*4373.5); }
vec3 get(vec2 u){ u = 1. - abs(1. - mod(u, 2.)); return texture(pic, crop.xy + u*crop.zw).rgb; }
void main(){ vec2 u = uv, d = uv - .5; d.y *= 1.6; float r = length(d); vec3 c;
  if (mode == 0) { u.x += sin(u.y*13. + t*3.2)*.022*w; u.y += sin(u.x*9. - t*2.4)*.013*w; c = get(u); }
  else if (mode == 1) { float a = w * (sin(t*.9)*.5 + 1.1) * smoothstep(.62, 0., r); d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d; d.y /= 1.6; c = get(d + .5); }
  else if (mode == 2) { float s = floor(t*9.), row = floor(uv.y*(7. + 11.*hash(s))), k = step(.62, hash(row + s*3.1)); float j = (hash(row*2.3 + s) - .5) * .26 * k * w; c = vec3(get(u + vec2(j + .012*w, 0.)).r, get(u + vec2(j, 0.)).g, get(u + vec2(j - .012*w, 0.)).b); }
  else if (mode == 3) { float z = 1. - w * (.17 + .07*sin(t*2.1)) * smoothstep(.75, 0., r); c = get((uv - .5)*z + .5); c *= 1. + w*.16*sin(t*2.1)*smoothstep(.6, 0., r); }
  else if (mode == 4) { float f = fract(t*.22); vec2 m = vec2(.5, .47); vec3 a = get((uv - m)/(1. + f*2.6) + m), b = get((uv - m)*(2.6/(1. + f*1.6)) + m); vec2 e = abs((uv - m)*(2.6/(1. + f*1.6))); float in_ = smoothstep(.5, .42, max(e.x, e.y)) * smoothstep(0., .35, f); c = mix(get(uv), mix(a, b, in_), w); }
  else if (mode == 5) { c = get(u); float b = smoothstep(.26, 0., abs(uv.x + uv.y*.35 - fract(t*.32)*1.9 + .25)); c = c*(1. + b*1.5*w) + b*.05*w; }
  else if (mode == 6) { vec2 e = uv - at; e.y *= 1.6; float l = length(e); u += normalize(e + 1e-4) * sin(l*34. - t*7.) * .013 * w * smoothstep(.75, .05, l); c = get(u); }
  else { float s = floor(uv.x*6.), dir = mod(s, 2.)*2. - 1.; u.y += dir * (1. - cos(t*1.3)) * .11 * w; c = get(u); }
  o = vec4(mix(col, c, on) * dim, 1.); }`;

export function wall(view, { gsap, reduced, touch, onOpen }) {
  const cv = view.querySelector('canvas'), name = view.querySelector('.wall-name'); const gl = cv.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) return null;
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr); const U = (n) => gl.getUniformLocation(pr, n), u = Object.fromEntries(['box', 'vel', 'pic', 'w', 't', 'on', 'dim', 'mode', 'at', 'crop', 'col'].map((n) => [n, U(n)]));
  const NX = 6, NY = 10, v = [], ix = []; for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) v.push(x / NX, y / NY); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x; ix.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.clearColor(1, 1, 1, 1);
  const N = POSTERS.length, P = POSTERS.map((p) => { const n = parseInt(p.c.slice(1), 16); return { ...p, col: [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], on: 0, tex: null, asked: false }; });
  const load = (p) => { if (p.asked) return; p.asked = true; const im = new Image(); im.src = `/img/${p.k}-s.webp`; im.decode().then(() => { if (dead) return; p.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); }).catch(() => {}); };
  let W = 1, H = 1, cw = 1, ch = 1, gap = 8, ox = 0, oy = 0, vx = 0, vy = 0, tx = 0, ty = 0, dead = false, seen = false, hot = null, held = false, moved = 0, px = -1, py = -1, last = 0, bx = 0, by = 0; const awake = new Map();
  const size = () => { W = view.clientWidth; H = view.clientHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); cw = W < 700 ? W * 0.46 : Math.max(230, W * 0.198); gap = W < 700 ? 8 : 14; ch = cw * 1.6; }; const ro = new ResizeObserver(size); ro.observe(view); size();
  ox = tx = -cw * 0.45; oy = ty = -ch * 0.42;
  const idx = (i, j) => ((((((i * 24 + j * 5) % N) + N) % N) * 7) % N); // the same poster is never closer than five apart
  const each = (f) => { const sx = cw + gap, sy = ch + gap, i0 = Math.floor(-ox / sx) - 1, i1 = Math.ceil((W - ox) / sx) + 1; for (let i = i0; i <= i1; i++) { const lift = (((i % 2) + 2) % 2) * sy * 0.5, j0 = Math.floor((-oy - lift) / sy) - 1, j1 = Math.ceil((H - oy - lift) / sy) + 1; for (let j = j0; j <= j1; j++) { const x = ox + i * sx, y = oy + lift + j * sy; if (x > W + 60 || x + cw < -60 || y > H + 60 || y + ch < -60) continue; if (f(i, j, x, y) === true) return; } } };
  const under = (x, y) => { let r = null; each((i, j, X, Y) => { if (x >= X && x <= X + cw && y >= Y && y <= Y + ch) { r = { key: i + ',' + j, n: idx(i, j), x: X, y: Y, i, j }; return true; } }); return r; };
  const setHot = (h) => { if ((h && h.key) === (hot && hot.key)) return; hot = h; if (h) { awake.set(h.key, awake.get(h.key) || { w: 0, t: 0 }); name.textContent = P[h.n].t; } name.classList.toggle('on', !!h); };

  function draw(now) {
    if (dead) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!held) { if (!reduced && !hot && Math.abs(vx) + Math.abs(vy) < 0.4) { tx -= dt * 14; ty -= dt * 6; } tx += vx; ty += vy; vx *= 0.94; vy *= 0.94; }
    const ax = ox, ay = oy; ox += (tx - ox) * (held ? 0.5 : 0.16); oy += (ty - oy) * (held ? 0.5 : 0.16); bx += ((ox - ax) / W * 3.2 - bx) * 0.2; by += (-(oy - ay) / H * 3.2 - by) * 0.2; const lim = (q) => Math.max(-0.16, Math.min(0.16, q));
    if (touch && !held) setHot(under(W / 2, H / 2)); else if (!held && px >= 0) { const h = under(px, py); setHot(h); }
    awake.forEach((a, k) => { const up = hot && hot.key === k; a.w += ((up ? 1 : 0) - a.w) * (up ? 0.09 : 0.12); a.t += dt * Math.min(1, a.w * 2); if (!up && a.w < 0.004) awake.delete(k); });
    gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.vel, reduced ? 0 : lim(bx), reduced ? 0 : lim(by)); gl.uniform1i(u.pic, 0);
    each((i, j, x, y) => { const p = P[idx(i, j)]; load(p); if (p.tex) p.on += (1 - p.on) * 0.05; const a = awake.get(i + ',' + j); gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.uniform4f(u.box, x / W, y / H, cw / W, ch / H); gl.uniform1f(u.w, a && !reduced ? a.w : 0); gl.uniform1f(u.t, a ? a.t : 0); gl.uniform1f(u.on, p.tex ? p.on : 0); gl.uniform1f(u.dim, 1); gl.uniform1i(u.mode, p.m); gl.uniform3f(u.col, ...p.col); const r = p.h / p.w, k = r > 1.6 ? 1.6 / r : 1, q = r < 1.6 ? r / 1.6 : 1; gl.uniform4f(u.crop, (1 - q) / 2, (1 - k) / 2, q, k); gl.uniform2f(u.at, (px - x) / cw, (py - y) / ch); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); });
    if (!seen) run = 0; else run = requestAnimationFrame(draw);
  }
  let run = 0; const io = new IntersectionObserver((es) => { const e = es.at(-1); seen = e.isIntersecting; if (seen && !run) { last = performance.now(); run = requestAnimationFrame(draw); } }, { rootMargin: '80px' }); io.observe(view);
  let sx = 0, sy = 0; const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e) => { if (e.button) return; [sx, sy] = [e.clientX, e.clientY]; [px, py] = at(e); held = true; moved = 0; vx = vy = 0; tx = ox; ty = oy; cv.setPointerCapture(e.pointerId); view.classList.add('held'); };
  const move = (e) => { [px, py] = at(e); if (!held) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY; moved += Math.abs(dx) + Math.abs(dy); tx += dx; if (e.pointerType === 'mouse') ty += dy; vx = dx * 0.8; vy = e.pointerType === 'mouse' ? dy * 0.8 : 0; };
  const up = (e) => { if (!held) return; held = false; view.classList.remove('held'); if (e.type === 'pointerup' && moved < 7) { const h = under(...at(e)); if (h) { const r = cv.getBoundingClientRect(); onOpen(h.n, { left: r.left + h.x, top: r.top + h.y, width: cw, height: ch }, { x: e.clientX, y: e.clientY }); } } };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); const out = () => { if (!held) { px = py = -1; setHot(null); } }; cv.addEventListener('pointerleave', out);
  view.classList.add('live');
  return {
    POSTERS: P,
    /** bring a poster to the middle, for keyboards */
    show(n) { let best = null; const sx_ = cw + gap, sy_ = ch + gap; for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) if (idx(i, j) === n) { const X = i * sx_ + cw / 2, Y = (((i % 2) + 2) % 2) * sy_ * 0.5 + j * sy_ + ch / 2, d = Math.hypot(X + ox - W / 2, Y + oy - H / 2); if (!best || d < best.d) best = { d, X, Y, key: i + ',' + j, n }; } vx = vy = 0; tx = W / 2 - best.X; ty = H / 2 - best.Y; px = -1; setHot(best); const r = cv.getBoundingClientRect(); return { left: r.left + (W - cw) / 2, top: r.top + (H - ch) / 2, width: cw, height: ch }; },
    off() { dead = true; cancelAnimationFrame(run); ro.disconnect(); io.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
