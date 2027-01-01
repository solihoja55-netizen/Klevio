import { CHESS_WIN_REWARDS, CHESS_WINS_PER_DAY } from '../config/chess.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { ChessPuzzle } from '../models/ChessPuzzle.js';
import { dayKey } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';

// Профиль создаём при первой задаче или партии. Вызывать до транзакции
export async function ensureProfile(userId) {
  try {
    return await ChessProfile.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
  } catch (error) {
    if (!isDuplicateKey(error, 'userId')) {
      throw error;
    }
    return ChessProfile.findOne({ userId }); // вторая вкладка успела первой
  }
}

// Наступил новый день: дневные счётчики с нуля
export function startDay(profile, now) {
  const day = dayKey(now);
  if (profile.day !== day) {
    profile.set({ day, solvedToday: 0, paidWinsToday: 0 });
  }
}

// Страница «Шахматы». Просмотр ничего не создаёт: у новичка значения по умолчанию
export async function getOverview(userId) {
  const [found, hasPuzzles] = await Promise.all([
    ChessProfile.findOne({ userId }),
    ChessPuzzle.exists({}),
  ]);
  const profile = found ?? new ChessProfile({ userId });
  startDay(profile, new Date());
  const { rating, best, tried, solved, games, wins, friendGames, friendWins } = profile;
  return {
    rating,
    best,
    tried,
    solved,
    accuracy: tried > 0 ? Math.round((solved / tried) * 100) : null,
    games,
    wins,
    friendGames,
    friendWins,
    hasPuzzles: Boolean(hasPuzzles),
    winRewards: CHESS_WIN_REWARDS,
    paidWinsLeft: Math.max(0, CHESS_WINS_PER_DAY - profile.paidWinsToday),
  };
}
