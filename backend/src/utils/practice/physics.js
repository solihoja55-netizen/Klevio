import { clean, find, given, int, isClearRound, num, pick, problem, product, until } from './tools.js';

// Физика: скорость, сила, работа, давление, закон Ома. g везде 10 м/с²

const G = given('gravity', 'g', 10, 'ms2');
const tens = (min, max) => int(min, max) * 10;
// На третьем уровне бывают половинки: 2,5
const half = (level, min, max) => (level === 3 ? int(min * 2, max * 2) / 2 : int(min, max));

// Первые буквы в названии шаблона не важны, главное — чтобы не повторялись
const speed = {
  ...product({
    key: 'car',
    y: ['distance', 's', 'km'], a: ['speed', 'v', 'kmh'], b: ['time', 't', 'h'],
    make: (level) => [level === 1 ? tens(2, 9) : int(3, 24) * 5, half(level, 2, 5 + level)],
  }),
  ...product({
    key: 'run',
    y: ['distance', 's', 'm'], a: ['speed', 'v', 'ms'], b: ['time', 't', 's'],
    make: (level) => [half(level, 2, 5 + level * 5), level === 1 ? tens(1, 6) : int(8, 90)],
  }),
  'to-ms'(level) {
    const v = int(1, 4 + level * 6);
    return {
      ask: 'convert', params: { unit: 'ms' }, expr: `${num(v * 3.6)} {kmh}`, answer: v, unit: 'ms',
      steps: [['result', `${num(v * 3.6)} : 3.6 = ${v} {ms}`]],
    };
  },
  'to-kmh'(level) {
    // Сначала числа кратны 5: ответ всегда целый. От 5 до 150 м/с, это 30 разных задач
    const v = level === 1 ? int(1, 30) * 5 : int(2, 10 + level * 10);
    return {
      ask: 'convert', params: { unit: 'kmh' }, expr: `${v} {ms}`, format: 'decimal', answer: clean(v * 3.6), unit: 'kmh',
      steps: [['result', `${v} · 3.6 = ${num(v * 3.6)} {kmh}`]],
    };
  },
};

const averageSpeed = {
  'two-parts'(level) {
    const [s1, t1, s2, t2] = until(
      () => [tens(2, 8 + level * 4), int(1, 2 + level), tens(2, 8 + level * 4), int(1, 2 + level)],
      ([a, p, b, q]) => (a + b) % (p + q) === 0 && a / p !== b / q,
    );
    return problem({
      about: 'twoParts',
      givens: [given('distance', 's₁', s1, 'km'), given('time', 't₁', t1, 'h'), given('distance', 's₂', s2, 'km'), given('time', 't₂', t2, 'h')],
      target: find('averageSpeed', 'v', 'kmh'),
      formula: 'v = (s₁ + s₂) : (t₁ + t₂)', numbers: `(${s1} + ${s2}) : (${t1} + ${t2})`, answer: (s1 + s2) / (t1 + t2),
    });
  },
  'two-speeds'(level) {
    const [v1, t1, v2, t2] = until(
      () => [tens(2, 9), int(1, 1 + level), tens(2, 9), int(1, 1 + level)],
      ([a, p, b, q]) => a !== b && (a * p + b * q) % (p + q) === 0,
    );
    return problem({
      about: 'twoParts',
      givens: [given('speed', 'v₁', v1, 'kmh'), given('time', 't₁', t1, 'h'), given('speed', 'v₂', v2, 'kmh'), given('time', 't₂', t2, 'h')],
      target: find('averageSpeed', 'v', 'kmh'),
      answer: (v1 * t1 + v2 * t2) / (t1 + t2),
      steps: [
        ['calculate', `s = ${v1} · ${t1} + ${v2} · ${t2} = ${v1 * t1 + v2 * t2} {km}`],
        ['result', `v = ${v1 * t1 + v2 * t2} : (${t1} + ${t2}) = ${num((v1 * t1 + v2 * t2) / (t1 + t2))} {kmh}`],
      ],
    });
  },
  rounded(level) {
    const [s, t] = until(() => [int(50, 100 * level), int(9, 9 + level * 10)], ([a, b]) => isClearRound(a / b, 1));
    return problem({
      givens: [given('distance', 's', s, 'm'), given('time', 't', t, 's')],
      target: find('averageSpeed', 'v', 'ms'),
      answer: s / t,
      format: 'tenths',
      steps: [['formula', 'v = s : t'], ['round', `v = ${s} : ${t} ≈ ${(s / t).toFixed(1)} {ms}`]],
    });
  },
  meeting(level) {
    const [v1, v2, t] = until(() => [int(8, 12 + level * 6) * 5, int(8, 12 + level * 6) * 5, int(2, 3 + level)], ([a, b]) => a !== b);
    const s = (v1 + v2) * t;
    return problem({
      about: 'meeting',
      givens: [given('distance', 's', s, 'km'), given('speed', 'v₁', v1, 'kmh'), given('speed', 'v₂', v2, 'kmh')],
      target: find('time', 't', 'h'),
      formula: 't = s : (v₁ + v₂)', numbers: `${s} : (${v1} + ${v2})`, answer: t,
    });
  },
};

