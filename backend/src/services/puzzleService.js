import { Chess } from 'chess.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { AppError } from '../utils/AppError.js';
import { CHESS_PUZZLES } from '../utils/chessPuzzles.js';
import { dayKey, dayNumber, nextDay } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { changeDiamonds } from './diamondService.js';

export const PUZZLE_REWARD = 2;

// Все ходы, которые сразу ставят мат. В записи хода мат обозначен знаком #
export function findMates(fen) {
  return new Chess(fen).moves({ verbose: true }).filter(({ san }) => san.endsWith('#'));
}

// Одна задача на день для всех. Когда список кончится, он начнётся сначала
function getPuzzle(now) {
  return { day: dayKey(now), fen: CHESS_PUZZLES[dayNumber(now) % CHESS_PUZZLES.length] };
}

// Остальные задачи для тренировки: без награды, ходы проверяет сам браузер.
// Первой идёт завтрашняя. Задачи дня здесь нет, чтобы её решали через сервер
export function listTrainingPuzzles() {
  const today = dayNumber(new Date()) % CHESS_PUZZLES.length;
  return [...CHESS_PUZZLES.slice(today + 1), ...CHESS_PUZZLES.slice(0, today)];
}

function puzzleKey(userId, day) {
  return `puzzle:${userId}:${day}`;
}

export async function isPuzzleSolved(userId, now) {
  return Boolean(await DiamondTransaction.exists({ key: puzzleKey(userId, dayKey(now)) }));
}

// Делает ход. null: по правилам так пойти нельзя
function play(fen, { from, to }) {
  const chess = new Chess(fen);
  try {
    chess.move({ from, to });
    return chess;
  } catch {
    return null;
  }
}

// Решение отдаём, только когда ученик уже решил задачу сам
export async function getDailyPuzzle(userId) {
  const now = new Date();
  const { day, fen } = getPuzzle(now);
  const isSolved = await isPuzzleSolved(userId, now);
  const common = { day, isSolved, amount: PUZZLE_REWARD, nextAt: nextDay(now) };

  if (!isSolved) {
    return { ...common, fen, move: null };
  }
  const [{ from, to }] = findMates(fen);
  return { ...common, fen: play(fen, { from, to }).fen(), move: { from, to } };
}

// Ответ на ход: illegal (так ходить нельзя), notMate (можно, но это не мат) или mate
export async function answerPuzzle(userId, { day, from, to }) {
  const puzzle = getPuzzle(new Date());
  // Страницу открыли вчера, а сегодня задача уже другая
  if (day !== puzzle.day) {
    throw new AppError(409, 'PUZZLE_CHANGED', 'Наступил новый день, и задача сменилась');
  }

  const position = play(puzzle.fen, { from, to });
  if (!position?.isCheckmate()) {
    return { result: position ? 'notMate' : 'illegal' };
  }

  try {
    const diamonds = await runInTransaction((session) =>
      changeDiamonds(
        { userId, amount: PUZZLE_REWARD, reason: 'puzzle', key: puzzleKey(userId, day) },
        session,
      ),
    );
    return { result: 'mate', fen: position.fen(), move: { from, to }, amount: PUZZLE_REWARD, diamonds };
  } catch (error) {
    if (isDuplicateKey(error, 'key')) {
      throw new AppError(409, 'PUZZLE_ALREADY_SOLVED', 'Сегодня вы уже решили задачу');
    }
    throw error;
  }
}
