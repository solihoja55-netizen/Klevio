import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { Purchase } from '../models/Purchase.js';
import { Submission } from '../models/Submission.js';
import { Test } from '../models/Test.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';
import { onlineFilter } from './activityService.js';
import { getTestResults } from './statsService.js';
import { countByStatus } from './submissionService.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const HEAT_DAYS = 30;
const HOURS_IN_CELL = 2;
const RECENT_ACTIONS = 6;

// Обзор для админа. Всё считаем по записям в базе и только по ученикам:
// админы тоже могут учиться, но в цифры не попадают.
// tz — часовой пояс админа, например +05:00: по нему делим события на дни и часы
export async function getOverview({ days, tz }) {
  const now = new Date();
  const admins = await User.distinct('_id', { role: mongoose.trusted({ $ne: 'user' }) });
  const onlyStudents = { userId: { $nin: admins } };
  const weekAgo = new Date(now - 7 * DAY_MS);

  const [students, courses, lessons, diamonds, activity, hours, categories, tests, recent, works] =
    await Promise.all([
      countStudents(weekAgo),
      countCourses(),
      countLessons(),
      sumEarned(onlyStudents, weekAgo),
      getActivity(onlyStudents, { days, tz, now }),
      getHours(onlyStudents, { tz, now }),
      getCategories(onlyStudents),
      getTestResults(onlyStudents),
      getRecentActions(admins),
      countByStatus(),
    ]);

  return {
    students,
    courses,
    lessons,
    diamonds,
    activity,
    hours,
    categories,
    tests,
    recent,
    waitingSubmissions: works.submitted,
  };
}

async function countStudents(weekAgo) {
  const [total, online, week] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'user', ...onlineFilter() }),
    User.countDocuments({ role: 'user', createdAt: mongoose.trusted({ $gte: weekAgo }) }),
  ]);
  return { total, online, week };
}

async function countCourses() {
  const [total, published] = await Promise.all([
    Course.countDocuments(),
    Course.countDocuments({ status: 'published' }),
  ]);
  return { total, published };
}

async function countLessons() {
  // У урока не больше одного теста, поэтому тестов столько же, сколько уроков с тестом
  const archived = await Lesson.distinct('_id', { isArchived: true });
  const [total, withTest] = await Promise.all([
    Lesson.countDocuments(notArchived()),
    Test.countDocuments({ lessonId: mongoose.trusted({ $nin: archived }) }),
  ]);
  return { total, withTest };
}

// Сколько алмазов заработали за учёбу: без покупок и без правок баланса
async function sumEarned(onlyStudents, weekAgo) {
  const [sums] = await DiamondTransaction.aggregate([
    { $match: { ...onlyStudents, amount: { $gt: 0 }, reason: { $ne: 'admin' } } },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
        week: { $sum: { $cond: [{ $gte: ['$createdAt', weekAgo] }, '$amount', 0] } },
      },
    },
  ]);
  return { total: sums?.total ?? 0, week: sums?.week ?? 0 };
}

// Действия ученика: { userId, at }. Здесь важна учёба, а не открытая вкладка,
// поэтому активный — тот, кто начал курс или тест, сдал работу, получил или потратил алмазы
function studentEvents(onlyStudents, from) {
  function pick(dateField, filter = {}) {
    return [
      { $match: { ...onlyStudents, ...filter, [dateField]: { $gte: from } } },
      { $project: { _id: 0, userId: 1, at: `$${dateField}` } },
    ];
  }
  return [
    ...pick('createdAt', { reason: { $ne: 'admin' } }),
    { $unionWith: { coll: TestAttempt.collection.name, pipeline: pick('startedAt') } },
    { $unionWith: { coll: Progress.collection.name, pipeline: pick('startedAt') } },
    { $unionWith: { coll: Submission.collection.name, pipeline: pick('createdAt') } },
  ];
}

// Дата по часам админа: сдвигаем время и берём дату UTC. 2026-12-18
function toLocalDay(date, tz) {
  const [hours, minutes] = tz.slice(1).split(':').map(Number);
  const offset = (tz[0] === '-' ? -1 : 1) * (hours * 60 + minutes) * 60 * 1000;
  return new Date(date.getTime() + offset).toISOString().slice(0, 10);
}