const acceleration = {
  ...product({
    key: 'start',
    y: ['speedChange', 'Δv', 'ms'], a: ['acceleration', 'a', 'ms2'], b: ['time', 't', 's'],
    make: (level) => [half(level, 1, 3 + level), int(2, 6 + level * 4)],
  }),
  final(level) {
    const [v0, a, t] = [int(1, 5 + level * 5), int(1, 2 + level), int(2, 6 + level * 2)];
    return problem({
      givens: [given('startSpeed', 'v₀', v0, 'ms'), given('acceleration', 'a', a, 'ms2'), given('time', 't', t, 's')],
      target: find('speed', 'v', 'ms'), formula: 'v = v₀ + a · t', numbers: `${v0} + ${a} · ${t}`, answer: v0 + a * t,
    });
  },
};

const newton = product({
  key: 'newton',
  y: ['force', 'F', 'N'], a: ['mass', 'm', 'kg'], b: ['acceleration', 'a', 'ms2'],
  make: (level) => [int(2, 10 * level * level), half(level, 2, 4 + level * 2)],
});

function resultant(level, sign) {
  const [a, b] = until(() => [int(5, 20 * level), int(2, 20 * level)], ([p, q]) => p > q);
  return problem({
    about: sign > 0 ? 'sameDirection' : 'oppositeDirection',
    givens: [given('force', 'F₁', a, 'N'), given('force', 'F₂', b, 'N')],
    target: find('resultant', 'F', 'N'),
    formula: `F = F₁ ${sign > 0 ? '+' : '−'} F₂`, numbers: `${a} ${sign > 0 ? '+' : '−'} ${b}`, answer: a + sign * b,
  });
}

const force = {
  ...newton,
  'same-direction': (level) => resultant(level, 1),
  'opposite-direction': (level) => resultant(level, -1),
};

const weight = {
  weight(level) {
    const m = half(level, 2, 20 * level);
    return problem({ givens: [given('mass', 'm', m, 'kg'), G], target: find('weight', 'P', 'N'), formula: 'P = m · g', numbers: `${num(m)} · 10`, answer: m * 10 });
  },
  mass(level) {
    const m = half(level, 2, 20 * level);
    return problem({ givens: [given('weight', 'P', m * 10, 'N'), G], target: find('mass', 'm', 'kg'), formula: 'm = P : g', numbers: `${num(m * 10)} : 10`, answer: m });
  },
};

const hooke = product({
  key: 'hooke',
  y: ['elasticForce', 'F', 'N'], a: ['stiffness', 'k', 'Nm'], b: ['extension', 'x', 'm'],
  make: (level) => [tens(2, 10 * level), int(1, 4 + level * 2) / (level === 1 ? 10 : 20)],
});

const friction = product({
  key: 'friction',
  y: ['friction', 'F', 'N'], a: ['frictionFactor', 'μ', null], b: ['supportForce', 'N', 'N'],
  make: (level) => [int(1, 6) / (level === 3 ? 20 : 10), tens(2, 15 * level)],
});

const work = product({
  key: 'work',
  y: ['work', 'A', 'J'], a: ['force', 'F', 'N'], b: ['distance', 's', 'm'],
  make: (level) => [level === 1 ? tens(1, 10) : int(12, 60 * level), half(level, 2, 6 + level * 4)],
});

const power = product({
  key: 'power',
  y: ['work', 'A', 'J'], a: ['power', 'N', 'W'], b: ['time', 't', 's'],
  make: (level) => [level === 1 ? tens(1, 20) : int(4, 40 * level) * 5, int(2, 10 + level * 10)],
});

