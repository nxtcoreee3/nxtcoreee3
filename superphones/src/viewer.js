// Live 3D stage for /superphones: drag to turn, pick a phone, pick a colour, fly to a detail.
import * as THREE from 'three';
import { buildPhone, paintFront, setQuality } from './phone.js';

const PI = Math.PI;
const PHONES = {
  pro: {
    black: { rail: 0x3a3a3c, text: '#0e0e0e', c: [[41, 41, 41], [41, 41, 41], [41, 41, 41], [41, 41, 41]], i: [[16, 16, 16], [16, 16, 16], [16, 16, 16]] },
    white: { rail: 0xc4c2be, text: '#a0a0a0', c: [[201, 201, 201], [201, 201, 201], [201, 201, 201], [201, 201, 201]], i: [[150, 150, 150], [150, 150, 150], [150, 150, 150]] },
    blue: { rail: 0x5fa4dc, text: '#4284b3', c: [[61, 163, 248], [56, 156, 238], [22, 94, 153], [22, 94, 153]], i: [[107, 186, 250], [105, 181, 244], [103, 177, 238]] },
  },
  a: {
    navy: { rail: 0x3f46a0, text: '#2e3da3', c: [[39, 52, 139], [41, 53, 134], [45, 55, 118], [47, 56, 113]] },
    ocean: { rail: 0x4d9fb0, text: '#22818b', c: [[48, 155, 198], [50, 154, 189], [54, 148, 159], [56, 147, 150]] },
    white: { rail: 0xc9c9c9, text: '#a1a1a1', c: [[227, 227, 227], [216, 217, 217], [180, 182, 182], [168, 170, 170]] },
  },
};
// yaw, pitch, how much of the phone's height fills the stage, and the point to look at
const VIEWS = {
  pro: {
    colour: { yaw: -.42, pitch: .06, span: 19.4, at: [0, -.75] },
    frame: { yaw: 1.13, pitch: .04, span: 8.2, at: [0, 2.0] },
    cameras: { yaw: .3, pitch: .16, span: 8.4, at: [0, 4.0] },
    lidar: { yaw: -.32, pitch: .1, span: 5, at: [1.5, 3.9] },
    screen: { yaw: PI - .34, pitch: .04, span: 19.4, at: [0, -.75] },
  },
  a: {
    colour: { yaw: -.42, pitch: .06, span: 19.4, at: [0, -.75] },
    frame: { yaw: 1.13, pitch: .04, span: 8.2, at: [0, 2.0] },
    cameras: { yaw: .3, pitch: .16, span: 6.6, at: [-.9, 5.0] },
    screen: { yaw: PI - .34, pitch: .04, span: 19.4, at: [0, -.75] },
  },
};

const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load ' + src)); i.src = src; });

function studio(renderer) {
  const s = new THREE.Scene();
  const panel = (p, size, k, c = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c).multiplyScalar(k) } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;uniform vec3 c;void main(){vec2 e=smoothstep(vec2(0.),vec2(.25),v)*smoothstep(vec2(0.),vec2(.25),1.-v);gl_FragColor=vec4(c*e.x*e.y,1.);}',
    }));
    m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
  };
  panel([0, 10, 3], [14, 4], 9); panel([-10, 2, 5], [3, 15], 8, 0xeaf2ff); panel([10, 1, 3], [1.8, 15], 8, 0xfff4ea);
  panel([4, 3, -10], [2, 10], 4); panel([-5, -1, -10], [1.2, 12], 3); panel([0, -10, 0], [14, 2], 1.2);
  panel([-3, 6, 10], [9, 4], 2.6); panel([6, -4, 10], [4, 8], .8);
  const g = new THREE.PMREMGenerator(renderer); const t = g.fromScene(s, .012, .1, 100, { size: 256 }).texture; g.dispose(); return t;
}