// Сколько разных учеников занималось в каждый из последних дней, дни без занятий — 0
async function getActivity(onlyStudents, { days, tz, now }) {
  const list = Array.from({ length: days }, (_, i) =>
    toLocalDay(new Date(now - (days - 1 - i) * DAY_MS), tz),
  );
  const groups = await DiamondTransaction.aggregate([
    // Берём на день больше: лишнее отсеется, когда сложим по датам из list
    ...studentEvents(onlyStudents, new Date(now - (days + 1) * DAY_MS)),
    {
      $group: {
        _id: {
          day: { $dateToString: { date: '$at', format: '%Y-%m-%d', timezone: tz } },
          userId: '$userId',
        },
      },
    },
    { $group: { _id: '$_id.day', students: { $sum: 1 } } },
  ]);
  const byDay = new Map(groups.map(({ _id, students }) => [_id, students]));
  return list.map((day) => ({ day, students: byDay.get(day) ?? 0 }));
}

// Когда учатся: [{ weekday: 1–7 (с понедельника), hour: 0, 2, … 22, count }].
// Один ученик за один день и два часа считается один раз, сколько бы действий он ни сделал
async function getHours(onlyStudents, { tz, now }) {
  const time = { date: '$at', timezone: tz };
  return DiamondTransaction.aggregate([
    ...studentEvents(onlyStudents, new Date(now - HEAT_DAYS * DAY_MS)),
    {
      $group: {
        _id: {
          userId: '$userId',
          day: { $dateToString: { ...time, format: '%Y-%m-%d' } },
          weekday: { $isoDayOfWeek: time },
          hour: { $subtract: [{ $hour: time }, { $mod: [{ $hour: time }, HOURS_IN_CELL] }] },
        },
      },
    },
    { $group: { _id: { weekday: '$_id.weekday', hour: '$_id.hour' }, count: { $sum: 1 } } },
    { $project: { _id: 0, weekday: '$_id.weekday', hour: '$_id.hour', count: 1 } },
    { $sort: { weekday: 1, hour: 1 } },
  ]);
}

// Сколько раз начали курсы каждого раздела, популярные первыми
async function getCategories(onlyStudents) {
  return Progress.aggregate([
    { $match: onlyStudents },
    { $group: { _id: '$courseId', count: { $sum: 1 } } },
    { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    { $group: { _id: '$course.categoryId', count: { $sum: '$count' } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $project: { name: '$category.name', slug: '$category.slug', count: 1 } },
    { $sort: { count: -1, _id: 1 } },
  ]);
}

// Последние действия учеников из четырёх коллекций. type: test, purchase, course, work
async function getRecentActions(admins) {
  const onlyStudents = { userId: mongoose.trusted({ $nin: admins }) };
  function latest(query, dateField) {
    return query
      .sort({ [dateField]: -1 })
      .limit(RECENT_ACTIONS)
      .populate('userId', 'name hero');
  }

  const [attempts, purchases, progresses, submissions] = await Promise.all([
    latest(TestAttempt.find({ ...onlyStudents, status: 'passed' }), 'finishedAt')
      .select('userId lessonId finishedAt')
      .populate('lessonId', 'title'),
    latest(Purchase.find(onlyStudents), 'createdAt').populate('itemId', 'name'),
    latest(Progress.find(onlyStudents), 'startedAt')
      .select('userId courseId startedAt')
      .populate('courseId', 'title'),
    latest(Submission.find(onlyStudents), 'createdAt')
      .select('userId assignmentId createdAt')
      .populate('assignmentId', 'title'),
  ]);

  function toAction(type, item, title, at) {
    return { _id: item._id, type, user: item.userId, title: title ?? '', at };
  }
  return [
    ...attempts.map((item) => toAction('test', item, item.lessonId?.title, item.finishedAt)),
    ...purchases.map((item) => toAction('purchase', item, item.itemId?.name, item.createdAt)),
    ...progresses.map((item) => toAction('course', item, item.courseId?.title, item.startedAt)),
    ...submissions.map((item) => toAction('work', item, item.assignmentId?.title, item.createdAt)),
  ]
    .filter(({ user }) => user)
    .sort((a, b) => b.at - a.at)
    .slice(0, RECENT_ACTIONS);
}
