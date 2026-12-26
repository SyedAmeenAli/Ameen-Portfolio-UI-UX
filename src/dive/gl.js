// One full-screen quad. Reads up to three nested pictures and lays each inside the last.
import { windowSize, smooth } from './camera.js';

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D a, b, c, h;  // h = the phone after its repair
uniform vec4 fb, fc, cam;     // rect of b in a, rect of c in b, window on a (centre, size)
uniform vec4 pb0, pb1, pc0, pc1; // optional four-cornered opening of b and c
uniform vec2 gb, gc;          // how far b and c have opened, and whether they use the opening
uniform vec3 on;              // which pictures are ready
uniform vec2 look;            // cursor drift
uniform float speed, seed, soft;
uniform vec4 heal;            // where the glass was hit, how far the repair has spread, which picture is the phone

float healed(vec2 p){ float r = length(p - heal.xy); return smoothstep(0., .05 + heal.z * .05, heal.z * .62 - r); }

float side(vec2 q, vec2 a, vec2 b){ vec2 d = normalize(b - a); return dot(q - a, vec2(d.y, -d.x)); }
float quad(vec2 q, vec4 a, vec4 b){ return max(max(side(q,a.xy,a.zw), side(q,a.zw,b.xy)), max(side(q,b.xy,b.zw), side(q,b.zw,a.xy))); }
// a picture melts in at its own edge; some also open outwards from a middle or from a window in them
float inside(vec2 q, float f, vec2 g, vec4 a, vec4 b){
  vec2 e = min(q, 1.-q); float m = smoothstep(0., f, min(e.x, e.y));
  if (m > 0. && g.x < .999) {
    if (g.y > .5) m *= 1. - smoothstep(g.x * .6, g.x * .6 + .015 + g.x * .12, quad(q, a, b));
    else { vec2 c = abs(q - .5) * 2.; m *= smoothstep(0., .5, g.x * 1.5 - max(c.x, c.y)); }
  }
  return m;
}

vec3 stack(vec2 p){
  vec3 col = texture(a, p).rgb;
  float ha = 1., hb = 1.;
  if (heal.w > .5 && heal.w < 1.5) { ha = healed(p); if (ha > 0.) col = mix(col, texture(h, p).rgb, ha); }
  vec2 q = (p - fb.xy) / fb.zw;
  float m = inside(q, soft, gb, pb0, pb1) * on.y * ha;
  if (m > 0.) {
    vec3 cb = texture(b, q).rgb;
    if (heal.w > 1.5) { hb = healed(q); if (hb > 0.) cb = mix(cb, texture(h, q).rgb, hb); }
    vec2 r = (q - fc.xy) / fc.zw;
    float n = inside(r, soft, gc, pc0, pc1) * on.z * hb;
    if (n > 0.) cb = mix(cb, texture(c, r).rgb, n);
    col = mix(col, cb, m);
  }
  return col;
}
float hash(vec2 v){ return fract(sin(dot(v, vec2(12.9898,78.233)) + seed) * 43758.5453); }

void main(){
  vec2 d = uv - .5;
  float far = dot(d, d) * 2.;
  vec3 col = vec3(0.);
  // falling fast smears the edges, the middle stays sharp
  float amt = speed * far;
  int n = amt > .004 ? 7 : 1;
  float j = hash(gl_FragCoord.xy);
  for (int i = 0; i < n; i++) {
    float k = n == 1 ? 0. : (float(i) + j) / float(n);
    vec2 q = d * (1. - amt * k);
    col += stack(cam.xy + (q + look * (1. - far)) * cam.zw);
  }
  o = vec4(col / float(n), 1.);
}`;

export function createGL(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['a', 'b', 'c', 'fb', 'fc', 'cam', 'on', 'look', 'speed', 'seed', 'soft', 'gb', 'gc', 'pb0', 'pb1', 'pc0', 'pc1', 'h', 'heal'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1); gl.uniform1i(U.c, 2); gl.uniform1i(U.h, 4);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = [];
  const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([60, 120, 30, 255]));

  return {
    gl,
    set(i, source) {
      const t = tex[i] || (tex[i] = gl.createTexture());
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    },
    has: (i) => !!tex[i],
    size(w, h, dpr) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); },
    draw(levels, f, w, h, look, speed) {
      const at = (n, i) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, i < levels.length && tex[i] || blank); };
      at(0, f.k); at(1, f.k + 1); at(2, f.k + 2);
      const [ww, wh] = windowSize(f, w, h), none = [0, 0, 1];
      const fit = (r) => [r[0], r[1], r[2], r[2]];
      const rb = levels[f.k]?.rect || none, rc = levels[f.k + 1]?.rect || none;
      gl.uniform4fv(U.fb, fit(rb)); gl.uniform4fv(U.fc, fit(rc));
      const open = (i, size, g, p0, p1) => { const l = levels[i], o = l?.open; gl.uniform2f(g, o ? smooth(o[0], o[1], size) : 1, l?.window ? 1 : 0); if (l?.window) { gl.uniform4fv(p0, l.window.slice(0, 4)); gl.uniform4fv(p1, l.window.slice(4)); } };
      open(f.k + 1, rb[2] / Math.max(ww, wh), U.gb, U.pb0, U.pb1); open(f.k + 2, rb[2] * rc[2] / Math.max(ww, wh), U.gc, U.pc0, U.pc1);
      const ph = 4 - f.k, l4 = levels[4]; // 0: the phone is the base picture, 1: it is the one inside
      const spread = tex[10] && (ph === 0 || ph === 1) ? smooth(l4.heal[0], l4.heal[1], (ph ? rb[2] : 1) / Math.max(ww, wh)) : 0;
      if (spread) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex[10]); }
      gl.uniform4f(U.heal, l4.hit[0], l4.hit[1], spread, spread ? ph + 1 : 0);
      if (!spread && ph >= 0 && ph <= 1) gl.uniform4f(U.heal, 0, 0, -1, ph + 1);
      gl.uniform4f(U.cam, f.x, f.y, ww, wh);
      const is = (i) => i < levels.length && tex[i] ? 1 : 0; // the slots after the last picture hold spares, not pictures
      gl.uniform3f(U.on, 1, is(f.k + 1), is(f.k + 2));
      gl.uniform2f(U.look, look[0], look[1]); gl.uniform1f(U.speed, speed); gl.uniform1f(U.seed, performance.now() % 1000 / 1000); gl.uniform1f(U.soft, 0.09);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() { tex.forEach((t) => t && gl.deleteTexture(t)); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
