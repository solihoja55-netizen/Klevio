import { clean, find, fraction, gcd, given, int, isClearRound, lcm, num, pick, problem, properFraction, showFraction, until } from './tools.js';

// Арифметика: дроби, проценты, пропорции. level 1–3 — насколько большие числа

const MAX_DEN = [0, 6, 10, 15];

// Две дроби, результат которых не целый: иначе это уже не задача на дроби
function pair(level, result) {
  return until(
    () => {
      const a = properFraction(MAX_DEN[level]);
      const b = properFraction(MAX_DEN[level]);
      return { a, b, r: result(a, b) };
    },
    ({ a, b, r }) => r.den > 1 && r.num > 0 && !(a.num === b.num && a.den === b.den),
  );
}

const text = ({ num: top, den }) => `${top}/${den}`;

// Последний шаг: сокращаем, только если есть что
function reduceStep(top, den) {
  const result = fraction(top, den);
  return result.den === den ? [] : [['reduce', `${num(top)}/${den} = ${showFraction(result)}`]];
}

const fractionTask = (expr, result, steps, ask = 'compute') => ({
  ask,
  expr,
  format: 'fraction',
  answer: result,
  steps,
});

function addTask(level, sign) {
  const add = (a, b) => fraction(a.num * b.den + sign * b.num * a.den, a.den * b.den);
  const { a, b, r } = until(() => pair(level, add), ({ a: x, b: y }) => x.den !== y.den);
  const den = lcm(a.den, b.den);
  const [p, q] = [(a.num * den) / a.den, (b.num * den) / b.den];
  const mark = sign > 0 ? '+' : '−';
  return fractionTask(`${text(a)} ${mark} ${text(b)}`, r, [
    ['commonDen', `${text(a)} = ${p}/${den}; ${text(b)} = ${q}/${den}`],
    ['calculate', `${p}/${den} ${mark} ${q}/${den} = ${p + sign * q}/${den}`],
    ...reduceStep(p + sign * q, den),
  ]);
}

function sameDenTask(level, sign) {
  const den = int(5, 6 + level * 6);
  const [a, b] = until(
    () => [int(1, den - 1), int(1, den - 1)],
    ([x, y]) => x + sign * y > 0 && fraction(x + sign * y, den).den > 1,
  );
  const mark = sign > 0 ? '+' : '−';
  return fractionTask(`${a}/${den} ${mark} ${b}/${den}`, fraction(a + sign * b, den), [
    ['calculate', `${a}/${den} ${mark} ${b}/${den} = ${a + sign * b}/${den}`],
    ...reduceStep(a + sign * b, den),
  ]);
}

const fractionReduce = {
  reduce(level) {
    const f = properFraction(MAX_DEN[level]);
    const k = int(2, 2 + level * 4);
    return fractionTask(
      `${f.num * k}/${f.den * k}`,
      f,
      [
        ['commonFactor', String(k)],
        ['reduce', `${f.num * k}/${f.den * k} = ${text(f)}`],
      ],
      'reduce',
    );
  },
  'equal-top'(level) {
    const f = properFraction(MAX_DEN[level]);
    const k = int(2, 3 + level * 3);
    return {
      ask: 'solve',
      expr: `${text(f)} = x/${f.den * k}`,
      answer: f.num * k,
      steps: [
        ['calculate', `${f.den * k} : ${f.den} = ${k}`],
        ['result', `x = ${f.num} · ${k} = ${f.num * k}`],
      ],
    };
  },
  improper(level) {
    const f = properFraction(MAX_DEN[level]);
    const whole = int(1, 2 + level * 2);
    const top = whole * f.den + f.num;
    return {
      ask: 'solve',
      expr: `${whole} ${text(f)} = x/${f.den}`,
      answer: top,
      steps: [['result', `x = ${whole} · ${f.den} + ${f.num} = ${top}`]],
    };
  },
};

