import { clean, find, given, int, isClearRound, num, pick, problem, until } from './tools.js';

// Геометрия: теорема Пифагора, площади, углы. Длины везде в сантиметрах

const TRIPLES = [[], [[3, 4, 5], [6, 8, 10], [5, 12, 13]], [[8, 15, 17], [7, 24, 25], [9, 12, 15], [20, 21, 29]], [[12, 35, 37], [9, 40, 41], [28, 45, 53], [16, 30, 34], [33, 56, 65]]];

// Стороны прямоугольного треугольника: два катета и гипотенуза, все целые
function triple(level) {
  const [a, b, c] = pick(TRIPLES[level]);
  const k = int(1, 3);
  return pick([[a * k, b * k, c * k], [b * k, a * k, c * k]]);
}

const cm = (name, symbol, value) => given(name, symbol, value, 'cm');

// Корень из суммы или разности квадратов
function rootSteps(symbol, formula, p, q, sign, result) {
  const mark = sign > 0 ? '+' : '−';
  return [
    ['formula', formula],
    ['substitute', `${symbol}² = ${p}² ${mark} ${q}² = ${p * p} ${mark} ${q * q} = ${result * result}`],
    ['takeRoot', `${symbol} = √${result * result} = ${result} {cm}`],
  ];
}

const pythagoras = {
  hypotenuse(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rightTriangle', givens: [cm('leg', 'a', a), cm('leg', 'b', b)], target: find('hypotenuse', 'c', 'cm'),
      answer: c, steps: rootSteps('c', 'c² = a² + b²', a, b, 1, c),
    });
  },
  rounded(level) {
    const [a, b] = until(() => [int(1, 4 + level * 4), int(1, 4 + level * 4)], ([p, q]) => isClearRound(Math.hypot(p, q), 1));
    const c = Math.hypot(a, b);
    return problem({
      about: 'rightTriangle', givens: [cm('leg', 'a', a), cm('leg', 'b', b)], target: find('hypotenuse', 'c', 'cm'),
      answer: c, format: 'tenths',
      steps: [
        ['formula', 'c² = a² + b²'],
        ['substitute', `c² = ${a}² + ${b}² = ${a * a + b * b}`],
        ['round', `c = √${a * a + b * b} ≈ ${c.toFixed(1)} {cm}`],
      ],
    });
  },
  leg(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rightTriangle', givens: [cm('leg', 'a', a), cm('hypotenuse', 'c', c)], target: find('leg', 'b', 'cm'),
      answer: b, steps: rootSteps('b', 'b² = c² − a²', c, a, -1, b),
    });
  },
  'rectangle-diagonal'(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rectangle', givens: [cm('side', 'a', a), cm('side', 'b', b)], target: find('diagonal', 'd', 'cm'),
      answer: c, steps: rootSteps('d', 'd² = a² + b²', a, b, 1, c),
    });
  },
  'rectangle-side'(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rectangle', givens: [cm('side', 'a', a), cm('diagonal', 'd', c)], target: find('side', 'b', 'cm'),
      answer: b, steps: rootSteps('b', 'b² = d² − a²', c, a, -1, b),
    });
  },
  'isosceles-height'(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'isosceles', givens: [cm('equalSide', 'b', c), cm('base', 'a', 2 * a)], target: find('height', 'h', 'cm'),
      answer: b,
      steps: [['calculate', `${2 * a} : 2 = ${a}`], ...rootSteps('h', 'h² = b² − (a : 2)²', c, a, -1, b)],
    });
  },
  'isosceles-base'(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'isosceles', givens: [cm('equalSide', 'b', c), cm('height', 'h', b)], target: find('base', 'a', 'cm'),
      answer: 2 * a,
      steps: [
        ['formula', '(a : 2)² = b² − h²'],
        ['substitute', `${c}² − ${b}² = ${a * a}; √${a * a} = ${a}`],
        ['result', `a = 2 · ${a} = ${2 * a} {cm}`],
      ],
    });
  },
  'rhombus-side'(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rhombus', givens: [cm('diagonal', 'd₁', 2 * a), cm('diagonal', 'd₂', 2 * b)], target: find('side', 'a', 'cm'),
      answer: c,
      steps: [['calculate', `${2 * a} : 2 = ${a}; ${2 * b} : 2 = ${b}`], ...rootSteps('a', 'a² = (d₁ : 2)² + (d₂ : 2)²', a, b, 1, c)],
    });
  },
  perimeter(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rightTriangle', givens: [cm('leg', 'a', a), cm('leg', 'b', b)], target: find('perimeter', 'P', 'cm'),
      answer: a + b + c,
      steps: [...rootSteps('c', 'c² = a² + b²', a, b, 1, c), ['result', `P = ${a} + ${b} + ${c} = ${a + b + c} {cm}`]],
    });
  },
  area(level) {
    const [a, b, c] = triple(level);
    return problem({
      about: 'rightTriangle', givens: [cm('leg', 'a', a), cm('hypotenuse', 'c', c)], target: find('area', 'S', 'cm2'),
      answer: (a * b) / 2,
      steps: [...rootSteps('b', 'b² = c² − a²', c, a, -1, b), ['result', `S = ${a} · ${b} : 2 = ${(a * b) / 2} {cm2}`]],
    });
  },
  'square-diagonal'(level) {
    const a = int(2, 5 + level * 5);
    return problem({
      about: 'square', givens: [cm('side', 'a', a)], target: find('squaredDiagonal', 'd²', 'cm2'),
      formula: 'd² = a² + a²', numbers: `${a * a} + ${a * a}`, answer: 2 * a * a,
    });
  },
};

