// The van itself: modelled in Blender, painted here from two drawings, one for each side.
import { Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, PlaneGeometry, BoxGeometry, MeshBasicMaterial, CanvasTexture, TextureLoader, SRGBColorSpace, PMREMGenerator, NeutralToneMapping, DirectionalLight, Color, Vector3, Quaternion, Sprite, SpriteMaterial, AdditiveBlending, MathUtils } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import gsap from 'gsap';

function studio(r) { const s = new Scene(); s.background = new Color(0x8d9096); const box = (c, i, w, h, d, x, y, z) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
  box('#ffffff', 5.5, 9, 0.2, 5, 0, 7, 2); box('#ffffff', 3.2, 0.2, 5, 8, 9, 3.5, 0); box('#eaf0ff', 2.2, 0.2, 4, 7, -9, 3, -1); box('#ffffff', 2.6, 10, 2.2, 0.2, 0, 4.5, 9); box('#5c5e63', 1, 30, 0.2, 30, 0, -2, 0); const g = new PMREMGenerator(r), t = g.fromScene(s, 0.035).texture; g.dispose(); return t; }

export async function mountVan(host, { left, right, reduced, share = () => 1, shift = () => 0 }) {
  const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.02; host.append(r.domElement); r.domElement.setAttribute('aria-hidden', 'true');
  const scene = new Scene(), cam = new PerspectiveCamera(24, 1, 0.1, 60), van = new Group(), body = new Group(), road = new Group(); scene.environment = studio(r); scene.add(road); road.add(van); van.add(body);
  const sun = new DirectionalLight(0xffffff, 0.9); sun.position.set(3, 6, 5); scene.add(sun);
  const [g, sh] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/van/van.glb'), new TextureLoader().loadAsync('/van/shadow.webp')]);
  const mats = {}; const tex = [left, right].map((c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.flipY = false; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t; });
  const wheels = []; for (const n of [...g.scene.children]) { if (n.name.startsWith('wheel')) { wheels.push([n, n.quaternion.clone()]); van.add(n); } else body.add(n); n.traverse((m) => { if (m.isMesh) { mats[m.material.name] = m.material; m.material.envMapIntensity = 0.92; } }); }
  // the drawing is stored from the top down, the model counts from the floor up
  [['sideL', 0], ['sideR', 1]].forEach(([n, i]) => { const m = mats[n]; tex[i].repeat.set(1, 1); m.map = tex[i]; m.color.set('#fff'); m.needsUpdate = true; });
  for (const n of ['paint', 'sideL', 'sideR']) { const m = mats[n]; m.roughness = 0.42; m.clearcoat = 1; m.clearcoatRoughness = 0.05; } mats.glass.roughness = 0.04; mats.glass.color.set('#0d1214'); mats.rubber.color.set('#17171a'); mats.plastic.color.set('#2a2b2f');
  const shade = new Mesh(new PlaneGeometry(5.6, 4.2), new MeshBasicMaterial({ color: 0x000000, transparent: true, alphaMap: sh, opacity: 0.62, depthWrite: false })); { const c = document.createElement('canvas'); c.width = sh.image.width; c.height = sh.image.height; const x = c.getContext('2d'); x.filter = 'invert(1)'; x.drawImage(sh.image, 0, 0); const e = x.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.2, c.width / 2, c.height / 2, c.width * 0.5); e.addColorStop(0, '#000'); shade.material.alphaMap = new CanvasTexture(c); }
  shade.rotation.x = -Math.PI / 2; shade.position.y = 0.002; van.add(shade);
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), e = x.createRadialGradient(64, 64, 2, 64, 64, 64); e.addColorStop(0, 'rgba(255,240,205,1)'); e.addColorStop(0.18, 'rgba(255,232,180,.55)'); e.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = e; x.fillRect(0, 0, 128, 128); return [-0.53, 0.53].map((z) => { const s = new Sprite(new SpriteMaterial({ map: new CanvasTexture(c), blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); s.scale.setScalar(1.15); s.position.set(1.98, 0.77, z); body.add(s); return s; }); })();

  const st = { yaw: 0.62, to: 0.62, vy: 0, tilt: 0.13, tt: 0.13, bob: 0, pitch: 0, x: 0, roll: 0, on: false, dirty: true, zoom: 1, held: false };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const o = shift(); o ? cam.setViewOffset(w, h, -o * w, 0, w, h) : cam.clearViewOffset(); cam.updateProjectionMatrix(); st.dirty = true; }; const ro = new ResizeObserver(size); ro.observe(host); size();
  const axis = new Vector3(0, 0, 1), turn = new Quaternion();
  const place = () => { const need = Math.max(4.75 / cam.aspect / share(), 2.35) / 2 / Math.tan(MathUtils.degToRad(cam.fov / 2)) * st.zoom, d = need + 1.2; cam.position.set(0, 0.88 + Math.sin(st.tilt) * d, Math.cos(st.tilt) * d); cam.lookAt(0, 0.86, 0); road.rotation.y = -st.yaw; van.position.x = st.x; body.position.y = st.bob; body.rotation.z = st.pitch; turn.setFromAxisAngle(axis, -st.roll); wheels.forEach(([w, q]) => w.quaternion.copy(turn).multiply(q)); };
  const frame = () => { if (!st.on) return; if (!st.held) { if (Math.abs(st.vy) > 0.0002) { st.to += st.vy; st.vy *= 0.94; } } const a = (st.to - st.yaw) * 0.12, b = (st.tt - st.tilt) * 0.12; if (Math.abs(a) > 1e-4 || Math.abs(b) > 1e-4) { st.yaw += a; st.tilt += b; st.dirty = true; } if (gsap.isTweening(st)) st.dirty = true; if (!st.dirty) return; st.dirty = false; place(); r.render(scene, cam); };
  gsap.ticker.add(frame); const io = new IntersectionObserver((es) => { const e = es.at(-1); st.on = e.isIntersecting; st.dirty = true; }, { rootMargin: '10%' }); io.observe(host);
  let px = 0, py = 0; const el = r.domElement; el.style.touchAction = 'pan-y';
  const down = (e) => { st.held = true; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); host.classList.add('held'); }, move = (e) => { if (!st.held) return; const dx = (e.clientX - px) / host.clientWidth * 4.6; st.to -= dx; st.vy = -dx * 0.5; if (e.pointerType === 'mouse') st.tt = MathUtils.clamp(st.tt + (e.clientY - py) / 420, 0.02, 0.62); px = e.clientX; py = e.clientY; }, up = () => { st.held = false; host.classList.remove('held'); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  const bounce = (n = 1) => reduced || gsap.timeline().to(st, { bob: -0.045 * n, duration: 0.09, ease: 'power2.out' }).to(st, { bob: 0, duration: 0.9, ease: 'elastic.out(1.1,.28)' });
  const near = (a) => { const t = Math.PI * 2; return a + Math.round((st.to - a) / t) * t; };
  place(); r.compile(scene, cam);
  return {
    st, bounce, paint(c) { mats.paint.color.set(c); st.dirty = true; }, refresh() { tex.forEach((t) => { t.needsUpdate = true; }); st.dirty = true; },
    turn(a, tilt = 0.13) { st.vy = 0; st.to = near(a); st.tt = tilt; if (reduced) { st.yaw = st.to; st.tilt = tilt; } st.dirty = true; }, spin(d) { st.to += d; },
    lamps(on) { mats.lens.emissive?.set(on ? '#ffe9b8' : '#000'); mats.lens.emissiveIntensity = on ? 3 : 0; gsap.to(glow.map((s) => s.material), { opacity: on ? 1 : 0, duration: 0.25, onUpdate: () => { st.dirty = true; } }); },
    /* pulls away with its back down, comes round again from behind */
    drive(mid) { if (reduced) { mid?.(); return Promise.resolve(); } st.vy = 0; const far = 13, tl = gsap.timeline(); tl.to(st, { pitch: 0.035, duration: 0.25, ease: 'power2.out' }, 0).to(st, { x: far, roll: `+=${far / 0.3}`, duration: 1.6, ease: 'power3.in' }, 0.05).add(() => { mid?.(); st.x = -far; st.pitch = 0; }).to(st, { x: 0, roll: `+=${far / 0.3}`, duration: 1.9, ease: 'expo.out' }, '+=.15').to(st, { pitch: -0.03, duration: 0.3, ease: 'power2.in' }, '-=1.1').to(st, { pitch: 0, duration: 0.9, ease: 'elastic.out(1,.35)' }, '-=.75'); return tl.then(); },
    off() { gsap.ticker.remove(frame); gsap.killTweensOf(st); io.disconnect(); ro.disconnect(); r.dispose(); r.forceContextLoss(); el.remove(); },
  };
}
