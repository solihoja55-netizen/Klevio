import { clean, gcd, num, showFraction } from './tools.js';

// Проверка ответа ученика. Он пишет строку: 12, −3, 0,75, 3/4 или 1 1/2

const EXACT = 1e-9;
const DIGITS = { tenths: 1, hundredths: 2 };
const isFraction = (answer) => typeof answer === 'object';

export function getFormat({ format, answer }) {
  if (format) {
    return format;
  }
  return Number.isInteger(answer) ? 'integer' : 'decimal';
}

// Арабские, персидские и индийские цифры → обычные. В этих языках ими набирают на телефоне
const ZEROS = [0x0660, 0x06f0, 0x0966]; // код нуля, остальные цифры идут следом
function toPlainDigits(text) {
  return text.replace(/[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f]/g, (sign) => {
    const code = sign.charCodeAt(0);
    return String(code - ZEROS.findLast((zero) => zero <= code));
  });
}

// Возвращает { num, den } или null, если это не число
export function parseAnswer(raw) {
  const text = toPlainDigits(raw)
    .trim()
    .replace(/[−–—]/g, '-')
    .replace(/[٫,]/g, '.')
    .replace(/\s*([/-])\s*/g, '$1');
  const mixed = text.match(/^(-?)(?:(\d{1,9})\s+)?(\d{1,9})\/(\d{1,9})$/);
  if (mixed) {
    const [, minus, whole = 0, top, bottom] = mixed;
    const den = Number(bottom);
    return den === 0 ? null : { num: (minus ? -1 : 1) * (Number(whole) * den + Number(top)), den, isFraction: true };
  }
  const plain = text.replace(/\s/g, ''); // «1 200»
  if (!/^[-+]?\d{1,12}(\.\d{1,6})?$/.test(plain)) {
    return null;
  }
  return { num: Number(plain), den: 1, isFraction: false };
}

export function isRight({ answer, format }, given) {
  const value = given.num / given.den;
  if (isFraction(answer)) {
    return Math.abs(given.num * answer.den - answer.num * given.den) < EXACT;
  }
  const digits = DIGITS[format];
  if (!digits) {
    return Math.abs(value - answer) < EXACT;
  }
  // Округлённый ответ. Более точный тоже верный: 3,33 вместо 3,3
  const rounded = clean(Number(answer.toFixed(digits)));
  return Math.abs(value - rounded) < EXACT || Math.abs(value - answer) < 10 ** -(digits + 1);
}

// Дробь верная, но её можно сократить: 6/8 вместо 3/4
export function isUnreduced({ format }, given) {
  return format === 'fraction' && given.isFraction && gcd(given.num, given.den) > 1;
}

// Правильный ответ для показа, без единицы
export function showAnswer({ answer, format }) {
  if (isFraction(answer)) {
    return showFraction(answer);
  }
  return num(DIGITS[format] ? Number(answer.toFixed(DIGITS[format])) : answer);
}
