import { z } from 'zod';
import { makeUpdateSchema, NOT_JSON, slug } from './commonValidator.js';

export const createCategorySchema = z.object(
  {
    name: z
      .string('Укажите название')
      .trim()
      .min(2, 'Название не короче 2 символов')
      .max(60, 'Название не длиннее 60 символов'),
    slug,
    icon: z
      .string('icon должен быть строкой')
      .trim()
      .max(50, 'icon не длиннее 50 символов')
      .nullable()
      .optional(),
    order: z
      .int('order должен быть целым числом')
      .min(0, 'order не меньше 0')
      .max(1000, 'order не больше 1000')
      .optional(),
  },
  NOT_JSON,
);

export const updateCategorySchema = makeUpdateSchema(createCategorySchema);
