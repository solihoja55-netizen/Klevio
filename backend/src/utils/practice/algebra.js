import { find, fraction, given, int, lcm, num, par, pick, plus, plusTerm, problem, showFraction, signed, sub, sup, term, until } from './tools.js';

// Алгебра: линейные и квадратные уравнения, системы, степени, прогрессии

// Корень уравнения: на первом уровне только положительный
const root = (level) => (level === 1 ? int(1, 10) : signed(1, 5 + level * 4));
const solve = (expr, answer, steps, ask = 'solve') => ({ ask, expr, answer, steps });
const last = (k, right) => ['divideBoth', `x = ${num(right)} : ${par(k)} = ${num(right / k)}`];

const linearSimple = {
  add(level) {
    const x = root(level);
    const a = signed(2, 9 * level);
    return solve(`x${plus(a)} = ${num(x + a)}`, x, [
      ['moveNumbers', `x = ${num(x + a)}${plus(-a)} = ${num(x)}`],
    ]);
  },
  times(level) {
    const x = root(level);
    const k = level === 1 ? int(2, 9) : signed(2, 12);
    return solve(`${term(k)} = ${num(k * x)}`, x, [last(k, k * x)]);
  },
  'two-steps'(level) {
    const x = root(level);
    const k = int(2, 4 + level * 2);
    const b = signed(1, 10 * level);
    return solve(`${term(k)}${plus(b)} = ${num(k * x + b)}`, x, [
      ['moveNumbers', `${term(k)} = ${num(k * x + b)}${plus(-b)} = ${num(k * x)}`],
      last(k, k * x),
    ]);
  },
  minus(level) {
    const x = root(level);
    const k = int(2, 4 + level * 2);
    const b = int(5, 20 * level);
    return solve(`${b} − ${term(k)} = ${num(b - k * x)}`, x, [
      ['moveNumbers', `−${term(k)} = ${num(b - k * x)} − ${b} = ${num(-k * x)}`],
      last(-k, -k * x),
    ]);
  },
  divided(level) {
    const y = root(level);
    const k = int(2, 4 + level * 2);
    const b = signed(1, 8 * level);
    return solve(`x/${k}${plus(b)} = ${num(y + b)}`, y * k, [
      ['moveNumbers', `x/${k} = ${num(y + b)}${plus(-b)} = ${num(y)}`],
      ['multiplyBoth', `x = ${num(y)} · ${k} = ${num(y * k)}`],
    ]);
  },
};

const linearHard = {
  'both-sides'(level) {
    const x = root(level);
    const c = int(1, 3 + level);
    const a = c + int(1, 3 + level * 2);
    const b = signed(1, 9 * level);
    const d = (a - c) * x + b;
    return solve(`${term(a)}${plus(b)} = ${term(c)}${plus(d)}`, x, [
      ['moveTerms', `${term(a)} − ${term(c)} = ${num(d)}${plus(-b)}`],
      ['calculate', `${term(a - c)} = ${num(d - b)}`],
      ...(a - c === 1 ? [] : [last(a - c, d - b)]),
    ]);
  },
  brackets(level) {
    const x = root(level);
    const k = int(2, 3 + level * 2);
    const b = signed(1, 5 * level);
    const right = k * (x + b);
    return solve(`${k}(x${plus(b)}) = ${num(right)}`, x, [
      ['openBrackets', `${term(k)}${plus(k * b)} = ${num(right)}`],
      ['moveNumbers', `${term(k)} = ${num(right)}${plus(-k * b)} = ${num(k * x)}`],
      last(k, k * x),
    ]);
  },
  'two-brackets'(level) {
    // a(x + b) = c(x + d): x подбираем так, чтобы d вышло целым
    const [a, c, b, x] = until(
      () => [int(3, 5 + level), int(2, 4), signed(1, 3 + level * 2), root(level)],
      ([p, r, q, y]) => p > r && (p * (y + q)) % r === 0 && (p * (y + q)) / r !== y,
    );
    const d = (a * (x + b)) / c - x;
    return solve(`${a}(x${plus(b)}) = ${c}(x${plus(d)})`, x, [
      ['openBrackets', `${term(a)}${plus(a * b)} = ${term(c)}${plus(c * d)}`],
      ['moveTerms', `${term(a - c)} = ${num(c * d - a * b)}`],
      ...(a - c === 1 ? [] : [last(a - c, c * d - a * b)]),
    ]);
  },
  'fraction-line'(level) {
    const [k, b, c, x] = until(
      () => [int(2, 3 + level), signed(1, 9), int(2, 4 + level), root(level)],
      ([p, q, r, y]) => (p * y + q) % r === 0,
    );
    const right = (k * x + b) / c;
    return solve(`(${term(k)}${plus(b)})/${c} = ${num(right)}`, x, [
      ['multiplyBoth', `${term(k)}${plus(b)} = ${num(right * c)}`],
      ['moveNumbers', `${term(k)} = ${num(right * c)}${plus(-b)} = ${num(k * x)}`],
      last(k, k * x),
    ]);
  },
  'two-fractions'(level) {
    const [a, b] = until(() => [int(2, 3 + level), int(3, 4 + level * 2)], ([p, q]) => p < q);
    const den = lcm(a, b);
    const x = den * (level === 1 ? 1 : pick([1, 2, -1, 3].slice(0, level + 1)));
    const right = x / a + x / b;
    const k = den / a + den / b;
    return solve(`x/${a} + x/${b} = ${num(right)}`, x, [
      ['multiplyBoth', `${term(den / a)} + ${term(den / b)} = ${num(right * den)}`],
      ['calculate', `${term(k)} = ${num(right * den)}`],
      last(k, right * den),
    ]);
  },
  decimal(level) {
    const x = root(level) * 2;
    const k = pick([0.5, 1.5, 2.5, 0.2, 0.4].slice(0, level + 2));
    const b = signed(1, 6 * level);
    return solve(`${num(k)}x${plus(b)} = ${num(k * x + b)}`, x, [
      ['moveNumbers', `${num(k)}x = ${num(k * x + b)}${plus(-b)} = ${num(k * x)}`],
      last(k, k * x),
    ]);
  },
};

