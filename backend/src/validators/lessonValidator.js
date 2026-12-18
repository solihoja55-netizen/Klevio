import { z } from 'zod';
import { createAssignmentSchema } from './assignmentValidator.js';
import { httpsUrl, makeUpdateSchema, NOT_JSON, objectId, pagination } from './commonValidator.js';
import { createTestSchema } from './testValidator.js';

// Пример: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
const FEN = /^([1-8pnbrqkPNBRQK]{1,8}\/){7}[1-8pnbrqkPNBRQK]{1,8} [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) \d{1,3} \d{1,4}$/;

const image = z.object(
  {
    url: httpsUrl,
    // Описание картинки для тех, кто её не видит
    alt: z.string('Укажите описание картинки').trim().max(200, 'Не длиннее 200 символов'),
  },
  'Картинка: { url, alt }',
);

const word = z.object(
  {
    word: z.string('Укажите слово').trim().min(1, 'Укажите слово').max(100, 'Не длиннее 100 символов'),
    translation: z
      .string('Укажите перевод')
      .trim()
      .min(1, 'Укажите перевод')
      .max(200, 'Не длиннее 200 символов'),
  },
  'Слово: { word, translation }',
);

export const createLessonSchema = z.object(
  {
    courseId: objectId,
    title: z
      .string('Укажите название')
      .trim()
      .min(2, 'Название не короче 2 символов')
      .max(150, 'Название не длиннее 150 символов'),
    // Текст храним как есть. HTML внутри Markdown отключит фронтенд при показе
    content: z
      .string('Текст урока должен быть строкой')
      .max(40000, 'Текст не длиннее 40000 символов')
      .optional(),
    images: z.array(image, 'images должен быть списком').max(20, 'Не больше 20 картинок').optional(),
    words: z.array(word, 'words должен быть списком').max(100, 'Не больше 100 слов').optional(),
    chessPosition: z
      .string('chessPosition должен быть строкой')
      .regex(FEN, 'Позиция должна быть в формате FEN')
      .nullable()
      .optional(),
    order: z
      .int('order должен быть целым числом')
      .min(1, 'order не меньше 1')
      .max(1000, 'order не больше 1000')
      .optional(),
  },
  NOT_JSON,
);

// Перенести урок в другой курс нельзя
export const updateLessonSchema = makeUpdateSchema(createLessonSchema.omit({ courseId: true }));

// Урок целиком, вместе с тестом и заданиями. Все поля обязательны:
// если тест забыли прислать, он не должен молча удалиться.
// test: null — теста нет. У нового задания нет _id
const lessonFields = createLessonSchema.omit({ courseId: true, order: true }).required();

export const lessonEditorSchema = z.object(
  {
    ...lessonFields.shape,
    version: z.int('Укажите version урока').min(1, 'version не меньше 1'),
    test: createTestSchema.omit({ lessonId: true }).nullable(),
    assignments: z
      .array(
        createAssignmentSchema.omit({ lessonId: true }).extend({ _id: objectId.optional() }),
        'Укажите список заданий',
      )
      .max(10, 'Не больше 10 заданий'),
  },
  NOT_JSON,
);

export const lessonQuerySchema = z.object({ courseId: objectId, ...pagination });
