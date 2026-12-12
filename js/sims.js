// Interactive simulators. Each takes (root, c=accent) and returns a cleanup fn.
import { h, range, makeCanvas, loop, buzz } from './ui.js';

// ---------- chart helpers ----------
function frame(ctx, W, H, xr, yr, xl, yl, pad = { l: 42, r: 12, t: 14, b: 34 }) {
  ctx.clearRect(0, 0, W, H);
  const X = x => pad.l + (x - xr[0]) / (xr[1] - xr[0]) * (W - pad.l - pad.r);
  const Y = y => H - pad.b - (y - yr[0]) / (yr[1] - yr[0]) * (H - pad.t - pad.b);
  ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; ctx.font = '11px system-ui'; ctx.fillStyle = '#7c88a8';
  for (let i = 0; i <= 4; i++) { const y = yr[0] + (yr[1] - yr[0]) * i / 4; ctx.beginPath(); ctx.moveTo(pad.l, Y(y)); ctx.lineTo(W - pad.r, Y(y)); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(+y.toFixed(1), pad.l - 6, Y(y) + 4); }
  for (let i = 0; i <= 5; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 5; ctx.textAlign = 'center'; ctx.fillText(+x.toFixed(1), X(x), H - pad.b + 15); }
  ctx.fillStyle = '#93a0bd'; ctx.fillText(xl, (pad.l + W - pad.r) / 2, H - 4);
  ctx.save(); ctx.translate(11, (pad.t + H - pad.b) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yl, 0, 0); ctx.restore();
  return { X, Y };
}
function curve(ctx, X, Y, fn, x0, x1, color, w = 3, n = 300, glow = true) {
  ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = fn(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 10; } ctx.stroke(); ctx.shadowBlur = 0;
}
const stage = root => { const s = h('div', { class: 'stage sim', style: { padding: '8px' } }); root.append(s); return s; };
const panel = (root, html) => { const p = h('div', { class: 'panel', html }); root.append(p); return p; };
const ctrl = (root, ...kids) => { const c = h('div', { class: 'panel ctrl' }, ...kids); root.append(c); return c; };
const chips = (root, items, onPick, start = 0) => {
  const bar = h('div', { class: 'toolbar' });
  items.forEach((t, i) => { const b = h('button', { class: 'chip' + (i === start ? ' on' : ''), onclick: () => { bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); buzz(); onPick(i); } }, t); bar.append(b); });
  root.append(bar); return bar;
};

// ---------- ECG rhythms (live scrolling monitor) ----------
const beatShape = (t, o = {}) => { // t: 0..1 within beat
  const g = (m, s, a) => a * Math.exp(-((t - m) ** 2) / (2 * s * s));
  let v = 0;
  if (o.p !== false) v += g(.16, .025, .12 * (o.pa ?? 1));
  v += g(.3, .008, -.12) + g(.32, .01, o.qrs ?? 1.1) + g(.345, .01, -.25);
  if (o.wide) v = g(.32, .04, 1.0) + g(.4, .05, -.4);
  v += g(.55 + (o.qt ?? 0), .05, o.t ?? .25);
  if (o.st) v += o.st * ((t > .36 && t < .55) ? 1 : 0);
  return v;
};
const RHYTHMS = [
  { n: 'Normal sinus', hr: 72, d: 'P before every QRS, regular, rate 60–100.', f: t => beatShape(t) },
  { n: 'Sinus tachycardia', hr: 130, d: 'Normal complexes, rate > 100. Fever, pain, blood loss, anxiety.', f: t => beatShape(t) },
  { n: 'Sinus bradycardia', hr: 45, d: 'Rate < 60. Athletes, β-blockers, hypothyroidism.', f: t => beatShape(t) },
  { n: 'Atrial fibrillation', hr: 110, irr: true, d: 'No P waves, wavy baseline, irregularly irregular.', pearl: 'Main risk is stroke: assess CHA₂DS₂-VASc for anticoagulation.', f: (t, x) => beatShape(t, { p: false }) + .04 * Math.sin(x * 47) + .03 * Math.sin(x * 31) },
  { n: 'Atrial flutter', hr: 75, d: 'Saw-tooth flutter waves ~300/min, often 4:1 block.', f: (t, x) => beatShape(t, { p: false }) + .1 * ((x * 5) % 1 - .5) },
  { n: 'Ventricular tachycardia', hr: 180, d: 'Broad, fast, regular complexes.', pearl: 'Pulseless VT = shockable: defibrillate immediately.', f: t => beatShape(t, { wide: true, p: false, t: 0 }) },
  { n: 'Ventricular fibrillation', hr: 0, d: 'Chaotic, no QRS, no pulse.', pearl: 'Cardiac arrest: CPR + defibrillation.', f: (t, x) => .35 * Math.sin(x * 21) * Math.sin(x * 3.3) + .2 * Math.sin(x * 37 + 1) },
  { n: 'STEMI', hr: 85, d: 'ST elevation in contiguous leads = acute transmural infarction.', pearl: 'Time is muscle: primary PCI within 90 min of first contact.', f: t => beatShape(t, { st: .35, t: .5 }) },
  { n: 'Complete heart block', hr: 38, d: 'P waves march through; QRS unrelated, slow and wide.', f: (t, x) => beatShape(t, { p: false, wide: true, t: .1 }) + .12 * Math.exp(-((((x * 1.4) % 1) - .5) ** 2) / .001) },
  { n: 'Hyperkalaemia', hr: 70, d: 'Tall peaked T waves → wide QRS → sine wave.', pearl: 'Give IV calcium gluconate first to protect the heart.', f: t => beatShape(t, { t: .8, pa: .4 }) },
];
export function ecg(root, c) {
  const s = stage(root); let R = RHYTHMS[0];
  const info = h('div'); const hrEl = h('b');
  const cv = makeCanvas(s, .5, () => {});
  const buf = []; let x = 0, beatT = 0, nextBeat = 1, phase = 0;
  const stop = loop((dt, t) => {
    const { ctx, W, H } = cv; if (!W) return;
    const speed = 1.4; // seconds across = W/ (px per s)
    const pxps = W / 5;
    for (let k = 0; k < Math.ceil(pxps * dt); k++) {
      const st = 1 / pxps; x += st;
      let v;
      if (R.hr === 0) v = R.f(0, x);
      else { phase += st / (60 / R.hr) * (R.irr ? (nextBeat) : 1); if (phase >= 1) { phase -= 1; nextBeat = R.irr ? .6 + Math.random() * .9 : 1; } v = R.f(phase, x); }
      buf.push(v); if (buf.length > W) buf.shift();
    }
    ctx.fillStyle = '#04110d'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(74,222,128,.08)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 20) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 20) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    ctx.beginPath(); buf.forEach((v, i) => { const y = H * .62 - v * H * .45; i ? ctx.lineTo(i, y) : ctx.moveTo(i, y); });
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.2; ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
    const last = buf.length - 1; ctx.fillStyle = '#d9ffe6'; ctx.beginPath(); ctx.arc(last, H * .62 - buf[last] * H * .45, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'right'; ctx.fillText(R.hr ? (R.irr ? '~' : '') + R.hr : '---', W - 12, 34);
    ctx.font = '11px system-ui'; ctx.fillText('HR bpm', W - 12, 48);
  });
  const bar = h('div', { class: 'v3d-sys' }); root.append(bar);
  RHYTHMS.forEach((r, i) => { const b = h('button', { class: 'chip' + (i ? '' : ' on'), onclick: () => { bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); R = r; buzz(); show(); } }, r.n); bar.append(b); });
  const p = panel(root, ''); const show = () => p.innerHTML = `<h4>${R.n}</h4><p>${R.d}</p>${R.pearl ? `<div class="pearl">${R.pearl}</div>` : ''}`; show();
  return () => { stop(); cv.stop(); };
}

