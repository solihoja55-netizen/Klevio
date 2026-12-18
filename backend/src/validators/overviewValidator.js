import { z } from 'zod';

export const overviewQuerySchema = z.object({
  days: z
    .enum(['7', '30', '90'], 'days: 7, 30, 90')
    .default('7')
    .transform(Number),
  // Плюс в адресе нужно кодировать: %2B05:00
  tz: z
    .string()
    .regex(/^[+-](0\d|1[0-4]):[0-5]\d$/, 'tz: например +05:00')
    .default('+00:00'),
});
