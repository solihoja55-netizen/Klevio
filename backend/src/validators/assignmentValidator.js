import { z } from 'zod';
import { httpsUrl, makeUpdateSchema, NOT_JSON, objectId, pagination } from './commonValidator.js';

export const createAssignmentSchema = z.object(
  {
    lessonId: objectId,
    title: z
      .string('Укажите название')
      .trim()
      .min(2, 'Название не короче 2 символов')
      .max(150, 'Название не длиннее 150 символов'),
    description: z
      .string('Укажите описание')
      .trim()
      .min(1, 'Укажите описание')
      .max(5000, 'Описание не длиннее 5000 символов'),
    maxScore: z
      .int('Укажите максимальную оценку целым числом')
      .min(1, 'maxScore не меньше 1')
      .max(100, 'maxScore не больше 100'),
  },
  NOT_JSON,
);

// Перенести задание в другой урок нельзя
export const updateAssignmentSchema = makeUpdateSchema(
  createAssignmentSchema.omit({ lessonId: true }),
);

export const assignmentQuerySchema = z.object({ lessonId: objectId.optional(), ...pagination });

// Работу сдают текстом, ссылкой или обоими способами сразу
export const submitSchema = z
  .object(
    {
      text: z
        .string('Текст должен быть строкой')
        .trim()
        .max(10000, 'Текст не длиннее 10000 символов')
        .optional(),
      url: httpsUrl.nullable().optional(),
    },
    NOT_JSON,
  )
  .refine((body) => body.text || body.url, {
    error: 'Напишите текст или добавьте ссылку',
    params: { code: 'EMPTY_ANSWER' },
  });

export const submissionQuerySchema = z.object({
  status: z
    .enum(['submitted', 'returned', 'graded'], 'status: submitted, returned, graded')
    .optional(),
  assignmentId: objectId.optional(),
  ...pagination,
});

// version админ получает вместе с работой и присылает обратно
const version = z.int('Укажите version работы').min(1, 'version не меньше 1');
const feedback = z
  .string('Напишите отзыв')
  .trim()
  .max(2000, 'Отзыв не длиннее 2000 символов');

// Оценка нужна только для graded. Возвращая работу, нужно написать, что исправить
export const reviewSchema = z.discriminatedUnion(
  'status',
  [
    z.object({
      status: z.literal('graded'),
      version,
      score: z.int('Укажите оценку целым числом').min(0, 'Оценка не меньше 0'),
      feedback: feedback.optional(),
    }),
    z.object({
      status: z.literal('returned'),
      version,
      feedback: feedback.min(1, 'Напишите, что исправить'),
    }),
  ],
  'status: graded, returned',
);