const energy = {
  potential(level) {
    const [m, h] = [half(level, 1, 5 * level), int(2, 8 + level * 6)];
    return problem({ givens: [given('mass', 'm', m, 'kg'), given('height', 'h', h, 'm'), G], target: find('potentialEnergy', 'E', 'J'), formula: 'E = m · g · h', numbers: `${num(m)} · 10 · ${h}`, answer: m * 10 * h });
  },
  height(level) {
    const [m, h] = [half(level, 1, 5 * level), int(2, 8 + level * 6)];
    return problem({ givens: [given('potentialEnergy', 'E', m * 10 * h, 'J'), given('mass', 'm', m, 'kg'), G], target: find('height', 'h', 'm'), formula: 'h = E : (m · g)', numbers: `${num(m * 10 * h)} : (${num(m)} · 10)`, answer: h });
  },
  kinetic(level) {
    const [m, v] = until(() => [int(1, 8 * level), int(2, 6 + level * 4)], ([a, b]) => (a * b) % 2 === 0);
    return problem({ givens: [given('mass', 'm', m, 'kg'), given('speed', 'v', v, 'ms')], target: find('kineticEnergy', 'E', 'J'), formula: 'E = m · v² : 2', numbers: `${m} · ${v * v} : 2`, answer: (m * v * v) / 2 });
  },
  efficiency(level) {
    const p = pick([[50, 60, 80], [45, 65, 75, 90], [32, 48, 56, 72, 84]][level - 1]);
    const all = int(2, 5 + level * 5) * 100;
    return problem({ givens: [given('usefulWork', 'A₁', (all * p) / 100, 'J'), given('totalWork', 'A₂', all, 'J')], target: find('efficiency', 'η', 'percent'), formula: 'η = A₁ : A₂ · 100%', numbers: `${(all * p) / 100} : ${all} · 100`, answer: p });
  },
};

const pressureSolid = {
  ...product({
    key: 'solid',
    y: ['force', 'F', 'N'], a: ['pressure', 'p', 'Pa'], b: ['area', 'S', 'm2'],
    make: (level) => [tens(2, 20 * level) * 10, pick([[2, 3, 4, 5], [0.5, 0.2, 0.4, 2], [0.02, 0.05, 0.04, 0.3]][level - 1])],
  }),
  convert(level) {
    const p = half(level, 1, 20 * level);
    return {
      ask: 'convert', params: { unit: 'Pa' }, expr: `${num(p)} {kPa}`, answer: p * 1000, unit: 'Pa',
      steps: [['result', `${num(p)} · 1000 = ${p * 1000} {Pa}`]],
    };
  },
  mass(level) {
    const area = pick([[1, 2, 4], [0.5, 0.2, 0.4], [0.05, 0.02, 0.04]][level - 1]);
    const p = tens(2, 10 * level) * 10;
    const m = clean((p * area) / 10);
    return problem({
      givens: [given('mass', 'm', m, 'kg'), given('area', 'S', area, 'm2'), G], target: find('pressure', 'p', 'Pa'), answer: p,
      steps: [['calculate', `F = ${num(m)} · 10 = ${num(m * 10)} {N}`], ['result', `p = ${num(m * 10)} : ${area} = ${p} {Pa}`]],
    });
  },
};

// Плотности жидкостей: вода, масло, спирт, морская вода
const liquid = (level) => [pick([1000, 900, 800, 1030].slice(0, level + 1)), half(level, 1, 4 + level * 6)];
const density = (value) => given('density', 'ρ', value, 'kgm3');

const pressureLiquid = {
  pressure(level) {
    const [r, h] = liquid(level);
    return problem({ about: 'liquid', givens: [density(r), given('depth', 'h', h, 'm'), G], target: find('pressure', 'p', 'Pa'), formula: 'p = ρ · g · h', numbers: `${r} · 10 · ${num(h)}`, answer: r * 10 * h });
  },
  depth(level) {
    const [r, h] = liquid(level);
    return problem({ about: 'liquid', givens: [given('pressure', 'p', r * 10 * h, 'Pa'), density(r), G], target: find('depth', 'h', 'm'), formula: 'h = p : (ρ · g)', numbers: `${num(r * 10 * h)} : (${r} · 10)`, answer: h });
  },
  density(level) {
    const [r, h] = liquid(level);
    return problem({ about: 'liquid', givens: [given('pressure', 'p', r * 10 * h, 'Pa'), given('depth', 'h', h, 'm'), G], target: find('density', 'ρ', 'kgm3'), formula: 'ρ = p : (g · h)', numbers: `${num(r * 10 * h)} : (10 · ${num(h)})`, answer: r });
  },
  buoyancy(level) {
    const [r] = liquid(level);
    const v = int(1, 9) / [10, 100, 1000][level - 1];
    return problem({ about: 'liquid', givens: [density(r), given('volume', 'V', v, 'm3'), G], target: find('buoyancy', 'F', 'N'), formula: 'F = ρ · g · V', numbers: `${r} · 10 · ${num(v)}`, answer: r * 10 * v });
  },
  'solid-density'(level) {
    const [r, v] = [pick([2700, 7800, 8900, 700, 2500]), int(1, 4 + level) / [1, 10, 100][level - 1]];
    return problem({ givens: [given('mass', 'm', r * v, 'kg'), given('volume', 'V', v, 'm3')], target: find('density', 'ρ', 'kgm3'), formula: 'ρ = m : V', numbers: `${num(r * v)} : ${num(v)}`, answer: r });
  },
};

