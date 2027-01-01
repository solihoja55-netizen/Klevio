import { Chess } from 'chess.js';
import { ChessPuzzle } from '../models/ChessPuzzle.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { AppError } from '../utils/AppError.js';
import { playMoves, tryMove } from '../utils/chessMoves.js';
import { dayKey, dayNumber, nextDay } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { changeDiamonds } from './diamondService.js';

// Задача дня: белые ставят мат в один ход. Берём их из базы задач (ChessPuzzle, isDaily)
export const PUZZLE_REWARD = 2;

// Ход с матом. В записи хода мат обозначен знаком #
function findMate(fen) {
  return new Chess(fen).moves({ verbose: true }).find(({ san }) => san.endsWith('#'));
}

// Задача под этим номером. Когда список кончится, он начнётся сначала.
// Возвращает позицию после хода чёрных или null, если базу ещё не загрузили
async function readPosition(number) {
  const count = await ChessPuzzle.countDocuments({ isDaily: true });
  if (count === 0) {
    return null;
  }
  const puzzle = await ChessPuzzle.findOne({ isDaily: true })
    .sort({ _id: 1 })
    .skip(number % count);
  return playMoves(puzzle.moves.slice(0, 1), puzzle.fen).fen();
}

// Одна задача на день для всех
async function getPuzzle(now) {
  const fen = await readPosition(dayNumber(now));
  if (!fen) {
    throw new AppError(404, 'CHESS_NO_PUZZLES', 'Шахматных задач пока нет');
  }
  return { day: dayKey(now), fen };
}

export async function hasDailyPuzzle() {
  return Boolean(await ChessPuzzle.exists({ isDaily: true }));
}

// Для главной страницы: каждый день другая, но не сегодняшняя задача дня и не завтрашняя —
// за те дают алмазы. fen: null — базы нет, сайт покажет свою позицию
export async function getExamplePuzzle() {
  const count = await ChessPuzzle.countDocuments({ isDaily: true });
  return { fen: await readPosition(dayNumber(new Date()) + Math.floor(count / 2)) };
}

function puzzleKey(userId, day) {
  return `puzzle:${userId}:${day}`;
}

export async function isPuzzleSolved(userId, now) {
  return Boolean(await DiamondTransaction.exists({ key: puzzleKey(userId, dayKey(now)) }));
}

// Решение отдаём, только когда ученик уже решил задачу сам
export async function getDailyPuzzle(userId) {
  const now = new Date();
  const [{ day, fen }, isSolved] = await Promise.all([getPuzzle(now), isPuzzleSolved(userId, now)]);
  const common = { day, isSolved, amount: PUZZLE_REWARD, nextAt: nextDay(now) };

  if (!isSolved) {
    return { ...common, fen, move: null };
  }
  const { from, to, after } = findMate(fen);
  return { ...common, fen: after, move: { from, to } };
}

// Ответ на ход: illegal (так ходить нельзя), notMate (можно, но это не мат) или mate
export async function answerPuzzle(userId, { day, ...move }) {
  const puzzle = await getPuzzle(new Date());
  // Страницу открыли вчера, а сегодня задача уже другая
  if (day !== puzzle.day) {
    throw new AppError(409, 'PUZZLE_CHANGED', 'Наступил новый день, и задача сменилась');
  }

  const position = new Chess(puzzle.fen);
  const made = tryMove(position, move);
  if (!made || !position.isCheckmate()) {
    return { result: made ? 'notMate' : 'illegal' };
  }

  try {
    const diamonds = await runInTransaction((session) =>
      changeDiamonds(
        { userId, amount: PUZZLE_REWARD, reason: 'puzzle', key: puzzleKey(userId, day) },
        session,
      ),
    );
    const { from, to } = made;
    return { result: 'mate', fen: position.fen(), move: { from, to }, amount: PUZZLE_REWARD, diamonds };
  } catch (error) {
    if (isDuplicateKey(error, 'key')) {
      throw new AppError(409, 'PUZZLE_ALREADY_SOLVED', 'Сегодня вы уже решили задачу');
    }
    throw error;
  }
}
