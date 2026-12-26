// «Мастерская» уроков «Дизайна и творчества». Рисует инструмент прямо в DOM-узел:
// так один и тот же код работает с ползунками, SVG и холстом без лишних перерисовок React.
// Урок задаёт инструмент данными: visual.studio = { kind, title, task, note, params } или сцену конструктора.
import { parseStudioExpr } from './studioExpr';
import T from './studioTexts.json';

// Тексты «Мастерской» — часть урока, как его объяснение: они на языке курса и лежат в studioTexts.json
const fill = (text, slots) => text.replace(/\{(\w+)\}/g, (_, name) => String(slots[name]));

// Ссылки и выражения в атрибутах запрещены: в SVG попадают только числа, цвета и простые слова
const SAFE_VALUE = /^[#\w\s.,%()+-]*$/;
const isSafeValue = (value) => SAFE_VALUE.test(value) && !/url|expression/i.test(value);
// Остановки фоновых анимаций текущего монтирования (частота кадров)
let cleanups = [];

let uid = 0;
const el = (tag, attrs = {}, ...kids) => {
  const svg = ['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'text', 'defs', 'radialGradient', 'linearGradient', 'stop', 'filter', 'feGaussianBlur', 'feTurbulence', 'feColorMatrix', 'feComposite', 'clipPath'].includes(tag);
  const n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f);
    else if (k === 'text') n.textContent = v;
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hsl = (h, s, l) => `hsl(${((h % 360) + 360) % 360} ${s}% ${l}%)`;
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return '#' + [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function slider(label, min, max, step, value, fmt, onInput) {
  const out = el('output', { text: fmt(value) });
  const inp = el('input', { type: 'range', min, max, step, value, 'aria-label': label });
  inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); onInput(+inp.value); });
  return { node: el('label', { class: 'st-slider' }, el('span', {}, label, out), inp), input: inp, out };
}
function seg(label, options, value, onPick) {
  const wrap = el('div', { class: 'st-seg', role: 'group', 'aria-label': label });
  const btns = options.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === value), on: { click: () => { btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn(v)))); onPick(v); } } }, t));
  const btn = (v) => btns[options.findIndex((o) => o[0] === v)];
  wrap.append(...btns);
  return el('div', { class: 'st-field' }, el('span', { class: 'st-label', text: label }), wrap);
}
const verdict = () => el('p', { class: 'st-verdict', 'aria-live': 'polite' });
function say(node, text, tone) { node.textContent = text; node.dataset.tone = tone || ''; }

