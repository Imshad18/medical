// Real reference images pulled live from Wikipedia / Wikimedia Commons (open licences).
// Each tile links back to its source page for credit and licence details.
import { h } from '../ui.js';
const cache = new Map();

async function summary(title) {
  if (cache.has(title)) return cache.get(title);
  const p = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
    .then(r => r.ok ? r.json() : null).catch(() => null);
  cache.set(title, p); return p;
}

export function wikiStrip(root, titles, heading = 'Real images') {
  if (!titles || !titles.length) return;
  const strip = h('div', { class: 'img-strip' });
  root.append(h('div', { class: 'phase', style: { margin: '18px 2px 0' } }, h('h3', {}, heading), h('span', {}, 'from Wikipedia · tap for source')), strip);
  titles.forEach(t => {
    const [title, cap] = Array.isArray(t) ? t : [t, t.replace(/_/g, ' ')];
    const ph = h('div', { class: 'ph load' });
    const card = h('a', { class: 'img-card', href: `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`, target: '_blank', rel: 'noopener' }, ph, h('b', {}, cap), h('small', {}, 'Wikipedia / Wikimedia Commons'));
    strip.append(card);
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const s = await summary(title);
      const o = s && s.originalimage;
      const src = o && o.width <= 1400 && !/\.tiff?$/i.test(o.source) ? o.source : s && s.thumbnail?.source;
      ph.classList.remove('load');
      if (src) { ph.style.backgroundImage = `url("${src}")`; }
      else { card.style.display = 'none'; }
    }, { rootMargin: '200px' });
    io.observe(card);
  });
}

// Full grid of real images grouped by system, with filter chips.
export function wikiAtlas(root, groups) {
  const bar = h('div', { class: 'v3d-sys', style: { marginTop: 0, marginBottom: '12px' } });
  const grid = h('div', { class: 'gal' });
  root.append(bar, grid, h('p', { class: 'hint' }, 'Images load live from Wikipedia / Wikimedia Commons under their own open licences. Tap any image to see its source and credit.'));
  const show = names => {
    grid.innerHTML = '';
    names.forEach(title => {
      const ph = h('div', { class: 'ph load', style: { aspectRatio: '1', borderRadius: '12px', background: '#fff center/cover no-repeat' } });
      const a = h('a', { class: 'gcard', href: `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`, target: '_blank', rel: 'noopener', style: { display: 'block', textDecoration: 'none', color: 'inherit' } }, ph, h('b', {}, title.replace(/_/g, ' ').replace(/\(.*\)/, '')));
      grid.append(a);
      const io = new IntersectionObserver(async ([e]) => {
        if (!e.isIntersecting) return; io.disconnect();
        const s = await summary(title); ph.classList.remove('load');
        const src = s && s.thumbnail?.source;
        if (src) { ph.style.backgroundImage = `url("${src}")`; ph.style.backgroundSize = 'contain'; } else a.style.display = 'none';
      }, { rootMargin: '300px' });
      io.observe(a);
    });
  };
  const keys = ['All', ...Object.keys(groups)];
  keys.forEach((k, i) => { const b = h('button', { class: 'chip' + (i ? '' : ' on'), onclick: () => { bar.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); show(k === 'All' ? Object.values(groups).flat() : groups[k]); } }, k); bar.append(b); });
  show(Object.values(groups).flat());
}