const ohmRounded = (level) => {
  const [volts, r] = until(() => [pick([5, 9, 12, 24, 36, 220].slice(0, 2 + level * 2)), int(3, 15 * level)], ([a, b]) => a > b && isClearRound(a / b, 2));
  return problem({
    givens: [given('voltage', 'U', volts, 'V'), given('resistance', 'R', r, 'ohm')],
    target: find('current', 'I', 'A'),
    answer: volts / r,
    format: 'hundredths',
    steps: [['formula', 'I = U : R'], ['round', `I = ${volts} : ${r} ≈ ${(volts / r).toFixed(2)} {A}`]],
  });
};

const ohm = { rounded: ohmRounded, ...product({
  key: 'ohm',
  y: ['voltage', 'U', 'V'], a: ['current', 'I', 'A'], b: ['resistance', 'R', 'ohm'],
  make: (level) => [level === 1 ? int(1, 6) : int(1, 25) / (level === 2 ? 2 : 10), int(2, 15 * level)],
}) };

const R = (index, value) => given('resistance', `R${index}`, value, 'ohm');

const seriesCircuit = {
  total(level) {
    const [a, b, c] = [int(1, 15 * level), int(1, 15 * level), int(1, 15 * level)];
    return problem({ about: 'series', givens: [R('₁', a), R('₂', b), R('₃', c)], target: find('resistance', 'R', 'ohm'), formula: 'R = R₁ + R₂ + R₃', numbers: `${a} + ${b} + ${c}`, answer: a + b + c });
  },
  current(level) {
    const [a, b, i] = [int(1, 10 * level), int(1, 10 * level), half(level, 1, 3 + level)];
    const volts = (a + b) * i;
    return problem({
      about: 'series', givens: [R('₁', a), R('₂', b), given('voltage', 'U', volts, 'V')], target: find('current', 'I', 'A'), answer: i,
      steps: [['calculate', `R = ${a} + ${b} = ${a + b} {ohm}`], ['result', `I = ${num(volts)} : ${a + b} = ${num(i)} {A}`]],
    });
  },
};

const parallelCircuit = {
  equal(level) {
    const [n, r] = [int(2, 2 + level), int(1, 10 * level)];
    return problem({ about: 'parallel', givens: [given('resistorCount', 'n', n), R('₁', n * r)], target: find('resistance', 'R', 'ohm'), formula: 'R = R₁ : n', numbers: `${n * r} : ${n}`, answer: r });
  },
  two(level) {
    const [a, b] = until(() => [int(2, 12 * level), int(2, 12 * level)], ([p, q]) => p !== q && (p * q) % (p + q) === 0);
    return problem({ about: 'parallel', givens: [R('₁', a), R('₂', b)], target: find('resistance', 'R', 'ohm'), formula: 'R = R₁ · R₂ : (R₁ + R₂)', numbers: `${a} · ${b} : (${a} + ${b})`, answer: (a * b) / (a + b) });
  },
  current(level) {
    const [a, b] = [half(level, 1, 4 + level), half(level, 1, 4 + level)];
    return problem({ about: 'parallel', givens: [given('current', 'I₁', a, 'A'), given('current', 'I₂', b, 'A')], target: find('current', 'I', 'A'), formula: 'I = I₁ + I₂', numbers: `${num(a)} + ${num(b)}`, answer: a + b });
  },
};

const electricPower = {
  ...product({
    key: 'electric',
    y: ['power', 'P', 'W'], a: ['voltage', 'U', 'V'], b: ['current', 'I', 'A'],
    make: (level) => [pick([[10, 12, 20], [12, 24, 36, 110], [110, 220]][level - 1]), half(level, 1, 4 + level)],
  }),
  work(level) {
    const [p, t] = [tens(2, 20 * level), int(5, 30 * level)];
    return problem({ givens: [given('power', 'P', p, 'W'), given('time', 't', t, 's')], target: find('work', 'A', 'J'), formula: 'A = P · t', numbers: `${p} · ${t}`, answer: p * t });
  },
  heat(level) {
    const [i, r, t] = [int(1, 1 + level), int(2, 10 * level), int(2, 10 * level)];
    return problem({ givens: [given('current', 'I', i, 'A'), given('resistance', 'R', r, 'ohm'), given('time', 't', t, 's')], target: find('heat', 'Q', 'J'), formula: 'Q = I² · R · t', numbers: `${i * i} · ${r} · ${t}`, answer: i * i * r * t });
  },
};

export default {
  speed, averageSpeed, acceleration, force, weight, hooke, friction, work, power, energy,
  pressureSolid, pressureLiquid, ohm, seriesCircuit, parallelCircuit, electricPower,
};
