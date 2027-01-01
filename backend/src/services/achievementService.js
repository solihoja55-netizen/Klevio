import mongoose from 'mongoose';
import { ACHIEVEMENTS } from '../config/achievements.js';
import { Achievement } from '../models/Achievement.js';
import { User } from '../models/User.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { countAchievements, getDone, LESSON_KINDS, readSolvedTasks } from './achievementCounts.js';
import { changeDiamonds } from './diamondService.js';
import { joinLeague } from './leagueService.js';
import { payQuests } from './questService.js';

const MAX_TRIES = 3;
export const ALL_KINDS = [...new Set(ACHIEVEMENTS.map(({ kind }) => kind))];

// Какие группы могло сдвинуть занятие. Почти любое засчитывает день в серию и может выполнить задание
const EVENT_KINDS = {
  lesson: [...LESSON_KINDS, 'streak', 'quests'],
  test: [...LESSON_KINDS, 'perfect', 'streak', 'quests'],
  practice: ['practice', 'streak', 'quests'],
  review: ['words', 'streak', 'quests'],
  chessPuzzle: ['chessRating', 'streak', 'quests'],
  chessGame: ['chessWins', 'chessLevel'],
};

// Какие значки ученик заслужил, но ещё не получил
export async function findMissing(userId, counts) {
  const owned = await Achievement.distinct('key', { userId });
  return ACHIEVEMENTS.filter((item) => !owned.includes(item.key) && getDone(item, counts) >= item.target);
}

// Записывает новые значки и алмазы вместе.
// Самая первая проверка ученика, который был на сайте до достижений, — это старые заслуги:
// значки без алмазов и без сообщений. Дальше всё как у остальных
async function saveMissing(userId, counts) {
  return runInTransaction(async (session) => {
    const now = new Date();
    const solvedTasks = await readSolvedTasks(userId); // ответы удалятся через 7 дней, а счётчик останется
    const { modifiedCount } = await User.updateOne(
      { _id: userId, achievementsSince: null },
      { achievementsSince: now, solvedTasks },
      { session, timestamps: false },
    );
    const isOld = modifiedCount > 0;
    const missing = await findMissing(userId, counts);
    for (const { key, reward } of missing) {
      // Второй такой же записи не даст создать индекс, и вся транзакция отменится
      await Achievement.create(
        [{ userId, key, at: now, diamonds: isOld ? 0 : reward, seenAt: isOld ? now : null }],
        { session },
      );
      if (!isOld) {
        await changeDiamonds(
          { userId, amount: reward, reason: 'achievement', key: `achievement:${userId}:${key}` },
          session,
        );
      }
    }
    return missing;
  });
}

// Выдаёт всё, что заслужено к этой минуте. kinds — какие группы проверить.
// Группы, где все значки уже получены, не считаем. Возвращает { counts, added }
export async function syncAchievements(userId, kinds = ALL_KINDS) {
  for (let i = 1; ; i += 1) {
    const [owned, isNew] = await Promise.all([
      Achievement.distinct('key', { userId }),
      User.exists({ _id: userId, achievementsSince: null }),
    ]);
    // Первая проверка старого ученика всегда полная: потом за прошлое уже начислялись бы алмазы
    const checked = isNew ? ALL_KINDS : kinds;
    const waiting = ACHIEVEMENTS.filter(({ key, kind }) => !owned.includes(key) && checked.includes(kind));
    const counts = await countAchievements(userId, [...new Set(waiting.map(({ kind }) => kind))]);
    if (!isNew && !waiting.some((item) => getDone(item, counts) >= item.target)) {
      return { counts, added: [] };
    }
    try {
      return { counts, added: await saveMissing(userId, counts) };
    } catch (error) {
      // Вторая вкладка выдала тот же значок: считаем заново, вдруг осталось что-то ещё
      if (!isDuplicateKey(error, 'key') || i === MAX_TRIES) {
        throw error;
      }
    }
  }
}

// Вызывать после каждого занятия. event — ключ EVENT_KINDS.
// Сначала награды за задания: они сами считаются достижением. Достижения проверяем в фоне, без await:
// ученик получает ответ сразу. Ошибка попадёт только в лог, а значок выдаст следующее занятие
// или страница достижений
export async function giveRewards(userId, event) {
  await payQuests(userId);
  syncAchievements(userId, EVENT_KINDS[event]).catch((error) => {
    console.error('Не удалось выдать достижения:', error.message);
  });
  // Первое занятие недели: место в группе лиги. Не вышло — поставит следующее занятие или страница «Лига»
  joinLeague(userId).catch((error) => {
    console.error('Не удалось поставить в группу лиги:', error.message);
  });
}

// ——— Что видит ученик ———

function toItem({ key, kind, icon, metal, level, target, reward }) {
  return { key, kind, icon, metal, level, target, reward };
}

// Все значки: полученные с датой, остальные с прогрессом
export async function listAchievements(userId) {
  const { counts } = await syncAchievements(userId);
  const owned = new Map((await Achievement.find({ userId })).map((item) => [item.key, item]));
  return ACHIEVEMENTS.map((item) => {
    const received = owned.get(item.key);
    return {
      ...toItem(item),
      // В курс добавили уроки, и он снова не закончен, но значок остаётся
      done: received ? item.target : Math.min(getDone(item, counts), item.target),
      receivedAt: received?.at ?? null,
    };
  });
}

// Новые значки, о которых ещё не сказали. Сайт спрашивает часто, поэтому здесь ничего не пересчитываем.
// Только старому ученику при первом заходе выдаём прошлые заслуги, пока он не начал заниматься
export async function listUnseen(user) {
  if (!user.achievementsSince) {
    await syncAchievements(user._id);
  }
  const unseen = await Achievement.find({ userId: user._id, seenAt: null }).sort({ at: 1, _id: 1 });
  return unseen.flatMap(({ key, diamonds }) => {
    const item = ACHIEVEMENTS.find((achievement) => achievement.key === key);
    return item ? [{ ...toItem(item), reward: diamonds }] : [];
  });
}

export async function markSeen(userId, keys) {
  await Achievement.updateMany(
    { userId, key: mongoose.trusted({ $in: keys }), seenAt: null },
    { seenAt: new Date() },
  );
}
