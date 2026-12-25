import { z } from 'zod';
import { parseFormula } from '../utils/calcExpr.js';

// Калькулятор урока «Бизнеса и финансов»: поля, которые меняет ученик, и формулы результатов.
// Формулы проверяем здесь же: они должны разбираться и использовать только имена своих полей

const text = (name, max) =>
  z.string(`${name}: нужна строка`).trim().min(1, `${name}: заполните поле`).max(max, `${name}: не длиннее ${max} символов`);
const number = (name) => z.number(`${name}: нужно число`);
const formula = text('Формула', 300);

const field = z.object(
  {
    key: z.string('Имя поля: нужна строка').regex(/^[a-z][a-z0-9]{0,15}$/, 'Имя поля: латинские буквы и цифры, до 16 знаков'),
    label: text('Название поля', 80),
    value: number('Значение'),
    // money — деньги, сайт подставит выбранную валюту; percent — проценты
    kind: z.enum(['money', 'percent', 'number'], 'kind: money, percent или number'),
    step: number('Шаг').positive('Шаг больше нуля').optional(),
    min: number('Минимум').optional(),
    max: number('Максимум').optional(),
  },
  'Поле: { key, label, value, kind }',
);

const result = z.object(
  {
    label: text('Название результата', 80),
    expr: formula,
    format: z.enum(['money', 'number', 'decimal', 'percent', 'months', 'years', 'flag'], 'Неизвестный формат результата'),
    big: z.boolean('big: true или false').optional(),
    tone: z.enum(['good', 'bad', 'sign'], 'tone: good, bad или sign').optional(),
    when: formula.optional(), // строку показываем, только если условие верно
  },
  'Результат: { label, expr, format }',
);

export const lessonCalculatorSchema = z
  .object(
    {
      title: text('Название калькулятора', 80),
      fields: z.array(field, 'Поля: нужен список').min(1, 'Добавьте хотя бы одно поле').max(6, 'Не больше 6 полей'),
      results: z.array(result, 'Результаты: нужен список').min(1, 'Добавьте хотя бы один результат').max(8, 'Не больше 8 результатов'),
      bar: z
        .array(z.object({ label: text('Подпись полосы', 60), expr: formula }, 'Полоса: { label, expr }'), 'Полоса: нужен список')
        .min(2, 'В полосе хотя бы две части')
        .max(5, 'В полосе не больше 5 частей')
        .optional(),
      note: text('Подсказка калькулятора', 200).optional(),
    },
    'Калькулятор: { title, fields, results }',
  )
  .superRefine((calc, ctx) => {
    const keys = new Set(calc.fields.map((f) => f.key));
    if (keys.size !== calc.fields.length) ctx.addIssue({ code: 'custom', message: 'Имена полей повторяются', path: ['fields'] });
    const check = (expr, path) => {
      try {
        const { names } = parseFormula(expr);
        const unknown = [...names].filter((name) => !keys.has(name));
        if (unknown.length) ctx.addIssue({ code: 'custom', message: `Нет такого поля: ${unknown.join(', ')}`, path });
      } catch (error) {
        ctx.addIssue({ code: 'custom', message: `Ошибка в формуле: ${error.message}`, path });
      }
    };
    calc.results.forEach((r, i) => {
      check(r.expr, ['results', i, 'expr']);
      if (r.when) check(r.when, ['results', i, 'when']);
    });
    calc.bar?.forEach((b, i) => check(b.expr, ['bar', i, 'expr']));
  });
