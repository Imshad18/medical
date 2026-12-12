import { h, buzz, closeSheet } from './ui.js';
import { SUBJECTS, ICONS, ATLAS } from './content.js';
import { STEPS } from './steps.js';
import { GAL } from './galleries.js';
import { diagram } from './comp/diagram.js';
import { stepper } from './comp/stepper.js';
import { gallery } from './comp/gallery.js';
import { wikiStrip, wikiAtlas } from './comp/wikimg.js';

const view = document.getElementById('view');
const topbar = document.getElementById('topbar');
const backBtn = document.getElementById('backBtn');
const titleEl = document.getElementById('title');
const crumbEl = document.getElementById('crumb');
let cleanup = null;

const PHASES = { 1: ['1st Prof', 'Pre-clinical'], 2: ['2nd Prof', 'Para-clinical'], 3: ['3rd Prof', 'Clinical'] };
const KIND = { model: '3D', steps: 'Animated', sim: 'Interactive', gallery: 'Visual', atlas: 'Photos' };

backBtn.onclick = () => { buzz(); history.length > 1 ? history.back() : (location.hash = '#/'); };
window.addEventListener('hashchange', () => go());

function setBar(crumb, title, home) {
  topbar.classList.toggle('home', !!home); backBtn.hidden = !!home;
  crumbEl.textContent = crumb || ''; titleEl.textContent = title || 'MBBS Visual';
  document.title = home ? 'MBBS Visual · learn medicine by seeing' : `${title} · MBBS Visual`;
}

async function go() {
  closeSheet();
  if (cleanup) { try { cleanup(); } catch (_) {} cleanup = null; }
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const render = async () => {
    view.innerHTML = ''; view.className = 'view';
    if (parts[0] === 's' && parts[1]) {
      const subj = SUBJECTS.find(x => x.id === parts[1]);
      if (!subj) return home();
      if (parts[2]) { const top = subj.topics.find(x => x.id === parts[2]); if (top) return topic(subj, top); }
      return subject(subj);
    }
    return home();
  };
  const run = async () => { await render(); window.scrollTo(0, 0); };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(run); else run();
}

// ---------------- HOME ----------------
function home() {
  setBar('', '', true);
  view.classList.add('home-view');
  const hero = h('section', { class: 'hero enter', html: `
    <svg class="ecg-line" viewBox="0 0 260 80"><defs><linearGradient id="ecgGrad" x1="0" x2="1"><stop offset="0" stop-color="#5eead4" stop-opacity="0"/><stop offset=".5" stop-color="#5eead4"/><stop offset="1" stop-color="#818cf8"/></linearGradient></defs>
    <path d="M0 50 L60 50 L70 44 L80 50 L95 50 L102 60 L112 8 L122 70 L130 50 L150 50 L162 40 L176 50 L260 50"/></svg>
    <div class="brand"><span class="dot"></span>MBBS Visual</div>
    <h2>See medicine.<br><span class="grad">Don't just read it.</span></h2>
    <p>Every MBBS subject as 3D models, animations and live simulators. Pick what you want to see.</p>` });
  const search = h('div', { class: 'search' });
  search.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;
  const inp = h('input', { type: 'search', placeholder: 'Search: heart, ECG, Krebs, burns…', autocomplete: 'off' });
  search.append(inp);
  const results = h('div', { class: 'topics', style: { marginTop: '12px' } });
  const body = h('div');
  view.append(hero, search, results, body);

  // featured
  const feat = h('button', { class: 'subj wide', style: { '--c': '#5eead4' }, onclick: () => nav('#/s/anatomy/body') });
  feat.innerHTML = `<svg class="feature-body" viewBox="0 0 120 240">${miniBody()}</svg><div class="ic">${ICONS.anatomy}</div><div><b style="font-size:20px">Real Human Body 3D</b><small>930+ structures from real scans. Live blood flow.</small></div><span class="badge">Start here →</span>`;
  body.append(h('div', { class: 'grid stagger', style: { marginTop: '18px' } }, feat,
    card({ id: 'atlas', n: 'Real Atlas', c: '#818cf8', d: '90+ real images' }, '#/s/anatomy/atlas', ICONS.atlas)));

  [1, 2, 3].forEach(ph => {
    body.append(h('div', { class: 'phase' }, h('h3', {}, PHASES[ph][0]), h('span', {}, PHASES[ph][1])));
    const g = h('div', { class: 'grid stagger' });
    SUBJECTS.filter(s => s.phase === ph).forEach(s => g.append(card(s, `#/s/${s.id}`, ICONS[s.id])));
    body.append(g);
  });
  body.append(h('p', { class: 'foot', html: `Built for MBBS students. Works offline-friendly on phone and desktop.<br>3D anatomy: BodyParts3D © DBCLS, CC BY-SA 2.1 JP. Real images load from Wikipedia / Wikimedia Commons under their own licences. Educational use only, not medical advice.` }));

  const all = SUBJECTS.flatMap(s => s.topics.map(t => ({ s, t })));
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    results.innerHTML = ''; body.style.display = q ? 'none' : '';
    if (!q) return;
    all.filter(({ s, t }) => (t.t + ' ' + t.s + ' ' + s.n).toLowerCase().includes(q)).slice(0, 30)
      .forEach(({ s, t }, i) => results.append(topicRow(s, t, i)));
    if (!results.children.length) results.append(h('p', { class: 'hint' }, 'Nothing found. Try another word.'));
  });
}

