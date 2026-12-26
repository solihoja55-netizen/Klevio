// Формулы «Мастерской» уроков дизайна, например `160+gap/2` или `if(m>0,30,215)`.
// Свой разбор вместо eval: только числа, имена полей, + - * / ^, скобки, сравнения и функции
// из STUDIO_FUNCTIONS. Чужой код через урок так не выполнить.
// Такой же файл лежит в frontend/src/lib/studio/studioExpr.js: сервер проверяет формулы при сохранении

const rad = (deg) => (deg * Math.PI) / 180;

export const STUDIO_FUNCTIONS = {
  min: Math.min,
  max: Math.max,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  pow: Math.pow,
  sqrt: Math.sqrt,
  sin: (deg) => Math.sin(rad(deg)),
  cos: (deg) => Math.cos(rad(deg)),
  if: (condition, yes, no) => (condition ? yes : no),
};

const COMPARE = {
  '<': (a, b) => +(a < b),
  '>': (a, b) => +(a > b),
  '<=': (a, b) => +(a <= b),
  '>=': (a, b) => +(a >= b),
  '==': (a, b) => +(a === b),
  '!=': (a, b) => +(a !== b),
};

function tokenize(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ') {
      i += 1;
    } else if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j += 1;
      const n = Number(src.slice(i, j));
      if (!Number.isFinite(n)) throw new Error(`bad number ${src.slice(i, j)}`);
      tokens.push({ n });
      i = j;
    } else if (/[a-z]/.test(c)) {
      let j = i;
      while (j < src.length && /[a-z0-9]/.test(src[j])) j += 1;
      tokens.push({ id: src.slice(i, j) });
      i = j;
    } else if (COMPARE[src.slice(i, i + 2)]) {
      tokens.push({ op: src.slice(i, i + 2) });
      i += 2;
    } else if ('+-*/^(),<>'.includes(c)) {
      tokens.push({ op: c });
      i += 1;
    } else {
      throw new Error(`bad character "${c}"`);
    }
  }
  return tokens;
}

// Возвращает { run(values), names }: names — имена полей, которые встретились в формуле
export function parseStudioExpr(src) {
  const tokens = tokenize(String(src));
  const names = new Set();
  let p = 0;
  const eat = (op) => (tokens[p]?.op === op ? (p += 1, true) : false);

  function primary() {
    const t = tokens[p];
    p += 1;
    if (!t) throw new Error('unexpected end');
    if (t.n !== undefined) return () => t.n;
    if (t.op === '(') {
      const e = compare();
      if (!eat(')')) throw new Error('missing )');
      return e;
    }
    if (t.op === '-') {
      const e = power();
      return (v) => -e(v);
    }
    if (t.id) {
      if (eat('(')) {
        if (!Object.hasOwn(STUDIO_FUNCTIONS, t.id)) throw new Error(`unknown function ${t.id}`);
        const fn = STUDIO_FUNCTIONS[t.id];
        const args = [];
        if (!eat(')')) {
          do args.push(compare());
          while (eat(','));
          if (!eat(')')) throw new Error('missing )');
        }
        return (v) => fn(...args.map((a) => a(v)));
      }
      if (Object.hasOwn(STUDIO_FUNCTIONS, t.id)) throw new Error(`${t.id} is a function, add ( )`);
      names.add(t.id);
      return (v) => {
        if (!Object.hasOwn(v, t.id)) throw new Error(`unknown field ${t.id}`);
        return v[t.id];
      };
    }
    throw new Error('unexpected token');
  }
  function power() {
    const a = primary();
    if (eat('^')) {
      const b = power();
      return (v) => a(v) ** b(v);
    }
    return a;
  }
  function product() {
    let a = power();
    for (;;) {
      const x = a;
      if (eat('*')) {
        const b = power();
        a = (v) => x(v) * b(v);
      } else if (eat('/')) {
        const b = power();
        a = (v) => x(v) / b(v);
      } else return a;
    }
  }
  function sum() {
    let a = product();
    for (;;) {
      const x = a;
      if (eat('+')) {
        const b = product();
        a = (v) => x(v) + b(v);
      } else if (eat('-')) {
        const b = product();
        a = (v) => x(v) - b(v);
      } else return a;
    }
  }
  function compare() {
    const a = sum();
    const op = tokens[p]?.op;
    if (COMPARE[op]) {
      p += 1;
      const b = sum();
      return (v) => COMPARE[op](a(v), b(v));
    }
    return a;
  }

  const run = compare();
  if (p !== tokens.length) throw new Error('extra text at the end');
  return { run, names };
}

// Шаблон атрибута: текст с формулами в фигурных скобках, например `rotate({br} 128 80)`.
// {opt:key} — подпись выбранного варианта, {key} у поля-цвета — сам цвет
export function templateParts(text) {
  return String(text)
    .split(/(\{[^}]*\})/)
    .filter((part) => part !== '')
    .map((part) => (/^\{.*\}$/.test(part) ? { expr: part.slice(1, -1).trim() } : { text: part }));
}
