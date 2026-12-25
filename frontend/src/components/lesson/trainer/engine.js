// Тренажёры раздела «Развитие мышления». Обычный JavaScript без React.
// Тексты лежат в texts.json: это содержание урока, а не надписи интерфейса.
// каждый тренажёр сам рисует себя в host. В начале игры он вызывает start(): с этого
// момента время считает сервер. В конце вызывает report(счёт),
// а компонент отправляет результат на сервер и показывает, сколько алмазов начислено.
// mountTrainer возвращает функцию, которая останавливает все таймеры

import X from './texts.json';

// Подставляет значения в текст: f('Задача {0} из {1}', 3, 10)
const f = (text, ...values) => text.replace(/\{(\d+)\}/g, (_, i) => values[i]);

const R = (n) => Math.floor(Math.random() * n);
const shuffle = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = R(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fmt = (ms) => (ms / 1000).toFixed(1).replace('.', ',') + X.s1;

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function btn(text, cls, onClick) {
  const b = el('button', 'tk-btn ' + (cls || ''), text);
  b.type = 'button';
  b.onclick = onClick;
  return b;
}

// Рамка тренажёра: заголовок, поле игры, кнопки и строка с наградой
function frame(ctx, title, hint) {
  const b = el('div', 'tk');
  b.append(el('div', 'tk-top', `<b>${title}</b><span>${hint}</span>`));
  const body = el('div', 'tk-body');
  const bar = el('div', 'tk-bar');
  const reward = el('p', 'tk-reward');
  reward.setAttribute('aria-live', 'polite');
  reward.hidden = true;
  b.append(body, bar, reward);
  ctx.host.append(b);
  return { body, bar, reward };
}

// Раунд из 10 задач для бесконечных тренажёров
const ROUND = 10;

/* Остров рыцарей и лжецов */
function knights(ctx) {
  const { body, bar } = frame(ctx, X.s2, X.s3);
  const N = [X.s4, X.s5];
  const S = [
    [(a, b) => !a && !b, X.s6],
    [(a, b) => a !== b, X.s7],
    [(a, b) => a === b, X.s8],
    [(a, b) => !b, X.s9],
    [(a, b) => b, X.s10],
    [(a, b) => a || b, X.s11],
  ];
  let task = 0, right = 0;
  function gen() {
    for (;;) {
      const s1 = S[R(S.length)], s2 = S[R(S.length)];
      const sol = [];
      for (const a of [true, false]) for (const b of [true, false]) if (s1[0](a, b) === a && s2[0](b, a) === b) sol.push([a, b]);
      if (sol.length === 1) return { s1, s2, sol: sol[0] };
    }
  }
  function draw() {
    if (task >= ROUND) return finish();
    const cur = gen(), pick = [null, null];
    body.innerHTML = '';
    body.append(el('p', 'tk-count', f(X.s12, task + 1, ROUND, right)));
    [0, 1].forEach((i) => {
      const row = el('div', 'tk-person');
      row.append(el('div', 'tk-say', `<span class="tk-ava">${i ? '🧑‍🌾' : '🧔'}</span><b>${N[i]}:</b> «${(i ? cur.s2 : cur.s1)[1]}»`));
      const ch = el('div', 'tk-choice');
      [X.s13, X.s14].forEach((t, k) => {
        const x = btn(t, '', () => {
          if (task === 0 && pick[0] === null && pick[1] === null) ctx.start();
          pick[i] = k === 0;
          [...ch.children].forEach((c) => c.classList.remove('on'));
          x.classList.add('on');
        });
        ch.append(x);
      });
      row.append(ch);
      body.append(row);
    });
    const out = el('p', 'tk-out', X.s15);
    body.append(out);
    bar.innerHTML = '';
    const check = btn(X.s16, 'tk-main', () => {
      if (pick.includes(null)) { out.textContent = X.s17; return; }
      const ok = pick[0] === cur.sol[0] && pick[1] === cur.sol[1];
      if (ok) right++;
      task++;
      out.className = 'tk-out ' + (ok ? 'good' : 'bad');
      out.textContent = ok ? X.s18
        : f(X.s21, N[0], cur.sol[0] ? X.s19 : X.s20, N[1], cur.sol[1] ? X.s19 : X.s20);
      bar.innerHTML = '';
      bar.append(btn(task >= ROUND ? X.s22 : X.s23, 'tk-main', draw));
    });
    bar.append(check);
  }
  function finish() {
    body.innerHTML = '';
    body.append(el('p', 'tk-out good', f(X.s24, right, ROUND)));
    ctx.report(right);
    bar.innerHTML = '';
    bar.append(btn(X.s25, 'tk-main', () => { task = 0; right = 0; draw(); }));
  }
  draw();
}

/* Найди пару */
function pairs(ctx) {
  const { body, bar } = frame(ctx, X.s26, X.s27);
  const E = ['🐱', '☂️', '🐘', '🍎', '🚀', '📖', '🐧', '⛸️'];
  function draw() {
    body.innerHTML = '';
    let open = [], done = 0, moves = 0, lock = false, t0 = 0;
    const g = el('div', 'tk-pairs');
    const st = el('p', 'tk-out', X.s28);
    shuffle(E.concat(E)).forEach((e) => {
      const c = btn('<span>' + e + '</span>', 'tk-card');
      c.setAttribute('aria-label', X.s29);
      c.onclick = () => {
        if (lock || c.classList.contains('up')) return;
        if (!t0) { t0 = Date.now(); ctx.start(); }
        c.classList.add('up');
        open.push([c, e]);
        if (open.length < 2) return;
        moves++;
        lock = true;
        const [[x, ex], [y, ey]] = open;
        ctx.later(() => {
          if (ex === ey) { x.classList.add('ok'); y.classList.add('ok'); done++; }
          else { x.classList.remove('up'); y.classList.remove('up'); }
          open = [];
          lock = false;
          st.textContent = f(X.s30, moves, done);
          if (done === 8) {
            st.className = 'tk-out good';
            st.textContent = f(X.s31, moves, fmt(Date.now() - t0));
            ctx.report(moves);
          }
        }, 650);
      };
      g.append(c);
    });
    body.append(g, st);
    bar.innerHTML = '';
    bar.append(btn(X.s32, '', draw));
  }
  draw();
}

/* Запомни порядок */
function sequence(ctx) {
  const { body, bar } = frame(ctx, X.s33, X.s34);
  const E = ['🐱', '☂️', '🐘', '🍎', '🚀', '📖', '🐧', '⛸️', '🍉', '🎈', '🦒', '🎻'];
  let len = 5;
  function show() {
    ctx.start();
    const seq = shuffle(E).slice(0, len);
    body.innerHTML = '';
    const row = el('div', 'tk-seq');
    seq.forEach((e) => row.append(el('span', '', e)));
    let s = 10;
    const t = el('p', 'tk-out', f(X.s35, s));
    body.append(row, t);
    bar.innerHTML = '';
    const stop = ctx.every(() => {
      s--;
      t.textContent = f(X.s35, s);
      if (s <= 0) { stop(); ask(seq); }
    }, 1000);
    bar.append(btn(X.s36, 'tk-main', () => { stop(); ask(seq); }));
  }
  function ask(seq) {
    body.innerHTML = '';
    let pos = 0;
    const ans = el('div', 'tk-seq tk-ans');
    const g = el('div', 'tk-pick');
    const out = el('p', 'tk-out', f(X.s37, len));
    shuffle(E).forEach((e) => g.append(btn(e, 'tk-emo', () => {
      if (pos >= len) return;
      const ok = e === seq[pos];
      ans.append(el('span', ok ? 'good' : 'bad', e));
      if (!ok) {
        out.className = 'tk-out bad';
        out.textContent = X.s38 + seq.join(' ');
        if (pos > 0) ctx.report(pos);
        pos = len;
        return;
      }
      pos++;
      if (pos === len) {
        out.className = 'tk-out good';
        out.textContent = f(X.s39, len);
        ctx.report(len);
        len = Math.min(12, len + 1);
      }
    })));
    body.append(ans, g, out);
    bar.innerHTML = '';
    bar.append(btn(X.s40, 'tk-main', show));
  }
  body.append(el('p', 'tk-out', X.s41));
  bar.append(btn(X.s42, 'tk-main', show));
}

/* Таблица Шульте */
function schulte(ctx) {
  const { body, bar } = frame(ctx, X.s43, X.s44);
  let stop = () => {};
  function draw() {
    stop();
    let next = 1, t0 = 0;
    body.innerHTML = '';
    const tm = el('div', 'tk-timer', X.s45);
    const g = el('div', 'tk-schulte');
    const out = el('p', 'tk-out', X.s46);
    shuffle([...Array(25)].map((_, i) => i + 1)).forEach((n) => {
      const c = btn(String(n), 'tk-cell', () => {
        if (n !== next) { c.classList.add('miss'); ctx.later(() => c.classList.remove('miss'), 300); return; }
        if (n === 1) { t0 = Date.now(); ctx.start(); stop = ctx.every(() => { tm.textContent = fmt(Date.now() - t0); }, 100); }
        c.classList.add('hit');
        next++;
        out.textContent = next <= 25 ? f(X.s47, next) : '';
        if (next > 25) {
          stop();
          const t = Date.now() - t0;
          out.className = 'tk-out good';
          out.textContent = f(X.s52, fmt(t), t < 25000 ? X.s48 : t < 40000 ? X.s49 : t < 60000 ? X.s50 : X.s51);
          ctx.report(t);
        }
      });
      g.append(c);
    });
    g.append(el('i', 'tk-dot'));
    body.append(tm, g, out);
    bar.innerHTML = '';
    bar.append(btn(X.s53, '', draw));
  }
  draw();
}

/* Цвет и слово */
function stroop(ctx) {
  const { body, bar } = frame(ctx, X.s54, X.s55);
  const C = [[X.s56, '#d92d2d'], [X.s57, '#2563eb'], [X.s58, '#15803d'], [X.s59, '#b07800']];
  function draw() {
    body.innerHTML = '';
    let k = 0, err = 0, color = 0;
    const t0 = Date.now();
    ctx.start();
    const word = el('div', 'tk-word');
    const out = el('p', 'tk-out', X.s60);
    const g = el('div', 'tk-choice tk-colors');
    function step() {
      if (k >= 20) {
        const t = Date.now() - t0 + err * 1000;
        word.textContent = '🏁';
        word.style.color = '';
        out.className = 'tk-out good';
        out.textContent = f(X.s61, fmt(Date.now() - t0), err, fmt(t));
        ctx.report(t);
        return;
      }
      const w = R(4);
      color = (w + 1 + R(3)) % 4;
      word.textContent = C[w][0];
      word.style.color = C[color][1];
    }
    C.forEach(([name, c], i) => {
      const x = btn(name, '', () => {
        if (k >= 20) return;
        if (i !== color) { err++; x.classList.add('miss'); ctx.later(() => x.classList.remove('miss'), 300); return; }
        k++;
        out.textContent = f(X.s62, Math.min(k + 1, 20), err);
        step();
      });
      x.style.background = c;
      x.style.color = '#fff';
      g.append(x);
    });
    body.append(word, g, out);
    step();
    bar.innerHTML = '';
    bar.append(btn(X.s32, '', draw));
  }
  body.append(el('p', 'tk-out', X.s63));
  bar.append(btn(X.s42, 'tk-main', draw));
}

/* Магический квадрат */
function magic(ctx) {
  const { body, bar } = frame(ctx, X.s64, X.s65);
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const names = [X.s66, X.s67, X.s68, X.s69, X.s70, X.s71, X.s72, X.s73];
  function draw() {
    body.innerHTML = '';
    let cells = Array(9).fill(0), sel = null, t0 = 0, done = false, helped = false;
    cells[4] = 5;
    const wrap = el('div', 'tk-magic');
    const grid = el('div', 'tk-mgrid');
    const sums = el('div', 'tk-sums');
    const out = el('p', 'tk-out', X.s74);
    function render() {
      grid.innerHTML = '';
      cells.forEach((v, i) => grid.append(btn(v || '', 'tk-mc' + (i === 4 ? ' fixed' : '') + (sel === i ? ' sel' : ''), () => {
        if (i === 4 || done) return;
        sel = i;
        render();
      })));
      sums.innerHTML = '';
      let all = true;
      L.forEach((l, j) => {
        const full = l.every((i) => cells[i]);
        const s = l.reduce((a, i) => a + cells[i], 0);
        if (!(full && s === 15)) all = false;
        sums.append(el('span', full ? (s === 15 ? 'good' : 'bad') : '', `${names[j]}: ${full ? s : '…'}`));
      });
      if (all && !done) {
        done = true;
        out.className = 'tk-out good';
        if (helped) { out.textContent = X.s75; return; }
        const t = Date.now() - t0;
        out.textContent = f(X.s76, fmt(t));
        ctx.report(t);
      }
    }
    const pad = el('div', 'tk-pad');
    [1, 2, 3, 4, 6, 7, 8, 9, '⌫'].forEach((n) => pad.append(btn(String(n), '', () => {
      if (done) return;
      if (sel == null) { out.textContent = X.s77; return; }
      if (!t0) { t0 = Date.now(); ctx.start(); }
      if (n === '⌫') cells[sel] = 0;
      else { const was = cells.indexOf(n); if (was >= 0) cells[was] = 0; cells[sel] = n; }
      out.className = 'tk-out';
      out.textContent = X.s78;
      render();
    })));
    wrap.append(grid, pad);
    body.append(wrap, sums, out);
    render();
    bar.innerHTML = '';
    bar.append(btn(X.s79, '', draw), btn(X.s80, '', () => { helped = true; cells = [2, 7, 6, 9, 5, 1, 4, 3, 8]; sel = null; render(); }));
  }
  draw();
}

/* Факт или догадка */
function facts(ctx) {
  const { body, bar } = frame(ctx, X.s81, X.s82);
  const L = [
    [X.s83, 1], [X.s84, 0],
    [X.s85, 1], [X.s86, 0],
    [X.s87, 1], [X.s88, 0],
    [X.s89, 1], [X.s90, 0],
    [X.s91, 1], [X.s92, 0],
    [X.s93, 1], [X.s94, 0],
  ];
  let q, i, score;
  function start() { q = shuffle(L).slice(0, 8); i = 0; score = 0; next(); }
  function next() {
    body.innerHTML = '';
    bar.innerHTML = '';
    if (i >= q.length) {
      body.append(el('p', 'tk-out good', f(X.s97, score, q.length, score >= 7 ? X.s95 : X.s96)));
      ctx.report(score);
      bar.append(btn(X.s40, 'tk-main', start));
      return;
    }
    body.append(el('div', 'tk-card-q', f(X.s98, i + 1, q.length, q[i][0])));
    const out = el('p', 'tk-out', '');
    const ch = el('div', 'tk-choice');
    [[X.s99, 1], [X.s100, 0]].forEach(([t, v]) => ch.append(btn(t, '', () => {
      if (i === 0) ctx.start();
      const ok = v === q[i][1];
      if (ok) score++;
      out.className = 'tk-out ' + (ok ? 'good' : 'bad');
      out.textContent = (ok ? X.s101 : X.s102) + (q[i][1] ? X.s103 : X.s104);
      [...ch.children].forEach((c) => { c.disabled = true; });
      i++;
      ctx.later(next, 1100);
    })));
    body.append(ch, out);
  }
  start();
}

/* Аналогии на скорость */
function analogies(ctx) {
  const { body, bar } = frame(ctx, X.s105, X.s106);
  const A = [
    [X.s107, X.s108, [X.s109, X.s110]], [X.s111, X.s112, [X.s113, X.s114]],
    [X.s115, X.s116, [X.s117, X.s118]], [X.s119, X.s120, [X.s121, X.s122]],
    [X.s123, X.s124, [X.s125, X.s126]], [X.s127, X.s128, [X.s129, X.s130]],
    [X.s131, X.s132, [X.s133, X.s134]], [X.s135, X.s136, [X.s108, X.s137]],
    [X.s138, X.s139, [X.s140, X.s141]], [X.s142, X.s143, [X.s144, X.s145]],
    [X.s146, X.s147, [X.s148, X.s149]], [X.s150, X.s151, [X.s152, X.s153]],
    [X.s154, X.s155, [X.s156, X.s157]], [X.s158, X.s159, [X.s160, X.s161]],
  ];
  const tm = el('div', 'tk-timer', X.s162);
  let q, i, score, t0, stop = () => {}, over = false;
  function start() {
    q = shuffle(A).slice(0, 10); i = 0; score = 0; t0 = Date.now(); over = false;
    ctx.start();
    stop();
    stop = ctx.every(() => {
      const left = 60 - Math.floor((Date.now() - t0) / 1000);
      tm.textContent = Math.max(0, left) + X.s1;
      if (left <= 0) finish();
    }, 250);
    next();
  }
  function next() {
    if (i >= 10) return finish();
    body.innerHTML = '';
    body.append(tm, el('div', 'tk-card-q', f(X.s163, i + 1, q[i][0])));
    const ch = el('div', 'tk-choice');
    shuffle([q[i][1]].concat(q[i][2])).forEach((o) => ch.append(btn(o, '', () => { if (o === q[i][1]) score++; i++; next(); })));
    body.append(ch);
  }
  function finish() {
    if (over) return;
    over = true;
    stop();
    const used = Math.min(60, Math.round((Date.now() - t0) / 1000));
    body.innerHTML = '';
    body.append(el('p', 'tk-out good', f(X.s166, score, used, score >= 9 ? X.s164 : score >= 7 ? X.s50 : X.s165)));
    ctx.report(score * 100 + (60 - used));
    bar.innerHTML = '';
    bar.append(btn(X.s167, 'tk-main', start));
  }
  body.append(el('p', 'tk-out', X.s168));
  bar.append(btn(X.s169, 'tk-main', start));
}

/* Замер скорости чтения */
function reading(ctx) {
  const { body, bar } = frame(ctx, X.s170, X.s171);
  const T = X.s172;
  const words = T.split(/\s+/).length;
  const Q = [
    [X.s173, X.s174, [X.s175, X.s176]],
    [X.s177, X.s178, [X.s179, X.s180]],
    [X.s181, X.s182, [X.s183, X.s184]],
  ];
  let t0;
  function start() {
    body.innerHTML = '';
    body.append(el('div', 'tk-text', T));
    t0 = Date.now();
    ctx.start();
    bar.innerHTML = '';
    bar.append(btn(X.s185, 'tk-main', stop));
  }
  function stop() {
    const ms = Date.now() - t0;
    const wpm = Math.round(words / (ms / 60000));
    body.innerHTML = '';
    body.append(el('p', 'tk-out good', f(X.s186, wpm, words, fmt(ms))));
    const area = el('div');
    body.append(area);
    let ok = 0, i = 0;
    (function ask() {
      area.innerHTML = '';
      if (i >= Q.length) {
        const good = ok >= 2;
        area.append(el('p', 'tk-out ' + (good ? 'good' : 'bad'), f(X.s189, ok, good ? X.s187 : X.s188)));
        if (good) ctx.report(wpm);
        return;
      }
      area.append(el('div', 'tk-card-q', Q[i][0]));
      const ch = el('div', 'tk-choice tk-col');
      shuffle([Q[i][1]].concat(Q[i][2])).forEach((o) => ch.append(btn(o, '', () => { if (o === Q[i][1]) ok++; i++; ask(); })));
      area.append(ch);
    })();
    bar.innerHTML = '';
    bar.append(btn(X.s190, '', start));
  }
  body.append(el('p', 'tk-out', f(X.s191, words)));
  bar.append(btn(X.s169, 'tk-main', start));
}

/* Что дальше? */
function series(ctx) {
  const { body, bar } = frame(ctx, X.s192, X.s193);
  let task = 0, right = 0;
  function make() {
    const t = R(6);
    let a = [], ans, rule;
    if (t === 0) { const s = 1 + R(9), d = 2 + R(6); for (let i = 0; i < 5; i++) a.push(s + d * i); ans = s + d * 5; rule = '+' + d; }
    if (t === 1) { const s = 40 + R(30), d = 2 + R(5); for (let i = 0; i < 5; i++) a.push(s - d * i); ans = s - d * 5; rule = '−' + d; }
    if (t === 2) { const s = 1 + R(3), m = 2 + R(2); for (let i = 0; i < 5; i++) a.push(s * m ** i); ans = s * m ** 5; rule = '×' + m; }
    if (t === 3) { const s = 1 + R(3); for (let i = 0; i < 5; i++) a.push((s + i) ** 2); ans = (s + 5) ** 2; rule = X.s194; }
    if (t === 4) { const x = 1 + R(2); a = [x, x]; for (let i = 0; i < 4; i++) a.push(a[a.length - 1] + a[a.length - 2]); ans = a[a.length - 1] + a[a.length - 2]; rule = X.s195; }
    if (t === 5) { const s = 1 + R(5), p = 2 + R(3), m = 1 + R(2); a = [s]; for (let i = 0; i < 5; i++) a.push(a[a.length - 1] + (i % 2 ? -m : p)); ans = a[a.length - 1] - m; rule = f(X.s196, p, m); }
    const opts = new Set([ans]);
    while (opts.size < 3) { const d = ans + (R(2) ? 1 : -1) * (1 + R(Math.max(3, Math.round(ans / 5)))); if (d > 0) opts.add(d); }
    return { a, ans, rule, opts: shuffle([...opts]) };
  }
  function next() {
    if (task >= ROUND) {
      body.innerHTML = '';
      body.append(el('p', 'tk-out good', f(X.s24, right, ROUND)));
      ctx.report(right);
      bar.innerHTML = '';
      bar.append(btn(X.s25, 'tk-main', () => { task = 0; right = 0; next(); }));
      return;
    }
    const q = make();
    body.innerHTML = '';
    body.append(el('p', 'tk-count', f(X.s197, task + 1, ROUND, right)));
    body.append(el('div', 'tk-series', q.a.map((x) => `<span>${x}</span>`).join('') + '<span class="q">?</span>'));
    const out = el('p', 'tk-out', ' ');
    const ch = el('div', 'tk-choice');
    q.opts.forEach((o) => ch.append(btn(String(o), '', () => {
      if (task === 0) ctx.start();
      const ok = o === q.ans;
      if (ok) right++;
      task++;
      out.className = 'tk-out ' + (ok ? 'good' : 'bad');
      out.textContent = f(X.s200, ok ? X.s198 : X.s199 + q.ans + '.', q.rule);
      [...ch.children].forEach((c) => { c.disabled = true; });
      bar.innerHTML = '';
      bar.append(btn(task >= ROUND ? X.s22 : X.s201, 'tk-main', next));
    })));
    body.append(ch, out);
    bar.innerHTML = '';
  }
  next();
}

/* Сложится ли куб? */
const GOOD_NETS = [[[0, 0], [0, 1], [1, 1], [1, 2], [2, 1], [3, 1]], [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 1]], [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 1]], [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]], [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]], [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]]];
const BAD_NETS = [[[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 0]], [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 0]], [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [2, 2]], [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [1, 4]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [1, 3]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 3]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]];
function whyNot(net) {
  const S = new Set(net.map((p) => p.join(',')));
  const run = (p, ax) => { let k = 0; const q = p.slice(); while (S.has(q.join(','))) { k++; q[ax]++; } return k; };
  if (Math.max(...net.map((p) => Math.max(run(p, 0), run(p, 1)))) >= 5) return X.s202;
  if (net.some(([x, y]) => S.has(`${x + 1},${y}`) && S.has(`${x},${y + 1}`) && S.has(`${x + 1},${y + 1}`))) return X.s203;
  return X.s204;
}
function cube(ctx) {
  const { body, bar } = frame(ctx, X.s205, X.s206);
  const wrap = el('div', 'tk-cubewrap');
  const left = el('div');
  const scene = el('div', 'tk-scene');
  const c3 = el('div', 'tk-cube');
  [1, 6, 2, 5, 3, 4].forEach((v, i) => c3.append(el('div', 'f f' + i, '<span>' + v + '</span>')));
  scene.append(c3);
  wrap.append(left, scene);
  body.append(wrap);
  let rx = -25, ry = 35, drag = null, task = 0, right = 0;
  const set = () => { c3.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
  set();
  scene.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', (e) => {
    if (!drag) return;
    ry += (e.clientX - drag[0]) * 0.6;
    rx -= (e.clientY - drag[1]) * 0.6;
    drag = [e.clientX, e.clientY];
    set();
  });
  scene.addEventListener('pointerup', () => { drag = null; });
  function next() {
    left.innerHTML = '';
    if (task >= ROUND) {
      left.append(el('p', 'tk-out good', f(X.s24, right, ROUND)));
      ctx.report(right);
      bar.innerHTML = '';
      bar.append(btn(X.s25, 'tk-main', () => { task = 0; right = 0; next(); }));
      return;
    }
    const good = R(2) === 0;
    const net = good ? GOOD_NETS[R(GOOD_NETS.length)] : BAD_NETS[R(BAD_NETS.length)];
    const W = Math.max(...net.map((p) => p[0])) + 1, H = Math.max(...net.map((p) => p[1])) + 1;
    const g = el('div', 'tk-net');
    g.style.gridTemplateColumns = `repeat(${W},34px)`;
    g.style.gridTemplateRows = `repeat(${H},34px)`;
    net.forEach(([x, y]) => { const s = el('i'); s.style.gridColumn = x + 1; s.style.gridRow = y + 1; g.append(s); });
    const out = el('p', 'tk-out', f(X.s207, task + 1, ROUND, right));
    const ch = el('div', 'tk-choice');
    [[X.s208, true], [X.s209, false]].forEach(([t, v]) => ch.append(btn(t, '', () => {
      if (task === 0) ctx.start();
      const ok = v === good;
      if (ok) right++;
      task++;
      out.className = 'tk-out ' + (ok ? 'good' : 'bad');
      out.textContent = (ok ? X.s101 : X.s210) + (good ? X.s211 : whyNot(net));
      [...ch.children].forEach((c) => { c.disabled = true; });
      bar.innerHTML = '';
      bar.append(btn(task >= ROUND ? X.s22 : X.s212, 'tk-main', next));
    })));
    left.append(g, ch, out);
    bar.innerHTML = '';
  }
  next();
}

const TRAINERS = { knights, pairs, sequence, schulte, stroop, magic, facts, analogies, reading, series, cube };
export const TRAINER_KEYS = Object.keys(TRAINERS);

// onStart(ключ) возвращает Promise с номером игры на сервере.
// onResult(ключ, счёт, Promise с номером игры) возвращает Promise с текстом о награде (или null)
export function mountTrainer(host, key, { onStart, onResult }) {
  const timers = new Set();
  let reward = null;
  let game = null; // Promise с номером текущей игры
  const ctx = {
    host,
    later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); },
    every(fn, ms) { const id = setInterval(fn, ms); timers.add(id); return () => { clearInterval(id); timers.delete(id); }; },
    start() {
      game = onStart(key);
      game.catch(() => {}); // об ошибке скажем в конце игры, когда отправим результат
    },
    report(score) {
      reward = reward || host.querySelector('.tk-reward');
      const line = reward;
      Promise.resolve(onResult(key, score, game)).then((text) => {
        if (!line || !text) return;
        line.hidden = false;
        line.textContent = text;
      });
    },
  };
  TRAINERS[key]?.(ctx);
  return () => {
    timers.forEach((id) => { clearTimeout(id); clearInterval(id); });
    host.innerHTML = '';
  };
}