// ---------- Action potential ----------
export function actionPotential(root, c) {
  const s = stage(root); let trace = [], t = 0, stim = 0, blockNa = false, blockK = false;
  let V = -70, m = .05, hh = .6, n = .32;
  const cv = makeCanvas(s, .55, () => {});
  const stop = loop(dt => {
    const { ctx, W, H } = cv; if (!W) return;
    for (let k = 0; k < 40; k++) { // Hodgkin–Huxley, 0.025 ms steps
      const d = .025; const Vm = V + 65;
      const am = .1 * (25 - Vm) / (Math.exp((25 - Vm) / 10) - 1), bm = 4 * Math.exp(-Vm / 18), ah = .07 * Math.exp(-Vm / 20), bh = 1 / (Math.exp((30 - Vm) / 10) + 1), an = .01 * (10 - Vm) / (Math.exp((10 - Vm) / 10) - 1), bn = .125 * Math.exp(-Vm / 80);
      m += d * (am * (1 - m) - bm * m); hh += d * (ah * (1 - hh) - bh * hh); n += d * (an * (1 - n) - bn * n);
      const INa = (blockNa ? 0 : 120) * m ** 3 * hh * (V - 50), IK = (blockK ? 0 : 36) * n ** 4 * (V + 77), IL = .3 * (V + 54.4);
      const I = stim > 0 ? 15 : 0; stim -= d;
      V += d * (I - INa - IK - IL); t += d;
      if (k % 4 === 0) { trace.push(V); if (trace.length > 600) trace.shift(); }
    }
    const { X, Y } = frame(ctx, W, H, [0, 60], [-90, 50], 'time (ms)', 'mV');
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(250,204,21,.5)'; ctx.beginPath(); ctx.moveTo(X(0), Y(-55)); ctx.lineTo(X(60), Y(-55)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(250,204,21,.8)'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('threshold −55', X(1), Y(-52));
    ctx.beginPath(); trace.forEach((v, i) => { const x = X(i / 10), y = Y(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.shadowColor = c; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
    ro.innerHTML = `<div><b>${V.toFixed(0)}</b><small>mV</small></div><div><b style="color:#60a5fa">${(m ** 3 * hh * 100).toFixed(0)}%</b><small>Na⁺ gates</small></div><div><b style="color:#f472b6">${(n ** 4 * 100).toFixed(0)}%</b><small>K⁺ gates</small></div>`;
  });
  const ro = h('div', { class: 'readout' }); root.append(ro);
  const tb = h('div', { class: 'navrow' }, h('button', { class: 'chip primary', onclick: () => { stim = 1; buzz(20); } }, '⚡ Stimulate'));
  root.append(tb);
  chips(root, ['Normal', 'Block Na⁺ (lidocaine)', 'Block K⁺'], i => { blockNa = i === 1; blockK = i === 2; });
  panel(root, `<h4>Tap ⚡ to fire a spike</h4><p>Na⁺ rushes in → depolarisation. K⁺ flows out → repolarisation, then a brief undershoot.</p><div class="pearl">Local anaesthetics block voltage-gated Na⁺ channels, so no spike = no pain signal.</div>`);
  return () => { stop(); cv.stop(); };
}

// ---------- O2–Hb dissociation ----------
export function odc(root, c) {
  const s = stage(root); let shift = 0;
  const cv = makeCanvas(s, .62, (ctx, W, H) => {
    const { X, Y } = frame(ctx, W, H, [0, 100], [0, 100], 'pO₂ (mmHg)', 'Hb saturation %');
    const sat = (p, p50) => 100 * p ** 2.7 / (p ** 2.7 + p50 ** 2.7);
    curve(ctx, X, Y, p => sat(p, 26.8), 0, 100, 'rgba(255,255,255,.25)', 2, 200, false);
    const p50 = 26.8 + shift; curve(ctx, X, Y, p => sat(p, p50), 0, 100, c);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(p50), Y(50), 5, 0, 7); ctx.fill();
    ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('P50 ' + p50.toFixed(1), X(p50) + 8, Y(50) + 4);
    [[40, 'tissue'], [100, 'lung']].forEach(([p, l]) => { ctx.fillStyle = '#93a0bd'; ctx.fillText(l, X(p) - 18, Y(sat(p, p50)) - 10); ctx.beginPath(); ctx.arc(X(p), Y(sat(p, p50)), 4, 0, 7); ctx.fill(); });
    msg.textContent = shift > 2 ? 'Right shift → Hb releases O₂ more easily (exercising tissue).' : shift < -2 ? 'Left shift → Hb holds O₂ tighter (less delivery to tissues).' : 'Normal curve: P50 ≈ 27 mmHg.';
  });
  const msg = h('p', { class: 'hint' });
  root.append(msg);
  ctrl(root, range('Shift (CO₂, H⁺, temp, 2,3-BPG)', -12, 12, .5, 0, v => v > 0 ? '→ right +' + v : v < 0 ? '← left ' + v : 'normal', v => { shift = v; cv.redraw(); }));
  panel(root, `<h4>Sigmoid curve</h4><p>Right shift: ↑CO₂, ↑H⁺ (↓pH), ↑temp, ↑2,3-BPG. Left shift: fetal Hb, CO poisoning, alkalosis, cold.</p><div class="pearl">Mnemonic for right shift: "CADET face Right" (CO₂, Acid, 2,3-DPG, Exercise, Temperature).</div>`);
  return () => cv.stop();
}

// ---------- Pharmacokinetics ----------
export function pk(root, c) {
  const s = stage(root); let dose = 500, half = 6, tau = 8, route = 0;
  const cv = makeCanvas(s, .62, (ctx, W, H) => {
    const k = Math.log(2) / half, ka = 1.2, Vd = 40, T = 72;
    const C = t => { let sum = 0; for (let n = 0; n * tau <= t; n++) { const dt = t - n * tau; sum += route ? dose / Vd * ka / (ka - k) * (Math.exp(-k * dt) - Math.exp(-ka * dt)) : dose / Vd * Math.exp(-k * dt); } return sum; };
    let mx = 0; for (let t = 0; t <= T; t += .2) mx = Math.max(mx, C(t));
    const yMax = Math.max(40, Math.ceil(mx / 10) * 10);
    const { X, Y } = frame(ctx, W, H, [0, T], [0, yMax], 'time (h)', 'mg/L');
    ctx.fillStyle = 'rgba(74,222,128,.10)'; ctx.fillRect(X(0), Y(25), X(T) - X(0), Y(10) - Y(25));
    ctx.fillStyle = 'rgba(251,113,133,.10)'; ctx.fillRect(X(0), Y(yMax), X(T) - X(0), Y(25) - Y(yMax));
    ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#4ade80'; ctx.fillText('therapeutic window', X(1), Y(24) + 12); ctx.fillStyle = '#fb7185'; ctx.fillText('toxic', X(1), Y(yMax) + 14);
    curve(ctx, X, Y, C, 0, T, c, 3, 600);
    const css = dose / tau / (k * Vd); ro.innerHTML = `<div><b>${(4.5 * half).toFixed(0)} h</b><small>to steady state</small></div><div><b>${css.toFixed(1)}</b><small>avg Css mg/L</small></div><div><b>${mx.toFixed(1)}</b><small>peak mg/L</small></div>`;
  });
  const ro = h('div', { class: 'readout' }); root.append(ro);
  chips(root, ['IV bolus', 'Oral'], i => { route = i; cv.redraw(); });
  ctrl(root,
    range('Dose', 100, 1500, 50, dose, v => v + ' mg', v => { dose = v; cv.redraw(); }),
    range('Half-life', 1, 24, .5, half, v => v + ' h', v => { half = v; cv.redraw(); }),
    range('Dosing interval', 2, 24, 1, tau, v => 'every ' + v + ' h', v => { tau = v; cv.redraw(); }));
  panel(root, `<h4>Play with the sliders</h4><p>Steady state takes about 4–5 half-lives, whatever the dose.</p><div class="pearl">Loading dose = target conc × Vd. Maintenance dose = target conc × clearance × interval.</div>`);
  return () => cv.stop();
}

// ---------- Dose–response ----------
export function doseResponse(root, c) {
  const s = stage(root); let mode = 0, ant = 1;
  const cv = makeCanvas(s, .62, (ctx, W, H) => {
    const { X, Y } = frame(ctx, W, H, [-3, 3], [0, 100], 'log [agonist]', '% response');
    const E = (x, ec, emax = 100) => emax / (1 + Math.pow(10, (ec - x) * 1.2));
    curve(ctx, X, Y, x => E(x, 0), -3, 3, 'rgba(255,255,255,.35)', 2, 200, false);
    if (mode === 0) curve(ctx, X, Y, x => E(x, Math.log10(1 + ant * 3)), -3, 3, c);
    if (mode === 1) curve(ctx, X, Y, x => E(x, 0, 100 / (1 + ant)), -3, 3, '#f472b6');
    if (mode === 2) curve(ctx, X, Y, x => E(x, 0, 100 - ant * 18), -3, 3, '#fbbf24');
    ctx.fillStyle = '#93a0bd'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('grey = full agonist alone', X(-2.9), Y(96));
    msg.innerHTML = ['<b>Competitive antagonist</b>: curve shifts right, same max. More agonist overcomes it (e.g. atropine vs ACh, naloxone vs morphine).', '<b>Non-competitive antagonist</b>: max response falls; cannot be overcome (e.g. phenoxybenzamine).', '<b>Partial agonist</b>: lower ceiling even at full occupancy (e.g. buprenorphine).'][mode];
  });
  chips(root, ['Competitive', 'Non-competitive', 'Partial agonist'], i => { mode = i; cv.redraw(); });
  ctrl(root, range('Antagonist amount / efficacy gap', 0, 3, .1, 1, v => v.toFixed(1), v => { ant = v; cv.redraw(); }));
  const msg = h('p'); root.append(h('div', { class: 'panel' }, msg));
  return () => cv.stop();
}

// ---------- Michaelis–Menten ----------
export function michaelis(root, c) {
  const s = stage(root); let km = 2, vmax = 10, inh = 0, I = 1;
  const cv = makeCanvas(s, .62, (ctx, W, H) => {
    const { X, Y } = frame(ctx, W, H, [0, 20], [0, 12], '[S] substrate', 'velocity v');
    curve(ctx, X, Y, S => vmax * S / (km + S), 0, 20, 'rgba(255,255,255,.35)', 2, 200, false);
    const kmA = inh === 1 ? km * (1 + I) : inh === 3 ? km / (1 + I) : km, vA = inh >= 2 ? vmax / (1 + I) : vmax;
    if (inh) curve(ctx, X, Y, S => vA * S / (kmA + S), 0, 20, c);
    const k2 = inh ? kmA : km, v2 = inh ? vA : vmax;
    ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(X(0), Y(v2 / 2)); ctx.lineTo(X(k2), Y(v2 / 2)); ctx.lineTo(X(k2), Y(0)); ctx.stroke(); ctx.setLineDash([]);
    ro.innerHTML = `<div><b>${v2.toFixed(1)}</b><small>Vmax</small></div><div><b>${k2.toFixed(1)}</b><small>Km</small></div><div><b>${['—', 'Km ↑', 'Vmax ↓', 'both ↓'][inh]}</b><small>effect</small></div>`;
  });
  const ro = h('div', { class: 'readout' }); root.append(ro);
  chips(root, ['No inhibitor', 'Competitive', 'Non-competitive', 'Uncompetitive'], i => { inh = i; cv.redraw(); });
  ctrl(root, range('Inhibitor', 0, 3, .1, 1, v => v.toFixed(1), v => { I = v; cv.redraw(); }));
  panel(root, `<h4>Km = [S] at half Vmax</h4><p>Low Km = high affinity.</p><div class="pearl">Statins competitively inhibit HMG-CoA reductase. Methanol poisoning: ethanol / fomepizole compete for alcohol dehydrogenase.</div>`);
  return () => cv.stop();
}

// ---------- SIR epidemic ----------
export function sir(root, c) {
  const s = stage(root); let R0 = 2.5, vacc = 0, dur = 7;
  const cv = makeCanvas(s, .62, (ctx, W, H) => {
    const N = 1, gamma = 1 / dur, beta = R0 * gamma; let S = 1 - vacc / 100 - .001, I = .001, R = vacc / 100; const out = [];
    for (let d = 0; d <= 160; d += .25) { if (d % 1 === 0) out.push([S, I, R]); const nI = beta * S * I, nR = gamma * I; S -= nI * .25; I += (nI - nR) * .25; R += nR * .25; }
    const { X, Y } = frame(ctx, W, H, [0, 160], [0, 100], 'days', '% population');
    [['#60a5fa', 0], ['#fb7185', 1], ['#4ade80', 2]].forEach(([col, k]) => curve(ctx, X, Y, d => out[Math.min(160, Math.round(d))][k] * 100, 0, 160, col, 2.6, 160));
    const peak = Math.max(...out.map(o => o[1])) * 100, hit = (1 - 1 / R0) * 100;
    ro.innerHTML = `<div><b style="color:#fb7185">${peak.toFixed(1)}%</b><small>peak infected</small></div><div><b>${hit.toFixed(0)}%</b><small>herd immunity</small></div><div><b style="color:${vacc >= hit ? '#4ade80' : '#fbbf24'}">${vacc >= hit ? 'Yes' : 'No'}</b><small>outbreak blocked</small></div>`;
  });
  root.append(h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: '#60a5fa' } }), 'Susceptible'), h('span', {}, h('i', { style: { background: '#fb7185' } }), 'Infected'), h('span', {}, h('i', { style: { background: '#4ade80' } }), 'Recovered / immune')));
  const ro = h('div', { class: 'readout' }); root.append(ro);
  ctrl(root,
    range('R₀ (basic reproduction number)', .5, 18, .1, R0, v => v.toFixed(1), v => { R0 = v; cv.redraw(); }),
    range('Vaccinated before outbreak', 0, 99, 1, 0, v => v + '%', v => { vacc = v; cv.redraw(); }),
    range('Infectious period', 2, 20, 1, dur, v => v + ' days', v => { dur = v; cv.redraw(); }));
  panel(root, `<h4>Herd immunity threshold = 1 − 1/R₀</h4><p>Measles R₀ 12–18 needs ~95% coverage. Try it.</p>`);
  return () => cv.stop();
}