const fractionAdd = {
  'same-plus': (level) => sameDenTask(level, 1),
  'same-minus': (level) => sameDenTask(level, -1),
  plus: (level) => addTask(level, 1),
  minus: (level) => addTask(level, -1),
  'one-minus'(level) {
    const f = properFraction(MAX_DEN[level] + 4);
    const r = fraction(f.den - f.num, f.den);
    return fractionTask(`1 − ${text(f)}`, r, [
      ['commonDen', `1 = ${f.den}/${f.den}`],
      ['calculate', `${f.den}/${f.den} − ${text(f)} = ${f.den - f.num}/${f.den}`],
    ]);
  },
};

const fractionMultiply = {
  times(level) {
    const { a, b, r } = pair(level, (x, y) => fraction(x.num * y.num, x.den * y.den));
    return fractionTask(`${text(a)} · ${text(b)}`, r, [
      ['calculate', `(${a.num} · ${b.num})/(${a.den} · ${b.den}) = ${a.num * b.num}/${a.den * b.den}`],
      ...reduceStep(a.num * b.num, a.den * b.den),
    ]);
  },
  divide(level) {
    const { a, b, r } = pair(level, (x, y) => fraction(x.num * y.den, x.den * y.num));
    return fractionTask(`${text(a)} : ${text(b)}`, r, [
      ['flip', `${text(a)} : ${text(b)} = ${text(a)} · ${b.den}/${b.num}`],
      ['calculate', `(${a.num} · ${b.den})/(${a.den} · ${b.num}) = ${a.num * b.den}/${a.den * b.num}`],
      ...reduceStep(a.num * b.den, a.den * b.num),
    ]);
  },
  'times-whole'(level) {
    const [f, k] = until(
      () => [properFraction(MAX_DEN[level]), int(2, 3 + level * 3)],
      ([x, y]) => fraction(x.num * y, x.den).den > 1,
    );
    return fractionTask(`${text(f)} · ${k}`, fraction(f.num * k, f.den), [
      ['calculate', `(${f.num} · ${k})/${f.den} = ${f.num * k}/${f.den}`],
      ...reduceStep(f.num * k, f.den),
    ]);
  },
  part(level) {
    const f = properFraction(MAX_DEN[level]);
    const whole = f.den * int(2, 4 + level * 5);
    return problem({
      givens: [given('whole', 'a', whole), { name: 'part', symbol: '', value: text(f), unit: null }],
      target: find('partValue', 'b'),
      formula: `b = a · ${text(f)}`,
      numbers: `${whole} : ${f.den} · ${f.num}`,
      answer: (whole / f.den) * f.num,
    });
  },
};

const PERCENTS = [[], [10, 20, 25, 50], [5, 15, 30, 40, 60, 75], [4, 8, 12, 35, 45, 65, 85, 95]];

// Число, от которого p процентов — целое
function wholeFor(level, percent) {
  return (100 / gcd(100, percent)) * int(2, 5 + level * 5);
}

const percent = {
  of(level) {
    const p = pick(PERCENTS[level]);
    const a = wholeFor(level, p);
    return problem({
      givens: [given('whole', 'a', a), given('percent', 'p', p, 'percent')],
      target: find('partValue', 'b'),
      formula: 'b = a · p : 100',
      numbers: `${a} · ${p} : 100`,
      answer: (a * p) / 100,
    });
  },
  whole(level) {
    const p = pick(PERCENTS[level]);
    const a = wholeFor(level, p);
    const b = (a * p) / 100;
    return problem({
      givens: [given('partValue', 'b', b), given('percent', 'p', p, 'percent')],
      target: find('whole', 'a'),
      formula: 'a = b : p · 100',
      numbers: `${b} : ${p} · 100`,
      answer: a,
    });
  },
  rate(level) {
    const p = pick(PERCENTS[level]);
    const a = wholeFor(level, p);
    const b = (a * p) / 100;
    return problem({
      givens: [given('partValue', 'b', b), given('whole', 'a', a)],
      target: find('percent', 'p', 'percent'),
      formula: 'p = b : a · 100',
      numbers: `${b} : ${a} · 100`,
      answer: p,
    });
  },
  rounded(level) {
    const [b, a] = until(
      () => [int(1, 20 * level), int(3, 30 * level)],
      ([x, y]) => x < y && isClearRound((x / y) * 100, 1),
    );
    const p = (b / a) * 100;
    return problem({
      givens: [given('partValue', 'b', b), given('whole', 'a', a)],
      target: find('percent', 'p', 'percent'),
      answer: p,
      format: 'tenths',
      steps: [
        ['formula', 'p = b : a · 100'],
        ['round', `p = ${b} : ${a} · 100 ≈ ${p.toFixed(1)} {percent}`],
      ],
    });
  },
  decimal(level) {
    const p = level === 1 ? int(1, 9) * 10 : int(1, level === 2 ? 99 : 250);
    return {
      ask: 'asDecimal',
      expr: `${p}%`,
      format: 'decimal',
      answer: clean(p / 100),
      steps: [['result', `${p} : 100 = ${num(p / 100)}`]],
    };
  },
};