// ---------- 1. Цветовой круг ----------
function palette(p) {
  let hue = p.hue ?? 200, scheme = p.scheme || 'triad';
  const box = el('div', { class: 'st-two' });
  const wheel = el('svg', { viewBox: '-110 -110 220 220', class: 'st-wheel', role: 'img', 'aria-label': T.tsvetovoyKrug });
  for (let i = 0; i < 24; i++) {
    const a0 = (i * 15 - 90 - 7.5) * Math.PI / 180, a1 = (i * 15 - 90 + 7.5) * Math.PI / 180, R = 100, r = 58;
    const d = `M${R * Math.cos(a0)} ${R * Math.sin(a0)} A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)} L${r * Math.cos(a1)} ${r * Math.sin(a1)} A${r} ${r} 0 0 0 ${r * Math.cos(a0)} ${r * Math.sin(a0)}Z`;
    wheel.append(el('path', { d, fill: hsl(i * 15, 80, 55) }));
  }
  const marks = el('g'); wheel.append(marks, el('circle', { r: 50, fill: '#fff' }));
  const center = el('circle', { r: 38 }); wheel.append(center);
  const pick = (e) => {
    const b = wheel.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    if (Math.hypot(x, y) < b.width * 0.2) return;
    hue = Math.round((Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360); hs.input.value = hue; hs.out.textContent = hue + '°'; draw();
  };
  let down = false;
  wheel.addEventListener('pointerdown', (e) => { down = true; wheel.setPointerCapture(e.pointerId); pick(e); });
  wheel.addEventListener('pointermove', (e) => down && pick(e));
  wheel.addEventListener('pointerup', () => (down = false));
  const sw = el('div', { class: 'st-swatches' });
  const poster = el('div', { class: 'st-poster' });
  const hs = slider(T.osnovnoyTsvet, 0, 359, 1, hue, (v) => v + '°', (v) => { hue = v; draw(); });
  hs.node.classList.add('st-rainbow');
  const side = el('div', { class: 'st-col' }, hs.node,
    seg(T.shema, [['complementary', T.dopolnitelnaya], ['analogous', T.analogovaya], ['triad', T.triada], ['mono', T.monohrom]], scheme, (v) => { scheme = v; draw(); }),
    sw, poster);
  box.append(el('div', { class: 'st-stage' }, wheel), side);
  function colors() {
    const S = { complementary: [0, 180], analogous: [-30, 0, 30], triad: [0, 120, 240], mono: [0] }[scheme];
    const main = S.map((d) => [hue + d, 75, 52]);
    if (scheme === 'mono') return [[hue, 70, 28], [hue, 70, 42], [hue, 75, 56], [hue, 75, 78], [hue, 60, 95]];
    if (scheme === 'complementary') return [main[0], [hue, 70, 35], main[1], [hue + 180, 80, 85], [hue, 40, 96]];
    return [...main, [hue, 60, 88], [hue, 30, 97]];
  }
  function draw() {
    const C = colors(), S = { complementary: [0, 180], analogous: [-30, 0, 30], triad: [0, 120, 240], mono: [0] }[scheme];
    marks.replaceChildren(...S.map((d) => { const a = (hue + d - 90) * Math.PI / 180; return el('circle', { cx: 79 * Math.cos(a), cy: 79 * Math.sin(a), r: 11, fill: 'none', stroke: '#fff', 'stroke-width': 4 }); }));
    center.setAttribute('fill', hsl(...C[0]));
    sw.replaceChildren(...C.map((c) => { const hex = hslToHex(...c); return el('div', { class: 'st-sw' }, el('i', { style: `background:${hex}` }), el('code', { text: hex })); }));
    const [a, b, c] = [C[0], C[2] || C[1], C[C.length - 1]];
    poster.style.background = hsl(...c);
    poster.replaceChildren(
      el('b', { style: `color:${hsl(a[0], a[1], Math.min(a[2], 40))}`, text: T.kafePlombir }),
      el('span', { style: `color:${hsl(a[0], 30, 30)}`, text: T.novyeVkusyKazhduyu }),
      el('em', { style: `background:${hsl(...b)};color:${b[2] > 62 ? '#16294d' : '#fff'}`, text: T.zakazat }),
    );
  }
  draw();
  return box;
}

// ---------- 2. Сетка третей ----------
function thirds(p) {
  let x = p.x ?? 50, y = p.y ?? 50, hz = p.horizon ?? 50;
  const W = 300, H = 200;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'st-canvas st-grab', role: 'img', 'aria-label': T.peyzazhSDerevom });
  const sky = el('rect', { width: W, height: H, fill: '#bfe3ff' });
  const sun = el('circle', { cx: 250, cy: 40, r: 16, fill: '#ffd34d' });
  const ground = el('rect', { x: 0, width: W, fill: '#7cc576' });
  const hill = el('ellipse', { rx: 120, ry: 22, fill: '#6ab765' });
  const tree = el('g', { style: 'cursor:grab' },
    el('rect', { x: -5, y: -6, width: 10, height: 34, rx: 3, fill: '#8a5a2b' }),
    el('circle', { cx: 0, cy: -20, r: 24, fill: '#2f9e44' }), el('circle', { cx: -14, cy: -8, r: 14, fill: '#37b24d' }), el('circle', { cx: 14, cy: -10, r: 15, fill: '#40c057' }));
  const grid = el('g', { stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '5 5', opacity: .9 });
  [1, 2].forEach((k) => { grid.append(el('line', { x1: W * k / 3, x2: W * k / 3, y1: 0, y2: H }), el('line', { y1: H * k / 3, y2: H * k / 3, x1: 0, x2: W })); });
  const pts = [];
  [1, 2].forEach((i) => [1, 2].forEach((j) => { const c = el('circle', { cx: W * i / 3, cy: H * j / 3, r: 7, class: 'st-pt' }); pts.push(c); }));
  svg.append(sky, sun, ground, hill, tree, grid, ...pts);
  const v = verdict();
  const hs = slider(T.gorizontSverhuVniz, 10, 90, 1, hz, (n) => n + '%', (n) => { hz = n; draw(); });
  let drag = false;
  const move = (e) => { const b = svg.getBoundingClientRect(); x = clamp((e.clientX - b.left) / b.width * 100, 8, 92); y = clamp((e.clientY - b.top) / b.height * 100, 20, 92); draw(); };
  svg.addEventListener('pointerdown', (e) => { drag = true; svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener('pointermove', (e) => drag && move(e));
  svg.addEventListener('pointerup', () => (drag = false));
  function draw() {
    const gy = H * hz / 100;
    ground.setAttribute('y', gy); ground.setAttribute('height', H - gy);
    hill.setAttribute('cx', 80); hill.setAttribute('cy', gy + 4);
    tree.setAttribute('transform', `translate(${W * x / 100} ${H * y / 100})`);
    let hit = false;
    pts.forEach((c) => { const on = Math.hypot(+c.getAttribute('cx') - W * x / 100, +c.getAttribute('cy') - H * y / 100) < 22; c.classList.toggle('on', on); hit = hit || on; });
    const hzOk = Math.abs(hz - 33.3) < 4 || Math.abs(hz - 66.7) < 4;
    if (hit && hzOk) say(v, T.otlichnoDerevoV, 'good');
    else if (hit) say(v, T.derevoVTochke, 'mid');
    else if (Math.abs(x - 50) < 8) say(v, T.derevoVTsentre, 'mid');
    else say(v, T.peretaschiteDerevoK, '');
  }
  draw();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage' }, svg), el('div', { class: 'st-col' }, hs.node, v));
}

// ---------- 3. Свет на шаре ----------
function light(p) {
  let ang = p.angle ?? 225, hgt = p.height ?? 60, labels = true;
  const id = 'st' + ++uid;
  const svg = el('svg', { viewBox: '0 0 300 220', class: 'st-canvas st-grab', role: 'img', 'aria-label': T.sharOsveschennyyLampoy });
  const gr = el('radialGradient', { id: id + 'g', cx: '50%', cy: '50%', r: '75%' },
    el('stop', { offset: '0%', 'stop-color': '#ffffff' }), el('stop', { offset: '12%', 'stop-color': '#e9e4ff' }), el('stop', { offset: '45%', 'stop-color': '#9b8cf0' }),
    el('stop', { offset: '78%', 'stop-color': '#3c2f8f' }), el('stop', { offset: '92%', 'stop-color': '#2a1f6e' }), el('stop', { offset: '100%', 'stop-color': '#5545a8' }));
  const sg = el('radialGradient', { id: id + 's' }, el('stop', { offset: '0%', 'stop-color': '#1d1640', 'stop-opacity': .55 }), el('stop', { offset: '100%', 'stop-color': '#1d1640', 'stop-opacity': 0 }));
  svg.append(el('defs', {}, gr, sg), el('rect', { width: 300, height: 220, fill: '#f6f3ea' }), el('rect', { y: 150, width: 300, height: 70, fill: '#e7dfcc' }));
  const shadow = el('ellipse', { fill: `url(#${id}s)` });
  const ball = el('circle', { cx: 150, cy: 112, r: 50, fill: `url(#${id}g)` });
  const lamp = el('text', { 'font-size': 26, 'text-anchor': 'middle', 'dominant-baseline': 'central', text: '💡' });
  const lab = el('g', { class: 'st-labels' });
  svg.append(shadow, ball, lamp, lab);
  const set = (e) => { const b = svg.getBoundingClientRect(); const X = (e.clientX - b.left) / b.width * 300 - 150, Y = (e.clientY - b.top) / b.height * 220 - 112; ang = Math.round((Math.atan2(Y, X) * 180 / Math.PI + 360) % 360); as.input.value = ang; as.out.textContent = ang + '°'; draw(); };
  let dn = false;
  svg.addEventListener('pointerdown', (e) => { dn = true; svg.setPointerCapture(e.pointerId); set(e); });
  svg.addEventListener('pointermove', (e) => dn && set(e));
  svg.addEventListener('pointerup', () => (dn = false));
  const as = slider(T.gdeLampaUgol, 0, 359, 1, ang, (v) => v + '°', (v) => { ang = v; draw(); });
  const hs = slider(T.vysotaLampy, 10, 90, 1, hgt, (v) => v + '°', (v) => { hgt = v; draw(); });
  const tg = el('label', { class: 'st-check' }, el('input', { type: 'checkbox', checked: '', on: { change: (e) => { labels = e.target.checked; draw(); } } }), T.podpisi);
  const v = verdict();
  function draw() {
    const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), k = 1 - hgt / 110;
    lamp.setAttribute('x', 150 + dx * 105); lamp.setAttribute('y', clamp(112 + dy * 90, 14, 206));
    gr.setAttribute('cx', 50 + dx * 32 * k + '%'); gr.setAttribute('cy', 50 + dy * 32 * k + '%'); gr.setAttribute('fx', 50 + dx * 38 * k + '%'); gr.setAttribute('fy', 50 + dy * 38 * k + '%');
    const len = clamp(40 / Math.tan(hgt * Math.PI / 180), 10, 150), sx = -dx;
    shadow.setAttribute('cx', 150 + sx * len * .6); shadow.setAttribute('cy', 165); shadow.setAttribute('rx', 46 + len * .45); shadow.setAttribute('ry', 13);
    lab.replaceChildren();
    if (labels) {
      const L = (x, y, t) => lab.append(el('circle', { cx: x, cy: y, r: 3 }), el('text', { x: x + 6, y: y - 6, text: t }));
      L(150 + dx * 30 * (k + .2), 112 + dy * 30 * (k + .2), T.blik);
      L(150 - dx * 24 - dy * 16, 112 - dy * 24 + dx * 16, T.ten);
      L(150 - dx * 44 + dy * 16, 112 - dy * 44 - dx * 16, T.refleks);
      L(150 + sx * len * .6 + sx * 30, 168, T.padayuschayaTen);
    }
    const left = dx < -0.3, top = dy < -0.3;
    if (left && top) say(v, T.svetSlevaSverhu, 'good');
    else if (hgt < 25) say(v, T.lampaNizkoPadayuschaya, 'mid');
    else say(v, T.posmotriteKakBlik, '');
  }
  draw();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage' }, svg), el('div', { class: 'st-col' }, as.node, hs.node, tg, v));
}