// ---------- Screening test (2×2 grid of people) ----------
export function screening(root, c) {
  const s = stage(root); let prev = 10, sens = 90, spec = 90;
  const cv = makeCanvas(s, .62, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const n = 400, cols = 25, rows = 16, cw = W / cols, ch = H / rows;
    const dis = Math.round(n * prev / 100), tp = Math.round(dis * sens / 100), fn = dis - tp, hlth = n - dis, tn = Math.round(hlth * spec / 100), fp = hlth - tn;
    const kinds = [...Array(tp).fill(0), ...Array(fn).fill(1), ...Array(fp).fill(2), ...Array(tn).fill(3)];
    const col = ['#fb7185', '#fbbf24', '#a78bfa', '#334155'];
    kinds.forEach((k, i) => { const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + ch / 2, r = Math.min(cw, ch) * .32;
      ctx.fillStyle = col[k]; ctx.beginPath(); ctx.arc(x, y - r * .6, r * .55, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + r * .45, r * .75, r * .6, 0, Math.PI, 0); ctx.fill(); });
    const ppv = tp + fp ? tp / (tp + fp) * 100 : 0, npv = tn + fn ? tn / (tn + fn) * 100 : 0;
    ro.innerHTML = `<div><b style="color:#fb7185">${ppv.toFixed(0)}%</b><small>PPV</small></div><div><b>${npv.toFixed(0)}%</b><small>NPV</small></div><div><b>${tp + fp}</b><small>test positive</small></div>`;
  });
  root.append(h('div', { class: 'legend' }, ...[['#fb7185', 'True +'], ['#fbbf24', 'False −'], ['#a78bfa', 'False +'], ['#334155', 'True −']].map(([b, t]) => h('span', {}, h('i', { style: { background: b } }), t))));
  const ro = h('div', { class: 'readout' }); root.append(ro);
  ctrl(root, range('Prevalence', 1, 60, 1, prev, v => v + '%', v => { prev = v; cv.redraw(); }), range('Sensitivity', 50, 100, 1, sens, v => v + '%', v => { sens = v; cv.redraw(); }), range('Specificity', 50, 100, 1, spec, v => v + '%', v => { spec = v; cv.redraw(); }));
  panel(root, `<h4>400 people, one test</h4><p>Drop prevalence and watch PPV fall even though the test stays the same.</p><div class="pearl">SnNout: a highly Sensitive test, when Negative, rules out. SpPin: a highly Specific test, when Positive, rules in.</div>`);
  return () => cv.stop();
}