function changeTask(level, sign) {
  const p = pick(PERCENTS[level].filter((x) => x < 90));
  const a = wholeFor(level, p) * 10;
  const change = (a * p) / 100;
  return problem({
    about: sign > 0 ? 'increase' : 'discount',
    givens: [given('price', 'a', a), given('percent', 'p', p, 'percent')],
    target: find('newPrice', 'b'),
    answer: a + sign * change,
    steps: [
      ['calculate', `${a} · ${p} : 100 = ${change}`],
      ['result', `b = ${a} ${sign > 0 ? '+' : '−'} ${change} = ${a + sign * change}`],
    ],
  });
}

function oldPriceTask(level, sign) {
  const p = pick(PERCENTS[level].filter((x) => x < 90));
  const a = wholeFor(level, p) * 10;
  const b = a + (sign * a * p) / 100;
  const left = 100 + sign * p;
  return problem({
    about: sign > 0 ? 'increase' : 'discount',
    givens: [given('newPrice', 'b', b), given('percent', 'p', p, 'percent')],
    target: find('price', 'a'),
    answer: a,
    steps: [
      ['calculate', `100% ${sign > 0 ? '+' : '−'} ${p}% = ${left}%`],
      ['result', `a = ${b} : ${left} · 100 = ${a}`],
    ],
  });
}

const percentChange = {
  discount: (level) => changeTask(level, -1),
  increase: (level) => changeTask(level, 1),
  'before-discount': (level) => oldPriceTask(level, -1),
  'before-increase': (level) => oldPriceTask(level, 1),
  rate(level) {
    const p = pick(PERCENTS[level].filter((x) => x < 90));
    const a = wholeFor(level, p) * 10;
    const cut = (a * p) / 100;
    return problem({
      about: 'discount',
      givens: [given('price', 'a', a), given('newPrice', 'b', a - cut)],
      target: find('percent', 'p', 'percent'),
      answer: p,
      steps: [
        ['calculate', `${a} − ${a - cut} = ${cut}`],
        ['result', `p = ${cut} : ${a} · 100 = ${p} {percent}`],
      ],
    });
  },
  twice(level) {
    const [p, q] = [pick([10, 20, 50]), pick([10, 20, 50])];
    const a = int(1, 4 + level * 5) * 100;
    const middle = a * (1 - p / 100);
    return problem({
      about: 'discount',
      givens: [
        given('price', 'a', a),
        given('percent', 'p₁', p, 'percent'),
        given('percent', 'p₂', q, 'percent'),
      ],
      target: find('newPrice', 'b'),
      answer: middle * (1 - q / 100),
      steps: [
        ['calculate', `${a} − ${a} · ${p} : 100 = ${num(middle)}`],
        ['result', `b = ${num(middle)} − ${num(middle)} · ${q} : 100 = ${num(middle * (1 - q / 100))}`],
      ],
    });
  },
};

// Четыре целых числа a/b = c/d
function ratios(level) {
  const f = properFraction(5 + level * 3);
  const k = int(2, 3 + level * 2);
  const m = until(() => int(2, 4 + level * 3), (x) => x !== k);
  return [f.num * k, f.den * k, f.num * m, f.den * m];
}

