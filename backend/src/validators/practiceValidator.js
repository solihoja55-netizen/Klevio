import { z } from 'zod';
import { NOT_JSON, objectId } from './commonValidator.js';

// Ответ приходит строкой, как его набрал ученик: «0,5», «3/4», «1 1/2»
export const practiceAnswerSchema = z.object(
  {
    taskId: objectId,
    answer: z
      .string('Введите ответ')
      .trim()
      .min(1, 'Введите ответ')
      .max(30, 'Ответ не длиннее 30 символов'),
  },
  NOT_JSON,
);
