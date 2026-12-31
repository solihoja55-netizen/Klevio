import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { Lesson } from '../models/Lesson.js';
import { PracticeAnswer } from '../models/PracticeAnswer.js';
import { Progress } from '../models/Progress.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';
import { WordCard } from '../models/WordCard.js';
import { LANGUAGE_TRACKS } from '../utils/courseOptions.js';
import { isControlLesson } from './studyService.js';

const inList = (ids) => mongoose.trusted({ $in: ids });

// Всё, что видно по пройденным урокам. Курсы, убранные из списка, тоже считаем: они пройдены
async function countLessons(userId) {
  const progresses = await Progress.find({
    userId,
    'completedLessons.0': mongoose.trusted({ $exists: true }),
  }).select('courseId completedLessons');
  const courseIds = progresses.map(({ courseId }) => courseId);
  const [courses, lessons] = await Promise.all([
    Course.find({ _id: inList(courseIds) }).select('categoryId track level'),
    Lesson.find({ courseId: inList(courseIds) }).select('courseId title isArchived'),
  ]);

  const done = new Set(progresses.flatMap(({ completedLessons }) => completedLessons.map(String)));
  const isDone = ({ id }) => done.has(id);
  // Процент курса по урокам, которые в нём сейчас есть. Вниз: 100 только когда пройдены все
  const percents = courses.map((course) => {
    const own = lessons.filter((lesson) => lesson.courseId.equals(course._id) && !lesson.isArchived);
    const percent = own.length === 0 ? 0 : Math.floor((own.filter(isDone).length / own.length) * 100);
    return { course, percent };
  });
  const language = {};
  for (const { course, percent } of percents) {
    if (LANGUAGE_TRACKS.includes(course.track)) {
      language[course.level] = Math.max(language[course.level] ?? 0, percent);
    }
  }
  const passed = lessons.filter(isDone);
  return {
    lessons: passed.length,
    courses: percents.filter(({ percent }) => percent === 100).length,
    control: passed.filter(isControlLesson).length,
    categories: new Set(courses.map(({ categoryId }) => String(categoryId))).size,
    language,
  };
}

// Сколько задач решено в «Ещё задачи». Счётчика ещё нет — считаем сохранённые ответы
export async function readSolvedTasks(userId) {
  const user = await User.findById(userId).select('solvedTasks');
  return user.solvedTasks ?? PracticeAnswer.countDocuments({ userId });
}

// Сколько ученик сделал к этой минуте. Всё берём из записей, которые уже есть в базе.
// Пример: { lessons: 12, courses: 1, …, language: { A1: 40 } }
export async function countAchievements(userId) {
  const [byLessons, user, practice, perfect, words, quests] = await Promise.all([
    countLessons(userId),
    User.findById(userId).select('streak.best'),
    readSolvedTasks(userId),
    // Один и тот же тест считаем один раз: иначе хватило бы пересдавать самый лёгкий
    TestAttempt.distinct('testId', { userId, status: 'passed', mistakes: 0 }),
    WordCard.countDocuments({ userId, dueDay: null }),
    DiamondTransaction.countDocuments({ userId, reason: inList(['quest', 'courseQuest']) }),
  ]);
  return {
    ...byLessons,
    streak: user.streak.best,
    practice,
    perfect: perfect.length,
    words,
    quests,
  };
}

// Сколько сделано для этого значка
export function getDone({ kind, level }, counts) {
  return level ? (counts.language[level] ?? 0) : counts[kind];
}
