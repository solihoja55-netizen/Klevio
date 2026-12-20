import { z } from 'zod';

// Рисунок к уроку математики или код к уроку IT: visual.figure.
// На фронтенде рисунок показывает LessonFigure, код показывает CodeWindow
const whole = (min, max) => z.number().int().min(min).max(max);
const coordinate = z.number().min(-1000).max(1000);
const text = z.string().trim().min(1).max(30);
const name = z.string().regex(/^[A-Z][0-9]?$/, 'Точка: заглавная латинская буква, можно с цифрой');
const pair = z.tuple([coordinate, coordinate]);
const interval = z
  .tuple([whole(-100, 100), whole(-100, 100)])
  .refine(([from, to]) => from <= 0 && to >= 0 && to > from, 'Промежуток должен включать ноль');

const geometry = z
  .strictObject({
    type: z.literal('geometry'),
    points: z.record(name, pair),
    polygons: z.array(z.array(name).min(3).max(12)).max(10).optional(),
    lines: z
      .array(z.strictObject({ from: name, to: name, dashed: z.boolean().optional() }))
      .max(30)
      .optional(),
    circles: z.array(z.strictObject({ center: name, through: name })).max(5).optional(),
    angles: z
      .array(z.strictObject({ names: z.tuple([name, name, name]), right: z.boolean().optional() }))
      .max(12)
      .optional(),
    labels: z
      .array(
        z.strictObject({
          between: z.array(name).min(1).max(4),
          text,
          dx: coordinate.optional(),
          dy: coordinate.optional(),
        }),
      )
      .max(20)
      .optional(),
  })
  .refine(
    ({ points, polygons = [], lines = [], circles = [], angles = [], labels = [] }) =>
      [
        ...polygons.flat(),
        ...lines.flatMap((line) => [line.from, line.to]),
        ...circles.flatMap((circle) => [circle.center, circle.through]),
        ...angles.flatMap((angle) => angle.names),
        ...labels.flatMap((label) => label.between),
      ].every((point) => Object.hasOwn(points, point)),
    'На чертеже есть точка, которой нет в points',
  );

export const lessonFigureSchema = z.discriminatedUnion(
  'type',
  [
    z.strictObject({
      type: z.literal('fractions'),
      items: z.array(z.strictObject({ parts: whole(1, 20), filled: whole(0, 60) })).min(1).max(4),
    }),
    z.strictObject({
      type: z.literal('grid'),
      rows: whole(1, 12),
      cols: whole(1, 12),
      filled: whole(0, 144),
    }),
    z
      .strictObject({
        type: z.literal('line'),
        min: whole(-100, 100),
        max: whole(-100, 100),
        from: coordinate.optional(),
        to: coordinate.optional(),
        points: z.array(z.strictObject({ at: coordinate })).max(10).optional(),
      })
      .refine(({ min, max }) => max > min && max - min <= 40, 'Прямая: от 1 до 40 делений'),
    z.strictObject({
      type: z.literal('column'),
      sign: z.enum(['+', '−', '×', ':']),
      rows: z.array(text).min(1).max(4),
      result: text,
    }),
    z.strictObject({ type: z.literal('places'), number: z.string().regex(/^\d{1,7}$/) }),
    z.strictObject({ type: z.literal('chips'), items: z.array(text).min(1).max(20) }),
    z.strictObject({ type: z.literal('road'), left: text, right: text, distance: text }),
    geometry,
    z.strictObject({
      type: z.literal('graph'),
      x: interval,
      y: interval,
      curves: z.array(z.array(pair).min(2).max(200)).max(4).optional(),
      points: z
        .array(z.strictObject({ x: coordinate, y: coordinate, text: text.optional() }))
        .max(10)
        .optional(),
    }),
    // html и js ученик меняет и запускает прямо в уроке. Остальное показываем с готовым output
    z.strictObject({
      type: z.literal('code'),
      language: z.enum(['html', 'js', 'jsx', 'python', 'sql', 'shell', 'json', 'text']),
      file: z.string().trim().min(1).max(40),
      code: z.string().min(1).max(4000),
      output: z.string().min(1).max(2000).optional(),
    }),
  ],
  'Неизвестный вид рисунка',
);