// ---------- 4. Шкала размеров ----------
function type(p) {
  let base = p.base ?? 16, ratio = p.ratio ?? 1.25, text = p.text || T.letniyFestival;
  const prev = el('div', { class: 'st-type' });
  const bs = slider(T.osnovnoyTekst, 12, 22, 1, base, (v) => v + ' px', (v) => { base = v; draw(); });
  const rs = seg(T.mnozhitel, [[1.125, '1,125'], [1.2, '1,2'], [1.25, '1,25'], [1.333, '1,333'], [1.5, '1,5'], [1.618, '1,618']], ratio, (v) => { ratio = v; draw(); });
  const ti = el('input', { type: 'text', value: text, maxlength: 30, 'aria-label': T.tekstZagolovka, class: 'st-text', on: { input: (e) => { text = e.target.value || ' '; draw(); } } });
  const v = verdict();
  function draw() {
    const L = [[T.zagolovok, 4, 800], [T.podzagolovok, 2, 700], [T.osnovnoyTekst, 0, 400], [T.podpis, -1, 400]];
    prev.replaceChildren(...L.map(([n, k, w]) => {
      const px = Math.round(base * ratio ** k);
      const t = k === 4 ? text : k === 2 ? T.muzykaIgryI : k === 0 ? T.prihoditeVseySemey : T.dateLine;
      return el('div', { class: 'st-row' }, el('small', { text: `${n} · ${px} px` }), el('div', { style: `font-size:${Math.min(px, 64)}px;font-weight:${w};line-height:1.15`, text: t }));
    }));
    const h = base * ratio ** 4;
    if (h > 60) say(v, T.zagolovokOgromnyyShkala, 'mid');
    else if (ratio < 1.2) say(v, T.urovniPochtiOdinakovye, 'mid');
    else say(v, fill(T.typeGood, { n: (h / base).toFixed(1).replace('.', ',') }), 'good');
  }
  draw();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-col' }, ti, bs.node, rs, v), el('div', { class: 'st-stage st-paper' }, prev));
}

// ---------- 5. Зеркальная кисть ----------
function draw(p) {
  let mirror = p.mirror ?? 6, size = p.size ?? 6, color = p.color || '#7c4dff', reflect = true;
  const cv = el('canvas', { width: 640, height: 640, class: 'st-canvas st-draw', 'aria-label': T.holstDlyaRisovaniya });
  const ctx = cv.getContext('2d');
  const guides = el('canvas', { width: 640, height: 640, class: 'st-guides', 'aria-hidden': 'true' });
  const gx = guides.getContext('2d');
  function paintGuides() {
    gx.clearRect(0, 0, 640, 640); gx.strokeStyle = 'rgba(124,77,255,.18)'; gx.lineWidth = 2; gx.setLineDash([8, 10]);
    for (let i = 0; i < mirror; i++) { const a = i * Math.PI * 2 / mirror; gx.beginPath(); gx.moveTo(320, 320); gx.lineTo(320 + 400 * Math.cos(a - Math.PI / 2), 320 + 400 * Math.sin(a - Math.PI / 2)); gx.stroke(); }
  }
  let last = null;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 640 - 320, (e.clientY - b.top) / b.height * 640 - 320]; };
  function stroke(a, b) {
    ctx.strokeStyle = color; ctx.lineWidth = size * 2; ctx.lineCap = 'round';
    for (let i = 0; i < mirror; i++) {
      const t = i * Math.PI * 2 / mirror;
      for (const f of reflect && mirror > 1 ? [1, -1] : [1]) {
        ctx.save(); ctx.translate(320, 320); ctx.rotate(t); ctx.scale(f, 1);
        ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.restore();
      }
    }
  }
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); last = pos(e); stroke(last, last); e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!last) return; const q = pos(e); stroke(last, q); last = q; });
  ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => (last = null)));
  const cols = ['#7c4dff', '#ff5c8a', '#ffb020', '#22b07d', '#2f6fe4', '#16294d'];
  const pal = el('div', { class: 'st-colors', role: 'group', 'aria-label': T.tsvetKisti }, ...cols.map((c) => el('button', { type: 'button', style: `background:${c}`, 'aria-label': c, 'aria-pressed': String(c === color), on: { click: (e) => { color = c; pal.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } } })));
  const ms = seg(T.zerkal, [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [12, '12']], mirror, (v) => { mirror = v; paintGuides(); });
  const ss = slider(T.tolschina, 1, 20, 1, size, (v) => v, (v) => (size = v));
  const rf = el('label', { class: 'st-check' }, el('input', { type: 'checkbox', checked: '', on: { change: (e) => (reflect = e.target.checked) } }), T.otrazhenie);
  const clear = el('button', { type: 'button', class: 'st-btn', text: T.ochistit, on: { click: () => ctx.clearRect(0, 0, 640, 640) } });
  paintGuides();
  // стартовый узор, чтобы холст не был пустым
  [[[0, -40], [18, -90], [0, -140], [-18, -90], [0, -40]], [[0, -170], [0, -230]], [[40, -60], [70, -40]]].forEach((line, k) => {
    color = ['#ff5c8a', '#7c4dff', '#22b07d'][k];
    for (let j = 1; j < line.length; j++) stroke(line[j - 1], line[j]);
  });
  color = p.color || '#7c4dff';
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage st-board' }, guides, cv), el('div', { class: 'st-col' }, ms, ss.node, el('div', { class: 'st-field' }, el('span', { class: 'st-label', text: T.tsvet }), pal), rf, clear));
}

