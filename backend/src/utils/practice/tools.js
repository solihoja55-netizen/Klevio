// Общие помощники генераторов задач: случайные числа и запись формул

export const int = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = (list) => list[int(0, list.length - 1)];

// Повторяет make, пока числа не подойдут. Условия подобраны так, что хватает нескольких попыток
export function until(make, isGood) {
  for (let i = 0; i < 1000; i += 1) {
    const value = make();
    if (isGood(value)) {
      return value;
    }
  }
  throw new Error('Не удалось подобрать числа для задачи');
}

// Число нельзя назвать «ровно посередине»: 2,25 до десятых округляют по-разному
export const isClearRound = (x, digits) => {
  const rest = Math.abs(x * 10 ** digits) % 1;
  return rest > 0.01 && rest < 0.99 && Math.abs(rest - 0.5) > 0.01;
};

// Целое от min до max со случайным знаком
export const signed = (min, max) => int(min, max) * pick([1, -1]);

// Убирает хвосты вроде 0.30000000000000004 и «-0»
export const clean = (x) => Number(x.toFixed(6)) || 0;

// Число для формулы: настоящий минус вместо дефиса. Точку на запятую меняет сайт
export const num = (x) => String(clean(x)).replace('-', '−');

// Отрицательное число внутри выражения берём в скобки: 5 · (−3)
export const par = (x) => (x < 0 ? `(${num(x)})` : num(x));

// Продолжение суммы: « + 5» или « − 5», для нуля ничего
export const plus = (x) => (x === 0 ? '' : ` ${x < 0 ? '−' : '+'} ${num(Math.abs(x))}`);

// Число перед буквой: 1x → x, −1x → −x
export const term = (k, letter = 'x') => {
  if (Math.abs(k) === 1) {
    return k < 0 ? `−${letter}` : letter;
  }
  return `${num(k)}${letter}`;
};

// То же в середине суммы: « + 3x», « − x»
export const plusTerm = (k, letter = 'x') =>
  k === 0 ? '' : ` ${k < 0 ? '−' : '+'} ${term(Math.abs(k), letter)}`;

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a, b) => (a * b) / gcd(a, b);

// Дробь { num, den } в несократимом виде
export function fraction(top, bottom) {
  const k = gcd(top, bottom) * Math.sign(bottom);
  return { num: top / k || 0, den: bottom / k };
}

export const showFraction = ({ num: top, den }) => (den === 1 ? num(top) : `${num(top)}/${den}`);

// Правильная несократимая дробь со знаменателем до max
export function properFraction(max) {
  const [top, den] = until(
    () => [int(1, max - 1), int(2, max)],
    ([a, b]) => a < b && gcd(a, b) === 1,
  );
  return { num: top, den };
}

const SUPER = { '−': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', m: 'ᵐ', n: 'ⁿ' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
export const sup = (x) => [...num(x)].map((sign) => SUPER[sign]).join('');
export const sub = (x) => [...String(x)].map((sign) => SUB[sign]).join('');

// Данное в условии. name — ключ словаря practice.quantities (null: хватает одной буквы), unit — practice.units
export const given = (name, symbol, value, unit = null) => ({ name, symbol, value: num(value), unit });
export const find = (name, symbol, unit = null) => ({ name, symbol, unit });

// Единица внутри формулы: {km} сайт заменит на «км»
export const u = (unit) => (unit ? ` {${unit}}` : '');

// Задача «Дано / Найти» с решением в три строки: формула, подстановка, ответ
export function problem({ about, givens, target, formula, numbers, answer, ...rest }) {
  const value = clean(answer);
  return {
    ask: 'find',
    about,
    given: givens,
    find: target,
    answer: value,
    steps: [
      ['formula', formula],
      ['substitute', `${target.symbol} = ${numbers} = ${num(value)}${u(target.unit)}`],
    ],
    ...rest,
  };
}

// Три задачи на одну формулу y = a · b: найти y, a или b.
// make(level) → [a, b], names: { y, a, b } — [название, буква, единица]
export function product({ key, y, a, b, about, make }) {
  const target = ([name, symbol, unit]) => find(name, symbol, unit);
  const known = ([name, symbol, unit], value) => given(name, symbol, value, unit);
  return {
    [`${key}-${y[0]}`]: (level) => {
      const [p, q] = make(level);
      return problem({
        about,
        givens: [known(a, p), known(b, q)],
        target: target(y),
        formula: `${y[1]} = ${a[1]} · ${b[1]}`,
        numbers: `${num(p)} · ${num(q)}`,
        answer: p * q,
      });
    },
    [`${key}-${a[0]}`]: (level) => {
      const [p, q] = make(level);
      return problem({
        about,
        givens: [known(y, p * q), known(b, q)],
        target: target(a),
        formula: `${a[1]} = ${y[1]} : ${b[1]}`,
        numbers: `${num(p * q)} : ${num(q)}`,
        answer: p,
      });
    },
    [`${key}-${b[0]}`]: (level) => {
      const [p, q] = make(level);
      return problem({
        about,
        givens: [known(y, p * q), known(a, p)],
        target: target(b),
        formula: `${b[1]} = ${y[1]} : ${a[1]}`,
        numbers: `${num(p * q)} : ${num(p)}`,
        answer: q,
      });
    },
  };
}
