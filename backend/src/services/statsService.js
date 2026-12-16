import mongoose from 'mongoose';
import { Progress } from '../models/Progress.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';

const POPULAR_COURSES = 5;

// Завершённые попытки. Если время вышло, а ученик не вернулся, статус ещё active,
// но попытка уже закончилась
function finishedAttempts(userFilter) {
  return {
    ...userFilter,
    $or: [
      { status: { $in: ['passed', 'failed'] } },
      { status: 'active', expiresAt: { $lte: new Date() } },
    ],
  };
}

// Сколько попыток завершено и сколько процентов верных ответов в них в среднем
async function getTestResults(userFilter) {
  const [result] = await TestAttempt.aggregate([
    { $match: finishedAttempts(userFilter) },
    {
      $project: {
        share: {
          $divide: [
            { $size: { $filter: { input: '$answers', cond: '$$this.isCorrect' } } },
            { $size: '$questions' },
          ],
        },
      },
    },
    { $group: { _id: null, attempts: { $sum: 1 }, average: { $avg: '$share' } } },
  ]);

  return {
    finishedAttempts: result?.attempts ?? 0,
    // null: тесты ещё не проходили, это не то же самое, что 0%
    averageResult: result ? Math.round(result.average * 100) : null,
  };
}

// Статистика для админа. Админы тоже могут учиться, но здесь считаем только учеников
export async function getAdminStats() {
  const admins = await User.distinct('_id', { role: mongoose.trusted({ $ne: 'user' }) });
  const onlyStudents = { userId: { $nin: admins } };

  const [students, [progress], tests] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    // $facet считает два результата за один запрос
    Progress.aggregate([
      { $match: onlyStudents },
      {
        $facet: {
          started: [{ $count: 'count' }],
          popular: [
            { $group: { _id: '$courseId', students: { $sum: 1 } } },
            { $sort: { students: -1, _id: 1 } },
            { $limit: POPULAR_COURSES },
            { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
            { $unwind: '$course' },
            { $project: { title: '$course.title', status: '$course.status', students: 1 } },
            { $sort: { students: -1, _id: 1 } },
          ],
        },
      },
    ]),
    getTestResults(onlyStudents),
  ]);

  return {
    students,
    startedCourses: progress.started[0]?.count ?? 0,
    ...tests,
    popularCourses: progress.popular,
  };
}

// Статистика самого пользователя
export async function getUserStats(user) {
  const [progresses, passedTests, tests] = await Promise.all([
    Progress.find({ userId: user._id }).select('completedLessons'),
    TestAttempt.distinct('testId', { userId: user._id, status: 'passed' }),
    getTestResults({ userId: user._id }),
  ]);

  return {
    startedCourses: progresses.length,
    completedLessons: progresses.reduce((sum, item) => sum + item.completedLessons.length, 0),
    passedTests: passedTests.length, // пересдачи одного теста считаем один раз
    ...tests,
    diamonds: user.diamonds,
  };
}
