import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { Progress } from '../models/Progress.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';

const MAX_ROWS = 5000;

// Отчёты для админа. Только ученики, email в них нет
const REPORTS = {
  students: getStudents,
  courses: getCourses,
  diamonds: getDiamonds,
};

export const REPORT_NAMES = Object.keys(REPORTS);

// isCut: строк больше, чем поместилось в отчёт
export async function getReport(name) {
  const rows = await REPORTS[name]();
  return { rows: rows.slice(0, MAX_ROWS), meta: { isCut: rows.length > MAX_ROWS } };
}

function findStudents(fields) {
  return User.find({ role: 'user' })
    .select(fields)
    .sort({ 'diamonds.earned': -1, _id: 1 })
    .limit(MAX_ROWS + 1);
}

// Сколько попыток закончено, сколько сдано и средний процент верных ответов.
// groupBy — '$userId' или '$courseId'. Возвращает Map: id → результаты
async function getResultsBy(groupBy, match = {}) {
  const groups = await TestAttempt.aggregate([
    { $match: { ...match, status: { $in: ['passed', 'failed'] } } },
    {
      $group: {
        _id: groupBy,
        attempts: { $sum: 1 },
        passed: { $sum: { $cond: [{ $eq: ['$status', 'passed'] }, 1, 0] } },
        average: {
          $avg: {
            $divide: [
              { $size: { $filter: { input: '$answers', cond: '$$this.isCorrect' } } },
              { $size: '$questions' },
            ],
          },
        },
      },
    },
  ]);
  return new Map(groups.map((group) => [String(group._id), group]));
}

// null: тестов ещё не было, это не 0%
function toPercent(result) {
  return result ? Math.round(result.average * 100) : null;
}

async function getStudents() {
  const [users, results, progresses] = await Promise.all([
    findStudents('name country region diamonds.earned createdAt'),
    getResultsBy('$userId'),
    Progress.aggregate([
      {
        $group: {
          _id: '$userId',
          courses: { $sum: 1 },
          lessons: { $sum: { $size: '$completedLessons' } },
        },
      },
    ]),
  ]);
  const progressOf = new Map(progresses.map((item) => [String(item._id), item]));

  return users.map((user) => {
    const progress = progressOf.get(user.id);
    const result = results.get(user.id);
    return {
      _id: user._id,
      name: user.name,
      country: user.country,
      region: user.region,
      createdAt: user.createdAt,
      courses: progress?.courses ?? 0,
      lessons: progress?.lessons ?? 0,
      attempts: result?.attempts ?? 0,
      percent: toPercent(result),
      earned: user.diamonds.earned,
    };
  });
}

// Пустые курсы, которые ещё никто не начинал, в отчёт не попадают
async function getCourses() {
  const admins = await User.distinct('_id', { role: mongoose.trusted({ $ne: 'user' }) });
  const onlyStudents = { userId: { $nin: admins } };

  const [courses, results] = await Promise.all([
    Course.aggregate([
      {
        $lookup: {
          from: 'lessons',
          localField: '_id',
          foreignField: 'courseId',
          as: 'lessons',
          pipeline: [{ $match: { isArchived: { $ne: true } } }, { $project: { _id: 1 } }],
        },
      },
      {
        $lookup: {
          from: 'progress',
          localField: '_id',
          foreignField: 'courseId',
          as: 'progresses',
          pipeline: [{ $match: onlyStudents }, { $project: { completedLessons: 1 } }],
        },
      },
      {
        $project: {
          title: 1,
          status: 1,
          lessons: { $size: '$lessons' },
          started: { $size: '$progresses' },
          // Закончил курс тот, у кого отмечены все нынешние уроки
          finished: {
            $size: {
              $filter: {
                input: '$progresses',
                cond: {
                  $and: [
                    { $gt: [{ $size: '$lessons' }, 0] },
                    { $setIsSubset: ['$lessons._id', '$$this.completedLessons'] },
                  ],
                },
              },
            },
          },
        },
      },
      { $match: { $or: [{ lessons: { $gt: 0 } }, { started: { $gt: 0 } }] } },
      { $sort: { started: -1, title: 1 } },
    ]),
    getResultsBy('$courseId', onlyStudents),
  ]);

  return courses.map((course) => {
    const result = results.get(String(course._id));
    return { ...course, attempts: result?.attempts ?? 0, percent: toPercent(result) };
  });
}

// Заработано минус потрачено плюс правки админа — это и есть баланс
async function getDiamonds() {
  const [users, sums] = await Promise.all([
    findStudents('name diamonds'),
    DiamondTransaction.aggregate([
      {
        $group: {
          _id: '$userId',
          spent: {
            $sum: { $cond: [{ $in: ['$reason', ['purchase', 'streakFreeze']] }, '$amount', 0] },
          },
          corrected: { $sum: { $cond: [{ $eq: ['$reason', 'admin'] }, '$amount', 0] } },
        },
      },
    ]),
  ]);
  const sumsOf = new Map(sums.map((item) => [String(item._id), item]));

  return users
    .filter((user) => sumsOf.has(user.id))
    .map((user) => ({
      _id: user._id,
      name: user.name,
      earned: user.diamonds.earned,
      spent: Math.abs(sumsOf.get(user.id).spent),
      corrected: sumsOf.get(user.id).corrected,
      balance: user.diamonds.balance,
    }));
}