const quadraticSimple = {
  square(level) {
    const x = int(2, 5 + level * 4);
    return solve(
      `x² = ${x * x}`,
      x,
      [['twoRoots', `x₁ = ${x}; x₂ = −${x}`]],
      'rootBig',
    );
  },
  'k-square'(level) {
    const x = int(2, 4 + level * 3);
    const k = int(2, 3 + level * 2);
    return solve(
      `${k}x² − ${k * x * x} = 0`,
      -x,
      [
        ['moveNumbers', `${k}x² = ${k * x * x}`],
        ['divideBoth', `x² = ${x * x}`],
        ['twoRoots', `x₁ = ${x}; x₂ = −${x}`],
      ],
      'rootSmall',
    );
  },
  'no-number'(level) {
    const k = int(1, level * 2);
    const x = signed(2, 4 + level * 3);
    return solve(
      `${term(k, 'x²')}${plusTerm(-k * x)} = 0`,
      x,
      [
        ['factor', `${term(k)}(x${plus(-x)}) = 0`],
        ['twoRoots', `x₁ = 0; x₂ = ${num(x)}`],
      ],
      'rootNotZero',
    );
  },
  shifted(level) {
    const a = signed(1, 3 + level * 2);
    const b = int(2, 4 + level * 2);
    return solve(
      `(x${plus(a)})² = ${b * b}`,
      b - a,
      [
        ['twoCases', `x${plus(a)} = ${b}; x${plus(a)} = −${b}`],
        ['twoRoots', `x₁ = ${num(b - a)}; x₂ = ${num(-b - a)}`],
      ],
      'rootBig',
    );
  },
};

// Уравнение a(x − p)(x − q) = 0 с целыми корнями p < q
function quadratic(level, hasA = false) {
  const max = 3 + level * 3;
  const [p, q] = until(
    () => (level === 1 ? [int(1, max), int(1, max)] : [signed(1, max), signed(1, max)]),
    ([x, y]) => x < y && x + y !== 0,
  );
  const a = hasA ? int(2, 1 + level) : 1;
  return { a, b: -a * (p + q), c: a * p * q, p, q };
}

const equation = ({ a, b, c }) => `${term(a, 'x²')}${plusTerm(b)}${plus(c)} = 0`;

function solveByD({ a, b, c, p, q }) {
  const d = b * b - 4 * a * c;
  const r = Math.sqrt(d);
  return [
    ['discriminant', `D = ${par(b)}² − 4 · ${a} · ${par(c)} = ${d}; √D = ${r}`],
    ['rootFormula', `x₁ = (${num(-b)} − ${r}) : ${2 * a} = ${num(p)}; x₂ = (${num(-b)} + ${r}) : ${2 * a} = ${num(q)}`],
  ];
}

