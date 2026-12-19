import { z } from 'zod';
import { PERIODS } from '../services/adminLeaderboardService.js';
import { REPORT_NAMES } from '../services/reportService.js';
import { COUNTRY_CODES, isRegionOf } from '../utils/locations.js';

export const reportParamsSchema = z.object({
  name: z.enum(REPORT_NAMES, `Отчёты: ${REPORT_NAMES.join(', ')}`),
});

export const adminLeaderboardQuerySchema = z
  .object({
    period: z.enum(PERIODS, `period: ${PERIODS.join(', ')}`).default('all'),
    country: z.enum(COUNTRY_CODES, 'Выберите страну из списка').optional(),
    region: z.string('Выберите область из списка').optional(),
  })
  .refine(({ country, region }) => !region || isRegionOf(country, region), {
    path: ['region'],
    error: 'В этой стране нет такой области',
    params: { code: 'WRONG_REGION' },
  });
