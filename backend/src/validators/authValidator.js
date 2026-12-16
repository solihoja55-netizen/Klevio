import { z } from 'zod';
import { NOT_JSON } from './commonValidator.js';

const email = z
  .string('Укажите email')
  .trim()
  .toLowerCase()
  .max(254, 'Слишком длинный email')
  .pipe(z.email('Некорректный email'));

export const userName = z
  .string('Укажите имя')
  .trim()
  .min(2, 'Имя не короче 2 символов')
  .max(50, 'Имя не длиннее 50 символов');

// z.object оставляет только описанные поля.
// Поэтому role или diamonds из запроса просто отбрасываются.
export const registerSchema = z.object(
  {
    name: userName,
    email,
    password: z
      .string('Укажите пароль')
      .min(8, 'Пароль должен быть не короче 8 символов')
      .max(72, 'Пароль должен быть не длиннее 72 символов'),
  },
  NOT_JSON,
);

// При входе длину пароля не проверяем: он либо подходит, либо нет
export const loginSchema = z.object(
  { email, password: z.string('Укажите пароль').min(1, 'Укажите пароль') },
  NOT_JSON,
);
