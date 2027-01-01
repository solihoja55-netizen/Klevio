import { Chess } from 'chess.js';
import { z } from 'zod';
import { makeUpdateSchema, NOT_JSON, objectId, pagination } from './commonValidator.js';

// Доска к вопросу. Позиция должна быть возможной по правилам
const fen = z
  .string('Позиция должна быть строкой')
  .max(100, 'Позиция должна быть в формате FEN')
  .refine((value) => {
    try {
      return Boolean(new Chess(value));
    } catch {
      return false;
    }
  }, 'Позиция должна быть в формате FEN');

const question = z
  .object(
    {
      text: z
        .string('Укажите вопрос')
        .trim()
        .min(1, 'Укажите вопрос')
        .max(500, 'Вопрос не длиннее 500 символов'),
      fen: fen.optional(),
      options: z
        .array(
          z
            .string('Вариант должен быть строкой')
            .trim()
            .min(1, 'Вариант не может быть пустым')
            .max(200, 'Вариант не длиннее 200 символов'),
          'Укажите варианты ответа',
        )
        .min(2, 'Не меньше 2 вариантов')
        .max(6, 'Не больше 6 вариантов')
        .refine((options) => new Set(options).size === options.length, {
          error: 'Варианты не должны повторяться',
          params: { code: 'REPEATED_OPTIONS' },
        }),
      correct: z.int('Укажите номер правильного варианта, считая с 0').min(0, 'Номер не меньше 0'),
      explanation: z
        .string('Объяснение должно быть строкой')
        .trim()
        .max(1000, 'Объяснение не длиннее 1000 символов')
        .optional(),
    },
    'Вопрос: { text, options, correct, explanation }',
  )
  .refine((item) => item.correct < item.options.length, {
    path: ['correct'],
    message: 'Варианта с таким номером нет',
    params: { code: 'NO_SUCH_OPTION' },
  });

export const createTestSchema = z.object(
  {
    lessonId: objectId,
    timeLimit: z
      .int('Укажите время в секундах')
      .min(60, 'Время не меньше 60 секунд')
      .max(7200, 'Время не больше 7200 секунд'),
    questions: z
      .array(question, 'Укажите вопросы')
      .min(5, 'Не меньше 5 вопросов')
      .max(50, 'Не больше 50 вопросов'),
  },
  NOT_JSON,
);

// Перенести тест в другой урок нельзя
export const updateTestSchema = makeUpdateSchema(createTestSchema.omit({ lessonId: true }));

export const testQuerySchema = z.object({ lessonId: objectId.optional(), ...pagination });
