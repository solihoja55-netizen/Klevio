import { z } from 'zod';
import { NOT_JSON } from './commonValidator.js';

// Номер покупки создаёт сайт: повтор того же запроса вторую заморозку не купит
export const buyFreezeSchema = z.object(
  { requestId: z.uuid('Некорректный requestId') },
  NOT_JSON,
);
