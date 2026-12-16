import { z } from 'zod';
import { NOT_JSON, objectId } from './commonValidator.js';

export const answerSchema = z.object(
  {
    questionId: objectId,
    option: z.int('Укажите номер варианта, считая с 0').min(0, 'Номер не меньше 0'),
  },
  NOT_JSON,
);