const side = (level) => int(2, 6 + level * 6);
const sides = (level) => until(() => [side(level), side(level)], ([a, b]) => a !== b);
const S = find('area', 'S', 'cm2');
const area = (value) => given('area', 'S', value, 'cm2');

const areaRectangle = {
  rectangle(level) {
    const [a, b] = sides(level);
    return problem({ about: 'rectangle', givens: [cm('side', 'a', a), cm('side', 'b', b)], target: S, formula: 'S = a · b', numbers: `${a} · ${b}`, answer: a * b });
  },
  side(level) {
    const [a, b] = sides(level);
    return problem({ about: 'rectangle', givens: [area(a * b), cm('side', 'a', a)], target: find('side', 'b', 'cm'), formula: 'b = S : a', numbers: `${a * b} : ${a}`, answer: b });
  },
  square(level) {
    const a = side(level);
    return problem({ about: 'square', givens: [cm('perimeter', 'P', 4 * a)], target: S, answer: a * a, steps: [['calculate', `a = ${4 * a} : 4 = ${a} {cm}`], ['result', `S = ${a} · ${a} = ${a * a} {cm2}`]] });
  },
  perimeter(level) {
    const [a, b] = sides(level);
    return problem({ about: 'rectangle', givens: [area(a * b), cm('side', 'a', a)], target: find('perimeter', 'P', 'cm'), answer: 2 * (a + b), steps: [['calculate', `b = ${a * b} : ${a} = ${b} {cm}`], ['result', `P = 2 · (${a} + ${b}) = ${2 * (a + b)} {cm}`]] });
  },
};

// Произведение должно быть чётным: площадь треугольника без половинок
const evenPair = (level) => until(() => sides(level), ([a, b]) => (a * b) % 2 === 0);

const areaTriangle = {
  parallelogram(level) {
    const [a, h] = sides(level);
    return problem({ about: 'parallelogram', givens: [cm('side', 'a', a), cm('height', 'h', h)], target: S, formula: 'S = a · h', numbers: `${a} · ${h}`, answer: a * h });
  },
  triangle(level) {
    const [a, h] = evenPair(level);
    return problem({ about: 'triangle', givens: [cm('side', 'a', a), cm('height', 'h', h)], target: S, formula: 'S = a · h : 2', numbers: `${a} · ${h} : 2`, answer: (a * h) / 2 });
  },
  right(level) {
    const [a, b] = evenPair(level);
    return problem({ about: 'rightTriangle', givens: [cm('leg', 'a', a), cm('leg', 'b', b)], target: S, formula: 'S = a · b : 2', numbers: `${a} · ${b} : 2`, answer: (a * b) / 2 });
  },
  height(level) {
    const [a, h] = evenPair(level);
    return problem({ about: 'triangle', givens: [area((a * h) / 2), cm('side', 'a', a)], target: find('height', 'h', 'cm'), formula: 'h = 2 · S : a', numbers: `2 · ${(a * h) / 2} : ${a}`, answer: h });
  },
};