function rootTask(level, hasA, isBig) {
  const data = quadratic(level, hasA);
  return solve(equation(data), isBig ? data.q : data.p, solveByD(data), isBig ? 'rootBig' : 'rootSmall');
}

const quadraticFull = {
  discriminant(level) {
    const data = quadratic(level, level > 1);
    const { a, b, c } = data;
    return solve(
      equation(data),
      b * b - 4 * a * c,
      [
        ['formula', 'D = b² − 4ac'],
        ['substitute', `D = ${par(b)}² − 4 · ${a} · ${par(c)} = ${b * b - 4 * a * c}`],
      ],
      'discriminant',
    );
  },
  'big-root': (level) => rootTask(level, false, true),
  'small-root': (level) => rootTask(level, false, false),
  'big-root-a': (level) => rootTask(level, true, true),
  'small-root-a': (level) => rootTask(level, true, false),
};

const vieta = {
  sum(level) {
    const data = quadratic(level);
    return solve(equation(data), data.p + data.q, [['vieta', `x₁ + x₂ = −b = ${num(-data.b)}`]], 'rootSum');
  },
  product(level) {
    const data = quadratic(level);
    return solve(equation(data), data.c, [['vieta', `x₁ · x₂ = c = ${num(data.c)}`]], 'rootProduct');
  },
  second(level) {
    const data = quadratic(level);
    const { p, q, b } = data;
    return {
      ask: 'rootSecond',
      params: { root: num(p) },
      expr: equation(data),
      answer: q,
      steps: [
        ['vieta', `x₁ + x₂ = ${num(-b)}`],
        ['result', `x₂ = ${num(-b)}${plus(-p)} = ${num(q)}`],
      ],
    };
  },
};

// Система с целым решением. want: x, y или sum — что спрашиваем
function answerFor(want, x, y) {
  return {
    x: { ask: 'systemX', answer: x, extra: [] },
    y: { ask: 'systemY', answer: y, extra: [] },
    sum: { ask: 'systemSum', answer: x + y, extra: [['result', `x + y = ${num(x)}${plus(y)} = ${num(x + y)}`]] },
  }[want];
}

function pairXY(level) {
  return until(() => [root(level), root(level)], ([x, y]) => x !== y);
}

function sumSystem(level, want) {
  const [x, y] = pairXY(level);
  const { ask, answer, extra } = answerFor(want, x, y);
  return solve(`x + y = ${num(x + y)}\nx − y = ${num(x - y)}`, answer, [
    ['addBoth', `2x = ${num(2 * x)}; x = ${num(x)}`],
    ['substitute', `y = ${num(x + y)}${plus(-x)} = ${num(y)}`],
    ...extra,
  ], ask);
}

function substitutionSystem(level, want) {
  const [x, y] = pairXY(level);
  const k = int(2, 2 + level);
  const b = y - k * x;
  const a = int(1, 1 + level);
  const total = a * x + y;
  const { ask, answer, extra } = answerFor(want, x, y);
  return solve(`y = ${term(k)}${plus(b)}\n${term(a)} + y = ${num(total)}`, answer, [
    ['substitute', `${term(a)} + ${term(k)}${plus(b)} = ${num(total)}`],
    ['calculate', `${term(a + k)} = ${num(total - b)}; x = ${num(x)}`],
    ['substitute', `y = ${k} · ${par(x)}${plus(b)} = ${num(y)}`],
    ...extra,
  ], ask);
}

// ax + by = m, cx − by = n: игреки сокращаются при сложении
function additionSystem(level, want) {
  const [x, y] = pairXY(level);
  const [a, c, b] = [int(1, 2 + level), int(2, 3 + level), int(2, 3 + level)];
  const [m, n] = [a * x + b * y, c * x - b * y];
  const { ask, answer, extra } = answerFor(want, x, y);
  return solve(`${term(a)} + ${term(b, 'y')} = ${num(m)}\n${term(c)} − ${term(b, 'y')} = ${num(n)}`, answer, [
    ['addBoth', `${term(a + c)} = ${num(m + n)}; x = ${num(x)}`],
    ['substitute', `${term(b, 'y')} = ${num(m)}${plus(-a * x)} = ${num(b * y)}; y = ${num(y)}`],
    ...extra,
  ], ask);
}