// ---------- Refraction (myopia / hyperopia / correction) ----------
export function refraction(root, c) {
  const s = stage(root); let err = 0, lens = false, accom = 0;
  const cv = makeCanvas(s, .55, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const cy = H / 2, ex = W * .62, R = H * .36, axial = err * R * .12; // eye centre
    ctx.lineWidth = 3; ctx.strokeStyle = '#e2e8f0'; ctx.beginPath(); ctx.ellipse(ex, cy, R + axial / 2, R, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#f87171'; ctx.beginPath(); ctx.ellipse(ex, cy, R + axial / 2 - 4, R - 4, 0, -1.1, 1.1); ctx.stroke();
    const lx = ex - R * .78 - axial / 4; ctx.fillStyle = 'rgba(254,240,138,.8)'; ctx.beginPath(); ctx.ellipse(lx, cy, 8 + accom * 3, R * .38, 0, 0, 7); ctx.fill();
    const retinaX = ex + R + axial / 2 - 4, focal = (R * 1.75 - accom * R * .25) + (lens ? axial * 1 : 0);
    const fx = lx + focal;
    if (lens) { const gx = lx - R * .55; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 4; ctx.beginPath(); if (err > 0) { ctx.moveTo(gx - 6, cy - R * .5); ctx.quadraticCurveTo(gx + 6, cy, gx - 6, cy + R * .5); ctx.moveTo(gx + 6, cy - R * .5); ctx.quadraticCurveTo(gx - 6, cy, gx + 6, cy + R * .5); } else { ctx.moveTo(gx, cy - R * .5); ctx.quadraticCurveTo(gx + 14, cy, gx, cy + R * .5); ctx.moveTo(gx, cy - R * .5); ctx.quadraticCurveTo(gx - 14, cy, gx, cy + R * .5); } ctx.stroke(); }
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 8;
    [-.28, -.14, .14, .28].forEach(f => { const y0 = cy + f * R; ctx.beginPath(); ctx.moveTo(10, y0); ctx.lineTo(lx, y0); const ty = (y) => cy + (y0 - cy) * (1 - (y - lx) / (fx - lx)); ctx.lineTo(retinaX, ty(retinaX)); ctx.stroke(); });
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(Math.min(fx, retinaX + 30), cy, 4, 0, 7); ctx.fill();
    const ok = Math.abs(fx - retinaX) < 6;
    ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = ok ? '#4ade80' : '#fb7185'; ctx.fillText(ok ? '✓ Focused on retina' : fx < retinaX ? 'Focus in front of retina' : 'Focus behind retina', 12, 22);
  });
  chips(root, ['Normal (emmetropia)', 'Myopia', 'Hypermetropia'], i => { err = [0, 1, -1][i]; cv.redraw(); });
  const lb = h('button', { class: 'chip', onclick: () => { lens = !lens; lb.classList.toggle('on', lens); buzz(); cv.redraw(); } }, '👓 Add corrective lens'); root.append(h('div', { class: 'toolbar' }, lb));
  ctrl(root, range('Accommodation (near focus)', 0, 3, .1, 0, v => v.toFixed(1), v => { accom = v; cv.redraw(); }));
  panel(root, `<h4>Myopia: long eyeball, focus falls short</h4><p>Correct with a concave (minus) lens. Hypermetropia: short eye, needs a convex (plus) lens.</p><div class="pearl">Presbyopia (after ~40): lens stiffens, accommodation fails, reading glasses needed.</div>`);
  return () => cv.stop();
}

// ---------- Menstrual cycle hormones ----------
export function menstrual(root, c) {
  const s = stage(root); let day = 14;
  const g = (x, m, s, a) => a * Math.exp(-((x - m) ** 2) / (2 * s * s));
  const H_ = {
    FSH: d => 20 + g(d, 3, 3, 15) + g(d, 14, 1, 25), LH: d => 15 + g(d, 14, .9, 80),
    Oestrogen: d => 15 + g(d, 13, 2.2, 60) + g(d, 21, 3, 28), Progesterone: d => 5 + g(d, 21, 3.2, 70),
  };
  const cols = { FSH: '#60a5fa', LH: '#f472b6', Oestrogen: '#4ade80', Progesterone: '#fbbf24' };
  const cv = makeCanvas(s, .7, (ctx, W, H) => {
    const top = H * .72;
    ctx.clearRect(0, 0, W, H);
    const { X, Y } = frame(ctx, W, top, [1, 28], [0, 100], 'cycle day', 'level', { l: 30, r: 10, t: 12, b: 28 });
    Object.entries(H_).forEach(([k, f]) => curve(ctx, X, Y, f, 1, 28, cols[k], 2.6, 200, false));
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(day), 12); ctx.lineTo(X(day), top - 28); ctx.stroke();
    // endometrium bar
    const thick = d => d <= 5 ? 4 + (5 - d) * 1.5 : d < 14 ? 4 + (d - 5) * 1.6 : 18 + Math.min(6, (d - 14) * .8) - (d > 26 ? (d - 26) * 6 : 0);
    const by = top + 14, bh = H - by - 6;
    for (let d = 1; d <= 28; d += .25) { const t = thick(d); ctx.fillStyle = d <= 5 ? '#b91c1c' : '#f9a8d4'; ctx.fillRect(X(d), by + bh - t * bh / 26, X(d + .25) - X(d) + .5, t * bh / 26); }
    ctx.fillStyle = '#93a0bd'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('endometrium', X(1), by + 6);
    const phase = day <= 5 ? 'Menstruation' : day < 14 ? 'Follicular / proliferative' : day === 14 ? 'Ovulation (LH surge)' : 'Luteal / secretory';
    ph.innerHTML = `<b>Day ${day}</b> · ${phase}`;
  });
  root.append(h('div', { class: 'legend' }, ...Object.entries(cols).map(([k, v]) => h('span', {}, h('i', { style: { background: v } }), k))));
  const ph = h('p', { class: 'hint', style: { fontSize: '14px', color: '#eef2ff' } }); root.append(ph);
  ctrl(root, range('Day', 1, 28, 1, day, v => v, v => { day = v; cv.redraw(); }));
  panel(root, `<h4>LH surge triggers ovulation ~day 14</h4><p>Progesterone from the corpus luteum keeps the lining ready; it falls if no pregnancy → bleed.</p><div class="pearl">The luteal phase is fixed at ~14 days; cycle-length variation comes from the follicular phase.</div>`);
  return () => cv.stop();
}

