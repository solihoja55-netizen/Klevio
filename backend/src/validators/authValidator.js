import { z } from 'zod';
import { COUNTRY_CODES } from '../utils/locations.js';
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

// Относится ли область к стране, проверяет userService
export const country = z.enum(COUNTRY_CODES, 'Выберите страну из списка').nullable();
export const region = z
  .string('Выберите область из списка')
  .max(50, 'Выберите область из списка')
  .nullable();

const newPassword = z
  .string('Укажите пароль')
  .min(8, 'Пароль должен быть не короче 8 символов')
  .max(72, 'Пароль должен быть не длиннее 72 символов');

// z.object оставляет только описанные поля.
// Поэтому role или diamonds из запроса просто отбрасываются.
export const registerSchema = z.object(
  {
    name: userName,
    email,
    password: newPassword,
    country: country.optional(),
    region: region.optional(),
  },
  NOT_JSON,
);

// При входе длину пароля не проверяем: он либо подходит, либо нет
export const loginSchema = z.object(
  { email, password: z.string('Укажите пароль').min(1, 'Укажите пароль') },
  NOT_JSON,
);

export const emailCodeSchema = z.object(
  { code: z.string('Введите код').trim().regex(/^\d{6}$/, 'Код состоит из 6 цифр') },
  NOT_JSON,
);

export const forgotSchema = z.object({ email }, NOT_JSON);

export const resetSchema = z.object(
  {
    token: z.string('Нет токена').min(1, 'Нет токена').max(100, 'Неверный токен'),
    password: newPassword,
  },
  NOT_JSON,
);