const systems = {
  'plus-minus-x': (level) => sumSystem(level, 'x'),
  'plus-minus-y': (level) => sumSystem(level, 'y'),
  'plus-minus-sum': (level) => {
    // В условии нельзя написать x + y: это и есть ответ
    const [x, y] = pairXY(level);
    return solve(`2x + y = ${num(2 * x + y)}\nx − y = ${num(x - y)}`, x + y, [
      ['addBoth', `3x = ${num(3 * x)}; x = ${num(x)}`],
      ['substitute', `y = ${num(x)}${plus(-(x - y))} = ${num(y)}`],
      ['result', `x + y = ${num(x)}${plus(y)} = ${num(x + y)}`],
    ], 'systemSum');
  },
  'substitution-x': (level) => substitutionSystem(level, 'x'),
  'substitution-y': (level) => substitutionSystem(level, 'y'),
  'substitution-sum': (level) => substitutionSystem(level, 'sum'),
  'addition-x': (level) => additionSystem(level, 'x'),
  'addition-y': (level) => additionSystem(level, 'y'),
  'addition-sum': (level) => additionSystem(level, 'sum'),
  ratio(level) {
    const y = int(1, 4 + level * 4);
    const k = int(2, 2 + level);
    const x = k * y;
    return solve(`x = ${term(k, 'y')}\nx + y = ${x + y}`, x, [
      ['substitute', `${term(k, 'y')} + y = ${x + y}`],
      ['calculate', `${k + 1}y = ${x + y}; y = ${y}`],
      ['substitute', `x = ${k} · ${y} = ${x}`],
    ], 'systemX');
  },
};

// Основание и показатель, чтобы ответ не был огромным
function power(level) {
  return until(() => [int(2, 4 + level * 3), int(2, 2 + level)], ([a, n]) => a ** n <= 1000);
}
const chain = (a, n) => Array(n).fill(par(a)).join(' · ');
const compute = (expr, answer, steps) => ({ ask: 'compute', expr, answer, steps });

const powerCompute = {
  simple(level) {
    const [a, n] = power(level);
    return compute(`${a}${sup(n)}`, a ** n, [['calculate', `${chain(a, n)} = ${a ** n}`]]);
  },
  negative(level) {
    const [a, n] = power(level);
    return compute(`(−${a})${sup(n)}`, (-a) ** n, [['calculate', `${chain(-a, n)} = ${num((-a) ** n)}`]]);
  },
  outside(level) {
    const [a, n] = power(level);
    const b = int(1, 20);
    return compute(`${b} − ${a}${sup(n)}`, b - a ** n, [
      ['calculate', `${a}${sup(n)} = ${chain(a, n)} = ${a ** n}`],
      ['result', `${b} − ${a ** n} = ${num(b - a ** n)}`],
    ]);
  },
  sum(level) {
    const [a, n] = power(level);
    const [b, m] = power(level);
    return compute(`${a}${sup(n)} + ${b}${sup(m)}`, a ** n + b ** m, [
      ['calculate', `${a}${sup(n)} = ${a ** n}; ${b}${sup(m)} = ${b ** m}`],
      ['result', `${a ** n} + ${b ** m} = ${a ** n + b ** m}`],
    ]);
  },
  times(level) {
    const [a, n] = until(() => power(level), ([p, q]) => p ** q <= 250);
    const k = int(2, 4 + level);
    return compute(`${k} · ${a}${sup(n)}`, k * a ** n, [
      ['calculate', `${a}${sup(n)} = ${a ** n}`],
      ['result', `${k} · ${a ** n} = ${k * a ** n}`],
    ]);
  },
};

