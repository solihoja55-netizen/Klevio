import { z } from 'zod';
import { HEROES } from '../models/User.js';
import { country, region, userName } from './authValidator.js';
import { makeUpdateSchema, NOT_JSON, pagination, searchText } from './commonValidator.js';

// Готовые аватары, сами картинки лежат на фронтенде: avatar-1 … avatar-12
const AVATARS = Array.from({ length: 12 }, (_, index) => `avatar-${index + 1}`);

// null очищает поле. Относится ли область к стране, проверяет userService
export const updateProfileSchema = makeUpdateSchema(
  z.object(
    {
      name: userName,
      avatar: z.enum(AVATARS, 'Выберите аватар из списка').nullable(),
      hero: z.enum(HEROES, `hero: ${HEROES.join(', ')}`),
      country,
      region,
      isLeagueHidden: z.boolean('isLeagueHidden: true, false'),
      theme: z.enum(['light', 'dark'], 'theme: light, dark'),
      // Список языков знает фронтенд: новый язык не должен требовать правок на сервере
      language: z.string('Укажите код языка').regex(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/, 'language: код, например uz'),
    },
    NOT_JSON,
  ),
);

// В адресе всё приходит строками
function flag(name) {
  return z
    .enum(['true', 'false'], `${name}: true, false`)
    .default('false')
    .transform((value) => value === 'true');
}

export const userQuerySchema = z.object({
  search: searchText.optional(),
  role: z
    .enum(['user', 'admin', 'superAdmin', 'team'], 'role: user, admin, superAdmin, team')
    .optional(),
  online: flag('online'),
  blocked: flag('blocked'),
  ...pagination,
});

function reasonText(max) {
  return z
    .string('Укажите причину')
    .trim()
    .min(3, 'Причина не короче 3 символов')
    .max(max, `Причина не длиннее ${max} символов`);
}

// days: null — навсегда
export const blockSchema = z.object(
  {
    reason: reasonText(200),
    days: z.literal([1, 7, 30, null], 'Срок: 1, 7, 30 дней или null'),
  },
  NOT_JSON,
);

export const adjustDiamondsSchema = z.object(
  {
    amount: z
      .int('Укажите количество целым числом')
      .min(-10000, 'За один раз не больше 10000')
      .max(10000, 'За один раз не больше 10000')
      .refine((value) => value !== 0, {
        error: 'Количество не может быть 0',
        params: { code: 'NOT_ZERO' },
      }),
    reason: reasonText(120),
    // Номер правки создаёт сайт: повтор того же запроса не изменит баланс второй раз
    requestId: z.uuid('Некорректный requestId'),
  },
  NOT_JSON,
);

// superAdmin здесь нет: назначить его можно только скриптом
export const updateRoleSchema = z.object(
  { role: z.enum(['user', 'admin'], 'role: user, admin') },
  NOT_JSON,
);
