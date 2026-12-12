// Animated step-through visual. Swipe, tap arrows or autoplay.
// def: { viewBox, back, svg (base with [data-s] elements), cumulative:bool, steps:[{t, d, on:[keys], svg?}] }
import { h, buzz } from '../ui.js';

const css = `
.stp svg [data-s]{transition:opacity .5s cubic-bezier(.22,1,.36,1),filter .5s,transform .5s;opacity:.07}
.stp svg [data-s].past{opacity:.45}
.stp svg [data-s].on{opacity:1;filter:drop-shadow(0 0 6px rgba(255,255,255,.35))}
.stp .stp-cap{min-height:66px}
.stp .stp-cap h4{display:flex;gap:8px;align-items:center}
.stp .stp-cap h4 em{font-style:normal;font-size:12px;color:var(--c);background:color-mix(in srgb,var(--c) 18%,transparent);padding:2px 8px;border-radius:99px}
.stp .flow{stroke-dasharray:6 8;animation:flow 1s linear infinite}
@keyframes flow{to{stroke-dashoffset:-14}}
.stp .spin{transform-box:fill-box;transform-origin:center;animation:spin 6s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.stp .beat{transform-box:fill-box;transform-origin:center;animation:beat 1s ease-in-out infinite}
@keyframes beat{50%{transform:scale(.93)}}
.stp .bob{animation:bob 2s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-4px)}}
.stp svg{width:100%;height:auto;max-height:58vh}
`;
let styled = false;

export function stepper(root, def) {
  if (!styled) { document.head.append(h('style', {}, css)); styled = true; }
  const box = h('div', { class: 'stp' });
  const stage = h('div', { class: 'stage', style: { padding: '10px' } });
  const dots = h('div', { class: 'steps-dots' });
  const cap = h('div', { class: 'panel stp-cap' });
  const prev = h('button', { class: 'chip', onclick: () => go(i - 1) }, '‹ Back');
  const play = h('button', { class: 'chip', onclick: toggle }, '▶ Play');
  const next = h('button', { class: 'chip primary', onclick: () => go(i + 1) }, 'Next ›');
  box.append(stage, dots, h('div', { class: 'navrow' }, prev, play, next), cap);
  root.append(box);
  def.steps.forEach(() => dots.append(h('i')));
  let i = 0, timer = null, baseDrawn = false;

  function render() {
    const s = def.steps[i];
    if (s.svg || !baseDrawn) {
      stage.innerHTML = `<svg viewBox="${s.viewBox || def.viewBox}">${def.defs || ''}${def.back || ''}${s.svg || def.svg || ''}</svg>`;
      baseDrawn = !s.svg;
      if (s.svg) { stage.firstChild.classList.add('enter'); }
    }
    const seen = new Set();
    if (def.cumulative) def.steps.slice(0, i).forEach(x => (x.on || []).forEach(k => seen.add(k)));
    stage.querySelectorAll('[data-s]').forEach(e => {
      const keys = e.dataset.s.split(' ');
      const on = keys.some(k => (s.on || []).includes(k) || (s.on || []).includes('*'));
      e.classList.toggle('on', on);
      e.classList.toggle('past', !on && keys.some(k => seen.has(k) || (def.always || []).includes(k)));
    });
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    cap.innerHTML = `<h4><em>${i + 1}/${def.steps.length}</em>${s.t}</h4><p>${s.d || ''}</p>${s.pearl ? `<div class="pearl">${s.pearl}</div>` : ''}`;
    prev.disabled = i === 0; prev.style.opacity = i === 0 ? .4 : 1;
    next.textContent = i === def.steps.length - 1 ? '↺ Restart' : 'Next ›';
  }
  function go(n) {
    if (n >= def.steps.length) n = 0; if (n < 0) return;
    if (def.steps[n].svg || def.steps[i].svg) baseDrawn = false;
    i = n; buzz(); render();
  }
  function toggle() {
    if (timer) { clearInterval(timer); timer = null; play.textContent = '▶ Play'; play.classList.remove('on'); return; }
    play.textContent = '❚❚ Pause'; play.classList.add('on');
    timer = setInterval(() => go(i + 1), def.ms || 2600);
  }
  // swipe
  let x0 = null;
  stage.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
  });
  render();
  return () => timer && clearInterval(timer);
}
