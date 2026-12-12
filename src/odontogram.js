// Interactive SVG dental chart (dentist's view: patient's right on the left).
import { allTeeth, archIndex, format, describe } from './teeth.js';

const NS = 'http://www.w3.org/2000/svg';
// Approximate mesiodistal widths (mm) by position; drives tooth size on the arch.
const WIDTH = {
  permanent: [0, 8.6, 6.6, 7.6, 7.1, 6.6, 10.4, 9.6, 8.8],
  primary: [0, 6.5, 5.2, 7.0, 7.6, 9.6],
};
const GEOM = {
  permanent: { rx: 150, ry: 188, cyU: 212, cyL: 258, h: 34 },
  primary: { rx: 126, ry: 150, cyU: 212, cyL: 258, h: 38 },
};
const CX = 180;

const el = (name, attrs = {}, parent) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};

// Arc-length lookup for the half ellipse t ∈ [0, π].
function arcTable(rx, ry, steps = 600) {
  const ts = [0];
  const ls = [0];
  let px = CX - rx;
  let py = 0;
  for (let i = 1; i <= steps; i++) {
    const t = (Math.PI * i) / steps;
    const x = CX - rx * Math.cos(t);
    const y = -ry * Math.sin(t);
    ls.push(ls[i - 1] + Math.hypot(x - px, y - py));
    ts.push(t);
    px = x; py = y;
  }
  return { ts, ls, total: ls[steps] };
}
function tAt(table, len) {
  const { ts, ls } = table;
  let lo = 0;
  let hi = ls.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ls[mid] < len) lo = mid; else hi = mid;
  }
  const f = (len - ls[lo]) / (ls[hi] - ls[lo] || 1);
  return ts[lo] + f * (ts[hi] - ts[lo]);
}

export function createChart(svg, { onSelect, lang = () => 'en', t: tr }) {
  let state = { dentition: 'permanent', labels: 'fdi', selected: null, listed: new Set() };
  let nodes = new Map(); // archIndex -> g

  function render() {
    svg.replaceChildren();
    nodes = new Map();
    const primary = state.dentition === 'primary';
    const g = GEOM[state.dentition];
    const widths = WIDTH[state.dentition];
    const table = arcTable(g.rx, g.ry);
    const teeth = allTeeth(primary);
    const half = teeth.length / 2;
    const sum = teeth.slice(0, half).reduce((s, t) => s + widths[t.p], 0);
    const scale = table.total / sum;

    el('line', { class: 'mid', x1: CX, x2: CX, y1: 6, y2: 464 }, svg);
    el('line', { class: 'mid', x1: 24, x2: 336, y1: 235, y2: 235 }, svg);

    const lblR = el('text', { class: 'lbl', x: 8, y: 239 }, svg); lblR.textContent = tr('rightShort');
    const lblL = el('text', { class: 'lbl', x: 352, y: 239, 'text-anchor': 'end' }, svg); lblL.textContent = tr('leftShort');
    const up = el('text', { class: 'lbl', x: CX, y: g.cyU - g.ry + g.h + 26, 'text-anchor': 'middle' }, svg); up.textContent = tr('upper');
    const lo = el('text', { class: 'lbl', x: CX, y: g.cyL + g.ry - g.h - 18, 'text-anchor': 'middle' }, svg); lo.textContent = tr('lower');

    const big = el('text', { class: 'big', x: CX, y: 228, 'text-anchor': 'middle', id: 'chart-big' }, svg);
    const bigSub = el('text', { class: 'bigsub', x: CX, y: 256, 'text-anchor': 'middle', id: 'chart-bigsub' }, svg);
    big.textContent = '';
    bigSub.textContent = '';

    for (const arch of ['upper', 'lower']) {
      const list = arch === 'upper' ? teeth.slice(0, half) : teeth.slice(half).reverse();
      let acc = 0;
      for (const t of list) {
        const w = widths[t.p] * scale;
        const tt = tAt(table, acc + w / 2);
        acc += w;
        const x = CX - g.rx * Math.cos(tt);
        const dy = g.ry * Math.sin(tt);
        const y = arch === 'upper' ? g.cyU - dy : g.cyL + dy;
        const tx = g.rx * Math.sin(tt);
        const ty = (arch === 'upper' ? -1 : 1) * g.ry * Math.cos(tt);
        const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
        const idx = archIndex(t);
        const node = el('g', { class: 'tooth', role: 'button', tabindex: '-1', 'data-i': idx }, svg);
        el('rect', {
          x: -(w - 3) / 2, y: -g.h / 2, width: w - 3, height: g.h,
          rx: t.p <= 3 ? 9 : 7, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`,
        }, node);
        el('text', { x: x.toFixed(1), y: (y + 4.5).toFixed(1), 'text-anchor': 'middle' }, node);
        node._tooth = t;
        nodes.set(idx, node);
      }
    }
    paint();
  }

  function paint() {
    const primary = state.dentition === 'primary';
    let focusable = null;
    for (const [idx, node] of nodes) {
      const t = node._tooth;
      node.querySelector('text').textContent = format(t, state.labels);
      const d = describe(t, lang());
      const sel = !!state.selected && state.selected.primary === primary && archIndex(state.selected) === idx;
      node.setAttribute('aria-pressed', String(sel));
      node.setAttribute('aria-label', `${d.name}. FDI ${format(t, 'fdi')}, Universal ${format(t, 'universal')}`);
      node.classList.toggle('in-list', state.listed.has(`${primary ? 'p' : 'a'}${idx}`));
      node.setAttribute('tabindex', '-1');
      if (sel) focusable = node;
    }
    (focusable || nodes.get(primary ? 5 : 8))?.setAttribute('tabindex', '0');
    const big = svg.querySelector('#chart-big');
    const sub = svg.querySelector('#chart-bigsub');
    if (state.selected && state.selected.primary === primary) {
      big.textContent = format(state.selected, state.labels);
      const d = describe(state.selected, lang());
      sub.textContent = d.type + (d.nickname ? ` · ${d.nickname}` : '');
    } else {
      big.textContent = '';
      sub.textContent = tr('tapHint');
    }
  }

  function pick(node) {
    if (!node) return;
    navigator.vibrate?.(8);
    onSelect(node._tooth);
  }

  svg.addEventListener('click', (e) => pick(e.target.closest('.tooth')));
  svg.addEventListener('keydown', (e) => {
    const node = e.target.closest('.tooth');
    if (!node) return;
    const n = nodes.size;
    const half = n / 2;
    const i = Number(node.dataset.i);
    // Screen position: upper row left→right is 1..half; lower row left→right is n..half+1.
    const upper = i <= half;
    const col = upper ? i : n + 1 - i;
    let next = null;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(node); return; }
    if (e.key === 'ArrowRight') next = col < half ? col + 1 : col;
    if (e.key === 'ArrowLeft') next = col > 1 ? col - 1 : col;
    if (next !== null) {
      e.preventDefault();
      const target = nodes.get(upper ? next : n + 1 - next);
      node.setAttribute('tabindex', '-1'); target.setAttribute('tabindex', '0'); target.focus();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const target = nodes.get(e.key === 'ArrowDown' ? n + 1 - col : col);
      node.setAttribute('tabindex', '-1'); target.setAttribute('tabindex', '0'); target.focus();
    }
  });

  return {
    set(patch) {
      const redraw = patch.dentition && patch.dentition !== state.dentition;
      state = { ...state, ...patch };
      if (redraw || nodes.size === 0) render(); else paint();
    },
    rerender: render,
  };
}
