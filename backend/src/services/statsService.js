import { Progress } from '../models/Progress.js';
import { TestAttempt } from '../models/TestAttempt.js';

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

// Сколько попыток завершено, сколько из них сдано и сколько процентов верных ответов в среднем
export async function getTestResults(userFilter) {
  const [result] = await TestAttempt.aggregate([
    { $match: finishedAttempts(userFilter) },
    {
      $project: {
        isPassed: { $cond: [{ $eq: ['$status', 'passed'] }, 1, 0] },
        share: {
          $divide: [
            { $size: { $filter: { input: '$answers', cond: '$$this.isCorrect' } } },
            { $size: '$questions' },
          ],
        },
      },
    },
    {
      $group: {
        _id: null,
        attempts: { $sum: 1 },
        passed: { $sum: '$isPassed' },
        average: { $avg: '$share' },
      },
    },
  ]);

  return {
    finishedAttempts: result?.attempts ?? 0,
    passedAttempts: result?.passed ?? 0,
    // null: тесты ещё не проходили, это не то же самое, что 0%
    averageResult: result ? Math.round(result.average * 100) : null,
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
