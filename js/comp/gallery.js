// Visual card grid. Tap a card to open a big view in the bottom sheet.
// def: { viewBox, items:[{name, sub, svg, info, pearl}], filters?:[{label, test(item)}] }
import { h, buzz, openSheet } from '../ui.js';

export function gallery(root, def) {
  const vb = def.viewBox || '0 0 100 100';
  const grid = h('div', { class: 'gal stagger' });
  const draw = items => {
    grid.innerHTML = '';
    items.forEach(it => {
      const card = h('button', { class: 'gcard', onclick: () => {
        buzz();
        openSheet(`<div style="background:var(--bg2);border-radius:18px;padding:10px;max-width:420px;margin:0 auto"><svg viewBox="${it.viewBox || vb}" style="width:100%">${def.defs || ''}${it.svg}</svg></div>
          <h3>${it.name}</h3><p>${it.info || ''}</p>${it.pearl ? `<div class="panel"><div class="pearl" style="margin:0">${it.pearl}</div></div>` : ''}`);
      } });
      card.innerHTML = `<svg viewBox="${it.viewBox || vb}">${def.defs || ''}${it.svg}</svg><b>${it.name}</b>${it.sub ? `<small>${it.sub}</small>` : ''}`;
      grid.append(card);
    });
  };
  if (def.filters) {
    const bar = h('div', { class: 'toolbar', style: { marginTop: 0, marginBottom: '12px' } });
    def.filters.forEach((f, k) => {
      const b = h('button', { class: 'chip' + (k === 0 ? ' on' : ''), onclick: () => {
        bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); buzz();
        draw(def.items.filter(f.test));
      } }, f.label);
      bar.append(b);
    });
    root.append(bar);
  }
  root.append(grid);
  draw(def.items);
  if (def.hint) root.append(h('p', { class: 'hint' }, def.hint));
}
