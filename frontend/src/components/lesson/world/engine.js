// Живые блоки уроков «Знания о мире»: глобус, путешествие, планетарий, гроза, долгота дня
// и проверка на глобусе. Рисуют на <canvas> без React: компоненты вызывают mount… и
// получают функцию, которая всё убирает
import { geoCentroid, geoContains, geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import PHOTOS from './photos.json';

const C = {
  blue: '#1668e3', ink: '#16294d', sun: '#ffc83d', soft: '#5b6b8c', red: '#e0453a', green: '#2fae5e',
  ocean1: '#5aa9e6', ocean2: '#1f5fa8', land: '#a8dca0',
};
const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const range = (a, b, s = 1) => { const r = []; for (let x = a; x < b; x += s) r.push(x); return r; };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const photoUrl = (key) => `/world/photos/${key}.jpg`;
export function credit(key) {
  const p = PHOTOS[key];
  if (!p) return '';
  const href = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file.replace(/ /g, '_'))}`;
  return `<a href="${href}" target="_blank" rel="noopener noreferrer">${esc(p.author)}</a>, ${esc(p.license)}`;
}

// Карта мира грузится один раз на все уроки
let worldPromise = null;
function loadWorld() {
  if (!worldPromise) {
    worldPromise = fetch('/world/countries-110m.json')
      .then((r) => r.json())
      .then((topo) => ({
        countries: feature(topo, topo.objects.countries).features,
        borders: mesh(topo, topo.objects.countries, (a, b) => a !== b),
        land: feature(topo, topo.objects.land),
      }));
  }
  return worldPromise;
}

function canvasIn(host, ratio, max) {
  const cv = el('canvas', 'kwCanvas');
  host.append(cv);
  const ctx = cv.getContext('2d');
  const size = () => {
    const w = host.clientWidth || 600;
    const h = Math.min(max, Math.round(w * ratio));
    const d = window.devicePixelRatio || 1;
    cv.width = w * d; cv.height = h * d; cv.style.height = `${h}px`;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { w, h };
  };
  return { cv, ctx, size };
}

// Общий таймер кадров: останавливается, когда блок убран со страницы
function loop(fn) {
  let id = 0, alive = true;
  const step = (t) => { if (!alive) return; fn(t); id = requestAnimationFrame(step); };
  id = requestAnimationFrame(step);
  return () => { alive = false; cancelAnimationFrame(id); };
}

// ── Глобус ─────────────────────────────────────────────────────────
export function mountGlobe(host, cfg, t, opt = {}) {
  const box = el('div', 'kwGlobe');
  host.append(box);
  const stage = el('div', 'kwStage');
  box.append(stage);
  const { cv, ctx, size } = canvasIn(stage, opt.ratio || 0.62, opt.max || 480);
  const zoomBox = el('div', 'kwZoom', `<button type="button" aria-label="${esc(t.zoomIn)}">+</button><button type="button" aria-label="${esc(t.zoomOut)}">−</button>`);
  stage.append(zoomBox);
  const card = el('div', 'kwCard', `<b>${esc(t.globeHint)}</b><span>${esc(t.globeHint2)}</span>`);
  if (!opt.noCard) stage.append(card);
  const proj = geoOrthographic().clipAngle(90).precision(0.4);
  const path = geoPath(proj, ctx);
  const grat = geoGraticule10();
  const start = cfg.start || [0, 20];
  let rot = [-start[0], -start[1], 0];
  let zoom = cfg.zoom || 1;
  let W = 0, H = 0, base = 1, idle = !reduce() && !opt.still, picked = null, mark = null, world = null;
  const hi = new Set(cfg.highlight || []), soft = new Set(cfg.soft || []);
  const places = cfg.places || [];

  const visible = (lon, lat) => geoDistance([lon, lat], [-rot[0], -rot[1]]) < Math.PI / 2 - 0.02;
  function label(lon, lat, text, color, line) {
    if (!visible(lon, lat)) return;
    const [x, y] = proj([lon, lat]);
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineJoin = 'round';
    const tx = x + (line ? 6 : 10), ty = y + (line ? -6 : 4);
    ctx.strokeText(text, tx, ty); ctx.fillStyle = color; ctx.fillText(text, tx, ty);
  }
  function draw() {
    if (!world || !W) return;
    proj.scale(base * zoom).translate([W / 2, H / 2]).rotate(rot);
    ctx.clearRect(0, 0, W, H);
    const r = base * zoom;
    const g = ctx.createRadialGradient(W / 2 - r * 0.35, H / 2 - r * 0.4, r * 0.1, W / 2, H / 2, r);
    g.addColorStop(0, C.ocean1); g.addColorStop(1, C.ocean2);
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); path(grat); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 0.7; ctx.stroke();
    ctx.beginPath(); path(world.land); ctx.fillStyle = C.land; ctx.fill();
    for (const f of world.countries) {
      const mk = mark && mark.find((m) => m.id === f.id);
      if (!(hi.has(f.id) || soft.has(f.id) || mk)) continue;
      ctx.beginPath(); path(f);
      ctx.fillStyle = mk ? (mk.ok ? C.green : C.red) : hi.has(f.id) ? C.sun : '#d8eecb';
      ctx.fill();
    }
    ctx.beginPath(); path(world.borders); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.stroke();
    if (cfg.grid) {
      ctx.setLineDash([6, 5]); ctx.lineWidth = 2.2;
      ctx.beginPath(); path({ type: 'LineString', coordinates: range(-180, 181, 5).map((x) => [x, 0]) }); ctx.strokeStyle = C.red; ctx.stroke();
      ctx.beginPath(); path({ type: 'LineString', coordinates: range(-90, 91, 5).map((y) => [0, y]) }); ctx.strokeStyle = C.sun; ctx.stroke();
      ctx.setLineDash([]);
      label(0, 0, t.equator, C.red, true);
      label(0, 30, t.greenwich, '#b8860b', true);
    }
    if (cfg.route) {
      ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.strokeStyle = '#c0301a';
      ctx.beginPath(); path({ type: 'LineString', coordinates: cfg.route }); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = 'rgba(22,41,77,.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    for (const p of places) {
      if (!visible(p.lon, p.lat)) continue;
      const [x, y] = proj([p.lon, p.lat]);
      const on = picked === p;
      if (cfg.marker === 'mountain') {
        ctx.beginPath(); ctx.moveTo(x, y - (on ? 13 : 10)); ctx.lineTo(x - (on ? 9 : 7), y + 5); ctx.lineTo(x + (on ? 9 : 7), y + 5); ctx.closePath();
        ctx.fillStyle = on ? C.sun : '#fff'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, y, on ? 8 : 6, 0, 7);
        ctx.fillStyle = on ? C.sun : C.blue; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke();
      }
      if (zoom >= 1.6 || on || places.length <= 6) label(p.lon, p.lat, p.name, C.ink);
    }
  }
  function resize() { ({ w: W, h: H } = size()); base = Math.min(W, H) / 2 - 8; draw(); }

  let anim = null;
  function flyTo(lon, lat, z) {
    idle = false;
    const from = rot.slice(), to = [-lon, -lat, 0], z0 = zoom, z1 = z || zoom;
    if (reduce()) { rot = to; zoom = z1; draw(); return; }
    const t0 = performance.now();
    anim?.();
    anim = loop((now) => {
      const k = Math.min(1, (now - t0) / 1100), e = ease(k);
      rot = lerp(from, to, e); zoom = z0 + (z1 - z0) * e; draw();
      if (k >= 1) { anim(); anim = null; }
    });
  }
  function show(p) {
    picked = p;
    const flag = p.flag ? `<img src="/flags/${p.flag}.svg" alt="">` : '';
    const ph = p.photo ? `<img class="kwPhoto" src="${photoUrl(p.photo)}" alt=""><span class="kwCr">${esc(t.photo)}: ${credit(p.photo)}</span>` : '';
    card.innerHTML = `${ph}${flag}<b>${esc(p.name)}</b><span>${esc(p.fact)}</span>`;
    flyTo(p.lon, p.lat, Math.max(zoom, cfg.zoom || 1));
    chips?.querySelectorAll('button').forEach((b) => b.toggleAttribute('aria-pressed', b.dataset.n === p.name));
  }

  let down = null, moved = false;
  const onDown = (e) => { down = [e.clientX, e.clientY, rot.slice()]; moved = false; idle = false; cv.setPointerCapture(e.pointerId); };
  const onMove = (e) => {
    if (!down) return;
    const dx = e.clientX - down[0], dy = e.clientY - down[1];
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    const k = 90 / (base * zoom);
    rot = [down[2][0] + dx * k, Math.max(-85, Math.min(85, down[2][1] - dy * k)), 0];
    draw();
  };
  const onUp = (e) => {
    const was = down; down = null;
    if (!was || moved || !world) return;
    const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    for (const p of places) {
      if (!visible(p.lon, p.lat)) continue;
      const [px, py] = proj([p.lon, p.lat]);
      if (Math.hypot(px - x, py - y) < 16) { if (opt.onPlace) opt.onPlace(p); else show(p); return; }
    }
    const ll = proj.invert([x, y]);
    if (!ll || geoDistance(ll, [-rot[0], -rot[1]]) > Math.PI / 2) return;
    const f = world.countries.find((c) => geoContains(c, ll));
    if (opt.onCountry) opt.onCountry(f, api);
  };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  zoomBox.children[0].onclick = () => { idle = false; zoom = Math.min(5, zoom * 1.4); draw(); };
  zoomBox.children[1].onclick = () => { idle = false; zoom = Math.max(0.8, zoom / 1.4); draw(); };

  let chips = null;
  if (!opt.noChips && places.length) {
    chips = el('div', 'kwChips');
    for (const p of places) { const b = el('button', null, esc(p.name)); b.type = 'button'; b.dataset.n = p.name; b.onclick = () => show(p); chips.append(b); }
    box.append(chips);
  }

  const api = {
    flyTo,
    focus(p, z) { picked = p; flyTo(p.lon, p.lat, z || zoom); },
    setMark(m) { mark = m; draw(); },
    centroid(id) { const f = world?.countries.find((c) => c.id === id); return f ? geoCentroid(f) : null; },
    stage,
    box,
  };
  let last = performance.now();
  const stopSpin = loop((now) => { if (idle && cv.offsetParent) { rot = [rot[0] + (now - last) * 0.006, rot[1], 0]; draw(); } last = now; });
  const ro = new ResizeObserver(() => resize());
  loadWorld().then((w) => { world = w; resize(); ro.observe(stage); });
  api.destroy = () => { stopSpin(); anim?.(); ro.disconnect(); box.remove(); };
  return api;
}

// ── Путешествие: остановки по очереди, как тур в Google Earth ─────
export function mountTour(host, cfg, t) {
  const stops = cfg.places;
  let i = 0, auto = null;
  const g = mountGlobe(host, cfg, t, { noChips: true, noCard: true, still: true, ratio: 0.6, max: 520, onPlace: (p) => go(stops.indexOf(p)) });
  const panel = el('div', 'kwTour');
  g.stage.append(panel);
  const nav = el('div', 'kwTourNav');
  const dots = el('div', 'kwDots');
  stops.forEach((p, k) => { const d = el('button'); d.type = 'button'; d.setAttribute('aria-label', `${k + 1}: ${p.name}`); d.onclick = () => go(k); dots.append(d); });
  const play = el('button', 'kwMain', `▶ ${esc(t.autoTour)}`); play.type = 'button';
  const stop = () => { clearInterval(auto); auto = null; play.innerHTML = `▶ ${esc(t.autoTour)}`; };
  play.onclick = () => { if (auto) stop(); else { auto = setInterval(() => go((i + 1) % stops.length), 6000); play.innerHTML = `⏸ ${esc(t.stop)}`; } };
  nav.append(play, dots);
  g.box.append(nav);
  function go(k) {
    if (k < 0 || k >= stops.length) return;
    i = k; const p = stops[i];
    const flag = p.flag ? `<img src="/flags/${p.flag}.svg" alt="">` : '';
    const ph = p.photo ? `<img class="kwTourImg" src="${photoUrl(p.photo)}" alt=""><span class="kwCr">${esc(t.photo)}: ${credit(p.photo)}</span>` : '';
    panel.innerHTML = `${ph}<small>${esc(t.stopOf.replace('{n}', i + 1).replace('{total}', stops.length))}</small><div class="kwTourTitle">${flag}<b>${esc(p.name)}</b></div><p>${esc(p.fact)}</p><div class="kwTourButtons"><button type="button"${i === 0 ? ' disabled' : ''}>◀ ${esc(t.back)}</button><button type="button" class="kwNext">${esc(i + 1 < stops.length ? t.next : t.again)} ${i + 1 < stops.length ? '▶' : '↺'}</button></div>`;
    const [back, next] = panel.querySelectorAll('button');
    back.onclick = () => { stop(); go(i - 1); };
    next.onclick = () => { stop(); go(i + 1 < stops.length ? i + 1 : 0); };
    dots.querySelectorAll('button').forEach((d, k2) => d.toggleAttribute('aria-current', k2 === i));
    g.focus(p, cfg.tourZoom || Math.max(cfg.zoom || 1, 1.6));
  }
  const timer = setTimeout(() => go(0), 400);
  return () => { clearTimeout(timer); stop(); g.destroy(); };
}

// ── Проверь себя на глобусе: нажать на нужную страну ──────────────
export function mountMapQuiz(host, cfg, t) {
  const box = el('div', 'kwQuiz');
  host.append(box);
  let i = 0, score = 0, g = null;
  const qs = shuffle(cfg.mapQuiz);
  function render() {
    g?.destroy(); g = null;
    box.innerHTML = '';
    if (i >= qs.length) {
      box.innerHTML = `<p class="kwBig">${score} / ${qs.length}</p><button type="button" class="kwMain">${esc(t.again)}</button>`;
      box.querySelector('button').onclick = () => { i = 0; score = 0; render(); };
      return;
    }
    const q = qs[i];
    box.append(el('p', 'kwQ', esc(t.findCountry.replace('{name}', q.name))));
    const holder = el('div');
    const fb = el('div', 'kwFeedback');
    const next = el('button', 'kwMain', esc(t.next)); next.type = 'button'; next.hidden = true;
    next.onclick = () => { i++; render(); };
    box.append(holder, fb, next);
    let done = false;
    g = mountGlobe(holder, { start: cfg.start, zoom: Math.max(1, (cfg.zoom || 1) * 0.8) }, t, {
      noChips: true, noCard: true, still: true, ratio: 0.55, max: 380,
      onCountry(f, api) {
        if (done || !f) return;
        done = true;
        const ok = f.id === q.id;
        if (ok) score++;
        api.setMark(ok ? [{ id: q.id, ok: true }] : [{ id: f.id, ok: false }, { id: q.id, ok: true }]);
        if (!ok) { const c = api.centroid(q.id); if (c) api.flyTo(c[0], c[1]); }
        fb.innerHTML = ok ? `<b class="kwOk">${esc(t.right)}</b>` : `<b class="kwNo">${esc(t.wrong)}</b> ${esc(t.shownGreen)}`;
        next.hidden = false;
      },
    });
  }
  render();
  return () => { g?.destroy(); box.remove(); };
}

// ── Планетарий с фото NASA ─────────────────────────────────────────
const PLANETS = [
  ['mercury', 0.24, 3, '#a7a7a7'], ['venus', 0.62, 5, '#e8c46b'], ['earth', 1, 5.2, '#3b8ee8'], ['mars', 1.88, 4, '#d4553a'],
  ['jupiter', 11.86, 12, '#d8a46b'], ['saturn', 29.46, 10, '#e6cf8b'], ['uranus', 84, 7.5, '#8fd8e0'], ['neptune', 164.8, 7.3, '#4b6fe0'],
];
export function mountPlanets(host, cfg, t) {
  const names = cfg.planets.map((p) => p.name);
  const facts = cfg.planets.map((p) => p.fact);
  const imgs = Object.fromEntries([...PLANETS.map((p) => p[0]), 'sun'].map((k) => { const im = new Image(); im.src = photoUrl(k); return [k, im]; }));
  const ready = (im) => im.complete && im.naturalWidth;
  const box = el('div', 'kwGlobe');
  host.append(box);
  const stage = el('div', 'kwStage kwSpace');
  box.append(stage);
  const { cv, ctx, size } = canvasIn(stage, 0.58, 460);
  const card = el('div', 'kwCard', `<b>${esc(t.tapPlanet)}</b><span>${esc(t.secondMonth)}</span>`);
  stage.append(card);
  const ctrl = el('div', 'kwChips');
  const pause = el('button', null, `⏸ ${esc(t.pause)}`); pause.type = 'button';
  ctrl.append(pause);
  PLANETS.forEach((p, k) => { const b = el('button', null, esc(names[k])); b.type = 'button'; b.onclick = () => pick(k); ctrl.append(b); });
  box.append(ctrl);
  let W = 0, H = 0, tt = 0, run = !reduce(), sel = -1, last = performance.now();
  const stars = range(0, 120).map(() => [Math.random(), Math.random(), Math.random() * 1.2 + 0.3]);
  const ang = PLANETS.map(() => Math.random() * 6.28);
  function pick(k) {
    sel = k; const key = PLANETS[k][0];
    card.innerHTML = `<img class="kwPlanetImg" src="${photoUrl(key)}" alt=""><b>${esc(names[k])}</b><span>${esc(facts[k])}</span><span class="kwCr">${esc(t.photo)}: ${credit(key)}</span>`;
    ctrl.querySelectorAll('button').forEach((b, j) => b.toggleAttribute('aria-pressed', j === k + 1));
    draw();
  }
  pause.onclick = () => { run = !run; pause.innerHTML = run ? `⏸ ${esc(t.pause)}` : `▶ ${esc(t.play)}`; };
  const pos = (i) => { const R = Math.max(60, Math.min(W, H * 1.7) / 2 - 18); const rr = 34 + (R - 34) * (i + 1) / PLANETS.length; const a = ang[i] + tt / PLANETS[i][1]; return [W / 2 + rr * Math.cos(a), H / 2 + rr * 0.55 * Math.sin(a), rr]; };
  function draw() {
    if (!W || !H) return;
    ctx.fillStyle = '#0b1530'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x * W, y * H, r, r); }
    const sg = ctx.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, 30);
    sg.addColorStop(0, '#fff7c2'); sg.addColorStop(0.5, '#ffc83d'); sg.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(W / 2, H / 2, 30, 0, 7); ctx.fill();
    PLANETS.forEach((p, i) => {
      const rr = pos(i)[2];
      ctx.beginPath(); ctx.ellipse(W / 2, H / 2, rr, rr * 0.55, 0, 0, 7);
      ctx.strokeStyle = sel === i ? 'rgba(255,200,61,.8)' : 'rgba(255,255,255,.16)'; ctx.lineWidth = sel === i ? 2 : 1; ctx.stroke();
    });
    PLANETS.forEach((p, i) => {
      const [x, y] = pos(i); const r = p[2] * (W < 500 ? 1.05 : 1.5); const im = imgs[p[0]];
      if (ready(im)) {
        if (p[0] === 'saturn') ctx.drawImage(im, x - r * 2.3, y - r * 1.1, r * 4.6, r * 2.2);
        else { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.drawImage(im, x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08); ctx.restore(); }
      } else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = p[3]; ctx.fill(); }
      if (sel === i) { ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.strokeStyle = C.sun; ctx.lineWidth = 2; ctx.stroke(); }
      if (W > 520 || sel === i) { ctx.font = '700 12px system-ui, sans-serif'; ctx.fillStyle = '#eef4ff'; ctx.fillText(names[i], x + r + 4, y - r - 2); }
    });
  }
  const stopLoop = loop((now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (run && cv.offsetParent) tt += dt * 0.52; if (cv.offsetParent) draw(); });
  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = 22;
    PLANETS.forEach((p, i) => { const [px, py] = pos(i); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) pick(best);
  });
  const ro = new ResizeObserver(() => { ({ w: W, h: H } = size()); draw(); });
  ro.observe(stage);
  return () => { stopLoop(); ro.disconnect(); box.remove(); };
}

// ── Игра: расставить планеты по порядку ────────────────────────────
export function mountPlanetGame(host, cfg, t) {
  const names = cfg.planets.map((p) => p.name);
  const COL = PLANETS.map((p) => p[3]);
  const box = el('div', 'kwGame');
  host.append(box);
  let next = 0, miss = 0, t0 = 0;
  function start() {
    next = 0; miss = 0; t0 = performance.now();
    box.innerHTML = `<p class="kwQ">${esc(t.orderPlanets)}</p><div class="kwRow"><span class="kwSun">☀️</span><div class="kwSlots">${names.map(() => '<i></i>').join('')}</div></div><div class="kwOpts kwPlanetOpts"></div><div class="kwFeedback"></div>`;
    const opts = box.querySelector('.kwPlanetOpts');
    const fb = box.querySelector('.kwFeedback');
    shuffle(names.map((n, k) => [n, k])).forEach(([n, k]) => {
      const b = el('button', null, `<span style="background:${COL[k]}"></span>${esc(n)}`); b.type = 'button';
      b.onclick = () => {
        if (k === next) {
          box.querySelectorAll('.kwSlots i')[k].innerHTML = `<span style="background:${COL[k]}"></span>${esc(n)}`;
          b.remove(); next++;
          fb.innerHTML = `<b class="kwOk">${esc(t.right)}</b> ${esc(t.planetPlace.replace('{name}', n).replace('{n}', k + 1))}`;
          if (next === names.length) {
            const sec = Math.round((performance.now() - t0) / 1000);
            const stars = miss === 0 ? '⭐⭐⭐' : miss <= 2 ? '⭐⭐' : '⭐';
            fb.innerHTML = `<b class="kwOk">${esc(t.allPlanets)} ${stars}</b> ${esc(t.timeMistakes.replace('{s}', sec).replace('{m}', miss))} <button type="button" class="kwMain">${esc(t.again)}</button>`;
            fb.querySelector('button').onclick = start;
          }
        } else {
          miss++; b.classList.add('kwShake'); setTimeout(() => b.classList.remove('kwShake'), 500);
          fb.innerHTML = `<b class="kwNo">${esc(t.wrong)}</b> ${esc(t.planetHint.replace('{n}', next + 1))}`;
        }
      };
      opts.append(b);
    });
  }
  start();
  return () => box.remove();
}

// ── Опыт: как далеко гроза ─────────────────────────────────────────
export function mountStorm(host, cfg, t) {
  const box = el('div', 'kwGlobe');
  host.append(box);
  const stage = el('div', 'kwStage kwSpace');
  box.append(stage);
  const { cv, ctx, size } = canvasIn(stage, 0.45, 320);
  const card = el('div', 'kwCard', `<b>${esc(t.stormStart)}</b><span>${esc(t.stormRule)}</span>`);
  stage.append(card);
  const ctrl = el('div', 'kwChips');
  const go = el('button', 'kwMain', `⚡ ${esc(t.lightning)}`); go.type = 'button';
  ctrl.append(go);
  const ans = el('div', 'kwChips');
  box.append(ctrl, ans);
  let W = 0, H = 0, flash = 0, bolt = null, start = 0, sec = 0, boom = 0, wait = 0, state = 'idle', last = performance.now();
  const fmt = (v) => String(v).replace('.', ',');
  function cloud(x, y, s, c) { ctx.fillStyle = c; for (const [dx, dy, r] of [[0, 0, 34], [36, -14, 40], [78, 0, 32], [38, 12, 34]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); } }
  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, flash > 0 ? '#c9d6ff' : '#2a3557'); sky.addColorStop(1, flash > 0 ? '#eef2ff' : '#4b5876');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#3d6b3a'; ctx.fillRect(0, H - 34, W, 34);
    ctx.fillStyle = '#16294d'; ctx.fillRect(W * 0.12, H - 64, 30, 30);
    ctx.beginPath(); ctx.moveTo(W * 0.12 - 6, H - 64); ctx.lineTo(W * 0.12 + 15, H - 82); ctx.lineTo(W * 0.12 + 36, H - 64); ctx.fill();
    cloud(W * 0.48, 54, 1.25, '#5f6b86'); cloud(W * 0.66, 70, 1, '#6e7a95');
    if (bolt && flash > 0) { ctx.strokeStyle = '#fff7b0'; ctx.lineWidth = 4; ctx.beginPath(); bolt.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
    if (state !== 'idle') { ctx.font = '900 34px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(`${sec.toFixed(1)} ${t.sec}`, W - 18, H - 46); ctx.textAlign = 'left'; }
    if (boom > 0) { ctx.font = '900 40px system-ui, sans-serif'; ctx.fillStyle = C.sun; ctx.fillText(t.boom, W * 0.32 + (Math.random() - 0.5) * 8, H * 0.62 + (Math.random() - 0.5) * 8); }
  }
  function ask() {
    const km = Math.round((wait / 3) * 10) / 10;
    const opts = shuffle([km, Math.round(wait * 10) / 10, Math.round((wait / 3 + 1.5) * 10) / 10]);
    card.innerHTML = `<b>${esc(t.thunderAfter.replace('{s}', fmt(wait.toFixed(1))))}</b><span>${esc(t.chooseBelow)}</span>`;
    ans.innerHTML = '';
    opts.forEach((o) => {
      const b = el('button', null, `${fmt(o)} ${esc(t.km)}`); b.type = 'button';
      b.onclick = () => {
        const ok = o === km;
        b.classList.add(ok ? 'kwRight' : 'kwWrong');
        card.innerHTML = ok ? `<b>${esc(t.right)} ${fmt(km)} ${esc(t.km)}</b><span>${esc(km < 3 ? t.stormNear : t.stormFar)}</span>` : `<b>${esc(t.wrong)}</b><span>${esc(t.stormRule)}</span>`;
        if (ok) ans.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      };
      ans.append(b);
    });
  }
  go.onclick = () => {
    flash = 0.18; const x0 = W * (0.45 + Math.random() * 0.2); bolt = [[x0, 70]]; let y = 70, x = x0;
    while (y < H - 34) { y += 18 + Math.random() * 14; x += (Math.random() - 0.5) * 34; bolt.push([x, Math.min(y, H - 34)]); }
    wait = Math.round((2 + Math.random() * 10) * 10) / 10; start = performance.now(); sec = 0; state = 'count'; ans.innerHTML = '';
    card.innerHTML = `<b>${esc(t.count)}</b><span>${esc(t.stormRule)}</span>`;
  };
  const stopLoop = loop((now) => {
    const dt = (now - last) / 1000; last = now;
    if (flash > 0) flash -= dt; if (boom > 0) boom -= dt;
    if (state === 'count') { sec = (now - start) / 1000; if (sec >= wait) { sec = wait; state = 'boom'; boom = 1.1; ask(); } }
    if (cv.offsetParent) draw();
  });
  const ro = new ResizeObserver(() => { ({ w: W, h: H } = size()); draw(); });
  ro.observe(stage);
  return () => { stopLoop(); ro.disconnect(); box.remove(); };
}

// ── Опыт: долгота дня в любой стране ───────────────────────────────
export function mountDayLength(host, cfg, t, countries) {
  let cur = countries.find((c) => c[2] === (cfg.country || 'uz')) || countries[0];
  let lat = cur[1] * Math.PI / 180;
  const hours = (n) => { const d = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365); const x = -Math.tan(lat) * Math.tan(d); return 2 * Math.acos(Math.max(-1, Math.min(1, x))) * 180 / Math.PI / 15; };
  const dateOf = (n) => { const d = new Date(2026, 0, n); return `${d.getDate()} ${t.months[d.getMonth()]}`; };
  const hm = (h) => { let a = Math.floor(h), m = Math.round((h % 1) * 60); if (m === 60) { a++; m = 0; } return t.hm.replace('{h}', a).replace('{m}', String(m).padStart(2, '0')); };
  const box = el('div', 'kwGlobe');
  host.append(box);
  const uid = Math.random().toString(36).slice(2, 8);
  const pickRow = el('div', 'kwRange', `<label for="kwc-${uid}">${esc(t.chooseCountry)}</label><select id="kwc-${uid}">${countries.map((c, i) => `<option value="${i}"${c === cur ? ' selected' : ''}>${esc(c[0])}</option>`).join('')}</select>`);
  const stage = el('div', 'kwStage kwChart');
  box.append(pickRow, stage);
  const { ctx, size } = canvasIn(stage, 0.42, 300);
  const card = el('div', 'kwCard kwCardStatic');
  stage.append(card);
  const ctrl = el('div', 'kwRange', `<label for="kwd-${uid}">${esc(t.moveDay)}</label><input id="kwd-${uid}" type="range" min="1" max="365" value="80">`);
  const chips = el('div', 'kwChips');
  [[t.navruz, 80], [t.june21, 172], [t.sep23, 266], [t.dec21, 355]].forEach(([s, n]) => { const b = el('button', null, esc(s)); b.type = 'button'; b.onclick = () => { input.value = n; draw(); }; chips.append(b); });
  const cmp = el('div', 'kwChips');
  ['uz', 'no', 'ec', 'au', 'ar'].forEach((code) => { const c = countries.find((x) => x[2] === code); if (!c) return; const b = el('button', null, esc(c[0])); b.type = 'button'; b.onclick = () => { sel.value = countries.indexOf(c); setCountry(); }; cmp.append(b); });
  box.append(ctrl, chips, el('p', 'kwNote', esc(t.compare)), cmp);
  const input = ctrl.querySelector('input');
  const sel = pickRow.querySelector('select');
  function setCountry() { cur = countries[+sel.value]; lat = cur[1] * Math.PI / 180; draw(); }
  sel.addEventListener('change', setCountry);
  input.addEventListener('input', () => draw());
  let W = 0, H = 0;
  function draw() {
    if (!W) return;
    const n = +input.value, h = hours(n);
    const all = range(1, 366).map(hours);
    const lo = Math.max(0, Math.floor(Math.min(...all, 10) / 2) * 2), hi = Math.min(24, Math.ceil(Math.max(...all, 14) / 2) * 2);
    const L = 44, R = W - 14, T = 18, B = H - 34;
    const X = (d) => L + (R - L) * (d - 1) / 364, Y = (v) => B - (B - T) * (v - lo) / (hi - lo);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f5f8ff'; ctx.fillRect(L, T, R - L, B - T);
    ctx.font = '600 12px system-ui, sans-serif';
    const step = hi - lo > 12 ? 4 : 2;
    for (let v = lo; v <= hi; v += step) { ctx.fillStyle = C.soft; ctx.fillText(`${v} ${t.h}`, 6, Y(v) + 4); ctx.strokeStyle = '#dbe6fb'; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke(); }
    t.shortMonths.forEach((m, i) => { ctx.fillStyle = C.soft; ctx.fillText(m, X(1 + i * 91) + 2, H - 12); });
    ctx.setLineDash([5, 4]); ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(L, Y(12)); ctx.lineTo(R, Y(12)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.red; ctx.fillText(t.equal, L + 6, Y(12) - 6);
    ctx.beginPath(); all.forEach((v, i) => { const x = X(i + 1), y = Y(v); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(X(n), Y(h), 8, 0, 7); ctx.fillStyle = C.sun; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
    const south = cur[1] < 0, eq = Math.abs(cur[1]) < 5, max = Math.max(...all), min = Math.min(...all);
    let note = '';
    if (n >= 78 && n <= 82) note = t.noteNavruz;
    else if (eq) note = t.noteEquator;
    else if (Math.abs(h - max) < 0.02) note = t.noteLongest;
    else if (Math.abs(h - min) < 0.02) note = t.noteShortest;
    const latTxt = `${Math.abs(cur[1]).toFixed(1).replace('.', ',')}° ${south ? t.south : t.north}`;
    card.innerHTML = `<b><img class="kwFlagSmall" src="/flags/${cur[2]}.svg" alt=""> ${esc(cur[0])}, ${esc(dateOf(n))}: ${esc(t.day)} ${esc(hm(h))}</b><span>${esc(t.night)} ${esc(hm(24 - h))}. ${esc(t.latitude)} ${esc(latTxt)}. ${esc(note)} ${south && !eq ? esc(t.noteSouth) : ''}</span>`;
  }
  const ro = new ResizeObserver(() => { ({ w: W, h: H } = size()); draw(); });
  ro.observe(stage);
  return () => { ro.disconnect(); box.remove(); };
}
