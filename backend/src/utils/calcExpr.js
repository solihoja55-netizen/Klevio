// Формулы калькуляторов «Бизнеса и финансов», например `sum*(1+rate/100)^years`.
// Свой разбор вместо eval: в формуле могут быть только числа, имена полей, + - * / ^,
// скобки, сравнения и функции из FUNCTIONS. Чужой код через урок так не выполнить.
// Такой же файл лежит в frontend/src/lib/calcExpr.js: там калькулятор считает, здесь сервер
// проверяет формулы, когда урок сохраняют

export const FUNCTIONS = {
  min: Math.min,
  max: Math.max,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  pow: Math.pow,
  sqrt: Math.sqrt,
  if: (condition, yes, no) => (condition ? yes : no),
};

const COMPARE = {
  '<': (a, b) => a < b,
  '>': (a, b) => a > b,
  '<=': (a, b) => a <= b,
  '>=': (a, b) => a >= b,
  '==': (a, b) => a === b,
  '!=': (a, b) => a !== b,
};

function tokenize(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    if (char === ' ') {
      i += 1;
    } else if (/[0-9.]/.test(char)) {
      const start = i;
      while (i < text.length && /[0-9.]/.test(text[i])) i += 1;
      const number = Number(text.slice(start, i));
      if (!Number.isFinite(number)) throw new Error(`bad number at ${start}`);
      tokens.push({ number });
    } else if (/[a-z_]/i.test(char)) {
      const start = i;
      while (i < text.length && /[a-z0-9_]/i.test(text[i])) i += 1;
      tokens.push({ name: text.slice(start, i) });
    } else if (COMPARE[text.slice(i, i + 2)]) {
      tokens.push({ op: text.slice(i, i + 2) });
      i += 2;
    } else if ('+-*/^(),<>'.includes(char)) {
      tokens.push({ op: char });
      i += 1;
    } else {
      throw new Error(`bad character "${char}"`);
    }
  }
  return tokens;
}

// Возвращает { run(values), names }: names — имена полей, которые встречаются в формуле
export function parseFormula(text) {
  if (typeof text !== 'string' || text.length > 300) throw new Error('formula too long');
  const tokens = tokenize(text);
  const names = new Set();
  let pos = 0;
  const eat = (op) => {
    if (tokens[pos]?.op === op) {
      pos += 1;
      return true;
    }
    return false;
  };

  // Порядок: сравнение, сложение, умножение, степень, остальное
  function primary() {
    const token = tokens[pos];
    pos += 1;
    if (!token) throw new Error('unexpected end');
    if (token.number !== undefined) return () => token.number;
    if (token.op === '(') {
      const inner = compare();
      if (!eat(')')) throw new Error('missing )');
      return inner;
    }
    if (token.op === '-') {
      const inner = power();
      return (values) => -inner(values);
    }
    if (token.name && eat('(')) {
      // hasOwn: иначе нашлось бы и встроенное имя, например constructor
      const fn = Object.hasOwn(FUNCTIONS, token.name) && FUNCTIONS[token.name];
      if (!fn) throw new Error(`unknown function ${token.name}`);
      const args = [];
      if (!eat(')')) {
        do args.push(compare());
        while (eat(','));
        if (!eat(')')) throw new Error('missing )');
      }
      return (values) => fn(...args.map((arg) => arg(values)));
    }
    if (token.name) {
      names.add(token.name);
      return (values) => values[token.name];
    }
    throw new Error('unexpected symbol');
  }
  function power() {
    const base = primary();
    if (!eat('^')) return base;
    const exponent = power();
    return (values) => Math.pow(base(values), exponent(values));
  }
  function product() {
    let left = power();
    for (;;) {
      const a = left;
      if (eat('*')) {
        const b = power();
        left = (values) => a(values) * b(values);
      } else if (eat('/')) {
        const b = power();
        left = (values) => a(values) / b(values);
      } else return left;
    }
  }
  function sum() {
    let left = product();
    for (;;) {
      const a = left;
      if (eat('+')) {
        const b = product();
        left = (values) => a(values) + b(values);
      } else if (eat('-')) {
        const b = product();
        left = (values) => a(values) - b(values);
      } else return left;
    }
  }
  function compare() {
    const left = sum();
    const check = COMPARE[tokens[pos]?.op];
    if (!check) return left;
    pos += 1;
    const right = sum();
    return (values) => (check(left(values), right(values)) ? 1 : 0);
  }

  const run = compare();
  if (pos !== tokens.length) throw new Error('extra symbols');
  return { run, names };
}
