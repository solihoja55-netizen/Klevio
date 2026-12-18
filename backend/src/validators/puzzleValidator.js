import { z } from 'zod';
import { NOT_JSON } from './commonValidator.js';

const square = z.string('Укажите поле').regex(/^[a-h][1-8]$/, 'Поле от a1 до h8');

// day: за какой день задача, чтобы после полуночи не проверить ход по новой
export const puzzleMoveSchema = z.object(
  { day: z.iso.date('Укажите дату задачи'), from: square, to: square },
  NOT_JSON,
);
