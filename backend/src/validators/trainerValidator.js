import { z } from 'zod';
import { TRAINER_KEYS } from '../utils/trainers.js';
import { NOT_JSON } from './commonValidator.js';

// Границы для каждого тренажёра проверяет сервис: они у всех разные
export const trainerResultSchema = z.object(
  {
    trainer: z.enum(TRAINER_KEYS, 'Неизвестный тренажёр'),
    score: z.number('Укажите результат').int('Результат — целое число').min(0).max(10_000_000),
  },
  NOT_JSON,
);
