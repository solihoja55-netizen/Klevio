import { z } from 'zod';
import { PERIODS } from '../services/adminLeaderboardService.js';
import { REPORT_NAMES } from '../services/reportService.js';

export const reportParamsSchema = z.object({
  name: z.enum(REPORT_NAMES, `Отчёты: ${REPORT_NAMES.join(', ')}`),
});

export const adminLeaderboardQuerySchema = z.object({
  period: z.enum(PERIODS, `period: ${PERIODS.join(', ')}`).default('all'),
});
