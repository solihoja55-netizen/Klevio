import { z } from 'zod';
import { NOT_JSON } from './commonValidator.js';

// Пустой текст разрешён: он удаляет заметку
export const noteSchema = z.object(
  {
    text: z.string('Укажите текст').trim().max(5000, 'Заметка не длиннее 5000 символов'),
  },
  NOT_JSON,
);