function card(s, href, icon) {
  const b = h('button', { class: 'subj', style: { '--c': s.c }, onclick: () => nav(href) });
  b.innerHTML = `<div class="ic">${icon}</div><div><b>${s.n}</b><small>${s.topics ? s.topics.length + ' visual topics' : s.d}</small></div>`;
  return b;
}

function miniBody() {
  return `<g fill="none" stroke="#5eead4" stroke-opacity=".35" stroke-width="2"><circle cx="60" cy="22" r="15"/><path d="M38 44 L82 44 L86 120 L34 120Z"/><path d="M38 46 L22 118 M82 46 L98 118 M42 120 L38 228 M78 120 L82 228"/></g>
    <path d="M60 50 C50 40 44 54 52 60 L60 68 L68 60 C76 54 70 40 60 50Z" fill="#ef4444"><animateTransform attributeName="transform" type="scale" values="1;1.08;1" dur=".9s" repeatCount="indefinite" additive="sum"/></path>
    <path d="M60 60 L60 118 L42 228" stroke="#ff6b78" stroke-width="2.5" fill="none" stroke-dasharray="3 7"><animate attributeName="stroke-dashoffset" from="20" to="0" dur=".8s" repeatCount="indefinite"/></path>
    <path d="M60 118 L80 228" stroke="#ff6b78" stroke-width="2.5" fill="none" stroke-dasharray="3 7"><animate attributeName="stroke-dashoffset" from="20" to="0" dur=".8s" repeatCount="indefinite"/></path>
    <path d="M60 60 L24 116 M60 60 L96 116 M60 50 L60 12" stroke="#ff6b78" stroke-width="2" fill="none" stroke-dasharray="3 7"><animate attributeName="stroke-dashoffset" from="20" to="0" dur=".8s" repeatCount="indefinite"/></path>`;
}

// ---------------- SUBJECT ----------------
function subject(s) {
  setBar(PHASES[s.phase][0] + ' · ' + PHASES[s.phase][1], s.n);
  view.style.setProperty('--c', s.c);
  const head = h('div', { class: 'subj-head enter', style: { '--c': s.c }, html: `<div class="ic">${ICONS[s.id]}</div><p>${s.d}</p>` });
  const list = h('div', { class: 'topics stagger', style: { '--c': s.c } });
  s.topics.forEach((t, i) => list.append(topicRow(s, t, i)));
  view.append(head, list);
}
function topicRow(s, t, i) {
  const b = h('button', { class: 'topic', style: { '--c': s.c }, onclick: () => nav(`#/s/${s.id}/${t.id}`) });
  b.innerHTML = `<span class="tn">${String(i + 1).padStart(2, '0')}</span><span class="tt"><b>${t.t}</b><small>${t.s}</small></span><span class="kind">${t.real ? 'Real 3D' : (t.m && t.k !== 'model' ? '3D · ' : '') + KIND[t.k]}</span>`;
  return b;
}

// ---------------- TOPIC ----------------
async function topic(s, t) {
  setBar(s.n, t.t);
  view.style.setProperty('--c', s.c);
  const wrap = h('div', { class: 'enter', style: { '--c': s.c } });
  const host = h('div', { class: 'viewhost' });
  view.append(wrap);
  const modes = [];
  if (t.k === 'model') {
    if (t.real) modes.push(['Real 3D', () => showReal(host, t)]);
    if (t.m) modes.push([t.real ? '3D model' : '3D', () => show3D(host, t)]);
    if (t.d2) modes.push(['2D', () => show2D(host, t)]);
  } else {
    modes.push([t.k === 'steps' ? '2D Animated' : t.k === 'sim' ? 'Interactive' : 'Visual', () => showMain(host, t)]);
    if (t.m) modes.push(['3D', () => show3D(host, t)]);
  }
  if (modes.length > 1) wrap.append(seg(modes.map(m => m[0]), i => { buzz(); swap(() => modes[i][1]()); }));
  wrap.append(host);
  let local = null;
  const swap = async fn => { if (local) { try { local(); } catch (_) {} } host.innerHTML = ''; host.classList.remove('enter'); void host.offsetWidth; host.classList.add('enter'); local = await fn(); };
  await swap(() => modes[0][1]());
  if (t.imgs) wikiStrip(wrap, t.imgs);
  cleanup = () => local && local();
}

function seg(labels, onPick) {
  const box = h('div', { class: 'seg' }); const knob = h('span', { class: 'knob' }); box.append(knob);
  const btns = labels.map((l, i) => h('button', { class: i ? '' : 'on', onclick: () => { if (btns[i].classList.contains('on')) return; btns.forEach(b => b.classList.remove('on')); btns[i].classList.add('on'); place(); onPick(i); } }, l));
  btns.forEach(b => box.append(b));
  const place = () => { const b = btns.find(x => x.classList.contains('on')); knob.style.left = b.offsetLeft + 'px'; knob.style.width = b.offsetWidth + 'px'; };
  requestAnimationFrame(place); new ResizeObserver(place).observe(box);
  return box;
}

