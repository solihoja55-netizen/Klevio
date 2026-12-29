import { z } from 'zod';
import { ALL_LEVELS, COURSE_STATUSES, TRACK_CODES } from '../utils/courseOptions.js';
import { makeUpdateSchema, NOT_JSON, objectId, pagination, searchText, slug } from './commonValidator.js';

const track = z.enum(TRACK_CODES, `track: ${TRACK_CODES.join(', ')}`);
const level = z.enum(ALL_LEVELS, `level: ${ALL_LEVELS.join(', ')}`);
const status = z.enum(COURSE_STATUSES, `status: ${COURSE_STATUSES.join(', ')}`);

const MAX_LESSON = 500;

// Номер урока, с которого можно начать. Есть ли такой урок в курсе, проверяет courseService
const startLesson = z
  .int('Номер урока должен быть целым числом')
  .min(1, 'Номер урока не меньше 1')
  .max(MAX_LESSON, `Номер урока не больше ${MAX_LESSON}`);

const startPoints = z
  .array(
    z.object({
      label: z
        .string('Укажите класс')
        .trim()
        .min(1, 'Укажите класс')
        .max(50, 'Класс не длиннее 50 символов'),
      lesson: startLesson,
    }),
    'startPoints должен быть списком',
  )
  .max(12, 'Не больше 12 классов')
  .refine(
    (points) => new Set(points.map(({ lesson }) => lesson)).size === points.length,
    'Номера уроков не должны повторяться',
  )
  .transform((points) => points.toSorted((a, b) => a.lesson - b.lesson));

// Старт курса: тела у запроса может и не быть
export const enrollSchema = z.preprocess(
  (body) => body ?? {},
  z.object({ startLesson: startLesson.optional() }, NOT_JSON),
);

// country и flag не принимаем: сервер сам ставит их по track.
// Подходит ли уровень к track, проверяет courseService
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
    icon: z
      .string('Значок должен быть строкой')
      .trim()
      .min(1, 'Укажите значок')
      .max(16, 'Значок не длиннее 16 символов')
      .nullable()
      .optional(),
    // Пустая строка из формы — предмета нет
    subject: z
      .string('Предмет должен быть строкой')
      .trim()
      .max(50, 'Предмет не длиннее 50 символов')
      .transform((value) => value || null)
      .nullable()
      .optional(),
    track: track.nullable().optional(),
    level,
    status: status.optional(),
    startPoints: startPoints.optional(),
  },
  NOT_JSON,
);

export const updateCourseSchema = makeUpdateSchema(createCourseSchema);

export const courseQuerySchema = z.object({
  search: searchText.optional(),
  // Названия, которые фронтенд нашёл по переводу: в базе они на русском.
  // Одно название Express отдаёт строкой, несколько — массивом
  names: z
    .preprocess((value) => [value].flat(), z.array(searchText).max(30, 'Не больше 30 названий'))
    .optional(),
  category: slug.optional(),
  track: track.optional(),
  level: level.optional(),
  ...pagination,
});

// Фильтр по статусу есть только у админа
export const adminCourseQuerySchema = courseQuerySchema.extend({ status: status.optional() });
