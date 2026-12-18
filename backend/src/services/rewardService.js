import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { AppError } from '../utils/AppError.js';
import { dayKey, nextDay } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { changeDiamonds } from './diamondService.js';

const DAILY_REWARD = 3;

// В ключе есть дата, поэтому за один день ключ всегда одинаковый
function dailyKey(userId, now) {
  return `daily:${userId}:${dayKey(now)}`;
}

export async function getDailyReward(userId) {
  const now = new Date();
  const claimed = await DiamondTransaction.exists({ key: dailyKey(userId, now) });
  return { available: !claimed, amount: DAILY_REWARD, nextAt: nextDay(now) };
}

export async function claimDailyReward(userId) {
  const now = new Date();

  try {
    const diamonds = await runInTransaction((session) =>
      changeDiamonds(
        { userId, amount: DAILY_REWARD, reason: 'daily', key: dailyKey(userId, now) },
        session,
      ),
    );
    return { amount: DAILY_REWARD, diamonds, nextAt: nextDay(now) };
  } catch (error) {
    if (isDuplicateKey(error, 'key')) {
      throw new AppError(409, 'DAILY_ALREADY_CLAIMED', 'Сегодня награда уже получена');
    }
    throw error;
  }
}