// ---------- GCS ----------
export function gcs(root, c) {
  const E = ['No eye opening', 'To pain', 'To voice', 'Spontaneous'], Vb = ['No sound', 'Incomprehensible sounds', 'Inappropriate words', 'Confused', 'Oriented'], M = ['No movement', 'Extension (decerebrate)', 'Abnormal flexion (decorticate)', 'Withdraws from pain', 'Localises pain', 'Obeys commands'];
  let e = 4, v = 5, m = 6;
  const big = h('div', { class: 'stage', style: { padding: '22px', textAlign: 'center' } }); root.append(big);
  const draw = () => {
    const t = e + v + m, col = t <= 8 ? '#fb7185' : t <= 12 ? '#fbbf24' : '#4ade80';
    big.innerHTML = `<div style="font-size:64px;font-weight:800;color:${col};text-shadow:0 0 30px ${col}">${t}<span style="font-size:22px;color:#93a0bd">/15</span></div><div style="color:#93a0bd">E${e} V${v} M${m} · ${t <= 8 ? 'Severe: protect airway (intubate)' : t <= 12 ? 'Moderate' : 'Mild'}</div>
    <svg viewBox="0 0 300 30" style="margin-top:12px"><rect x="0" y="10" width="300" height="10" rx="5" fill="#1e293b"/><rect x="0" y="10" width="${(t - 3) / 12 * 300}" height="10" rx="5" fill="${col}"/></svg>`;
  };
  const grp = (title, arr, get, set) => { const b = h('div', { class: 'panel' }, h('h4', {}, title)); const bar = h('div', { class: 'toolbar' }); arr.forEach((txt, i) => { const ch = h('button', { class: 'chip' + (i + 1 === get() ? ' on' : ''), onclick: () => { set(i + 1); bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); ch.classList.add('on'); buzz(); draw(); } }, `${i + 1} · ${txt}`); bar.append(ch); }); b.append(bar); root.append(b); };
  grp('👁 Eye', E, () => e, x => e = x); grp('🗣 Verbal', Vb, () => v, x => v = x); grp('✋ Motor', M, () => m, x => m = x);
  draw(); return () => {};
}

// ---------- APGAR ----------
export function apgar(root, c) {
  const items = [['A', 'Appearance', ['Blue / pale all over', 'Blue hands & feet', 'Pink all over']], ['P', 'Pulse', ['Absent', '< 100', '≥ 100']], ['G', 'Grimace', ['No response', 'Grimace', 'Cry / cough']], ['A', 'Activity', ['Limp', 'Some flexion', 'Active movement']], ['R', 'Respiration', ['Absent', 'Weak / irregular', 'Strong cry']]];
  const val = [2, 2, 2, 2, 2];
  const big = h('div', { class: 'stage', style: { padding: '18px', textAlign: 'center' } }); root.append(big);
  const draw = () => { const t = val.reduce((a, b) => a + b); const col = t >= 7 ? '#4ade80' : t >= 4 ? '#fbbf24' : '#fb7185';
    const skin = ['#94a3b8', '#e0a6a0', '#f9b4a6'][val[0]];
    big.innerHTML = `<svg viewBox="0 0 200 120" style="width:180px;margin:0 auto"><ellipse cx="100" cy="78" rx="46" ry="34" fill="${skin}"/><circle cx="100" cy="38" r="28" fill="${skin}"/><path d="M88 34 q4 ${val[2] ? -4 : 0} 8 0 M104 34 q4 ${val[2] ? -4 : 0} 8 0" stroke="#3b2a2a" stroke-width="3" fill="none"/><ellipse cx="100" cy="${50}" rx="${val[4] * 3 + 2}" ry="${val[4] * 2.5 + 1}" fill="#7f1d1d"/>${val[3] === 2 ? '<path d="M56 70 l-22 -18 M144 70 l22 -18" stroke="' + skin + '" stroke-width="12" stroke-linecap="round"/>' : '<path d="M58 84 l-20 10 M142 84 l20 10" stroke="' + skin + '" stroke-width="12" stroke-linecap="round"/>'}</svg>
      <div style="font-size:54px;font-weight:800;color:${col};text-shadow:0 0 24px ${col}">${t}<span style="font-size:20px;color:#93a0bd">/10</span></div><div style="color:#93a0bd">${t >= 7 ? 'Normal' : t >= 4 ? 'Moderately depressed: stimulate, give oxygen' : 'Severely depressed: start resuscitation'}</div>`; };
  items.forEach(([L, n, opts], k) => { const b = h('div', { class: 'panel' }, h('h4', {}, `${L} · ${n}`)); const bar = h('div', { class: 'toolbar' }); opts.forEach((t, i) => { const ch = h('button', { class: 'chip' + (i === 2 ? ' on' : ''), onclick: () => { val[k] = i; bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); ch.classList.add('on'); buzz(); draw(); } }, `${i} · ${t}`); bar.append(ch); }); b.append(bar); root.append(b); });
  draw(); root.append(h('p', { class: 'hint' }, 'Scored at 1 and 5 minutes after birth.')); return () => {};
}

