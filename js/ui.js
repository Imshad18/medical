// Small DOM helpers shared by every module.
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) sk.startsWith('--') ? e.style.setProperty(sk, sv) : (e.style[sk] = sv);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}

export const buzz = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };

let toastT;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
}

const sheet = () => document.getElementById('sheet');
export function openSheet(html) {
  document.getElementById('sheetBody').innerHTML = html;
  sheet().classList.add('open'); sheet().setAttribute('aria-hidden', 'false');
}
export function closeSheet() { sheet().classList.remove('open'); sheet().setAttribute('aria-hidden', 'true'); }

// Swipe-down to close sheet
(function () {
  let y0 = null;
  document.addEventListener('DOMContentLoaded', () => {
    const s = sheet();
    document.getElementById('sheetClose').onclick = closeSheet;
    s.addEventListener('touchstart', e => { if (s.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    s.addEventListener('touchmove', e => {
      if (y0 == null) return; const dy = e.touches[0].clientY - y0;
      if (dy > 0) s.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    s.addEventListener('touchend', e => {
      if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; s.style.transform = '';
      if (dy > 90) closeSheet();
    });
  });
})();

export function range(label, min, max, step, val, fmt, onInput) {
  const out = h('b', {}, fmt(val));
  const inp = h('input', { type: 'range', min, max, step, value: val });
  const fill = () => inp.style.setProperty('--p', ((inp.value - min) / (max - min)) * 100 + '%');
  inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); fill(); onInput(+inp.value); });
  fill();
  return h('label', {}, h('span', {}, label + ': ', out), inp);
}

export function info(title, text, pearl) {
  return `<h4>${title}</h4><p>${text}</p>${pearl ? `<div class="pearl">${pearl}</div>` : ''}`;
}

// HiDPI canvas that resizes with its box. draw(ctx,w,h) is called on resize.
export function makeCanvas(parent, aspect, draw) {
  const c = h('canvas'); parent.append(c);
  const ctx = c.getContext('2d');
  let W = 0, H = 0;
  const fit = () => {
    const w = parent.clientWidth || 320; const hh = Math.round(w * aspect);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * dpr; c.height = hh * dpr; c.style.height = hh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); W = w; H = hh; draw(ctx, W, H);
  };
  const ro = new ResizeObserver(fit); ro.observe(parent);
  return { c, ctx, get W() { return W; }, get H() { return H; }, redraw: () => draw(ctx, W, H), stop: () => ro.disconnect() };
}

export function loop(fn) {
  let id, last = performance.now(), on = true;
  const f = t => { if (!on) return; fn(Math.min(0.05, (t - last) / 1000), t / 1000); last = t; id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f);
  return () => { on = false; cancelAnimationFrame(id); };
}