export async function createViewer({ canvas, base = '/superphones/', onReady }) {
  const small = matchMedia('(max-width: 734px)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.setClearColor(0x000000, 1);
  setQuality(small ? 1 : 1.5);
  const scene = new THREE.Scene(); scene.environment = studio(renderer); scene.environmentIntensity = .62;
  const key = new THREE.SpotLight(0xffffff, 1.5, 0, .7, .8, 0); key.position.set(7, 14, 22); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xbfdcff, .5); rim.position.set(-12, 5, -3); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(24, 1, .5, 200);
  const [word, lock] = await Promise.all([image(base + 'img/wordmark.png'), image(base + 'img/screen-lock.webp')]);
  const screens = { lock };

  const S = { model: 'pro', colour: 'blue', view: 'colour', screen: 'lock' };
  const now = { yaw: -1.7, pitch: .06, span: 19, x: 0, y: 0, off: 0 };
  const drag = { yaw: 0, pitch: 0, vel: 0, on: false };
  let phone = null, swap = null, spin = 0, visible = true, raf = 0, last = 0;

  const make = (m, c) => { const g = buildPhone({ pro: m === 'pro', word, ...PHONES[m][c] }); g.rotation.order = 'XYZ'; return g; };
  const paint = () => { const im = screens[S.screen]; paintFront(phone, x => x.drawImage(im, 0, 0, 402, 874)); };
  const place = g => {
    if (phone) { scene.remove(phone); phone.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const m of [phone.userData.backMat, phone.userData.islandMat]) if (m) { m.map?.dispose(); if (m === phone.userData.backMat) m.roughnessMap?.dispose(); m.dispose(); } }
    phone = g; scene.add(g); paint();
  };
  place(make('pro', 'blue'));

  function size() {
    const r = canvas.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); wake();
  }
  function goal() {
    const v = VIEWS[S.model][S.view]; const portrait = camera.aspect < 1;
    // on narrow screens the width is the limit, so step back until the phone fits
    const whole = v.span > 12; const span = whole ? Math.max(v.span, 10 / camera.aspect) : v.span * (portrait ? 1.35 : 1);
    // close-ups move over to leave room for the buttons on the left
    return { yaw: v.yaw, pitch: v.pitch, span, x: v.at[0], y: v.at[1], off: whole || camera.aspect < 1.2 ? 0 : .13 };
  }
  function draw(t) {
    raf = 0; if (!visible) return;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const k = still.matches ? 1 : 1 - Math.exp(-dt * 4.6), g = goal(); let moving = false;
    for (const n of ['yaw', 'pitch', 'span', 'x', 'y', 'off']) { const d = g[n] - now[n]; now[n] += d * k; if (Math.abs(d) > .0006) moving = true; }
    if (!drag.on) { drag.yaw += drag.vel * dt; drag.vel *= Math.exp(-dt * 3.2); drag.pitch *= Math.exp(-dt * 3); if (Math.abs(drag.vel) > .004 || Math.abs(drag.pitch) > .0006) moving = true; }
    // colour and model changes happen while the phone is edge-on, part way through a full turn
    let turn = 0;
    if (swap) {
      spin = still.matches ? 1 : Math.min(1, spin + dt / 1.05); const e = 1 - Math.pow(1 - spin, 3); turn = e * PI * 2;
      if (swap.g && (spin >= 1 || Math.cos(now.yaw + drag.yaw + turn) < 0 || e > .3)) { place(swap.g); swap.g = null; }
      if (spin >= 1) { swap = null; turn = 0; } moving = true;
    }
    phone.rotation.set(now.pitch + drag.pitch, now.yaw + drag.yaw + turn, 0);
    const dist = now.span / 2 / Math.tan(camera.fov * PI / 360);
    const p = new THREE.Vector3(now.x, now.y, .4).applyEuler(phone.rotation);
    camera.position.set(p.x, p.y, p.z + dist); camera.lookAt(p.x, p.y, p.z);
    const cw = canvas.clientWidth, ch = canvas.clientHeight; camera.setViewOffset(cw, ch, -now.off * cw, 0, cw, ch);
    renderer.render(scene, camera);
    if (moving || drag.on) wake();
  }
  const wake = () => { if (!raf) { if (!last || performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(draw); } };
  const home = () => { drag.yaw = Math.atan2(Math.sin(drag.yaw), Math.cos(drag.yaw)); now.yaw += drag.yaw; drag.yaw = 0; drag.vel = 0; const g = goal().yaw; now.yaw = g + Math.atan2(Math.sin(now.yaw - g), Math.cos(now.yaw - g)); };

  // dragging
  let px = 0, py = 0, pt = 0;
  canvas.addEventListener('pointerdown', e => { if (e.button) return; drag.on = true; drag.vel = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp; canvas.setPointerCapture(e.pointerId); canvas.classList.add('held'); wake(); });
  canvas.addEventListener('pointermove', e => {
    if (!drag.on) return; const w = canvas.clientWidth, f = Math.min(1, now.span / 12); const dx = (e.clientX - px) / Math.min(w, 900) * 5 * f, dy = (e.clientY - py) / 500 * f;
    drag.yaw += dx; drag.pitch = Math.max(-.55, Math.min(.55, drag.pitch + dy)); const dt = Math.max(8, e.timeStamp - pt) / 1000; drag.vel = Math.max(-7, Math.min(7, drag.vel * .6 + dx / dt * .4)); px = e.clientX; py = e.clientY; pt = e.timeStamp; wake();
  });
  const drop = e => { if (!drag.on) return; drag.on = false; if (e.timeStamp - pt > 90 || still.matches) drag.vel = 0; canvas.classList.remove('held'); wake(); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: -.26, ArrowRight: .26 }[e.key]; if (!d) return; e.preventDefault(); if (still.matches) drag.yaw += d; else drag.vel = d * 4; wake(); });

  new ResizeObserver(size).observe(canvas.parentElement);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { rootMargin: '80px' }).observe(canvas);
  size(); onReady?.();
  // the other screens are only fetched once the stage is up
  Promise.all(['home', 'weather', 'astro'].map(async n => { screens[n] = await image(`${base}img/screen-${n}.webp`); })).catch(() => {});

  return {
    state: S,
    setView(v) { home(); S.view = v; const g = goal().yaw; now.yaw = g + Math.atan2(Math.sin(now.yaw - g), Math.cos(now.yaw - g)); wake(); },
    setPhone(m, c) { if (m === S.model && c === S.colour) return; S.model = m; S.colour = c; if (!VIEWS[m][S.view]) S.view = 'colour'; home(); swap = { g: make(m, c) }; spin = 0; wake(); },
    setScreen(n) { if (!screens[n]) return; S.screen = n; paint(); wake(); },
  };
}