const BUILDERS = {
  body: () => import('./models/body.js').then(m => m.buildBody),
  heart: () => import('./models/organs.js').then(m => m.heart3d), eye: () => import('./models/organs.js').then(m => m.eye3d),
  ear: () => import('./models/organs.js').then(m => m.ear3d), kidney: () => import('./models/organs.js').then(m => m.kidney3d),
  nephron: () => import('./models/organs.js').then(m => m.nephron3d), brain: () => import('./models/organs.js').then(m => m.brain3d),
  neuron: () => import('./models/organs.js').then(m => m.neuron3d), cell: () => import('./models/organs.js').then(m => m.cell3d),
  bacterium: () => import('./models/organs.js').then(m => m.bacterium3d), virus: () => import('./models/organs.js').then(m => m.virus3d),
  dna: () => import('./models/organs.js').then(m => m.dna3d), antibody: () => import('./models/organs.js').then(m => m.antibody3d),
  alveoli: () => import('./models/organs.js').then(m => m.alveoli3d), skin: () => import('./models/organs.js').then(m => m.skin3d),
  uterus: () => import('./models/organs.js').then(m => m.uterus3d), longbone: () => import('./models/organs.js').then(m => m.longbone3d),
  synapse: () => import('./models/organs.js').then(m => m.synapse3d),
};

async function show3D(host, t) {
  const loading = h('div', { class: 'stage v3d-stage', style: { display: 'grid', placeItems: 'center', color: '#93a0bd' } }, 'Loading 3D…');
  host.append(loading);
  try {
    const [{ viewer }, build] = await Promise.all([import('./three3d.js'), BUILDERS[t.m]()]);
    loading.remove();
    return viewer(host, () => {
      const m = build();
      if (t.sys && m.systems) m.systems.forEach(s => s.on = t.sys.includes(s.k));
      return m;
    });
  } catch (e) {
    console.error(e);
    loading.textContent = '3D needs WebGL. Switch to 2D above.';
  }
}
const HEART_C = [.021, 1.237, .122];
const near = (c, C, r) => Math.hypot(c[0] - C[0], c[1] - C[1], c[2] - C[2]) < r;
const REAL = {
  body: {},
  heart: { only: p => p.s === 'cv' && near(p.c, HEART_C, .13), on: ['cv'], camera: [.18, 1.3, .42], target: HEART_C, title: 'Real heart & great vessels', intro: 'From a real body scan: heart wall, valves, coronary arteries and great vessels. Blood flows through the chambers.' },
  brain: { only: p => p.s === 'ner' && p.c[1] > 1.42, on: ['ner'], camera: [.32, 1.68, .38], target: [0, 1.58, .04], title: 'Real brain', intro: 'Every gyrus, the cerebellum, brainstem and deep nuclei from a real scan. Explode to pull them apart.' },
  urinary: { only: p => p.s === 'uri' || /renal|adrenal/.test(p.n), on: ['uri', 'cv', 'end'], camera: [.25, 1.0, .55], target: [0, .95, 0], title: 'Real urinary system' },
  lungs: { only: p => p.s === 'res' || (p.s === 'cv' && near(p.c, HEART_C, .13)), on: ['res', 'cv'], camera: [0, 1.3, .7], target: [0, 1.25, .05], title: 'Real lungs & airway' },
  gut: { only: p => p.s === 'dig', on: ['dig'], camera: [0, 1.05, .8], target: [0, 1.0, .05], title: 'Real digestive organs' },
  skeleton: { on: ['ske'] }, muscles: { on: ['mus', 'ske'] }, circ: { on: ['cv', 'res', 'ske'] }, abdomen: { on: ['dig', 'uri', 'ske', 'cv'] },
};
async function showReal(host, t) {
  const [{ viewer }, { realBody }] = await Promise.all([import('./three3d.js'), import('./models/realbody.js')]);
  return viewer(host, () => realBody(REAL[t.real] || {}), { loadingText: 'Loading real anatomy…' });
}
const STYL = { body: () => import('./models/body.js').then(m => m.buildBody) };
async function show2D(host, t) {
  const [{ D2, d2From }, build] = await Promise.all([import('./models/diagrams2d.js'), (STYL[t.d2] || BUILDERS[t.m] || BUILDERS[t.d2])()]);
  const def = d2From(t.d2, build());
  return diagram(host, def);
}
async function showMain(host, t) {
  if (t.k === 'steps') return stepper(host, STEPS[t.st]);
  if (t.k === 'gallery') return gallery(host, GAL[t.g]);
  if (t.k === 'atlas') return wikiAtlas(host, ATLAS);
  if (t.k === 'sim') { const sims = await import('./sims.js'); return sims[t.f](host, getComputedStyle(view).getPropertyValue('--c').trim() || '#5eead4'); }
}

function nav(href) { buzz(); location.hash = href; }

go();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
