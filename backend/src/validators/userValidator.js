import { z } from 'zod';
import { HEROES } from '../models/User.js';
import { COUNTRY_CODES } from '../utils/locations.js';
import { userName } from './authValidator.js';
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
      country: z.enum(COUNTRY_CODES, 'Выберите страну из списка').nullable(),
      region: z.string('Выберите область из списка').max(50, 'Выберите область из списка').nullable(),
      theme: z.enum(['light', 'dark'], 'theme: light, dark'),
    },
    NOT_JSON,
  ),
);

export const userQuerySchema = z.object({
  search: searchText.optional(),
  role: z.enum(['user', 'admin', 'superAdmin'], 'role: user, admin, superAdmin').optional(),
  ...pagination,
});

// superAdmin здесь нет: назначить его можно только скриптом
export const updateRoleSchema = z.object(
  { role: z.enum(['user', 'admin'], 'role: user, admin') },
  NOT_JSON,
);
