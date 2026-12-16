import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { changeDiamonds } from './diamondService.js';

const DAILY_REWARD = 3;

// В ключе есть дата, поэтому за один день ключ всегда одинаковый
function dailyKey(userId, now) {
  const day = now.toISOString().slice(0, 10); // дата по UTC, например 2026-12-16
  return `daily:${userId}:${day}`;
}

// Следующая полночь по UTC
function nextDay(now) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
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