const trapezoidSides = (level) => until(() => [side(level), side(level), side(level)], ([a, b, h]) => a > b && ((a + b) * h) % 2 === 0);

const areaTrapezoid = {
  trapezoid(level) {
    const [a, b, h] = trapezoidSides(level);
    return problem({ about: 'trapezoid', givens: [cm('base', 'a', a), cm('base', 'b', b), cm('height', 'h', h)], target: S, formula: 'S = (a + b) · h : 2', numbers: `(${a} + ${b}) · ${h} : 2`, answer: ((a + b) * h) / 2 });
  },
  height(level) {
    const [a, b, h] = trapezoidSides(level);
    const s = ((a + b) * h) / 2;
    return problem({ about: 'trapezoid', givens: [area(s), cm('base', 'a', a), cm('base', 'b', b)], target: find('height', 'h', 'cm'), formula: 'h = 2 · S : (a + b)', numbers: `2 · ${s} : (${a} + ${b})`, answer: h });
  },
  rhombus(level) {
    const [p, q] = evenPair(level);
    return problem({ about: 'rhombus', givens: [cm('diagonal', 'd₁', p), cm('diagonal', 'd₂', q)], target: S, formula: 'S = d₁ · d₂ : 2', numbers: `${p} · ${q} : 2`, answer: (p * q) / 2 });
  },
};

const PI = { name: null, symbol: 'π', value: '3.14', unit: null };
const circleRadius = (level) => (level === 1 ? int(1, 10) : int(2, 8 + level * 5));

const circle = {
  area(level) {
    const r = circleRadius(level);
    return problem({ about: 'circle', givens: [cm('radius', 'r', r), PI], target: S, formula: 'S = π · r²', numbers: `3.14 · ${r * r}`, answer: 3.14 * r * r, format: 'decimal' });
  },
  length(level) {
    const r = circleRadius(level);
    return problem({ about: 'circle', givens: [cm('radius', 'r', r), PI], target: find('circumference', 'C', 'cm'), formula: 'C = 2 · π · r', numbers: `2 · 3.14 · ${r}`, answer: 2 * 3.14 * r, format: 'decimal' });
  },
  radius(level) {
    const r = circleRadius(level);
    const s = clean(3.14 * r * r);
    return problem({ about: 'circle', givens: [area(s), PI], target: find('radius', 'r', 'cm'), answer: r, steps: [['formula', 'r² = S : π'], ['substitute', `r² = ${num(s)} : 3.14 = ${r * r}`], ['takeRoot', `r = √${r * r} = ${r} {cm}`]] });
  },
};

const degrees = (name, symbol, value) => given(name, symbol, value, 'degree');
const angle = (symbol) => find('angle', symbol, 'degree');
// Первый уровень — круглые градусы, дальше любые
const deg = (level, min, max) => (level === 1 ? int(Math.ceil(min / 10), Math.floor(max / 10)) * 10 : int(min, max));

const anglesPair = {
  adjacent(level) {
    const a = deg(level, 20, 160);
    return problem({ about: 'adjacentAngles', givens: [degrees('angle', 'α', a)], target: angle('β'), formula: 'α + β = 180°', numbers: `180 − ${a}`, answer: 180 - a });
  },
  vertical(level) {
    const a = deg(level, 20, 85);
    return problem({ about: 'verticalAngles', givens: [{ name: 'angles', symbol: 'α + β', value: num(2 * a), unit: 'degree' }], target: angle('α'), formula: 'α = β', numbers: `${2 * a} : 2`, answer: a });
  },
  ratio(level) {
    const [a, b] = until(() => [int(1, 3 + level), int(2, 7 + level)], ([p, q]) => p < q && 180 % (p + q) === 0);
    const one = 180 / (a + b);
    return problem({ about: 'adjacentAngles', givens: [{ name: 'angles', symbol: 'α : β', value: `${a} : ${b}`, unit: null }], target: angle('β'), answer: b * one, steps: [['calculate', `180 : (${a} + ${b}) = ${one}`], ['result', `β = ${one} · ${b} = ${one * b}{degree}`]] });
  },
  difference(level) {
    const a = deg(level, 95, 160);
    const diff = 2 * a - 180;
    return problem({ about: 'adjacentAngles', givens: [{ name: 'angles', symbol: 'α − β', value: num(diff), unit: 'degree' }], target: angle('α'), formula: 'α + β = 180°', numbers: `(180 + ${diff}) : 2`, answer: a });
  },
};

