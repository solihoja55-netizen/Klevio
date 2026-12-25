import { z } from 'zod';
import { TRAINER_KEYS } from '../utils/trainers.js';
import { NOT_JSON, objectId } from './commonValidator.js';

const trainer = z.enum(TRAINER_KEYS, 'Неизвестный тренажёр');

export const trainerStartSchema = z.object({ trainer }, NOT_JSON);

// Границы для каждого тренажёра проверяет сервис: они у всех разные
export const trainerResultSchema = z.object(
  {
    trainer,
    sessionId: objectId, // его вернул POST /rewards/trainers/start
    score: z.number('Укажите результат').int('Результат — целое число').min(0).max(10_000_000),
  },
  NOT_JSON,
);
