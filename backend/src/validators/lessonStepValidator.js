import { z } from 'zod';
import { findStepProblems, STEP_GOALS } from '../utils/chessSteps.js';

const uci = z.string('Укажите ход').regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/, 'Ход, например e2e4');

function text(name, max) {
  return z.string(`${name}: нужна строка`).trim().min(1, `${name}: заполните поле`).max(max, `${name}: не длиннее ${max} символов`);
}

// Шаг на доске. Ходы и позицию сразу проверяем по правилам шахмат:
// урок с невозможным ходом или «матом», который не мат, в базу не попадёт
export const lessonStepSchema = z
  .object(
    {
      fen: z.string('Укажите позицию').max(100),
      goal: z.enum(STEP_GOALS, `goal: ${STEP_GOALS.join(', ')}`),
      task: text('Задание', 160),
      line: z
        .array(z.object({ moves: z.array(uci).min(1).max(20), reply: uci.optional() }), 'Укажите ходы')
        .min(1, 'Укажите ходы')
        .max(8, 'Не больше 8 ходов'),
      hint: text('Подсказка', 200),
      explanation: text('Объяснение', 300),
    },
    'Шаг: { fen, goal, task, line, hint, explanation }',
  )
  .superRefine((step, ctx) => {
    for (const message of findStepProblems(step)) {
      ctx.addIssue({ code: 'custom', message, path: ['line'] });
    }
  });

export const lessonStepsSchema = z
  .array(lessonStepSchema, 'steps должен быть списком')
  .min(1, 'Добавьте хотя бы один шаг')
  .max(20, 'Не больше 20 шагов');