const anglesTriangle = {
  third(level) {
    const [a, b] = until(() => [deg(level, 20, 120), deg(level, 20, 120)], ([p, q]) => p + q < 170);
    return problem({ about: 'triangle', givens: [degrees('angle', 'α', a), degrees('angle', 'β', b)], target: angle('γ'), formula: 'α + β + γ = 180°', numbers: `180 − ${a} − ${b}`, answer: 180 - a - b });
  },
  right(level) {
    const a = deg(level, 10, 80);
    return problem({ about: 'rightTriangle', givens: [degrees('acuteAngle', 'α', a)], target: find('acuteAngle', 'β', 'degree'), formula: 'α + β = 90°', numbers: `90 − ${a}`, answer: 90 - a });
  },
  'isosceles-top'(level) {
    const a = deg(level, 20, 85);
    return problem({ about: 'isosceles', givens: [degrees('baseAngle', 'α', a)], target: find('topAngle', 'β', 'degree'), formula: 'β = 180° − 2 · α', numbers: `180 − 2 · ${a}`, answer: 180 - 2 * a });
  },
  'isosceles-base'(level) {
    const a = deg(level, 20, 85);
    const top = 180 - 2 * a;
    return problem({ about: 'isosceles', givens: [degrees('topAngle', 'β', top)], target: find('baseAngle', 'α', 'degree'), formula: 'α = (180° − β) : 2', numbers: `(180 − ${top}) : 2`, answer: a });
  },
  exterior(level) {
    const [a, b] = until(() => [deg(level, 20, 110), deg(level, 20, 110)], ([p, q]) => p + q < 170);
    return problem({ about: 'triangle', givens: [degrees('angle', 'α', a), degrees('angle', 'β', b)], target: find('exteriorAngle', 'δ', 'degree'), formula: 'δ = α + β', numbers: `${a} + ${b}`, answer: a + b });
  },
};

const REGULAR = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];

const anglesPolygon = {
  sum(level) {
    const n = int(4, 6 + level * 5);
    return problem({ about: 'polygon', givens: [given('sideCount', 'n', n)], target: find('angleSum', 'S', 'degree'), formula: 'S = 180° · (n − 2)', numbers: `180 · (${n} − 2)`, answer: 180 * (n - 2) });
  },
  regular(level) {
    const n = pick(REGULAR.slice(0, 4 + level * 3));
    return problem({ about: 'regularPolygon', givens: [given('sideCount', 'n', n)], target: angle('α'), formula: 'α = 180° · (n − 2) : n', numbers: `180 · (${n} − 2) : ${n}`, answer: (180 * (n - 2)) / n });
  },
  count(level) {
    const n = pick(REGULAR.slice(0, 4 + level * 3));
    const a = (180 * (n - 2)) / n;
    return problem({ about: 'regularPolygon', givens: [degrees('angle', 'α', a)], target: find('sideCount', 'n'), formula: 'n = 360° : (180° − α)', numbers: `360 : (180 − ${a})`, answer: n });
  },
  fourth(level) {
    const [a, b, c] = until(() => [deg(level, 50, 130), deg(level, 50, 130), deg(level, 50, 130)], (x) => x[0] + x[1] + x[2] > 200 && x[0] + x[1] + x[2] < 320);
    return problem({ about: 'quadrilateral', givens: [degrees('angle', 'α', a), degrees('angle', 'β', b), degrees('angle', 'γ', c)], target: angle('δ'), formula: 'α + β + γ + δ = 360°', numbers: `360 − ${a} − ${b} − ${c}`, answer: 360 - a - b - c });
  },
};

export default { pythagoras, areaRectangle, areaTriangle, areaTrapezoid, circle, anglesPair, anglesTriangle, anglesPolygon };
