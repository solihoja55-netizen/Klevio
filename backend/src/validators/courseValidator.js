import { z } from 'zod';
import { ALL_LEVELS, COURSE_STATUSES, LANGUAGE_CODES } from '../utils/courseOptions.js';
import { makeUpdateSchema, NOT_JSON, objectId, slug } from './commonValidator.js';

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

const language = z.enum(LANGUAGE_CODES, `language: ${LANGUAGE_CODES.join(', ')}`);
const level = z.enum(ALL_LEVELS, `level: ${ALL_LEVELS.join(', ')}`);
const status = z.enum(COURSE_STATUSES, `status: ${COURSE_STATUSES.join(', ')}`);

// country и flag не принимаем: сервер сам ставит их по языку.
// Подходит ли уровень к языку, проверяет courseService
export const createCourseSchema = z.object(
  {
    categoryId: objectId,
    title: z
      .string('Укажите название')
      .trim()
      .min(2, 'Название не короче 2 символов')
      .max(100, 'Название не длиннее 100 символов'),
    description: z
      .string('Описание должно быть строкой')
      .trim()
      .max(2000, 'Описание не длиннее 2000 символов')
      .optional(),
    language: language.nullable().optional(),
    level,
    status: status.optional(),
  },
  NOT_JSON,
);

export const updateCourseSchema = makeUpdateSchema(createCourseSchema);

// В адресе всё приходит строками, coerce превращает "2" в число
export const courseQuerySchema = z.object({
  search: z
    .string('search должен быть строкой')
    .trim()
    .max(100, 'Запрос не длиннее 100 символов')
    .regex(/^[^\0]*$/, 'Недопустимый символ в запросе') // с нулевым символом MongoDB выдаёт ошибку
    .optional(),
  category: slug.optional(),
  language: language.optional(),
  level: level.optional(),
  page: z.coerce
    .number('page должен быть числом')
    .int('page должен быть целым числом')
    .min(1, 'page не меньше 1')
    .max(10000, 'page не больше 10000')
    .default(1),
  limit: z.coerce
    .number('limit должен быть числом')
    .int('limit должен быть целым числом')
    .min(1, 'limit не меньше 1')
    .max(MAX_LIMIT, `limit не больше ${MAX_LIMIT}`)
    .default(DEFAULT_LIMIT),
});

// Фильтр по статусу есть только у админа
export const adminCourseQuerySchema = courseQuerySchema.extend({ status: status.optional() });