// at — где стоит x: 0 a, 1 b, 2 c, 3 d. Крест-накрест: a · d = b · c
function proportionTask(level, at) {
  const values = ratios(level);
  const [a, b, c, d] = values.map((value, i) => (i === at ? 'x' : value));
  const [p, q, r] = [
    [b, c, d],
    [a, d, c],
    [a, d, b],
    [b, c, a],
  ][at];
  return {
    ask: 'solve',
    expr: `${a}/${b} = ${c}/${d}`,
    answer: values[at],
    steps: [
      ['cross', `${a} · ${d} = ${b} · ${c}`],
      ['result', `x = ${p} · ${q} : ${r} = ${values[at]}`],
    ],
  };
}

function shareTask(level, isBig) {
  const [a, b] = until(() => [int(1, 3 + level * 2), int(2, 4 + level * 2)], ([x, y]) => x < y && gcd(x, y) === 1);
  const one = int(2, 4 + level * 6);
  const n = one * (a + b);
  const part = isBig ? b : a;
  return {
    ask: isBig ? 'shareBig' : 'shareSmall',
    params: { n, a, b },
    answer: part * one,
    steps: [
      ['calculate', `${n} : (${a} + ${b}) = ${one}`],
      ['result', `${one} · ${part} = ${one * part}`],
    ],
  };
}

const proportions = {
  'find-a': (level) => proportionTask(level, 0),
  'find-b': (level) => proportionTask(level, 1),
  'find-c': (level) => proportionTask(level, 2),
  'find-d': (level) => proportionTask(level, 3),
  direct(level) {
    const [a, b] = until(() => [int(2, 4 + level * 3), int(2, 5 + level * 4)], ([x, y]) => x !== y);
    const one = int(2, 5 + level * 5);
    return {
      ask: 'direct',
      expr: `${a} → ${a * one}\n${b} → x`,
      answer: b * one,
      steps: [
        ['calculate', `${a * one} : ${a} = ${one}`],
        ['result', `x = ${one} · ${b} = ${b * one}`],
      ],
    };
  },
  inverse(level) {
    const [a, b, x] = until(
      () => {
        const p = int(2, 6 + level * 3);
        const q = int(2, 6 + level * 3);
        return [p, q, (lcm(p, q) / q) * int(1, 1 + level)];
      },
      ([p, q, r]) => p !== q && (q * r) % p === 0 && r > 1,
    );
    const y = (b * x) / a;
    return {
      ask: 'inverse',
      expr: `${a} → ${y}\n${b} → x`,
      answer: x,
      steps: [
        ['calculate', `${a} · ${y} = ${a * y}`],
        ['result', `x = ${a * y} : ${b} = ${x}`],
      ],
    };
  },
  'share-big': (level) => shareTask(level, true),
  'share-small': (level) => shareTask(level, false),
  'map-real'(level) {
    const scale = pick([100, 1000, 10000]) * int(1, 1 + level * 2);
    const cm = int(2, 4 + level * 4);
    return problem({
      about: 'map',
      givens: [
        { name: 'scale', symbol: '', value: `1 : ${scale}`, unit: null },
        given('mapDistance', 'a', cm, 'cm'),
      ],
      target: find('distance', 's', 'm'),
      answer: (cm * scale) / 100,
      steps: [
        ['calculate', `${cm} · ${scale} = ${cm * scale} {cm}`],
        ['result', `s = ${cm * scale} : 100 = ${(cm * scale) / 100} {m}`],
      ],
    });
  },
  'map-paper'(level) {
    const scale = pick([100, 1000, 10000]) * int(1, 1 + level * 2);
    const cm = int(2, 4 + level * 4);
    const real = (cm * scale) / 100;
    return problem({
      about: 'map',
      givens: [
        { name: 'scale', symbol: '', value: `1 : ${scale}`, unit: null },
        given('distance', 's', real, 'm'),
      ],
      target: find('mapDistance', 'a', 'cm'),
      answer: cm,
      steps: [
        ['calculate', `${real} · 100 = ${real * 100} {cm}`],
        ['result', `a = ${real * 100} : ${scale} = ${cm} {cm}`],
      ],
    });
  },
};

export default { fractionReduce, fractionAdd, fractionMultiply, percent, percentChange, proportions };
