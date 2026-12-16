import { z } from 'zod';
import { pagination } from './commonValidator.js';

export const leaderboardQuerySchema = z.object({
  scope: z.enum(['world', 'country', 'region'], 'scope: world, country, region').default('world'),
  ...pagination,
});
