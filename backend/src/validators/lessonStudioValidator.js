import { z } from 'zod';
import { parseStudioExpr, templateParts } from '../utils/studioExpr.js';

// «Мастерская» урока «Дизайна и творчества». Два вида:
// - готовая деталь (palette, paint, cube…): params задают стартовые значения;
// - scene — конструктор: поля, фигуры с формулами, показатели и проверки.
// Формулы и шаблоны проверяем здесь же, чтобы сломанный урок не попал в базу

export const STUDIO_KINDS = ['palette', 'contrast', 'thirds', 'type', 'camera', 'fps', 'cube', 'perspective', 'draw', 'light', 'paint', 'scene'];
export const STUDIO_ITEM_TYPES = ['rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path', 'text', 'ngon'];
// Атрибуты фигур: короткое имя в уроке → атрибут SVG. Других атрибутов нет — ни style, ни ссылок
export const STUDIO_ATTRS = ['x', 'y', 'w', 'h', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points', 'd', 'fill', 'stroke', 'sw', 'opacity', 'size', 'weight', 'anchor', 'transform', 'dash', 'cap', 'n', 'rot', 'if'];
// После подстановки чисел в значении могут быть только эти символы: так не пролезут url(), кавычки и скрипты
export const SAFE_VALUE = /^[#\w\s.,%()+-]*$/;
export const isSafeValue = (value) => SAFE_VALUE.test(value) && !/url|expression/i.test(value);

const text = (name, max) =>
  z.string(`${name}: нужна строка`).trim().min(1, `${name}: заполните поле`).max(max, `${name}: не длиннее ${max} символов`);
const key = z.string('Имя поля: нужна строка').regex(/^[a-z][a-z0-9]{0,15}$/, 'Имя поля: латинские буквы и цифры, до 16 знаков');
const color = z.string('Цвет: нужна строка').regex(/^#[0-9a-f]{6}$/i, 'Цвет в виде #a1b2c3');
const number = (name) => z.number(`${name}: нужно число`);

const field = z.object(
  {
    key,
    label: text('Название поля', 60),
    // range — ползунок, color — выбор цвета, choice — кнопки вариантов, toggle — галочка, pos — скрытое поле для перетаскивания
    kind: z.enum(['range', 'color', 'choice', 'toggle', 'pos'], 'kind: range, color, choice, toggle или pos'),
    value: z.union([z.number(), color], 'Значение: число или цвет'),
    min: number('Минимум').optional(),
    max: number('Максимум').optional(),
    step: number('Шаг').positive('Шаг больше нуля').optional(),
    unit: z.string().max(6, 'Единица: не длиннее 6 символов').optional(),
    options: z.array(text('Вариант', 30)).min(2, 'Хотя бы два варианта').max(6, 'Не больше 6 вариантов').optional(),
  },
  'Поле: { key, label, kind, value }',
);

const item = z.object(
  {
    type: z.enum(STUDIO_ITEM_TYPES, `Фигура: ${STUDIO_ITEM_TYPES.join(', ')}`),
    attrs: z.partialRecord(z.enum(STUDIO_ATTRS, 'Неизвестный атрибут фигуры'), z.string().max(300, 'Атрибут: не длиннее 300 символов')),
    text: z.string().max(80, 'Текст фигуры: не длиннее 80 символов').optional(),
    drag: z.array(z.string()).min(1).max(2).optional(), // поля x и y, которые меняет перетаскивание
  },
  'Фигура: { type, attrs }',
);

const sceneShape = {
  size: z.string().regex(/^\d{2,4}x\d{2,4}$/, 'Размер сцены: например 320x200').optional(),
  bg: color.optional(),
  idle: text('Текст по умолчанию', 200).optional(),
  fields: z.array(field).min(1, 'Добавьте хотя бы одно поле').max(8, 'Не больше 8 полей').optional(),
  items: z.array(item).min(1, 'Добавьте хотя бы одну фигуру').max(40, 'Не больше 40 фигур').optional(),
  show: z.array(z.object({ label: text('Показатель', 60), expr: text('Формула', 300), format: z.enum(['number', 'decimal', 'percent', 'px', 's', 'deg']).optional() })).max(4, 'Не больше 4 показателей').optional(),
  checks: z.array(z.object({ expr: text('Условие', 300), text: text('Текст проверки', 200), tone: z.enum(['good', 'mid', 'bad', '']).optional() })).max(8, 'Не больше 8 проверок').optional(),
};

export const lessonStudioSchema = z
  .object(
    {
      kind: z.enum(STUDIO_KINDS, `Мастерская: ${STUDIO_KINDS.join(', ')}`),
      title: text('Название мастерской', 80),
      task: text('Задание', 300).optional(),
      note: text('Подсказка', 300).optional(),
      params: z.record(z.string().regex(/^[a-z]{1,16}$/), z.union([z.number(), z.string().max(120)])).optional(),
      ...sceneShape,
    },
    'Мастерская: { kind, title }',
  )
  .superRefine((studio, ctx) => {
    if (studio.kind !== 'scene') return;
    if (!studio.fields?.length || !studio.items?.length) {
      ctx.addIssue({ code: 'custom', message: 'Сцене нужны поля и фигуры', path: [] });
      return;
    }
    const keys = new Set(studio.fields.map((f) => f.key));
    if (keys.size !== studio.fields.length) ctx.addIssue({ code: 'custom', message: 'Имена полей повторяются', path: ['fields'] });
    const choice = new Set(studio.fields.filter((f) => f.kind === 'choice').map((f) => f.key));
    const colors = new Set(studio.fields.filter((f) => f.kind === 'color').map((f) => f.key));
    studio.fields.forEach((f, i) => {
      if (f.kind === 'choice' && !f.options) ctx.addIssue({ code: 'custom', message: 'У выбора нужны варианты', path: ['fields', i] });
      if (f.kind === 'color' && typeof f.value !== 'string') ctx.addIssue({ code: 'custom', message: 'У цвета значение — #цвет', path: ['fields', i] });
      if (f.kind !== 'color' && typeof f.value !== 'number') ctx.addIssue({ code: 'custom', message: 'Значение поля — число', path: ['fields', i] });
    });
    // числа для пробного расчёта: стартовые значения полей
    const values = Object.fromEntries(studio.fields.map((f) => [f.key, typeof f.value === 'number' ? f.value : 0]));
    const formula = (expr, path) => {
      try {
        const { names, run } = parseStudioExpr(expr);
        const unknown = [...names].filter((n) => !keys.has(n) || colors.has(n));
        if (unknown.length) ctx.addIssue({ code: 'custom', message: `Нет такого числового поля: ${unknown.join(', ')}`, path });
        else run(values);
      } catch (error) {
        ctx.addIssue({ code: 'custom', message: `Формула «${expr}»: ${error.message}`, path });
      }
    };
    studio.items.forEach((it, i) => {
      for (const [name, value] of Object.entries(it.attrs)) {
        const path = ['items', i, 'attrs', name];
        templateParts(value).forEach((part) => {
          if (part.text !== undefined) {
            if (!isSafeValue(part.text)) ctx.addIssue({ code: 'custom', message: `Недопустимые символы в «${value}»`, path });
          } else if (part.expr.startsWith('opt:')) {
            if (!choice.has(part.expr.slice(4))) ctx.addIssue({ code: 'custom', message: `Нет поля-выбора ${part.expr.slice(4)}`, path });
          } else if (!colors.has(part.expr)) formula(part.expr, path);
        });
      }
      if (it.text !== undefined)
        templateParts(it.text).forEach((part) => {
          if (part.expr === undefined) return;
          if (part.expr.startsWith('opt:')) {
            if (!choice.has(part.expr.slice(4))) ctx.addIssue({ code: 'custom', message: `Нет поля-выбора ${part.expr.slice(4)}`, path: ['items', i, 'text'] });
          } else formula(part.expr, ['items', i, 'text']);
        });
      (it.drag || []).forEach((k) => {
        if (k && !keys.has(k)) ctx.addIssue({ code: 'custom', message: `Перетаскивание: нет поля ${k}`, path: ['items', i, 'drag'] });
      });
    });
    (studio.show || []).forEach((s, i) => formula(s.expr, ['show', i, 'expr']));
    (studio.checks || []).forEach((c, i) => formula(c.expr, ['checks', i, 'expr']));
  });
