import mongoose from 'mongoose';
import { REVIEW_INTERVALS } from '../config/review.js';
import { User } from '../models/User.js';
import { WordCard } from '../models/WordCard.js';
import { addDays, localDay } from '../utils/timeZone.js';

// Дата у ученика сейчас. Часовой пояс запоминает серия дней
export async function getStudentDay(userId, at, session) {
  const user = await User.findById(userId).select('streak.timeZone').session(session ?? null);
  return localDay(at, user.streak.timeZone);
}

// Какие слова урока ещё не в колоде. Одинаковые внутри урока считаем один раз
export async function findNewWords(userId, lesson, session) {
  const words = [...new Set(lesson.words.map(({ word }) => word))];
  if (words.length === 0) {
    return [];
  }
  const known = await WordCard.distinct('word', {
    userId,
    courseId: lesson.courseId,
    word: mongoose.trusted({ $in: words }),
  }).session(session ?? null);
  return words.filter((word) => !known.includes(word));
}

// Кладёт слова пройденного урока в колоду, первый раз спросим через день.
// Вызывать в той же транзакции, где урок отмечен. Слова, которые уже есть, не меняются,
// поэтому снова сданный тест этапы не сбросит
export async function addLessonWords(userId, lesson, at, session) {
  const words = await findNewWords(userId, lesson, session);
  if (words.length === 0) {
    return;
  }
  const dueDay = addDays(await getStudentDay(userId, at, session), REVIEW_INTERVALS[0]);
  await WordCard.insertMany(
    words.map((word) => ({ userId, courseId: lesson.courseId, lessonId: lesson._id, word, dueDay })),
    { session },
  );
}

// Что станет с карточкой после ответа. Возвращает { stage, dueDay }, dueDay: null — слово выучено
export function moveCard(stage, isCorrect, today) {
  const next = isCorrect ? stage + 1 : 1;
  if (next > REVIEW_INTERVALS.length) {
    return { stage, dueDay: null };
  }
  return { stage: next, dueDay: addDays(today, REVIEW_INTERVALS[next - 1]) };
}
