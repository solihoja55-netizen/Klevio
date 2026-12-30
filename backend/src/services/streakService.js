import { MAX_STREAK_FREEZES, STREAK_FREEZE_PRICE, STREAK_REWARDS } from '../config/streak.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { countDay, skipMissedDays } from '../utils/streak.js';
import { addDays, localDay, startOfLocalDay } from '../utils/timeZone.js';
import { changeDiamonds } from './diamondService.js';

const WEEK = 7;

async function readStreak(userId, session) {
  const user = await User.findById(userId).select('streak').session(session ?? null);
  return user.streak.toObject();
}

function saveStreak(userId, streak, session) {
  return User.updateOne({ _id: userId }, { $set: { streak } }, { session });
}

// Засчитывает день занятия. Вызывать в той же транзакции, где пишется журнал учёбы.
// Два теста сразу меняют одну запись: база пропустит один, а второй повторит транзакцию
// и увидит, что день уже засчитан. Поэтому и награда не придёт дважды
export async function addStudyDay(userId, at, session) {
  const old = await readStreak(userId, session);
  const streak = countDay(old, localDay(at, old.timeZone));
  if (streak === old) {
    return;
  }
  await saveStreak(userId, streak, session);

  const reward = STREAK_REWARDS.find(({ days }) => days === streak.current);
  if (reward) {
    await changeDiamonds(
      {
        userId,
        amount: reward.amount,
        reason: 'streak',
        // Дата начала отличает эту серию от прошлых
        key: `streak:${userId}:${streak.startedDay}:${reward.days}`,
      },
      session,
    );
  }
}

// Для заданий дня: какая серия у ученика к этому дню, засчитан ли сам день
// и можно ли его ещё засчитать
export async function getStreakOn(userId, day) {
  const streak = skipMissedDays(await readStreak(userId), day);
  return {
    current: streak.current,
    isCounted: streak.days.includes(day),
    isClosed: isClosed(streak, day),
  };
}

// Новое занятие этот день уже не изменит. Сравнение не строгое: ученик мог улететь на запад,
// где дата, которую он уже засчитал, ещё не наступила
function isClosed({ lastDay }, day) {
  return Boolean(lastDay) && lastDay >= day;
}

function getDayState({ days, frozenDays }, day) {
  if (days.includes(day)) {
    return 'done';
  }
  return frozenDays.includes(day) ? 'frozen' : 'empty';
}

// Что видит ученик
function toResponse(saved, timeZone) {
  const today = localDay(new Date(), timeZone);
  const streak = skipMissedDays(saved, today);
  const isTodayDone = isClosed(streak, today);
  const findReward = (test) => STREAK_REWARDS.find(({ days }) => test(days)) ?? null;

  return {
    current: streak.current,
    best: streak.best,
    isTodayDone,
    week: Array.from({ length: WEEK }, (_, i) => {
      const day = addDays(today, i - WEEK + 1);
      return { day, state: getDayState(streak, day) };
    }),
    freezes: { count: streak.freezes, max: MAX_STREAK_FREEZES, price: STREAK_FREEZE_PRICE },
    todayReward: isTodayDone ? findReward((days) => days === streak.current) : null,
    nextReward: findReward((days) => days > streak.current),
    nextAt: startOfLocalDay(addDays(today, 1), timeZone),
  };
}

// Просмотр серию не меняет, только запоминает часовой пояс: по нему засчитаем следующее занятие
export async function getStreak(userId, timeZone) {
  const streak = await readStreak(userId);
  if (streak.timeZone !== timeZone) {
    await User.updateOne(
      { _id: userId },
      { $set: { 'streak.timeZone': timeZone } },
      { timestamps: false },
    );
  }
  return toResponse(streak, timeZone);
}

// Покупка заморозки. Сначала считаем пропущенные дни, поэтому спасти серию задним числом нельзя.
// requestId создаёт сайт: повтор того же запроса вторую заморозку не купит
export async function buyFreeze(userId, requestId, timeZone) {
  const key = `streak-freeze:${userId}:${requestId}`;
  let diamonds = null;
  try {
    diamonds = await runInTransaction(async (session) => {
      if (await DiamondTransaction.exists({ key }).session(session)) {
        return null;
      }
      const today = localDay(new Date(), timeZone);
      const streak = skipMissedDays(await readStreak(userId, session), today);
      if (streak.freezes >= MAX_STREAK_FREEZES) {
        throw new AppError(409, 'STREAK_FREEZE_LIMIT', 'Больше заморозок в запас не взять');
      }
      await saveStreak(userId, { ...streak, freezes: streak.freezes + 1, timeZone }, session);
      return changeDiamonds(
        { userId, amount: -STREAK_FREEZE_PRICE, reason: 'streakFreeze', key },
        session,
      );
    });
  } catch (error) {
    if (!isDuplicateKey(error, 'key')) {
      throw error;
    }
  }
  if (!diamonds) {
    const { diamonds: saved } = await User.findById(userId).select('diamonds');
    diamonds = { balance: saved.balance, earned: saved.earned };
  }
  return { streak: await getStreak(userId, timeZone), diamonds };
}
