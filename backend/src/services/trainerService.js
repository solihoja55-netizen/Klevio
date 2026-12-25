import mongoose from 'mongoose';
import { TrainerRecord } from '../models/TrainerRecord.js';
import { TrainerSession } from '../models/TrainerSession.js';
import { AppError } from '../utils/AppError.js';
import { dayKey, nextDay } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import {
  isBetter,
  isPassed,
  isPossible,
  PLAY_REWARD,
  PLAYS_PER_DAY,
  RECORD_REWARD,
  RECORDS_PER_DAY,
  SESSION_MS,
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

// Ученик начал игру: запоминаем время на сервере
export async function startGame(userId, { trainer }) {
  const session = await TrainerSession.create({ userId, trainer, startedAt: new Date() });
  return { sessionId: session.id };
}

// Отмечает игру использованной и возвращает, сколько миллисекунд она шла.
// Чужая, законченная, старая или начатая в другом тренажёре игра не найдётся
async function finishGame(userId, { sessionId, trainer }, now, session) {
  const game = await TrainerSession.findOneAndUpdate(
    {
      _id: sessionId,
      userId,
      trainer,
      used: false,
      startedAt: mongoose.trusted({ $gte: new Date(now.getTime() - SESSION_MS) }),
    },
    { used: true },
    { session },
  );
  if (!game) {
    throw new AppError(409, 'GAME_NOT_ACTIVE', 'Эта игра уже закончена. Начните новую');
  }
  return now.getTime() - game.startedAt.getTime();
}

function assertPossible(isOk) {
  if (!isOk) {
    throw new AppError(400, 'IMPOSSIBLE_RESULT', 'Такой результат невозможен');
  }
}

// Результат игры. За пройденную игру начисляет +2, а если это ещё и рекорд, то +5.
// Каждая награда не больше 3 раз в день. Всё сохраняется в одной транзакции
export async function saveResult(userId, { trainer, sessionId, score: sentScore }) {
  assertPossible(isPossible(trainer, sentScore));

  const now = new Date();
  const day = dayKey(now);
  try {
    return await runInTransaction(async (session) => {
      const gameTime = await finishGame(userId, { sessionId, trainer }, now, session);
      const { minTime, isTimed } = TRAINERS[trainer];
      assertPossible(gameTime >= minTime);
      // Время из браузера меньше, чем на сервере: верим серверу
      const score = isTimed ? Math.max(sentScore, gameTime) : sentScore;
      assertPossible(isPossible(trainer, score));

      const record =
        (await TrainerRecord.findOne({ userId, trainer }).session(session)) ??
        new TrainerRecord({ userId, trainer });
      if (record.day !== day) {
        Object.assign(record, { day, plays: 0, records: 0 });
      }

      const isBest = isBetter(trainer, score, record.best);
      const passed = isPassed(trainer, score);
      const isRecord = isBest && passed; // слабый результат запоминаем, но рекордом не считаем
      const getsPlay = passed && record.plays < PLAYS_PER_DAY;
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
      if (isBest) {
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
