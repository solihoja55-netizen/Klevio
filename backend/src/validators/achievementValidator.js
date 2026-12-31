import { z } from 'zod';
import { ACHIEVEMENTS } from '../config/achievements.js';
import { NOT_JSON } from './commonValidator.js';

const KEYS = ACHIEVEMENTS.map(({ key }) => key);

export const seenSchema = z.object(
  { keys: z.array(z.enum(KEYS)).min(1).max(KEYS.length) },
  NOT_JSON,
);