const powerRules = {
  multiply(level) {
    const [m, n] = [int(2, 4 + level * 3), int(2, 4 + level * 3)];
    return solve(`aᵐ = a${sup(m)} · a${sup(n)}`, m + n, [
      ['formula', 'aˣ · aʸ = aˣ⁺ʸ'],
      ['result', `m = ${m} + ${n} = ${m + n}`],
    ], 'exponent');
  },
  divide(level) {
    const n = int(2, 4 + level * 2);
    const m = n + int(2, 4 + level * 3);
    return solve(`aᵐ = a${sup(m)} : a${sup(n)}`, m - n, [
      ['formula', 'aˣ : aʸ = aˣ⁻ʸ'],
      ['result', `m = ${m} − ${n} = ${m - n}`],
    ], 'exponent');
  },
  nested(level) {
    const [m, n] = [int(2, 3 + level * 2), int(2, 3 + level * 2)];
    return solve(`aᵐ = (a${sup(m)})${sup(n)}`, m * n, [
      ['formula', '(aˣ)ʸ = aˣʸ'],
      ['result', `m = ${m} · ${n} = ${m * n}`],
    ], 'exponent');
  },
  mixed(level) {
    const [a, b] = [int(4, 6 + level * 3), int(2, 5 + level * 2)];
    const c = int(2, a + b - 2);
    return solve(`aᵐ = a${sup(a)} · a${sup(b)} : a${sup(c)}`, a + b - c, [
      ['formula', 'aˣ · aʸ = aˣ⁺ʸ; aˣ : aʸ = aˣ⁻ʸ'],
      ['result', `m = ${a} + ${b} − ${c} = ${a + b - c}`],
    ], 'exponent');
  },
  'big-numbers'(level) {
    const a = pick([2, 3, 5]);
    const left = int(1, a === 2 ? 3 + level : 1 + level);
    const n = int(5, 6 + level * 4);
    return compute(`${a}${sup(n + left)} : ${a}${sup(n)}`, a ** left, [
      ['formula', 'aˣ : aʸ = aˣ⁻ʸ'],
      ['result', `${a}${sup(left)} = ${a ** left}`],
    ]);
  },
};

const powerNegative = {
  minus(level) {
    const [a, n] = until(() => [int(2, 5 + level * 2), int(1, 1 + level)], ([p, q]) => p ** q <= 1000);
    return {
      ...compute(`${a}${sup(-n)}`, { num: 1, den: a ** n }, [
        ['formula', 'a⁻ⁿ = 1/aⁿ'],
        ['result', `1/${a}${sup(n)} = 1/${a ** n}`],
      ]),
      format: 'fraction',
    };
  },
  'zero-plus'(level) {
    const [a, b, n] = [int(2, 50 * level), int(2, 6 + level * 2), int(2, 3)];
    return compute(`${a}⁰ + ${b}${sup(n)}`, 1 + b ** n, [
      ['formula', 'a⁰ = 1'],
      ['result', `1 + ${b ** n} = ${1 + b ** n}`],
    ]);
  },
  'minus-times'(level) {
    const [a, n] = [int(2, 3 + level), int(1, 1 + (level > 1))];
    const k = until(() => int(2, 5 + level * 5), (x) => x % a ** n !== 0);
    const f = fraction(k, a ** n);
    return {
      ...compute(`${k} · ${a}${sup(-n)}`, f, [
        ['formula', 'a⁻ⁿ = 1/aⁿ'],
        ['result', `${k} · 1/${a ** n} = ${showFraction(f)}`],
      ]),
      format: 'fraction',
    };
  },
};

function arithmetic(level) {
  const d = level === 1 ? int(2, 6) : signed(2, 3 + level * 3);
  return { a: level === 1 ? int(1, 10) : signed(1, 10 * level), d, n: int(5, 6 + level * 5) };
}

const progression = (about, givens, target, formula, numbers, answer) =>
  problem({ about, givens, target, formula, numbers, answer });
const AR = 'arithmeticProgression';
const GEO = 'geometricProgression';

const arithmeticProgression = {
  nth(level) {
    const { a, d, n } = arithmetic(level);
    return progression(AR, [given('firstTerm', 'a₁', a), given('difference', 'd', d)],
      find('term', `a${sub(n)}`), 'aₙ = a₁ + d · (n − 1)',
      `${num(a)}${d < 0 ? ' −' : ' +'} ${Math.abs(d)} · ${n - 1}`, a + d * (n - 1));
  },
  next(level) {
    const { a, d } = arithmetic(level);
    const row = [0, 1, 2, 3].map((i) => num(a + d * i));
    return {
      ask: 'nextTerm', about: AR, expr: `${row.join('; ')}; …`, answer: a + d * 4,
      steps: [
        ['calculate', `d = ${num(a + d)}${plus(-a)} = ${num(d)}`],
        ['result', `${num(a + d * 3)}${plus(d)} = ${num(a + d * 4)}`],
      ],
    };
  },
  difference(level) {
    const { a, d, n } = arithmetic(level);
    const last = a + d * (n - 1);
    return progression(AR, [given('firstTerm', 'a₁', a), given('term', `a${sub(n)}`, last)],
      find('difference', 'd'), 'd = (aₙ − a₁) : (n − 1)',
      `(${num(last)}${plus(-a)}) : ${n - 1}`, d);
  },
  count(level) {
    const { a, d, n } = arithmetic(level);
    const last = a + d * (n - 1);
    return progression(AR,
      [given('firstTerm', 'a₁', a), given('difference', 'd', d), given('term', 'aₙ', last)],
      find('termCount', 'n'), 'n = (aₙ − a₁) : d + 1',
      `(${num(last)}${plus(-a)}) : ${par(d)} + 1`, n);
  },
};