// ---------- 6. Частота кадров ----------
function fps(p) {
  let f = p.fps ?? 12, sec = p.seconds ?? 10, playing = true;
  const svg = el('svg', { viewBox: '0 0 300 170', class: 'st-canvas', role: 'img', 'aria-label': T.prygayuschiyMyach });
  svg.append(el('rect', { width: 300, height: 170, fill: '#1f2a44' }), el('rect', { y: 150, width: 300, height: 20, fill: '#2d3b5e' }));
  const ghosts = el('g'); const ball = el('circle', { r: 13, fill: '#ffc83d' });
  svg.append(ghosts, ball);
  const counter = el('text', { x: 10, y: 20, fill: '#9fb3da', 'font-size': 12 });
  svg.append(counter);
  const info = el('div', { class: 'st-facts' });
  const v = verdict();
  const fs = seg(T.kadrovVSekundu, [[2, '2'], [6, '6'], [12, '12'], [24, '24'], [30, '30'], [60, '60']], f, (n) => { f = n; facts(); });
  const ss = slider(T.dlinaVideo, 1, 60, 1, sec, (n) => n + T.s, (n) => { sec = n; facts(); });
  const pb = el('button', { type: 'button', class: 'st-btn', text: T.pauza, on: { click: () => { playing = !playing; pb.textContent = playing ? T.pauza : T.pusk; } } });
  const posAt = (t) => { const c = t % 2; const x = 20 + (t * 60) % 260; const y = 137 - 110 * (1 - (2 * (c % 1) - 1) ** 2); return [x, y]; };
  let t0 = performance.now(), shown = -1, frames = [], alive = true;
  cleanups.push(() => (alive = false));
  function tick(now) {
    if (!alive) return;
    if (playing) {
      const t = (now - t0) / 1000, fr = Math.floor(t * f);
      if (fr !== shown) {
        shown = fr; const [x, y] = posAt(fr / f); ball.setAttribute('cx', x); ball.setAttribute('cy', y);
        frames.push([x, y]); frames = frames.slice(-6);
        ghosts.replaceChildren(...frames.slice(0, -1).map(([gx, gy], i) => el('circle', { cx: gx, cy: gy, r: 13, fill: '#ffc83d', opacity: (i + 1) * .08 })));
        counter.textContent = fill(T.frameOf, { n: fr % (f * sec) + 1, total: f * sec });
      }
    } else t0 = now - shown / f * 1000;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function facts() {
    info.replaceChildren(el('div', {}, el('b', { text: (f * sec).toLocaleString('ru-RU') }), el('span', { text: T.kadrovVVideo })), el('div', {}, el('b', { text: Math.round(1000 / f) + T.ms }), el('span', { text: T.pokazyvaetsyaOdinKadr })));
    if (f <= 6) say(v, T.dvizhenieRyvkamiMozg, 'bad');
    else if (f === 12) say(v, T.takDvigayutsyaRisovannye, 'mid');
    else if (f === 24) say(v, T.fps24Cinema, 'good');
    else say(v, f === 60 ? T.ochenPlavnoKak : T.plavnoKakObychnoe, 'good');
  }
  facts();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage' }, svg), el('div', { class: 'st-col' }, fs, ss.node, info, v, pb));
}

// ---------- 7. Треугольник экспозиции ----------
function camera(p) {
  const AP = [1.8, 2.8, 4, 5.6, 8, 11, 16], SH = [15, 30, 60, 125, 250, 500, 1000], ISO = [100, 200, 400, 800, 1600, 3200, 6400];
  let a = AP.indexOf(p.aperture ?? 5.6), s = SH.indexOf(p.shutter ?? 125), i = ISO.indexOf(p.iso ?? 200);
  if (a < 0) a = 3; if (s < 0) s = 3; if (i < 0) i = 1;
  const id = 'st' + ++uid;
  const svg = el('svg', { viewBox: '0 0 300 190', class: 'st-canvas', role: 'img', 'aria-label': T.snimokBeguscheySobaki });
  const bgBlur = el('feGaussianBlur', { stdDeviation: 0 }), mvBlur = el('feGaussianBlur', { stdDeviation: '0 0' });
  const noiseF = el('filter', { id: id + 'n', x: 0, y: 0, width: '100%', height: '100%' }, el('feTurbulence', { type: 'fractalNoise', baseFrequency: .9, numOctaves: 2, seed: 3 }), el('feColorMatrix', { type: 'saturate', values: 0 }));
  svg.append(el('defs', {}, el('filter', { id: id + 'b', x: '-10%', y: '-10%', width: '120%', height: '120%' }, bgBlur), el('filter', { id: id + 'm', x: '-40%', y: '-10%', width: '180%', height: '120%' }, mvBlur), noiseF));
  const photo = el('g');
  const bg = el('g', { filter: `url(#${id}b)` }, el('rect', { width: 300, height: 190, fill: '#a9d8ff' }), el('rect', { y: 120, width: 300, height: 70, fill: '#8fce6f' }),
    ...[30, 85, 140, 210, 265].map((x, k) => el('g', {}, el('rect', { x: x - 4, y: 85 + k % 2 * 6, width: 8, height: 40, fill: '#7b5532' }), el('circle', { cx: x, cy: 78 + k % 2 * 6, r: 24, fill: k % 2 ? '#3aa655' : '#2f8f4a' }))),
    el('circle', { cx: 255, cy: 30, r: 14, fill: '#fff3b0' }));
  const dog = el('text', { x: 150, y: 152, 'font-size': 54, 'text-anchor': 'middle', filter: `url(#${id}m)`, text: '🐕', transform: 'scale(-1 1) translate(-300 0)' });
  const noise = el('rect', { width: 300, height: 190, filter: `url(#${id}n)`, opacity: 0, style: 'mix-blend-mode:overlay' });
  photo.append(bg, dog, noise); svg.append(photo);
  const meter = el('div', { class: 'st-meter' }, el('span', { text: '−3' }), el('div', { class: 'st-meter-bar' }, el('i')), el('span', { text: '+3' }));
  const v = verdict();
  const as = slider(T.diafragma, 0, 6, 1, a, (k) => 'f/' + String(AP[k]).replace('.', ','), (k) => { a = k; drawIt(); });
  const ss = slider(T.vyderzhka, 0, 6, 1, s, (k) => '1/' + SH[k], (k) => { s = k; drawIt(); });
  const is = slider('ISO', 0, 6, 1, i, (k) => ISO[k], (k) => { i = k; drawIt(); });
  function drawIt() {
    const ev = Math.log2((5.6 / AP[a]) ** 2) + Math.log2(125 / SH[s]) + Math.log2(ISO[i] / 200);
    photo.style.filter = `brightness(${clamp(2 ** (ev * .55), .15, 3.2)})`;
    bgBlur.setAttribute('stdDeviation', (16 / AP[a]) * .9 - .8);
    mvBlur.setAttribute('stdDeviation', `${clamp(260 / SH[s] - .3, 0, 16)} 0`);
    noise.setAttribute('opacity', clamp((Math.log2(ISO[i] / 100)) * .09, 0, .6));
    meter.querySelector('i').style.left = clamp(50 + ev / 3 * 50, 0, 100) + '%';
    const sharp = SH[s] >= 500, soft = AP[a] <= 2.8;
    if (ev > 1.2) say(v, T.peresvetSlishkomSvetlo, 'bad');
    else if (ev < -1.2) say(v, T.temnoOtkroyteDiafragmu, 'bad');
    else if (sharp && soft) say(v, T.zadanieVypolnenoSobaka, 'good');
    else if (!sharp) say(v, T.yarkostHoroshayaNo, 'mid');
    else say(v, T.sobakaChetkayaChtoby, 'mid');
  }
  drawIt();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage' }, svg, meter), el('div', { class: 'st-col' }, as.node, ss.node, is.node, v));
}

// ---------- 8. Контраст ----------
function lum(hex) {
  const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((x) => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4));
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
const ratioOf = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
function contrast(p) {
  let fg = p.fg || '#ffffff', bg = p.bg || '#4f8cff', size = p.size ?? 16;
  const card = el('div', { class: 'st-ui' });
  const big = el('div', { class: 'st-ratio' });
  const badges = el('div', { class: 'st-badges' });
  const fi = el('input', { type: 'color', value: fg, 'aria-label': T.tsvetTeksta, on: { input: (e) => { fg = e.target.value; drawIt(); } } });
  const bi = el('input', { type: 'color', value: bg, 'aria-label': T.tsvetFona, on: { input: (e) => { bg = e.target.value; drawIt(); } } });
  const zs = slider(T.razmerTeksta, 12, 32, 1, size, (n) => n + ' px', (n) => { size = n; drawIt(); });
  const swap = el('button', { type: 'button', class: 'st-btn', text: T.pomenyat, on: { click: () => { [fg, bg] = [bg, fg]; fi.value = fg; bi.value = bg; drawIt(); } } });
  const fix = el('button', { type: 'button', class: 'st-btn', text: T.podobratFon, on: { click: () => {
    const r = parseInt(bg.slice(1, 3), 16), g = parseInt(bg.slice(3, 5), 16), b = parseInt(bg.slice(5, 7), 16), need = size >= 24 ? 3 : 4.5;
    const dark = lum(fg) > .5;
    for (let k = 0; k <= 1.001; k += .02) {
      const m = (c) => Math.round(dark ? c * (1 - k) : c + (255 - c) * k).toString(16).padStart(2, '0');
      const cand = '#' + m(r) + m(g) + m(b);
      if (ratioOf(fg, cand) >= need) { bg = cand; bi.value = bg; break; }
    }
    drawIt();
  } } });
  function drawIt() {
    const r = ratioOf(fg, bg), large = size >= 24;
    card.style.background = bg; card.style.color = fg;
    card.replaceChildren(el('b', { style: `font-size:${size + 6}px`, text: T.zapisatsyaNaKurs }), el('span', { style: `font-size:${size}px`, text: T.pervoeZanyatieBesplatno }), el('em', { style: `font-size:${size}px;border-color:${fg}`, text: T.nachat }));
    big.replaceChildren(el('b', { text: r.toFixed(2).replace('.', ',') + ' : 1' }), el('span', { text: T.kontrast }));
    const ok = (n) => r >= n;
    const B = (t, pass) => el('span', { class: pass ? 'ok' : 'no', text: (pass ? '✓ ' : '✗ ') + t });
    badges.replaceChildren(B(large ? T.aaLarge : T.aaNormal, ok(large ? 3 : 4.5)), B('AAA', ok(large ? 4.5 : 7)));
  }
  drawIt();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-col' }, el('div', { class: 'st-stage st-paper' }, card), big, badges),
    el('div', { class: 'st-col' }, el('div', { class: 'st-pair' }, el('label', { class: 'st-colorpick' }, fi, T.tekst), el('label', { class: 'st-colorpick' }, bi, T.fon)), zs.node, el('div', { class: 'st-row-btns' }, swap, fix)));
}

