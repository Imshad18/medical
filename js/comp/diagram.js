// Tappable SVG diagram with labels toggle and "find it" quiz mode.
// def: { viewBox, back: svgString, parts:[{id,name,info,pearl,d|shape, fill, label:[x,y]}], front: svgString }
import { h, buzz, toast } from '../ui.js';

export function diagram(root, def, c) {
  const wrap = h('div', { class: 'diagram' });
  const stage = h('div', { class: 'stage', style: { padding: '10px' } });
  const ns = 'http://www.w3.org/2000/svg';
  const svgParts = def.parts.map(p => {
    const shape = p.shape || `<path d="${p.d}"/>`;
    return `<g class="part" data-id="${p.id}" fill="${p.fill || '#64748b'}" stroke="${p.stroke || 'rgba(0,0,0,.35)'}" stroke-width="${p.sw ?? 1.2}">${shape}</g>`;
  }).join('');
  const labels = def.parts.filter(p => p.label).map(p =>
    `<text class="lbl" x="${p.label[0]}" y="${p.label[1]}" text-anchor="${p.anchor || 'middle'}">${p.short || p.name}</text>`).join('');
  stage.innerHTML = `<svg viewBox="${def.viewBox}" xmlns="${ns}">${def.defs || ''}${def.back || ''}${svgParts}${def.front || ''}${labels}</svg>`;
  wrap.append(stage);

  const panel = h('div', { class: 'panel', html: `<h4>Tap any part</h4><p>${def.intro || 'Tap a structure to identify it.'}</p>` });
  const quizbar = h('div', { class: 'quizbar', style: { display: 'none' } });
  let labelsOn = true, quiz = null;
  const bLabels = h('button', { class: 'chip on', onclick: () => { labelsOn = !labelsOn; bLabels.classList.toggle('on', labelsOn); wrap.classList.toggle('nolabels', !labelsOn); } }, 'Labels');
  const bQuiz = h('button', { class: 'chip', onclick: () => quiz ? endQuiz() : startQuiz() }, '🎯 Quiz me');
  const tools = h('div', { class: 'toolbar' }, bLabels, bQuiz);
  root.append(wrap, quizbar, tools, panel);

  const byId = Object.fromEntries(def.parts.map(p => [p.id, p]));
  const els = [...stage.querySelectorAll('.part')];
  function select(id) {
    els.forEach(e => e.classList.toggle('sel', e.dataset.id === id));
    wrap.classList.toggle('dim', !!id);
    const p = byId[id]; if (!p) return;
    panel.innerHTML = `<h4>${p.name}</h4><p>${p.info || ''}</p>${p.pearl ? `<div class="pearl">${p.pearl}</div>` : ''}`;
    panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter');
  }
  stage.addEventListener('click', e => {
    const g = e.target.closest('.part');
    if (!g) { select(null); return; }
    buzz();
    if (quiz) return answer(g);
    select(g.dataset.id);
  });

  function startQuiz() {
    const pool = def.parts.filter(p => !p.noquiz).map(p => p.id).sort(() => Math.random() - .5);
    quiz = { pool, i: 0, score: 0, tries: 0 };
    labelsOn = false; bLabels.classList.remove('on'); wrap.classList.add('nolabels');
    bQuiz.textContent = '✕ End quiz'; bQuiz.classList.add('on'); quizbar.style.display = 'flex'; select(null); ask();
  }
  function ask() {
    if (quiz.i >= quiz.pool.length) { toast(`Done! ${quiz.score}/${quiz.pool.length}`); endQuiz(); return; }
    quizbar.innerHTML = `<b>Tap: ${byId[quiz.pool[quiz.i]].name}</b><span class="score">${quiz.score}/${quiz.pool.length}</span>`;
  }
  function answer(g) {
    const want = quiz.pool[quiz.i];
    if (g.dataset.id === want) {
      if (!quiz.tries) quiz.score++;
      g.classList.add('flash-ok'); setTimeout(() => g.classList.remove('flash-ok'), 600);
      quiz.i++; quiz.tries = 0; buzz(20); ask();
    } else {
      quiz.tries++; g.classList.add('flash-bad'); setTimeout(() => g.classList.remove('flash-bad'), 500);
      if (quiz.tries >= 2) { const t = els.find(e => e.dataset.id === want); t.classList.add('flash-ok'); setTimeout(() => t.classList.remove('flash-ok'), 700); }
    }
  }
  function endQuiz() {
    quiz = null; bQuiz.textContent = '🎯 Quiz me'; bQuiz.classList.remove('on'); quizbar.style.display = 'none';
    labelsOn = true; bLabels.classList.add('on'); wrap.classList.remove('nolabels');
  }
  return () => {};
}
