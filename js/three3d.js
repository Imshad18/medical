// Shared 3D viewer: orbit/pinch, tap-to-select, explode, quiz, animated blood-flow particles.
import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { h, buzz, toast } from './ui.js';
export { THREE };

// ---------- geometry helpers (used by model builders) ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({
  color, roughness: o.r ?? 0.45, metalness: 0, clearcoat: o.cc ?? 0.35, clearcoatRoughness: 0.4,
  transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, emissive: o.em ?? 0x000000, emissiveIntensity: o.ei ?? 0,
  depthWrite: (o.op ?? 1) >= 1 ? true : !!o.dw, flatShading: !!o.flat
});
function noiseDeform(g, amt, seed = 1) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 5.1 + seed) * Math.cos(v.y * 4.3 + seed * 2) * Math.sin(v.z * 6.7 + seed * 3);
    v.multiplyScalar(1 + n * amt); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
export function blob(r, color, o = {}) {
  const g = new THREE.SphereGeometry(1, o.seg ?? 48, o.seg ? o.seg * 0.75 : 36);
  g.scale(r[0], r[1], r[2]); if (o.noise) noiseDeform(g, o.noise, o.seed);
  if (o.gyri) { const p = g.attributes.position, v = new THREE.Vector3(), f = o.gf ?? 38; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.abs(Math.sin(v.x * f + Math.sin(v.y * f * .7) * 2) + Math.sin(v.z * f * .8 + Math.cos(v.x * f * .5) * 2)) * .5; v.multiplyScalar(1 + o.gyri * (n - .5)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); }
  if (o.taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1 + o.taper * (y / r[1]); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); }
  if (o.bend) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + o.bend * y * y); } g.computeVertexNormals(); }
  return new THREE.Mesh(g, mat(color, o));
}
export function tube(pts, radius, color, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), !!o.closed);
  const g = new THREE.TubeGeometry(curve, o.seg ?? Math.max(32, pts.length * 12), radius, o.rs ?? 14, !!o.closed);
  if (o.taper) { // radius taper toward end
    const p = g.attributes.position, n = g.attributes.normal, segs = g.parameters.tubularSegments, rs = g.parameters.radialSegments;
    for (let i = 0; i <= segs; i++) { const k = 1 - o.taper * (i / segs); const c = curve.getPointAt(i / segs);
      for (let j = 0; j <= rs; j++) { const idx = i * (rs + 1) + j; const v = V(p.getX(idx), p.getY(idx), p.getZ(idx)).sub(c).multiplyScalar(k).add(c); p.setXYZ(idx, v.x, v.y, v.z); } }
    g.computeVertexNormals();
  }
  const m = new THREE.Mesh(g, mat(color, o)); m.userData.curve = curve; return m;
}
export function lathe(profile, color, o = {}) {
  const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), o.seg ?? 48);
  return new THREE.Mesh(g, mat(color, { side: THREE.DoubleSide, ...o }));
}
export function bone(a, b, r, color = 0xeee3cc, o = {}) {
  // long bone: shaft with knobby ends
  const A = V(...a), B = V(...b), len = A.distanceTo(B);
  const grp = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, len, 20), mat(color, { r: .6, cc: .1 }));
  grp.add(shaft);
  const e1 = blob([r * 1.6, r * 1.3, r * 1.4], color, { r: .6, cc: .1 }); e1.position.y = len / 2;
  const e2 = blob([r * 1.6, r * 1.3, r * 1.4], color, { r: .6, cc: .1 }); e2.position.y = -len / 2;
  grp.add(e1, e2);
  grp.position.copy(A).add(B).multiplyScalar(.5);
  grp.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  return grp;
}
export const group = (...kids) => { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; };
export const at = (o, x, y, z, rx = 0, ry = 0, rz = 0, s) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (s) o.scale.setScalar(s); return o; };
export const text = (str, color = '#fff') => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.font = 'bold 34px system-ui'; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(str, 128, 32);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set(.6, .15, 1); s.renderOrder = 10; return s;
};

