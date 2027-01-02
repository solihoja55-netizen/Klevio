import { z } from 'zod';
import { findStepProblems, STEP_GOALS } from '../utils/chessSteps.js';

const uci = z.string('Укажите ход').regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/, 'Ход, например e2e4');

function text(name, max) {
  return z.string(`${name}: нужна строка`).trim().min(1, `${name}: заполните поле`).max(max, `${name}: не длиннее ${max} символов`);
}

const square = z.string('Укажите поле').regex(/^[a-h][1-8]$/, 'Поле от a1 до h8');

// Есть у шага любого вида
const common = {
  fen: z.string('Укажите позицию').max(100),
  marks: z.array(square).min(1).max(8).optional(), // обведены кружком
};
const answered = { hint: text('Подсказка', 200), explanation: text('Объяснение', 300) };

const watchSchema = z.strictObject({
  ...common,
  kind: z.literal('watch'),
  text: text('Текст', 160),
  moves: z.array(uci).min(1).max(8).optional(),
  show: square.optional(),
});

const quizSchema = z.strictObject({
  ...common,
  ...answered,
  kind: z.literal('quiz'),
  text: text('Вопрос', 160),
  options: z.array(text('Вариант', 60)).min(2).max(4).optional(),
  correct: z.int().min(0).optional(),
  squares: z.array(square).min(1).max(30).optional(),
  from: square.optional(),
}).refine(({ options, correct }) => !options || correct !== undefined, 'Укажите correct');

// Порядок полей не менять: по нему считается отпечаток урока (importHash),
// иначе update-lessons посчитает изменёнными все уроки
const playSchema = z.strictObject({
  fen: common.fen,
  goal: z.enum(STEP_GOALS, `goal: ${STEP_GOALS.join(', ')}`),
  task: text('Задание', 160),
  line: z
    .array(z.object({ moves: z.array(uci).min(1).max(20), reply: uci.optional() }), 'Укажите ходы')
    .min(1, 'Укажите ходы')
    .max(8, 'Не больше 8 ходов'),
  ...answered,
  marks: common.marks,
});

const SCHEMAS = { watch: watchSchema, quiz: quizSchema };

// Шаг на доске. Ходы и позицию сразу проверяем по правилам шахмат:
// урок с невозможным ходом или «матом», который не мат, в базу не попадёт.
// Схему выбираем по kind, чтобы в ошибке было видно, какого поля не хватает
export const lessonStepSchema = z
  .looseObject({ kind: z.enum(Object.keys(SCHEMAS), 'kind: watch или quiz').optional() }, 'Шаг — объект')
  .transform((step, ctx) => {
    const result = (SCHEMAS[step.kind] ?? playSchema).safeParse(step);
    if (!result.success) {
      result.error.issues.forEach(({ message, path }) => ctx.addIssue({ code: 'custom', message, path }));
      return z.NEVER;
    }
    findStepProblems(result.data).forEach((message) => ctx.addIssue({ code: 'custom', message }));
    return result.data;
  });

export const lessonStepsSchema = z
  .array(lessonStepSchema, 'steps должен быть списком')
  .min(1, 'Добавьте хотя бы один шаг')
  .max(20, 'Не больше 20 шагов');