// ---------- Burns: tap body regions (rule of nines) ----------
export function burns(root, c) {
  const reg = [['head', 'Head & neck', 9, '<circle cx="100" cy="30" r="22"/>'], ['ftrunk', 'Front of trunk', 18, '<rect x="70" y="56" width="60" height="90" rx="12"/>'], ['larm', 'Left arm', 9, '<rect x="134" y="60" width="18" height="100" rx="9" transform="rotate(-8 143 60)"/>'], ['rarm', 'Right arm', 9, '<rect x="48" y="60" width="18" height="100" rx="9" transform="rotate(8 57 60)"/>'],
    ['lleg', 'Left leg', 18, '<rect x="102" y="150" width="26" height="130" rx="12"/>'], ['rleg', 'Right leg', 18, '<rect x="72" y="150" width="26" height="130" rx="12"/>'], ['groin', 'Perineum', 1, '<circle cx="100" cy="150" r="7"/>']];
  const back = [['btrunk', 'Back of trunk', 18, '<rect x="270" y="56" width="60" height="90" rx="12"/>']];
  const on = new Set(); let wt = 60;
  const st = h('div', { class: 'stage', style: { padding: '10px' } }); root.append(st);
  const svg = () => `<svg viewBox="0 0 400 290" style="width:100%;max-height:50vh">${[...reg, ...back].map(([k, n, p, d]) => `<g data-k="${k}" style="cursor:pointer" fill="${on.has(k) ? '#f97316' : '#334155'}" stroke="#0b1220" stroke-width="2">${d}${on.has(k) ? '' : ''}</g>`).join('')}
    <g fill="#334155" stroke="#0b1220" stroke-width="2" opacity=".6"><circle cx="300" cy="30" r="22"/><rect x="334" y="60" width="18" height="100" rx="9"/><rect x="248" y="60" width="18" height="100" rx="9"/><rect x="302" y="150" width="26" height="130" rx="12"/><rect x="272" y="150" width="26" height="130" rx="12"/></g>
    <text x="100" y="288" fill="#93a0bd" font-size="11" text-anchor="middle">FRONT</text><text x="300" y="288" fill="#93a0bd" font-size="11" text-anchor="middle">BACK</text></svg>`;
  const ro = h('div', { class: 'readout' }); root.append(ro);
  const draw = () => { st.innerHTML = svg(); const tbsa = [...reg, ...back].filter(r => on.has(r[0])).reduce((a, r) => a + r[2], 0); const fluid = 4 * wt * tbsa;
    ro.innerHTML = `<div><b style="color:#f97316">${tbsa}%</b><small>TBSA burnt</small></div><div><b>${(fluid / 1000).toFixed(1)} L</b><small>Parkland 24 h</small></div><div><b>${(fluid / 2000).toFixed(1)} L</b><small>in first 8 h</small></div>`; };
  st.addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (!g) return; const k = g.dataset.k; on.has(k) ? on.delete(k) : on.add(k); buzz(); draw(); });
  draw();
  ctrl(root, range('Body weight', 10, 120, 1, wt, v => v + ' kg', v => { wt = v; draw(); }));
  panel(root, `<h4>Tap body regions that are burnt</h4><p>Rule of nines (adult). Parkland: 4 mL × kg × %TBSA of Ringer lactate; half in the first 8 h from the time of burn.</p><div class="pearl">Count only partial- and full-thickness burns, not simple redness. Patient's palm (with fingers) ≈ 1% TBSA.</div>`);
  return () => {};
}

// ---------- Visual pathway lesions ----------
export function visualPath(root, c) {
  const L = [
    ['Normal', null, [1, 1, 1, 1], [1, 1, 1, 1]],
    ['Left optic nerve', 'M120 92 L140 92', [0, 0, 0, 0], [1, 1, 1, 1], 'Complete blindness of the left eye.'],
    ['Optic chiasm', 'M195 105 L205 105', [1, 0, 1, 0], [0, 1, 0, 1], 'Bitemporal hemianopia: classic pituitary adenoma.'],
    ['Right optic tract', 'M235 130 L250 130', [1, 0, 1, 0], [1, 0, 1, 0], 'Left homonymous hemianopia.'],
    ['Right Meyer loop (temporal)', 'M265 160 L280 170', [1, 0, 1, 1], [1, 0, 1, 1], 'Left upper quadrantanopia: "pie in the sky".'],
    ['Right parietal radiation', 'M265 105 L280 95', [1, 1, 1, 0], [1, 1, 1, 0], 'Left lower quadrantanopia: "pie on the floor".'],
    ['Right occipital (PCA)', 'M330 130 L345 130', [1, 0, 1, 0], [1, 0, 1, 0], 'Left homonymous hemianopia with macular sparing.'],
  ]; // fields: [upper-left, upper-right? ...] we use [UL, UR, LL, LR] from patient's view, 1 = seen
  let k = 0;
  const st = h('div', { class: 'stage', style: { padding: '10px' } }); root.append(st);
  const field = (x, f, lab, spare) => `<g transform="translate(${x} 222)"><circle r="34" fill="#0b1220" stroke="#334155"/>${[[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]].map(([sx, sy, i]) => `<path d="M0 0 L${sx * 34} 0 A34 34 0 0 ${sx * sy > 0 ? 1 : 0} 0 ${sy * 34}Z" fill="${f[i] ? '#fde047' : '#0b1220'}" opacity=".85"/>`).join('')}${spare ? '<circle r="8" fill="#fde047"/>' : ''}<text y="52" text-anchor="middle" fill="#93a0bd" font-size="11">${lab}</text></g>`;
  const draw = () => {
    const [n, cut, le, re, d] = L[k];
    st.innerHTML = `<svg viewBox="0 0 400 280" style="width:100%">
      <ellipse cx="95" cy="70" rx="26" ry="20" fill="#e2e8f0"/><ellipse cx="95" cy="140" rx="26" ry="20" fill="#e2e8f0"/>
      <text x="60" y="40" fill="#93a0bd" font-size="11">L eye</text><text x="60" y="175" fill="#93a0bd" font-size="11">R eye</text>
      <path d="M120 70 L200 105 L250 80 L280 80 L350 90 M120 140 L200 105 L250 130 L280 130 L350 120 M250 80 L265 100 L350 105 M250 130 L265 160 L350 135" fill="none" stroke="#facc15" stroke-width="4" stroke-linecap="round" opacity=".85"/>
      <text x="196" y="95" fill="#93a0bd" font-size="10">chiasm</text><text x="350" y="80" fill="#93a0bd" font-size="10">cortex</text>
      ${cut ? `<path d="${cut}" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/><circle cx="${cut.split(' ')[0].slice(1)}" cy="${cut.split(' ')[1]}" r="14" fill="none" stroke="#ef4444" stroke-width="2"><animate attributeName="r" values="10;18;10" dur="1.4s" repeatCount="indefinite"/></circle>` : ''}
      ${field(110, le, 'Left eye field', k === 6)}${field(250, re, 'Right eye field', k === 6)}</svg>`;
    p.innerHTML = `<h4>${n}</h4><p>${d || 'Full fields in both eyes.'}</p>`;
  };
  const bar = h('div', { class: 'v3d-sys' }); root.append(bar);
  L.forEach((x, i) => { const b = h('button', { class: 'chip' + (i ? '' : ' on'), onclick: () => { k = i; bar.querySelectorAll('.chip').forEach(y => y.classList.remove('on')); b.classList.add('on'); buzz(); draw(); } }, x[0]); bar.append(b); });
  const p = panel(root, ''); draw(); return () => {};
}