const arithmeticSum = {
  ends(level) {
    const { a, d, n } = arithmetic(level);
    const last = a + d * (n - 1);
    return progression(AR,
      [given('firstTerm', 'a₁', a), given('term', `a${sub(n)}`, last), given('termCount', 'n', n)],
      find('sum', `S${sub(n)}`), 'Sₙ = (a₁ + aₙ) · n : 2',
      `(${num(a)}${plus(last)}) · ${n} : 2`, ((a + last) * n) / 2);
  },
  difference(level) {
    const { a, d, n } = arithmetic(level);
    return progression(AR,
      [given('firstTerm', 'a₁', a), given('difference', 'd', d), given('termCount', 'n', n)],
      find('sum', `S${sub(n)}`), 'Sₙ = (2a₁ + d · (n − 1)) · n : 2',
      `(${num(2 * a)}${plus(d * (n - 1))}) · ${n} : 2`, ((2 * a + d * (n - 1)) * n) / 2);
  },
  natural(level) {
    const n = int(5, 10 + level * 30);
    return {
      ask: 'compute', expr: `1 + 2 + 3 + … + ${n}`, answer: (n * (n + 1)) / 2,
      steps: [['formula', 'Sₙ = (a₁ + aₙ) · n : 2'], ['substitute', `(1 + ${n}) · ${n} : 2 = ${(n * (n + 1)) / 2}`]],
    };
  },
};

function geometric(level) {
  return { b: int(1, 2 + level * 2), q: level === 1 ? int(2, 3) : pick([2, 3, 4, -2, -3]), n: int(4, 4 + level) };
}

const geometricProgression = {
  nth(level) {
    const { b, q, n } = geometric(level);
    return progression(GEO, [given('firstTerm', 'b₁', b), given('ratio', 'q', q)],
      find('term', `b${sub(n)}`), 'bₙ = b₁ · qⁿ⁻¹',
      `${b} · ${par(q)}${sup(n - 1)}`, b * q ** (n - 1));
  },
  ratio(level) {
    const { b, q, n } = geometric(level);
    const term1 = b * q ** (n - 1);
    return progression(GEO, [given('term', `b${sub(n)}`, term1), given('term', `b${sub(n + 1)}`, term1 * q)],
      find('ratio', 'q'), 'q = bₙ₊₁ : bₙ', `${num(term1 * q)} : ${par(term1)}`, q);
  },
  first(level) {
    const { b, q, n } = geometric(level);
    const value = b * q ** (n - 1);
    return progression(GEO, [given('ratio', 'q', q), given('term', `b${sub(n)}`, value)],
      find('firstTerm', 'b₁'), 'b₁ = bₙ : qⁿ⁻¹', `${num(value)} : ${par(q ** (n - 1))}`, b);
  },
  sum(level) {
    const { b, q, n } = geometric(level);
    return progression(GEO,
      [given('firstTerm', 'b₁', b), given('ratio', 'q', q), given('termCount', 'n', n)],
      find('sum', `S${sub(n)}`), 'Sₙ = b₁ · (qⁿ − 1) : (q − 1)',
      `${b} · (${num(q ** n)} − 1) : ${par(q - 1)}`, (b * (q ** n - 1)) / (q - 1));
  },
  next(level) {
    const { b, q } = geometric(level);
    const row = [0, 1, 2, 3].map((i) => num(b * q ** i));
    return {
      ask: 'nextTerm', about: GEO, expr: `${row.join('; ')}; …`, answer: b * q ** 4,
      steps: [
        ['calculate', `q = ${num(b * q)} : ${b} = ${num(q)}`],
        ['result', `${num(b * q ** 3)} · ${par(q)} = ${num(b * q ** 4)}`],
      ],
    };
  },
};

export default {
  linearSimple, linearHard, quadraticSimple, quadraticFull, vieta, systems,
  powerCompute, powerRules, powerNegative, arithmeticProgression, arithmeticSum, geometricProgression,
};
