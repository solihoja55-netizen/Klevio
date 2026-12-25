import { TrainerRecord } from '../models/TrainerRecord.js';
import { AppError } from '../utils/AppError.js';
import { dayKey, nextDay } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import {
  isBetter,
  isPassed,
  PLAY_REWARD,
  PLAYS_PER_DAY,
  RECORD_REWARD,
  RECORDS_PER_DAY,
  TRAINER_KEYS,
  TRAINERS,
} from '../utils/trainers.js';
import { changeDiamonds } from './diamondService.js';

// Сколько наград осталось сегодня. Вчерашние счётчики не считаются
function left(record, day) {
  const today = record?.day === day;
  return {
    playsLeft: PLAYS_PER_DAY - (today ? record.plays : 0),
    recordsLeft: RECORDS_PER_DAY - (today ? record.records : 0),
  };
}

// Рекорды ученика и остаток наград на сегодня по всем тренажёрам
export async function getMyTrainers(userId) {
  const now = new Date();
  const day = dayKey(now);
  const records = await TrainerRecord.find({ userId });
  const byKey = new Map(records.map((record) => [record.trainer, record]));
  return {
    rewards: { play: PLAY_REWARD, record: RECORD_REWARD, playsPerDay: PLAYS_PER_DAY, recordsPerDay: RECORDS_PER_DAY },
    nextAt: nextDay(now),
    trainers: Object.fromEntries(
      TRAINER_KEYS.map((key) => [key, { best: byKey.get(key)?.best ?? null, ...left(byKey.get(key), day) }]),
    ),
  };
}

// Результат игры. Начисляет +2 за пройденную игру (3 раза в день)
// и +5 за новый рекорд (3 раза в день). Всё сохраняется в одной транзакции
export async function saveResult(userId, { trainer, score }) {
  const { min, max } = TRAINERS[trainer];
  if (score < min || score > max) {
    throw new AppError(400, 'IMPOSSIBLE_RESULT', 'Такой результат невозможен');
  }

  const day = dayKey(new Date());
  try {
    return await runInTransaction(async (session) => {
      const record =
        (await TrainerRecord.findOne({ userId, trainer }).session(session)) ??
        new TrainerRecord({ userId, trainer });
      if (record.day !== day) {
        Object.assign(record, { day, plays: 0, records: 0 });
      }

      const isRecord = isBetter(trainer, score, record.best);
      const getsPlay = isPassed(trainer, score) && record.plays < PLAYS_PER_DAY;
      const getsRecord = isRecord && record.records < RECORDS_PER_DAY;
      let earned = 0;
      let diamonds = null;

      if (getsPlay) {
        record.plays += 1;
        earned += PLAY_REWARD;
        diamonds = await changeDiamonds(
          { userId, amount: PLAY_REWARD, reason: 'trainer', key: `trainer:${userId}:${trainer}:${day}:play${record.plays}` },
          session,
        );
      }
      if (getsRecord) {
        record.records += 1;
        earned += RECORD_REWARD;
        diamonds = await changeDiamonds(
          { userId, amount: RECORD_REWARD, reason: 'trainer', key: `trainer:${userId}:${trainer}:${day}:record${record.records}` },
          session,
        );
      }
      if (isRecord) {
        record.best = score;
      }
      await record.save({ session });

      return { best: record.best, isRecord, earned, diamonds, ...left(record, day) };
    });
  } catch (error) {
    // Две вкладки отправили результат одновременно: награда уже выдана
    if (isDuplicateKey(error, 'key') || isDuplicateKey(error, 'userId')) {
      throw new AppError(409, 'TRY_AGAIN', 'Попробуйте ещё раз');
    }
    throw error;
  }
}
