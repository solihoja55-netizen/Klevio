import { z } from 'zod';
import { isTimeZone } from '../utils/timeZone.js';

export const NOT_JSON = 'Отправьте данные в формате JSON';

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

export const objectId = z
  .string('Укажите id')
  .regex(/^[0-9a-f]{24}$/i, 'Некорректный id');

export const idParamsSchema = z.object({ id: objectId });

export const slug = z
  .string('Укажите slug')
  .max(50, 'slug не длиннее 50 символов')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug: только латинские буквы, цифры и дефис');

export const httpsUrl = z
  .url({ protocol: /^https$/, error: 'Ссылка должна начинаться с https://' })
  .max(500, 'Ссылка не длиннее 500 символов');

export const searchText = z
  .string('search должен быть строкой')
  .trim()
  .max(100, 'Запрос не длиннее 100 символов')
  .regex(/^[^\0]*$/, 'Недопустимый символ в запросе'); // с нулевым символом MongoDB выдаёт ошибку

// Поля page и limit для всех списков со страницами.
// В адресе всё приходит строками, coerce превращает "2" в число
export const pagination = {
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
};

// Часовой пояс ученика: по нему начинается новый день заданий
export const timeZoneSchema = z.object({
  tz: z
    .string('tz должен быть строкой')
    .max(60, 'tz не длиннее 60 символов')
    .refine(isTimeZone, 'tz: часовой пояс, например Asia/Tashkent')
    .default('UTC'),
});

// Для списков, где нужны только страницы
export const paginationSchema = z.object(pagination);

// Новое место в списке, считая с 1
export const positionSchema = z.object(
  { position: z.int('Укажите место целым числом').min(1, 'Место не меньше 1') },
  NOT_JSON,
);

// Для PATCH: все поля необязательны, но хотя бы одно должно быть
export function makeUpdateSchema(createSchema) {
  return createSchema
    .partial()
    .refine((body) => Object.keys(body).length > 0, {
      error: 'Укажите хотя бы одно поле',
      params: { code: 'NOTHING_TO_CHANGE' },
    });
}