// ---------- viewer ----------
// model: { parts:[{id,name,info,pearl,obj,dir:[x,y,z],sys}], flows:[{pts,color,speed,count,size,closed}], camera:[x,y,z], target:[x,y,z], systems:[{k,n,c}], autoRotate }
export async function viewer(root, build, opts = {}) {
  const wrap = h('div', { class: 'v3d' });
  const stage = h('div', { class: 'stage v3d-stage' });
  wrap.append(stage); root.append(wrap);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  stage.append(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
  const ctr = new OrbitControls(cam, renderer.domElement);
  ctr.enableDamping = true; ctr.dampingFactor = .08; ctr.rotateSpeed = .8; ctr.enablePan = true;

  // lights
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1020, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7dd3fc, 1.4); rim.position.set(-4, 2, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xf472b6, 1.2, 20); fill.position.set(-2, -2, 3); scene.add(fill);

  const busy = h('div', { class: 'v3d-busy' }, h('i'), h('span', {}, opts.loadingText || 'Loading 3D…')); stage.append(busy);
  const model = await build();
  if (!model.loadSystem) busy.remove();
  const rootObj = new THREE.Group(); scene.add(rootObj);
  const parts = [];
  const flows = [];
  const register = p => {
    p.home = p.obj.position.clone();
    p.obj.traverse(o => { if (o.isMesh) { o.userData.part = p; o.userData.baseEm = o.material.emissive.clone(); } });
    rootObj.add(p.obj); parts.push(p);
  };
  const makeFlow = f => {
    const curve = new THREE.CatmullRomCurve3(f.pts.map(p => V(...p)), !!f.closed);
    const n = f.count ?? 40; const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color: f.color, size: f.size ?? .05, sizeAttenuation: true, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending, map: dotTex() });
    const pts = new THREE.Points(geo, m); pts.renderOrder = 5; rootObj.add(pts);
    flows.push({ curve, n, pos, geo, speed: f.speed ?? .15, off: Math.random(), pts, part: f.part, sys: f.sys });
  };
  model.parts.forEach(register);
  (model.extras || []).forEach(o => rootObj.add(o));
  (model.flows || []).forEach(makeFlow);
  const loaded = new Set();
  async function ensureSys(k, quiet) {
    if (!model.loadSystem || loaded.has(k)) return; loaded.add(k);
    const s = model.systems.find(x => x.k === k); if (!quiet) toast('Loading ' + s.n.toLowerCase() + '…');
    const got = await model.loadSystem(k);
    got.parts.forEach(register); (got.flows || []).forEach(makeFlow); applyVis();
  }

  cam.position.set(...(model.camera || [0, 0, 4])); ctr.target.set(...(model.target || [0, 0, 0]));
  ctr.minDistance = model.minD ?? .3; ctr.maxDistance = model.maxD ?? 12;
  ctr.autoRotate = model.autoRotate ?? true; ctr.autoRotateSpeed = .8;

  // ----- HUD -----
  const hud = h('div', { class: 'v3d-hud' });
  const label = h('div', { class: 'v3d-label' });
  stage.append(label);
  const panel = h('div', { class: 'panel', html: `<h4>${model.title || 'Drag to rotate · pinch to zoom'}</h4><p>${model.intro || 'Tap any part to identify it.'}</p>` });
  let explodeK = 0, flowOn = true, selected = null, quiz = null, isolate = false;
  const explode = h('input', { type: 'range', min: 0, max: 1, step: .01, value: 0 });
  explode.addEventListener('input', () => { explodeK = +explode.value; explode.style.setProperty('--p', explodeK * 100 + '%'); });
  explode.style.setProperty('--p', '0%');
  const chips = h('div', { class: 'toolbar' });
  const mk = (txt, on, fn) => { const b = h('button', { class: 'chip' + (on ? ' on' : ''), onclick: () => { buzz(); fn(b); } }, txt); chips.append(b); return b; };
  mk('⟳ Spin', ctr.autoRotate, b => { ctr.autoRotate = !ctr.autoRotate; b.classList.toggle('on', ctr.autoRotate); });
  if (flows.length) mk('🩸 Flow', true, b => { flowOn = !flowOn; b.classList.toggle('on', flowOn); flows.forEach(f => f.pts.visible = flowOn); });
  const bIso = mk('◎ Isolate', false, b => { isolate = !isolate; b.classList.toggle('on', isolate); applyVis(); });
  const bQuiz = mk('🎯 Quiz', false, () => quiz ? endQuiz() : startQuiz());
  mk('⌂ Reset', false, () => { cam.position.set(...(model.camera || [0, 0, 4])); ctr.target.set(...(model.target || [0, 0, 0])); select(null); explode.value = 0; explodeK = 0; explode.style.setProperty('--p', '0%'); });
  const quizbar = h('div', { class: 'quizbar', style: { display: 'none' } });
  hud.append(h('label', { class: 'v3d-ex' }, h('span', {}, 'Explode / separate'), explode), chips);

  // systems filter
  const sysOn = {};
  if (model.systems) {
    const sb = h('div', { class: 'v3d-sys' });
    model.systems.forEach(s => {
      sysOn[s.k] = s.on !== false;
      const b = h('button', { class: 'chip' + (sysOn[s.k] ? ' on' : ''), style: { '--c': s.c }, onclick: async () => { sysOn[s.k] = !sysOn[s.k]; b.classList.toggle('on', sysOn[s.k]); buzz(); applyVis(); if (sysOn[s.k]) await ensureSys(s.k); } },
        h('i', { class: 'sw', style: { background: s.c } }), s.n);
      sb.append(b);
    });
    hud.prepend(sb);
  }
  wrap.append(quizbar, hud, panel);

  function applyVis() {
    parts.forEach(p => { p.obj.visible = (!p.sys || sysOn[p.sys] !== false) && (!isolate || !selected || p === selected); });
    flows.forEach(f => { f.pts.visible = flowOn && (!f.sys || sysOn[f.sys] !== false) && (!isolate || !selected || !f.part || f.part === selected.id); });
  }
  applyVis();
  if (model.loadSystem) Promise.all(model.systems.filter(s => sysOn[s.k]).map(s => ensureSys(s.k, true))).then(() => busy.remove(), () => { busy.lastChild.textContent = 'Could not load the 3D files.'; });

  function glow(p, on) {
    p.obj.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.set(on ? 0x335577 : o.userData.baseEm); o.material.emissiveIntensity = on ? .9 : (o.material.emissiveIntensity); } });
  }
  function select(p) {
    if (selected) glow(selected, false);
    selected = p; if (p) glow(p, true);
    if (isolate) applyVis();
    if (!p) { label.classList.remove('show'); return; }
    label.textContent = p.name; label.classList.add('show');
    if (opts.focusOnSelect !== false && model.focus) { const b = new THREE.Box3().setFromObject(p.obj); const c = b.getCenter(V(0, 0, 0)); ctr.target.lerp(c, .6); }
    panel.innerHTML = `<h4>${p.name}</h4><p>${p.info || ''}</p>${p.pearl ? `<div class="pearl">${p.pearl}</div>` : ''}`;
    panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter');
    opts.onSelect && opts.onSelect(p);
  }

  // tap detection (ignore drags)
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects(rootObj.children, true).filter(x => x.object.visible && x.object.userData.part && isShown(x.object));
    const p = hits.length ? hits[0].object.userData.part : null;
    if (p && p.solid === false && hits[1]) { /* allow tapping through translucent shells */ }
    const pick = hits.find(x => x.object.userData.part.solid !== false)?.object.userData.part || p;
    buzz();
    if (quiz) { if (pick) answer(pick); return; }
    select(pick || null);
  });
  const isShown = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };

  // quiz
  function startQuiz() {
    const pool = parts.filter(p => !p.noquiz && p.obj.visible).sort(() => Math.random() - .5).slice(0, 12);
    quiz = { pool, i: 0, score: 0, tries: 0 }; bQuiz.classList.add('on'); bQuiz.textContent = '✕ End'; quizbar.style.display = 'flex'; select(null); ask();
  }
  function ask() {
    if (quiz.i >= quiz.pool.length) { toast(`Score ${quiz.score}/${quiz.pool.length}`); endQuiz(); return; }
    quizbar.innerHTML = `<b>Tap: ${quiz.pool[quiz.i].name}</b><span class="score">${quiz.score}/${quiz.pool.length}</span>`;
  }
  function answer(p) {
    const want = quiz.pool[quiz.i];
    if (p === want) { if (!quiz.tries) quiz.score++; flash(p, 0x22c55e); quiz.i++; quiz.tries = 0; buzz(25); ask(); }
    else { quiz.tries++; flash(p, 0xef4444); if (quiz.tries >= 2) flash(want, 0x22c55e); }
  }
  function flash(p, col) { glow(p, false); p.obj.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.set(col); o.material.emissiveIntensity = 1; } }); setTimeout(() => glow(p, false), 600); }
  function endQuiz() { quiz = null; bQuiz.classList.remove('on'); bQuiz.textContent = '🎯 Quiz'; quizbar.style.display = 'none'; }

  // resize + loop
  const fit = () => { const w = stage.clientWidth, hh = stage.clientHeight; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(stage); fit();
  let run = true, t0 = performance.now();
  const tmp = V(0, 0, 0);
  function frame(t) {
    if (!run) return;
    const time = (t - t0) / 1000;
    parts.forEach(p => {
      const d = p.dir ? V(...p.dir) : null;
      if (d) p.obj.position.lerp(tmp.copy(p.home).addScaledVector(d, explodeK), .18);
      if (p.anim) p.anim(p.obj, time);
    });
    flows.forEach(f => {
      for (let i = 0; i < f.n; i++) {
        const u = ((i / f.n) + time * f.speed + f.off) % 1; const pt = f.curve.getPointAt(u);
        f.pos[i * 3] = pt.x; f.pos[i * 3 + 1] = pt.y; f.pos[i * 3 + 2] = pt.z;
      }
      f.geo.attributes.position.needsUpdate = true;
      if (f.part) { const P = parts.find(p => p.id === f.part); if (P) f.pts.position.copy(P.obj.position).sub(P.home); }
    });
    model.tick && model.tick(time, rootObj);
    ctr.update(); renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // stop auto-rotate on interaction
  renderer.domElement.addEventListener('pointerdown', () => { if (ctr.autoRotate) { ctr.autoRotate = false; chips.firstChild.classList.remove('on'); } });

  return () => { run = false; ro.disconnect(); renderer.dispose(); renderer.forceContextLoss(); };
}

let _dot;
function dotTex() {
  if (_dot) return _dot;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); _dot = new THREE.CanvasTexture(c); return _dot;
}