// ---------- 9. 3D-модель ----------
const SHAPES = {
  cube: { name: T.kub, v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], f: [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [4, 5, 1, 0], [3, 2, 6, 7]] },
  pyramid: { name: T.piramida, v: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, -1.2, 0]], f: [[0, 1, 2, 3], [0, 4, 1], [1, 4, 2], [2, 4, 3], [3, 4, 0]] },
  prism: { name: T.prizma, v: [[-1, 1, -1], [1, 1, -1], [0, -.9, -1], [-1, 1, 1], [1, 1, 1], [0, -.9, 1]], f: [[0, 2, 1], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]] },
  octa: { name: T.oktaedr, v: [[1.3, 0, 0], [-1.3, 0, 0], [0, 1.3, 0], [0, -1.3, 0], [0, 0, 1.3], [0, 0, -1.3]], f: [[0, 4, 2], [4, 1, 2], [1, 5, 2], [5, 0, 2], [4, 0, 3], [1, 4, 3], [5, 1, 3], [0, 5, 3]] },
};
function cube(p) {
  let shape = SHAPES[p.shape] ? p.shape : 'cube', rx = p.rx ?? -20, ry = p.ry ?? 30, rz = 0, sc = 1;
  const svg = el('svg', { viewBox: '-150 -110 300 220', class: 'st-canvas st-grab', role: 'img', 'aria-label': T.model3d });
  const bgr = el('rect', { x: -150, y: -110, width: 300, height: 220, fill: '#141b2e' });
  const axes = el('g'); const faces = el('g'); svg.append(bgr, axes, faces);
  const facts = el('div', { class: 'st-facts' });
  const sx = slider(T.povorotX, -180, 180, 1, rx, (v) => v + '°', (v) => { rx = v; drawIt(); });
  const sy = slider(T.povorotY, -180, 180, 1, ry, (v) => v + '°', (v) => { ry = v; drawIt(); });
  const sz = slider(T.povorotZ, -180, 180, 1, rz, (v) => v + '°', (v) => { rz = v; drawIt(); });
  const ss = slider(T.masshtab, 50, 150, 5, 100, (v) => v + '%', (v) => { sc = v / 100; drawIt(); });
  const shp = seg(T.figura, Object.entries(SHAPES).map(([k, o]) => [k, o.name]), shape, (k) => { shape = k; drawIt(); });
  let drag = null;
  svg.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, rx, ry]; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => { if (!drag) return; ry = Math.round(((drag[3] + (e.clientX - drag[0]) * .7 + 540) % 360) - 180); rx = Math.round(clamp(drag[2] - (e.clientY - drag[1]) * .7, -180, 180)); sx.input.value = rx; sx.out.textContent = rx + '°'; sy.input.value = ry; sy.out.textContent = ry + '°'; drawIt(); });
  svg.addEventListener('pointerup', () => (drag = null));
  function rot([x, y, z]) {
    const A = rx * Math.PI / 180, B = ry * Math.PI / 180, C = rz * Math.PI / 180;
    [y, z] = [y * Math.cos(A) - z * Math.sin(A), y * Math.sin(A) + z * Math.cos(A)];
    [x, z] = [x * Math.cos(B) + z * Math.sin(B), -x * Math.sin(B) + z * Math.cos(B)];
    [x, y] = [x * Math.cos(C) - y * Math.sin(C), x * Math.sin(C) + y * Math.cos(C)];
    return [x, y, z];
  }
  const proj = ([x, y, z], k = 55 * sc) => { const d = 6 / (6 + z); return [x * k * d, y * k * d]; };
  function drawIt() {
    const S = SHAPES[shape], V = S.v.map(rot);
    axes.replaceChildren(...[[[2.2, 0, 0], '#ff6b6b', 'X'], [[0, -2.2, 0], '#51cf66', 'Y'], [[0, 0, 2.2], '#4dabf7', 'Z']].map(([v, c, t]) => {
      const [x, y] = proj(rot(v), 50); return el('g', {}, el('line', { x1: 0, y1: 0, x2: x, y2: y, stroke: c, 'stroke-width': 2, opacity: .85 }), el('text', { x: x * 1.1, y: y * 1.1, fill: c, 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', text: t }));
    }));
    const F = S.f.map((f) => {
      const P = f.map((k) => V[k]), [a, b, c] = P;
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], nl = Math.hypot(...n) || 1;
      if (n[2] > 0) n.forEach((x, k) => (n[k] = -x));
      return { P, z: P.reduce((s, q) => s + q[2], 0) / P.length, light: (n[0] * -.4 + n[1] * -.6 + n[2] * -.7) / nl };
    }).sort((m, n) => n.z - m.z);
    faces.replaceChildren(...F.map((f) => el('polygon', { points: f.P.map((q) => proj(q).join(',')).join(' '), fill: hsl(258, 70, clamp(38 + f.light * 30, 18, 75)), stroke: '#c9bbff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' })));
    faces.after(axes);
    const E = new Set(); S.f.forEach((f) => f.forEach((k, j) => { const m = f[(j + 1) % f.length]; E.add([k, m].sort().join('-')); }));
    facts.replaceChildren(...[[S.v.length, T.vershin], [E.size, T.reber], [S.f.length, T.graney]].map(([n, t]) => el('div', {}, el('b', { text: n }), el('span', { text: t }))));
  }
  drawIt();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage' }, svg, facts), el('div', { class: 'st-col' }, shp, sx.node, sy.node, sz.node, ss.node));
}

// ---------- 10. Перспектива ----------
function perspective(p) {
  let hz = p.horizon ?? 45, pts = p.points ?? 1;
  const W = 320, H = 220;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'st-canvas', role: 'img', 'aria-label': T.postroeniePerspektivy });
  const v = verdict();
  const hs = slider(T.gorizontSverhuVniz, 15, 85, 1, hz, (n) => n + '%', (n) => { hz = n; drawIt(); });
  const ps = seg(T.tochekShoda, [[1, T.odna], [2, T.dve]], pts, (n) => { pts = n; drawIt(); });
  const L = (a, b, attrs) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], ...attrs });
  const at = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  const meet = (p1, p2, p3, p4) => { const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0]; return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d]; };
  const guide = { stroke: '#ff5c8a', 'stroke-width': 1, 'stroke-dasharray': '4 4', opacity: .7 };
  const poly = (P, fill) => el('polygon', { points: P.map((q) => q.join(',')).join(' '), fill, stroke: '#16294d', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  function drawIt() {
    const y = H * hz / 100;
    const kids = [el('rect', { width: W, height: y, fill: '#cfe8ff' }), el('rect', { y, width: W, height: H - y, fill: '#e9e2cf' })];
    if (pts === 1) {
      const vp = [W / 2, y];
      kids.push(poly([[110, H], [210, H], at([210, H], vp, .97), at([110, H], vp, .97)], '#b9b3a3'));
      [[20, 120, 70, '#ffc83d'], [240, 300, 80, '#7cc4ff']].forEach(([x1, x2, top, c]) => {
        const bot = H - 18, yt = bot - top;
        const F = [[x1, yt], [x2, yt], [x2, bot], [x1, bot]], t = .28;
        const B = F.map((q) => at(q, vp, t));
        const side = x1 > W / 2 ? [F[0], B[0], B[3], F[3]] : [F[1], B[1], B[2], F[2]];
        const lid = yt > y ? [F[0], F[1], B[1], B[0]] : [F[3], F[2], B[2], B[3]];
        F.forEach((q) => kids.push(L(q, vp, guide)));
        kids.push(poly(side, c), poly(lid, c), poly(F, c));
      });
      kids.push(el('circle', { cx: vp[0], cy: vp[1], r: 5, fill: '#ff5c8a' }));
    } else {
      const v1 = [-10, y], v2 = [W + 10, y], top = [W / 2, 70], bot = [W / 2, 180];
      const t = .45, lt = at(top, v1, t), lb = at(bot, v1, t), rt = at(top, v2, t), rb = at(bot, v2, t);
      [top, bot, lt, lb, rt, rb].forEach((q) => { kids.push(L(q, v1, guide), L(q, v2, guide)); });
      kids.push(poly([top, lt, lb, bot], '#ffc83d'), poly([top, rt, rb, bot], '#ffdd7a'));
      const back = y < 70 ? meet(lb, v2, rb, v1) : meet(lt, v2, rt, v1);
      if (y < 70) kids.push(poly([bot, lb, back, rb], '#e0a800')); else if (y > 180) kids.push(poly([top, lt, back, rt], '#fff0b8'));
      kids.push(el('circle', { cx: 6, cy: y, r: 5, fill: '#ff5c8a' }), el('circle', { cx: W - 6, cy: y, r: 5, fill: '#ff5c8a' }));
    }
    kids.push(L([0, y], [W, y], { stroke: '#2f6fe4', 'stroke-width': 2 }), el('text', { x: 8, y: y - 6, fill: '#2f6fe4', 'font-size': 11, 'font-weight': 700, text: T.gorizont }));
    svg.replaceChildren(...kids);
    if (hz < 30) say(v, T.vysokiyGorizontSmotrim, 'mid');
    else if (hz > 70) say(v, T.nizkiyGorizontVzglyad, 'good');
    else say(v, T.gorizontNaUrovne, '');
  }
  drawIt();
  return el('div', { class: 'st-two' }, el('div', { class: 'st-stage' }, svg), el('div', { class: 'st-col' }, ps, hs.node, v));
}


// ---------- Конструктор: своя сцена в каждом уроке ----------
// Сцена описана данными: поля (ползунки, цвета, выбор, перетаскивание), фигуры с формулами
// в фигурных скобках, показатели и проверки. Формулы считает безопасный разбор без eval.
const parseExpr = (src) => parseStudioExpr(src).run;
const ATTR = { x: 'x', y: 'y', w: 'width', h: 'height', rx: 'rx', ry: 'ry', cx: 'cx', cy: 'cy', r: 'r', x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', points: 'points', d: 'd', fill: 'fill', stroke: 'stroke', sw: 'stroke-width', opacity: 'opacity', size: 'font-size', weight: 'font-weight', anchor: 'text-anchor', transform: 'transform', dash: 'stroke-dasharray', cap: 'stroke-linecap' };
const TYPES = ['rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path', 'text', 'ngon'];
function scene(cfg) {
  const v = {}, opts = {}, colorKeys = new Set();
  const tpl = (s) => {
    const parts = String(s).split(/(\{[^}]*\})/).map((x) => {
      if (!/^\{.*\}$/.test(x)) return () => x;
      const body = x.slice(1, -1).trim();
      if (body.startsWith('opt:')) { const k = body.slice(4); return () => opts[k][v[k]]; }
      if (colorKeys.has(body)) return () => v[body];
      const f = parseExpr(body);
      return () => { const n = f(v); return Number.isFinite(n) ? String(Math.round(n * 100) / 100) : '0'; };
    });
    return () => parts.map((f) => f()).join('');
  };
  const [W, H] = (cfg.size || '320x200').split('x').map(Number);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'st-canvas', role: 'img', 'aria-label': cfg.title });
  svg.append(el('rect', { width: W, height: H, fill: cfg.bg || '#fff' }));
  const ctrls = el('div', { class: 'st-col' });
  const rerender = [];
  (cfg.fields || []).forEach((f) => {
    v[f.key] = f.value;
    if (f.kind === 'color') {
      colorKeys.add(f.key);
      const inp = el('input', { type: 'color', value: f.value, 'aria-label': f.label, on: { input: (e) => { v[f.key] = e.target.value; update(); } } });
      ctrls.append(el('label', { class: 'st-colorpick' }, inp, f.label));
    } else if (f.kind === 'choice') {
      opts[f.key] = f.options; v[f.key] = f.value || 0;
      ctrls.append(seg(f.label, f.options.map((o, k) => [k, o]), v[f.key], (k) => { v[f.key] = k; update(); }));
    } else if (f.kind === 'toggle') {
      v[f.key] = f.value ? 1 : 0;
      ctrls.append(el('label', { class: 'st-check' }, el('input', { type: 'checkbox', checked: f.value ? '' : false, on: { change: (e) => { v[f.key] = e.target.checked ? 1 : 0; update(); } } }), ' ' + f.label));
    } else if (f.kind === 'range') {
      const sl = slider(f.label, f.min ?? 0, f.max ?? 100, f.step ?? 1, f.value, (n) => String(n).replace('.', ',') + (f.unit || ''), (n) => { v[f.key] = n; update(); });
      rerender.push(() => { sl.input.value = v[f.key]; sl.out.textContent = String(v[f.key]).replace('.', ',') + (f.unit || ''); });
      ctrls.append(sl.node);
    }
  });
  const fieldOf = Object.fromEntries((cfg.fields || []).map((f) => [f.key, f]));
  const items = (cfg.items || []).map((it) => {
    const tag = it.type === 'ngon' ? 'polygon' : it.type;
    const node = el(tag);
    const set = Object.entries(it.attrs || {}).filter(([k]) => ATTR[k]).map(([k, s]) => [ATTR[k], tpl(s)]);
    const vis = it.attrs && it.attrs.if ? parseExpr(it.attrs.if.replace(/^\{|\}$/g, '')) : null;
    const ng = it.type === 'ngon' ? ['cx', 'cy', 'r', 'n', 'rot'].map((k) => tpl(it.attrs[k] ?? (k === 'rot' ? '0' : '0'))) : null;
    const txt = it.text != null ? tpl(it.text) : null;
    if (it.type === 'text') node.setAttribute('dominant-baseline', 'central');
    if (it.drag) {
      node.style.cursor = 'grab';
      const [kx, ky] = it.drag;
      node.addEventListener('pointerdown', (e) => {
        e.preventDefault(); svg.setPointerCapture(e.pointerId);
        const mv = (ev) => { const b = svg.getBoundingClientRect(); const X = (ev.clientX - b.left) / b.width * W, Y = (ev.clientY - b.top) / b.height * H;
          if (kx && fieldOf[kx]) v[kx] = Math.round(clamp(X, fieldOf[kx].min ?? 0, fieldOf[kx].max ?? W));
          if (ky && fieldOf[ky]) v[ky] = Math.round(clamp(Y, fieldOf[ky].min ?? 0, fieldOf[ky].max ?? H)); update(); };
        const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); };
        svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up);
      });
    }
    svg.append(node);
    return () => {
      for (const [a, f] of set) { const val = f(); if (isSafeValue(val)) node.setAttribute(a, val); }
      if (ng) { const [cx, cy, r, n, rot] = ng.map((f) => +f()); const N = clamp(Math.round(n), 3, 64); node.setAttribute('points', Array.from({ length: N }, (_, k) => { const a = (rot - 90 + k * 360 / N) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ')); }
      if (txt) node.textContent = txt();
      node.style.display = vis && !vis(v) ? 'none' : '';
    };
  });
  const showBox = el('ul', { class: 'st-show' });
  const shows = (cfg.show || []).map((s) => ({ ...s, f: parseExpr(s.expr) }));
  const checks = (cfg.checks || []).map((c) => ({ ...c, f: parseExpr(c.expr) }));
  const verd = verdict();
  function fmt(n, f) { if (!Number.isFinite(n)) return '—'; const r = (x, d) => x.toLocaleString('ru-RU', { maximumFractionDigits: d }); return f === 'percent' ? r(n, 1) + '%' : f === 'decimal' ? r(n, 2) : f === 'px' ? r(Math.round(n), 0) + ' px' : f === 's' ? r(n, 1) + T.s : f === 'deg' ? r(Math.round(n), 0) + '°' : r(Math.round(n), 0); }
  function update() {
    try {
      items.forEach((f) => f()); rerender.forEach((f) => f());
      showBox.replaceChildren(...shows.map((s) => el('li', {}, el('span', { text: s.label }), el('b', { text: fmt(s.f(v), s.format) }))));
      const hit = checks.find((c) => c.f(v));
      if (hit) say(verd, hit.text, hit.tone); else say(verd, cfg.idle || '', '');
    } catch (e) { say(verd, T.oshibkaVStsene + e.message, 'bad'); }
  }
  update();
  const left = el('div', { class: 'st-col' }, el('div', { class: 'st-stage' }, svg));
  if (shows.length) left.append(showBox);
  ctrls.append(verd);
  return el('div', { class: 'st-two' }, left, ctrls);
}

// ---------- Холст, похожий на Paint ----------
const PAINT_TOOLS = { pencil: ['✏️', T.karandash], brush: ['🖌️', T.kist], eraser: ['🧽', T.lastik], fill: ['🪣', T.zalivka], line: ['📏', T.liniya], rect: ['▭', T.pryamougolnik], ellipse: ['◯', T.oval], picker: ['💧', T.pipetka] };
const PAINT_COLORS = ['#000000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#ffffff', '#c3c3c3', '#b97a57', '#ffaec9', '#ffc90e', '#efe4b0', '#b5e61d', '#99d9ea', '#7092be', '#c8bfe7'];
function guideLayer(g, kind, W, H) {
  g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(124,77,255,.35)'; g.lineWidth = 2; g.setLineDash([10, 10]);
  const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  if (kind === 'grid') { g.setLineDash([]); g.strokeStyle = 'rgba(124,77,255,.12)'; g.lineWidth = 1; for (let x = 0; x <= W; x += 40) line(x, 0, x, H); for (let y = 0; y <= H; y += 40) line(0, y, W, y); }
  if (kind === 'thirds') { [1, 2].forEach((k) => { line(W * k / 3, 0, W * k / 3, H); line(0, H * k / 3, W, H * k / 3); }); }
  if (kind === 'face') { g.beginPath(); g.ellipse(W / 2, H / 2, H * .3, H * .42, 0, 0, Math.PI * 2); g.stroke(); line(W / 2 - H * .34, H / 2, W / 2 + H * .34, H / 2); line(W / 2, H * .06, W / 2, H * .94); line(W / 2 - H * .2, H * .71, W / 2 + H * .2, H * .71); }
  if (kind === 'perspective') { const vx = W / 2, vy = H * .42; line(0, vy, W, vy); for (let k = -4; k <= 4; k++) line(vx, vy, vx + k * W / 4, H); }
  if (kind === 'sphere') { g.beginPath(); g.arc(W / 2, H * .45, H * .3, 0, Math.PI * 2); g.stroke(); line(W * .2, H * .82, W * .8, H * .82); }
  g.setLineDash([]);
}
function paint(p) {
  const W = 800, H = 500;
  const tools = (p.tools || 'pencil,brush,eraser,fill,line,rect,ellipse,picker').split(',').map((x) => x.trim()).filter((x) => PAINT_TOOLS[x]);
  let tool = tools[0], color = p.color || '#000000', size = p.thick ?? 4, mirror = p.mirror ?? 1, filled = false;
  const wrap = el('div', { class: 'st-paint' });
  const mk = () => el('canvas', { width: W, height: H });
  const guide = mk(), art = mk(), over = mk();
  guide.className = 'pt-guide'; art.className = 'pt-art'; over.className = 'pt-over';
  const gx = guide.getContext('2d'), ax = art.getContext('2d', { willReadFrequently: true }), ox = over.getContext('2d');
  ax.fillStyle = '#ffffff'; ax.fillRect(0, 0, W, H);
  let gkind = p.guide || 'none';
  guideLayer(gx, gkind, W, H);
  const board = el('div', { class: 'pt-board' }, art, guide, over);
  // история для отмены
  const undo = [], redo = [];
  const snap = () => { undo.push(ax.getImageData(0, 0, W, H)); if (undo.length > 25) undo.shift(); redo.length = 0; syncBtns(); };
  const pos = (e) => { const b = over.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
  // симметрия: повторяем каждое действие для всех копий вокруг центра
  function each(ctx, fn) {
    for (let i = 0; i < mirror; i++) for (const f of mirror > 1 ? [1, -1] : [1]) {
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(i * Math.PI * 2 / mirror); ctx.scale(f, 1); ctx.translate(-W / 2, -H / 2); fn(); ctx.restore();
      if (mirror === 1) break;
    }
  }
  function styleOf(ctx) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color; ctx.fillStyle = color; ctx.lineWidth = tool === 'pencil' ? Math.max(1, size / 2) : tool === 'eraser' ? size * 3 : size; ctx.globalAlpha = tool === 'brush' ? .55 : 1; ctx.shadowBlur = tool === 'brush' ? size : 0; ctx.shadowColor = color; }
  function shape(ctx, a, b) {
    styleOf(ctx); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    each(ctx, () => {
      ctx.beginPath();
      if (tool === 'line') { ctx.moveTo(...a); ctx.lineTo(...b); }
      else if (tool === 'rect') ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      else ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2);
      if (filled && tool !== 'line') ctx.fill(); ctx.stroke();
    });
  }
  function flood(x, y) {
    x = Math.floor(x); y = Math.floor(y);
    const img = ax.getImageData(0, 0, W, H), d = img.data, i0 = (y * W + x) * 4, T = [d[i0], d[i0 + 1], d[i0 + 2]];
    const c = color.match(/\w\w/g).map((h) => parseInt(h, 16));
    if (Math.abs(T[0] - c[0]) + Math.abs(T[1] - c[1]) + Math.abs(T[2] - c[2]) < 6) return;
    const same = (i) => Math.abs(d[i] - T[0]) + Math.abs(d[i + 1] - T[1]) + Math.abs(d[i + 2] - T[2]) < 90;
    const st = [[x, y]];
    while (st.length) {
      let [cx, cy] = st.pop(); let i = (cy * W + cx) * 4;
      while (cx >= 0 && same(i)) { cx--; i -= 4; }
      cx++; i += 4; let up = false, dn = false;
      while (cx < W && same(i)) {
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        if (cy > 0) { const u = i - W * 4; if (same(u)) { if (!up) { st.push([cx, cy - 1]); up = true; } } else up = false; }
        if (cy < H - 1) { const w = i + W * 4; if (same(w)) { if (!dn) { st.push([cx, cy + 1]); dn = true; } } else dn = false; }
        cx++; i += 4;
      }
    }
    ax.putImageData(img, 0, 0);
  }
  let start = null, last = null;
  over.addEventListener('pointerdown', (e) => {
    e.preventDefault(); over.setPointerCapture(e.pointerId); const q = pos(e);
    if (tool === 'picker') { const d = ax.getImageData(Math.floor(q[0]), Math.floor(q[1]), 1, 1).data; setColor('#' + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, '0')).join('')); return; }
    snap();
    if (tool === 'fill') { flood(...q); return; }
    start = last = q;
    if (['pencil', 'brush', 'eraser'].includes(tool)) { styleOf(ax); each(ax, () => { ax.beginPath(); ax.moveTo(...q); ax.lineTo(q[0] + .1, q[1]); ax.stroke(); }); }
  });
  over.addEventListener('pointermove', (e) => {
    if (!start) return; const q = pos(e);
    if (['pencil', 'brush', 'eraser'].includes(tool)) { styleOf(ax); each(ax, () => { ax.beginPath(); ax.moveTo(...last); ax.lineTo(...q); ax.stroke(); }); last = q; }
    else { ox.clearRect(0, 0, W, H); shape(ox, start, q); last = q; }
  });
  const end = () => { if (!start) return; if (['line', 'rect', 'ellipse'].includes(tool)) { ox.clearRect(0, 0, W, H); shape(ax, start, last); } start = null; ax.globalAlpha = 1; ax.shadowBlur = 0; };
  over.addEventListener('pointerup', end); over.addEventListener('pointercancel', end);
  // панель инструментов
  const tb = el('div', { class: 'pt-tools', role: 'toolbar', 'aria-label': T.instrumenty });
  const tbtn = tools.map((k) => el('button', { type: 'button', title: PAINT_TOOLS[k][1], 'aria-label': PAINT_TOOLS[k][1], 'aria-pressed': String(k === tool), on: { click: () => { tool = k; tbtn.forEach((b, j) => b.setAttribute('aria-pressed', String(tools[j] === k))); over.style.cursor = k === 'fill' || k === 'picker' ? 'copy' : 'crosshair'; } } }, el('span', { text: PAINT_TOOLS[k][0] }), el('small', { text: PAINT_TOOLS[k][1] })));
  tb.append(...tbtn);
  const cur = el('i', { class: 'pt-cur' });
  const colorIn = el('input', { type: 'color', value: color, 'aria-label': T.svoyTsvet, on: { input: (e) => setColor(e.target.value) } });
  function setColor(c) { color = c; cur.style.background = c; colorIn.value = c; }
  setColor(color);
  const pal = el('div', { class: 'pt-pal', role: 'group', 'aria-label': T.palitra }, ...PAINT_COLORS.map((c) => el('button', { type: 'button', style: `background:${c}`, 'aria-label': c, on: { click: () => setColor(c) } })));
  const undoB = el('button', { type: 'button', class: 'st-btn', text: '↶', title: T.otmenitCtrlZ, 'aria-label': T.otmenit, on: { click: () => { if (!undo.length) return; redo.push(ax.getImageData(0, 0, W, H)); ax.putImageData(undo.pop(), 0, 0); syncBtns(); } } });
  const redoB = el('button', { type: 'button', class: 'st-btn', text: '↷', title: T.vernutCtrlY, 'aria-label': T.vernut, on: { click: () => { if (!redo.length) return; undo.push(ax.getImageData(0, 0, W, H)); ax.putImageData(redo.pop(), 0, 0); syncBtns(); } } });
  function syncBtns() { undoB.disabled = !undo.length; redoB.disabled = !redo.length; }
  syncBtns();
  wrap.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undoB.click(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redoB.click(); } });
  const clearB = el('button', { type: 'button', class: 'st-btn', text: T.ochistit2, on: { click: () => { snap(); ax.globalAlpha = 1; ax.fillStyle = '#fff'; ax.fillRect(0, 0, W, H); } } });
  const saveB = el('button', { type: 'button', class: 'st-btn', text: T.sohranit, on: { click: () => { const c = mk(), x = c.getContext('2d'); x.drawImage(art, 0, 0); const a = document.createElement('a'); a.download = 'risunok-klevio.png'; a.href = c.toDataURL('image/png'); a.click(); } } });
  const sz = slider(T.tolschina, 1, 40, 1, size, (n) => n + ' px', (n) => (size = n));
  const mir = el('select', { 'aria-label': T.simmetriya, on: { change: (e) => (mirror = +e.target.value) } }, ...[[1, T.vykl], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [12, '12']].map(([n, t]) => el('option', { value: n, selected: n === mirror ? '' : false, text: t })));
  const gsel = el('select', { 'aria-label': T.podskazka, on: { change: (e) => { gkind = e.target.value; guideLayer(gx, gkind, W, H); } } }, ...[['none', T.net], ['grid', T.kletka], ['thirds', T.setkaTretey], ['face', T.litso], ['perspective', T.perspektiva], ['sphere', T.shar]].map(([n, t]) => el('option', { value: n, selected: n === gkind ? '' : false, text: t })));
  const fillChk = el('label', { class: 'st-check' }, el('input', { type: 'checkbox', on: { change: (e) => (filled = e.target.checked) } }), T.zalivatFigury);
  const top = el('div', { class: 'pt-bar' }, tb, el('div', { class: 'pt-colors' }, cur, pal, el('label', { class: 'pt-own', title: T.svoyTsvet }, colorIn)));
  const opts = el('div', { class: 'pt-opts' }, sz.node, el('label', { class: 'pt-sel' }, T.simmetriya, mir), el('label', { class: 'pt-sel' }, T.podskazka, gsel), tools.some((t) => t === 'rect' || t === 'ellipse') ? fillChk : null, el('div', { class: 'st-row-btns' }, undoB, redoB, clearB, saveB));
  wrap.tabIndex = -1;
  wrap.append(top, board, opts);
  // стартовый рисунок урока, если задан (например, контур для раскраски)
  if (p.start === 'flower') { snap(); ax.lineWidth = 4; ax.strokeStyle = '#000'; for (let k = 0; k < 6; k++) { ax.beginPath(); const a = k * Math.PI / 3; ax.ellipse(400 + 60 * Math.cos(a), 230 + 60 * Math.sin(a), 45, 28, a, 0, Math.PI * 2); ax.stroke(); } ax.beginPath(); ax.arc(400, 230, 30, 0, Math.PI * 2); ax.stroke(); ax.beginPath(); ax.moveTo(400, 320); ax.lineTo(400, 470); ax.stroke(); undo.length = 0; syncBtns(); }
  return wrap;
}

const KINDS = { palette, thirds, light, type, draw, fps, camera, contrast, cube, perspective, scene, paint };
export function mountStudio(host, cfg) {
  cleanups = [];
  const make = KINDS[cfg.kind];
  const box = el('div', { class: 'st' }, el('h3', { text: cfg.title }));
  if (cfg.task) box.append(el('p', { class: 'st-task' }, el('b', { text: T.zadanie }), cfg.task));
  box.append(make ? make(cfg.kind === 'scene' ? cfg : cfg.params || {}) : el('p', { text: T.instrumentNeNayden }));
  if (cfg.note) box.append(el('p', { class: 'st-note', text: cfg.note }));
  host.replaceChildren(box);
  const stop = cleanups;
  return () => {
    stop.forEach((fn) => fn());
    host.replaceChildren();
  };
}
