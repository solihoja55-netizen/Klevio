import mongoose from 'mongoose';
import { ActivityDay } from '../models/ActivityDay.js';
import { User } from '../models/User.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const ONLINE_MS = 2 * 60 * 1000;
const MAX_GAP_MS = 90 * 1000; // больше за один сигнал не добавляем: человек мог уходить

function dayKey(date) {
  return date.toISOString().slice(0, 10);
}

// Сигнал «вкладка открыта». Время считаем сами, от браузера не берём ничего.
// Добавляем промежуток от прошлого сигнала из любой вкладки, поэтому две вкладки не удваивают время
export async function recordSignal(userId) {
  const now = new Date();
  // База отдаёт прежнее значение и сразу ставит новое. Два сигнала одновременно
  // не получат одно и то же прежнее время. $max: время не может пойти назад
  const before = await User.findOneAndUpdate(
    { _id: userId },
    { $max: { lastSeenAt: now } },
    { returnDocument: 'before', timestamps: false },
  ).select('lastSeenAt');
  if (!before?.lastSeenAt) {
    return; // самый первый сигнал: считать ещё не от чего
  }

  const gap = Math.min(now - before.lastSeenAt, MAX_GAP_MS);
  const seconds = Math.round(gap / 1000);
  if (seconds > 0) {
    await ActivityDay.updateOne(
      { userId, day: dayKey(now) },
      { $inc: { seconds } },
      { upsert: true },
    );
  }
}

// Для фильтра «Сейчас онлайн»
export function onlineFilter() {
  return { lastSeenAt: mongoose.trusted({ $gt: new Date(Date.now() - ONLINE_MS) }) };
}

export function getPresence({ lastSeenAt }) {
  return {
    isOnline: Boolean(lastSeenAt) && Date.now() - lastSeenAt < ONLINE_MS,
    lastSeenAt: lastSeenAt ?? null,
  };
}

// Секунды за сегодня для списка: Map «id → секунды»
export async function getTodaySeconds(userIds) {
  const days = await ActivityDay.find({
    userId: mongoose.trusted({ $in: userIds }),
    day: dayKey(new Date()),
  });
  return new Map(days.map(({ userId, seconds }) => [String(userId), seconds]));
}

// Для карточки: сегодня, за 7 дней вместе с сегодняшним и всего
export async function getTimeOnSite(userId) {
  const now = new Date();
  const weekStart = dayKey(new Date(now - 6 * DAY_MS));
  const sumIf = (condition) => ({ $sum: { $cond: [condition, '$seconds', 0] } });

  const [sums] = await ActivityDay.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: null,
        today: sumIf({ $eq: ['$day', dayKey(now)] }),
        week: sumIf({ $gte: ['$day', weekStart] }),
        total: { $sum: '$seconds' },
      },
    },
  ]);
  return { today: sums?.today ?? 0, week: sums?.week ?? 0, total: sums?.total ?? 0 };
}
