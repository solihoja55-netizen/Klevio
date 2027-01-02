import { z } from 'zod';
import { CHESS_WIN_REWARDS, MATCH_TIMES } from '../config/chess.js';
import { MATCH_ACTIONS } from '../utils/chessMatch.js';
import { NOT_JSON } from './commonValidator.js';

const MAX_MOVES = 600; // обе стороны вместе. Самые длинные партии людей короче

const square = z.string('Укажите поле').regex(/^[a-h][1-8]$/, 'Поле от a1 до h8');
const color = z.enum(['w', 'b'], 'Цвет: w или b');
const move = {
  from: square,
  to: square,
  promotion: z.enum(['q', 'r', 'b', 'n'], 'Фигура: q, r, b или n').optional(),
};

// day: за какой день задача, чтобы после полуночи не проверить ход по новой
export const dailyMoveSchema = z.object({ day: z.iso.date('Укажите дату задачи'), ...move }, NOT_JSON);

// played: сколько ходов решения уже на доске. По нему узнаём повторную отправку
export const puzzleMoveSchema = z.object(
  {
    puzzleId: z.string('Укажите задачу').min(1).max(20),
    played: z.int('Укажите номер хода').min(1).max(50),
    ...move,
  },
  NOT_JSON,
);

// Шаг урока на доске. step — номер шага с 0, played — сколько ходов уже сделано в нём
export const stepMoveSchema = z.object(
  {
    step: z.int('Укажите номер шага').min(0).max(50),
    played: z.int('Укажите номер хода').min(0).max(50).multipleOf(2),
    ...move,
  },
  NOT_JSON,
);

// «Дальше» или ответ на вопрос шага
export const stepAnswerSchema = z.object(
  {
    step: z.int('Укажите номер шага').min(0).max(50),
    option: z.int().min(0).max(10).optional(),
    square: square.optional(),
  },
  NOT_JSON,
);

export const openStepsSchema = z.object({ isRestart: z.boolean().default(false) }, NOT_JSON);

export const gameSchema = z.object(
  {
    gameId: z.uuid('Укажите номер партии'),
    level: z.int('Укажите уровень').min(1).max(CHESS_WIN_REWARDS.length),
    color,
    moves: z
      .array(z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/, 'Ход, например e2e4'), 'Укажите ходы')
      .min(1)
      .max(MAX_MOVES),
    stopped: z
      .object({ reason: z.enum(['resign', 'time']), loser: color })
      .nullable()
      .default(null),
  },
  NOT_JSON,
);

// ——— Партия с другом ———

export const matchSchema = z.object(
  {
    side: z.enum(['w', 'b', 'random'], 'Цвет: w, b или random'),
    time: z.enum(Object.keys(MATCH_TIMES), 'Выберите контроль времени'),
  },
  NOT_JSON,
);

export const matchParamsSchema = z.object({
  code: z.string().regex(/^[\w-]{12}$/, 'Некорректная ссылка на партию'),
});

// version — какая версия партии уже есть у страницы
export const matchQuerySchema = z.object({ version: z.coerce.number().int().min(0).default(0) });

export const matchMoveSchema = z.object(
  { played: z.int('Укажите номер хода').min(0).max(10000), ...move },
  NOT_JSON,
);

export const matchActionSchema = z.object(
  { action: z.enum([...MATCH_ACTIONS, 'rematch'], 'Неизвестное действие') },
  NOT_JSON,
);
