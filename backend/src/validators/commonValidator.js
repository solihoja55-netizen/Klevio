import { z } from 'zod';

export const NOT_JSON = 'Отправьте данные в формате JSON';

export const objectId = z
  .string('Укажите id')
  .regex(/^[0-9a-f]{24}$/i, 'Некорректный id');

export const idParamsSchema = z.object({ id: objectId });

export const slug = z
  .string('Укажите slug')
  .max(50, 'slug не длиннее 50 символов')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug: только латинские буквы, цифры и дефис');

// Для PATCH: все поля необязательны, но хотя бы одно должно быть
export function makeUpdateSchema(createSchema) {
  return createSchema
    .partial()
    .refine((body) => Object.keys(body).length > 0, 'Укажите хотя бы одно поле');
}
