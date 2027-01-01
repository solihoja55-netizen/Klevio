import mongoose from 'mongoose';
import { ChessProfile } from '../models/ChessProfile.js';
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

async function readBestStreak(userId) {
  const user = await User.findById(userId).select('streak.best');
  return user.streak.best;
}

// Поле шахматного профиля. Профиля нет — ученик ещё не играл
async function readChess(userId, field) {
  const profile = await ChessProfile.findOne({ userId }).select(field);
  return profile?.[field] ?? 0;
}

// Один и тот же тест считаем один раз: иначе хватило бы пересдавать самый лёгкий
async function countPerfect(userId) {
  const tests = await TestAttempt.distinct('testId', { userId, status: 'passed', mistakes: 0 });
  return tests.length;
}

// Эти группы считаем вместе: им нужны одни и те же уроки
export const LESSON_KINDS = ['lessons', 'courses', 'control', 'categories', 'language'];

const COUNTERS = {
  streak: readBestStreak,
  practice: readSolvedTasks,
  perfect: countPerfect,
  chessWins: (userId) => readChess(userId, 'wins'),
  chessLevel: (userId) => readChess(userId, 'bestLevel'),
  chessRating: (userId) => readChess(userId, 'best'),
  words: (userId) => WordCard.countDocuments({ userId, dueDay: null }),
  quests: (userId) =>
    DiamondTransaction.countDocuments({ userId, reason: inList(['quest', 'courseQuest']) }),
};

// Сколько ученик сделал к этой минуте. kinds — какие группы нужны, остальные базу не трогают.
// Пример: { lessons: 12, courses: 1, …, language: { A1: 40 } }
export async function countAchievements(userId, kinds) {
  const others = kinds.filter((kind) => COUNTERS[kind]);
  const [byLessons, ...values] = await Promise.all([
    kinds.some((kind) => LESSON_KINDS.includes(kind)) ? countLessons(userId) : {},
    ...others.map((kind) => COUNTERS[kind](userId)),
  ]);
  return { ...byLessons, ...Object.fromEntries(others.map((kind, i) => [kind, values[i]])) };
}

// Сколько сделано для этого значка. 0 — группу не считали
export function getDone({ kind, level }, counts) {
  return (level ? counts.language?.[level] : counts[kind]) ?? 0;
}
