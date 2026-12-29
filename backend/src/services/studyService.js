import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { StudyEvent } from '../models/StudyEvent.js';
import { addDays, localDay } from '../utils/timeZone.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_STREAK = 60; // дальше не смотрим, чтобы не читать весь журнал

// Контрольную узнаём по названию урока: так они названы во всех курсах, в русском — по-узбекски
export function isControlLesson({ title }) {
  return /^(контрольная|итоговый тест|nazorat|yakuniy test)/i.test(title);
}

function longestRow(answers) {
  let best = 0;
  let row = 0;
  for (const { isCorrect } of answers) {
    row = isCorrect ? row + 1 : 0;
    best = Math.max(best, row);
  }
  return best;
}

// Записывает занятие. Вызывать внутри транзакции, вместе с самим действием.
// attempt — сданный тест, без него урок отметили кнопкой
export async function recordStudy({ userId, lessonId, isNew, attempt }) {
  const lesson = await Lesson.findById(lessonId).select('title courseId words.word');
  const course = lesson && (await Course.findById(lesson.courseId).select('categoryId'));
  if (!course) {
    return; // урок удалили посреди теста
  }
  await StudyEvent.create({
    userId,
    courseId: course._id,
    categoryId: course.categoryId,
    lessonId,
    at: attempt?.finishedAt ?? new Date(),
    isNew,
    isControl: isControlLesson(lesson),
    words: lesson.words.length,
    ...(attempt && {
      questions: attempt.questions.length,
      correct: attempt.answers.filter(({ isCorrect }) => isCorrect).length,
      mistakes: attempt.mistakes,
      row: longestRow(attempt.answers),
      diamonds: attempt.diamondsAdded,
    }),
  });
}

// Сколько дней подряд ученик занимался до дня day, не считая его самого
export async function getStreakBefore(userId, day, timeZone) {
  const events = await StudyEvent.find({
    userId,
    at: mongoose.trusted({ $gte: new Date(Date.now() - MAX_STREAK * DAY_MS) }),
  }).select('at');
  const days = new Set(events.map(({ at }) => localDay(at, timeZone)));

  let streak = 0;
  while (days.has(addDays(day, -streak - 1))) {
    streak += 1;
  }
  return streak;
}