// ---------- Spirometry (lung volumes, animated breathing) ----------
export function spirometry(root, c) {
  const s = stage(root); let mode = 0;
  const cv = makeCanvas(s, .6, () => {});
  const stop = loop((dt, t) => {
    const { ctx, W, H } = cv; if (!W) return;
    const { X, Y } = frame(ctx, W, H, [0, 20], [0, 6.5], 'time (s)', 'litres');
    const RV = mode === 1 ? 2.6 : 1.2, TLC = mode === 2 ? 4.2 : 6, FRC = RV + 1.2;
    const vol = x => { const tt = x - 7; if (tt > 0 && tt < 6) { const k = tt / 6; return tt < 2 ? FRC + .5 - (FRC + .5 - TLC) * Math.sin(tt / 2 * Math.PI / 2) : TLC - (TLC - RV) * Math.min(1, (tt - 2) / (mode === 1 ? 3.5 : 1.2)); } return FRC + .25 + .25 * Math.sin(x * 1.6); };
    const shown = (t * 2) % 22;
    curve(ctx, X, Y, x => vol(x), 0, Math.min(20, shown), c, 3, 500);
    [['TLC', TLC], ['FRC', FRC], ['RV', RV]].forEach(([n, v]) => { ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(X(0), Y(v)); ctx.lineTo(X(20), Y(v)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#93a0bd'; ctx.font = '10px system-ui'; ctx.textAlign = 'right'; ctx.fillText(n, X(20), Y(v) - 3); });
  });
  chips(root, ['Normal', 'Obstructive (COPD/asthma)', 'Restrictive (fibrosis)'], i => mode = i);
  panel(root, `<h4>Tidal breathing → max breath in → forced breath out</h4><p>Obstructive: air trapping, RV ↑, FEV₁/FVC < 0.7. Restrictive: all volumes ↓, ratio normal or high.</p><div class="pearl">Asthma improves ≥ 12% (and 200 mL) in FEV₁ after a bronchodilator; COPD largely does not.</div>`);
  return () => { stop(); cv.stop(); };
}

// ---------- Acid–base ----------
export function acidbase(root, c) {
  let pH = 7.4, pco2 = 40, hco3 = 24;
  const st = h('div', { class: 'stage', style: { padding: '16px' } }); root.append(st);
  const draw = () => {
    let dx = 'Normal';
    if (pH < 7.35) dx = pco2 > 45 ? 'Respiratory acidosis' : hco3 < 22 ? 'Metabolic acidosis' : 'Acidaemia (mixed?)';
    else if (pH > 7.45) dx = pco2 < 35 ? 'Respiratory alkalosis' : hco3 > 26 ? 'Metabolic alkalosis' : 'Alkalaemia (mixed?)';
    let comp = '';
    if (dx === 'Metabolic acidosis') { const exp = 1.5 * hco3 + 8; comp = `Winter: expected pCO₂ ${(exp - 2).toFixed(0)}–${(exp + 2).toFixed(0)}. ` + (pco2 > exp + 2 ? 'Extra respiratory acidosis too.' : pco2 < exp - 2 ? 'Extra respiratory alkalosis too.' : 'Appropriately compensated.'); }
    const pos = (pH - 7) / .8 * 100;
    st.innerHTML = `<svg viewBox="0 0 320 70" style="width:100%"><defs><linearGradient id="ph" x1="0" x2="1"><stop offset="0" stop-color="#ef4444"/><stop offset=".45" stop-color="#4ade80"/><stop offset=".55" stop-color="#4ade80"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>
      <rect x="10" y="26" width="300" height="14" rx="7" fill="url(#ph)"/><circle cx="${10 + pos * 3}" cy="33" r="11" fill="#fff"/><text x="10" y="60" fill="#93a0bd" font-size="11">7.0 acid</text><text x="310" y="60" fill="#93a0bd" font-size="11" text-anchor="end">alkaline 7.8</text><text x="160" y="16" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">pH ${pH.toFixed(2)}</text></svg>
      <div style="text-align:center;font-size:22px;font-weight:800;margin-top:6px;color:${dx === 'Normal' ? '#4ade80' : '#fbbf24'}">${dx}</div><p class="hint" style="text-align:center">${comp}</p>`;
  };
  ctrl(root, range('pH', 7.0, 7.8, .01, pH, v => v.toFixed(2), v => { pH = v; draw(); }), range('pCO₂', 15, 90, 1, pco2, v => v + ' mmHg', v => { pco2 = v; draw(); }), range('HCO₃⁻', 5, 45, 1, hco3, v => v + ' mEq/L', v => { hco3 = v; draw(); }));
  panel(root, `<h4>Step 1 pH, step 2 who caused it, step 3 compensation</h4><p>Lungs move pCO₂ fast; kidneys move HCO₃⁻ over days.</p><div class="pearl">Anion gap = Na⁺ − (Cl⁻ + HCO₃⁻); high-gap causes: MUDPILES.</div>`);
  draw(); return () => {};
}

// ---------- Growth: fetal size by week ----------
export function fetalGrowth(root, c) {
  let wk = 12;
  const st = h('div', { class: 'stage', style: { padding: '10px' } }); root.append(st);
  const len = w => w < 8 ? w * .2 : w < 20 ? (w - 6) * 1.2 : 16 + (w - 20) * 1.7; // approx crown-heel cm
  const fruit = [[4, 'poppy seed'], [8, 'raspberry'], [12, 'lime'], [16, 'avocado'], [20, 'banana'], [24, 'corn cob'], [28, 'aubergine'], [32, 'squash'], [36, 'papaya'], [40, 'watermelon']];
  const facts = { 4: 'Heart tube starts beating (~day 22).', 8: 'All major organs formed: end of embryonic period.', 12: 'Sex organs differentiating; fetal heart heard by Doppler.', 16: 'Mother may feel first movements (quickening, ~16–20 wk).', 20: 'Anomaly scan; fundus at the umbilicus.', 24: 'Viability limit; surfactant begins.', 28: 'Eyes open; third trimester begins.', 32: 'Rapid weight gain; practising breathing.', 36: 'Head usually engages in first pregnancies.', 40: 'Term: ~50 cm, ~3.2 kg.' };
  const draw = () => {
    const L = len(wk), sc = Math.min(1, .15 + wk / 40 * .85), k = fruit.reduce((a, f) => wk >= f[0] ? f : a, fruit[0]);
    st.innerHTML = `<svg viewBox="0 0 300 220" style="width:100%;max-height:48vh"><defs><radialGradient id="fg" cx="45%" cy="40%"><stop offset="0" stop-color="#fde2e4"/><stop offset="1" stop-color="#f9a8d4"/></radialGradient></defs>
      <circle cx="150" cy="110" r="100" fill="rgba(249,168,212,.08)" stroke="rgba(249,168,212,.3)"/>
      <g transform="translate(150 110) scale(${sc})" fill="url(#fg)"><ellipse cx="-5" cy="10" rx="45" ry="58" transform="rotate(-20)"/><circle cx="20" cy="-55" r="${wk < 10 ? 45 : 36}"/>${wk >= 8 ? '<ellipse cx="-30" cy="55" rx="14" ry="34" transform="rotate(30 -30 55)"/><ellipse cx="25" cy="10" rx="10" ry="28" transform="rotate(-40 25 10)"/>' : ''}<circle cx="35" cy="-60" r="4" fill="#3b2a2a"/></g>
      <text x="150" y="214" fill="#93a0bd" font-size="12" text-anchor="middle">≈ ${L.toFixed(1)} cm · size of a ${k[1]}</text></svg>`;
    pn.innerHTML = `<h4>Week ${wk}</h4><p>${facts[k[0]]}</p>`;
  };
  ctrl(root, range('Gestational age', 4, 40, 1, wk, v => v + ' weeks', v => { wk = v; draw(); }));
  const pn = panel(root, ''); draw(); return () => {};
}

// ---------- Developmental milestones ----------
export function milestones(root, c) {
  const M = [[1.5, '😊', 'Social smile', 'social'], [3, '🙆', 'Holds head steady', 'motor'], [4, '🤲', 'Reaches for objects', 'fine'], [6, '🪑', 'Sits with support, rolls over', 'motor'], [6, '🗣', 'Babbles (ba, da)', 'language'], [8, '🙅', 'Stranger anxiety', 'social'], [9, '🧎', 'Crawls, pulls to stand', 'motor'], [9, '🤏', 'Pincer grasp', 'fine'], [12, '🚶', 'Walks with help, first words', 'motor'], [15, '👣', 'Walks alone', 'motor'], [18, '🥄', 'Uses spoon, 10+ words', 'fine'], [24, '🏃', 'Runs, 2-word phrases', 'language'], [36, '🚲', 'Rides tricycle, copies a circle', 'motor'], [48, '✏️', 'Copies a cross / square, tells stories', 'fine'], [60, '🤸', 'Skips, copies a triangle', 'motor']];
  let mo = 9;
  const st = h('div', { class: 'stage', style: { padding: '16px' } }); root.append(st);
  const col = { motor: '#60a5fa', fine: '#f472b6', language: '#fbbf24', social: '#4ade80' };
  const draw = () => {
    const got = M.filter(m => m[0] <= mo);
    st.innerHTML = `<div style="text-align:center;font-size:84px;line-height:1">${got.length ? got[got.length - 1][1] : '👶'}</div>
      <div style="text-align:center;color:#93a0bd;margin:6px 0 12px">${mo < 24 ? mo + ' months' : (mo / 12).toFixed(mo % 12 ? 1 : 0) + ' years'}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${M.map(m => `<span style="font-size:12px;padding:6px 9px;border-radius:10px;border:1px solid ${m[0] <= mo ? col[m[3]] : 'rgba(255,255,255,.08)'};color:${m[0] <= mo ? '#fff' : '#475069'};background:${m[0] <= mo ? col[m[3]] + '22' : 'transparent'};transition:all .3s">${m[1]} ${m[2]}</span>`).join('')}</div>`;
  };
  root.append(h('div', { class: 'legend' }, ...Object.entries(col).map(([k, v]) => h('span', {}, h('i', { style: { background: v } }), k))));
  ctrl(root, range('Age', 1, 60, 1, mo, v => v < 24 ? v + ' mo' : (v / 12).toFixed(1) + ' y', v => { mo = v; draw(); }));
  panel(root, `<h4>Slide age to unlock milestones</h4><p>Average ages; red flag if well beyond.</p><div class="pearl">Red flags: no social smile by 8 wk, not sitting by 9 mo, not walking by 18 mo, any loss of skills at any age.</div>`);
  draw(); return () => {};
}

// ---------- Heart sounds & murmurs (phonocardiogram + synthesized audio) ----------
const MURMURS = [
  { n: 'Normal', d: 'S1 (mitral/tricuspid close) then S2 (aortic/pulmonary close).', m: null },
  { n: 'Aortic stenosis', d: 'Ejection systolic, crescendo–decrescendo; right 2nd intercostal space → carotids.', m: { a: .12, b: .36, shape: 'diamond' }, pearl: 'Triad: angina, syncope, heart failure. Slow-rising pulse.' },
  { n: 'Mitral regurgitation', d: 'Pansystolic, flat, apex → axilla.', m: { a: .07, b: .43, shape: 'flat' } },
  { n: 'Aortic regurgitation', d: 'Early diastolic, decrescendo; left sternal edge, sitting forward.', m: { a: .48, b: .78, shape: 'decr' }, pearl: 'Collapsing (water-hammer) pulse, wide pulse pressure.' },
  { n: 'Mitral stenosis', d: 'Opening snap then mid-diastolic rumble at the apex; left lateral position.', m: { a: .58, b: .92, shape: 'rumble' }, pearl: 'Usually rheumatic; risk of AF and left atrial thrombus.' },
  { n: 'S3 gallop', d: 'Extra low sound in early diastole: "Ken-tuck-y".', m: { a: .56, b: .6, shape: 's3' }, pearl: 'Normal in the young; in adults suggests heart failure.' },
];
export function murmurs(root, c) {
  const s = stage(root); let M = MURMURS[0], ac = null, playing = false, nextT = 0, timer;
  const env = (u, m) => { if (!m || u < m.a || u > m.b) return 0; const k = (u - m.a) / (m.b - m.a);
    return m.shape === 'diamond' ? 1 - Math.abs(k - .5) * 2 : m.shape === 'flat' ? .7 : m.shape === 'decr' ? 1 - k : m.shape === 'rumble' ? .45 + .35 * k * k : m.shape === 's3' ? 2 : 0; };
  const wave = (u, x) => { let v = 0; const g = (m, w, a) => a * Math.exp(-((u - m) ** 2) / (2 * w * w));
    v += g(.04, .012, 1) * Math.sin(x * 2.2) + g(.45, .01, .8) * Math.sin(x * 2.6);
    if (M.n === 'Mitral stenosis') v += g(.55, .006, .7) * Math.sin(x * 3);
    const e = env(u, M.m); if (e) v += (M.m.shape === 's3' ? .7 * Math.sin(x * 1.1) : e * .35 * Math.sin(x * 5.7 + Math.sin(x * 13)));
    return v; };
  const cv = makeCanvas(s, .45, () => {}); let t0 = performance.now();
  const stop = loop(() => {
    const { ctx, W, H } = cv; if (!W) return;
    ctx.fillStyle = '#060b16'; ctx.fillRect(0, 0, W, H);
    const per = 1, cyc = 2;
    ctx.beginPath(); for (let i = 0; i < W; i++) { const u = (i / W * cyc) % 1; const v = wave(u, i * 1.3); i ? ctx.lineTo(i, H / 2 - v * H * .38) : ctx.moveTo(i, H / 2); }
    ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.shadowColor = c; ctx.shadowBlur = 8; ctx.stroke(); ctx.shadowBlur = 0;
    const ph = ((performance.now() - t0) / 1000 / per) % cyc / cyc; ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(ph * W - 2, 0, 4, H);
    ctx.fillStyle = '#93a0bd'; ctx.font = '11px system-ui'; ctx.textAlign = 'center';
    for (let k = 0; k < cyc; k++) { ctx.fillText('S1', (k + .04) / cyc * W, 14); ctx.fillText('S2', (k + .45) / cyc * W, 14); ctx.fillText('systole', (k + .24) / cyc * W, H - 6); ctx.fillText('diastole', (k + .72) / cyc * W, H - 6); }
  });
  function beat(at) {
    const thump = (t, f, g) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; o.type = 'sine'; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .015); a.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + .15); };
    thump(at + .04, 55, .9); thump(at + .45, 75, .7);
    if (M.n === 'Mitral stenosis') thump(at + .55, 110, .4);
    if (M.m) {
      if (M.m.shape === 's3') { thump(at + .58, 35, .7); return; }
      const dur = M.m.b - M.m.a, n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * env(M.m.a + i / n * dur, M.m);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = buf; f.type = 'bandpass'; f.frequency.value = M.m.shape === 'rumble' ? 90 : M.m.shape === 'decr' ? 400 : 250; f.Q.value = .8; g.gain.value = .5;
      src.connect(f).connect(g).connect(ac.destination); src.start(at + M.m.a);
    }
  }
  const sched = () => { while (nextT < ac.currentTime + .3) { beat(nextT); nextT += 1; } };
  const pb = h('button', { class: 'chip primary', onclick: () => {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    playing = !playing; pb.textContent = playing ? '❚❚ Stop' : '🔊 Listen (headphones)';
    if (playing) { ac.resume(); nextT = ac.currentTime + .05; t0 = performance.now(); timer = setInterval(sched, 100); } else clearInterval(timer);
  } }, '🔊 Listen (headphones)');
  root.append(h('div', { class: 'navrow' }, pb));
  const bar = h('div', { class: 'v3d-sys' }); root.append(bar);
  MURMURS.forEach((m, i) => { const b = h('button', { class: 'chip' + (i ? '' : ' on'), onclick: () => { M = m; bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); buzz(); show(); } }, m.n); bar.append(b); });
  const p = panel(root, ''); const show = () => p.innerHTML = `<h4>${M.n}</h4><p>${M.d}</p>${M.pearl ? `<div class="pearl">${M.pearl}</div>` : ''}`; show();
  return () => { stop(); cv.stop(); clearInterval(timer); ac && ac.close(); };
}
