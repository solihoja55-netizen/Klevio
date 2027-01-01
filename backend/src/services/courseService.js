import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { Test } from '../models/Test.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { GENERAL_LEVELS, TRACK_LEVELS, TRACKS } from '../utils/courseOptions.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import {
  getStudentTitle,
  getTitle,
  getTranslationStates,
  titleFields,
  translate,
} from '../utils/translations.js';
import { checkReady, getReadiness, keepReady } from './readinessService.js';

function courseNotFound() {
  return new AppError(404, 'COURSE_NOT_FOUND', 'Курс не найден');
}

export function invalidField(field, message) {
  return new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
    { field, message, code: 'WRONG_VALUE' },
  ]);
}

// trusted: оператор $ne написали мы сами, sanitizeFilter его пропустит
function notHidden() {
  return mongoose.trusted({ $ne: 'hidden' });
}

// Шахматы для ученика — один курс без уровней, это уровень A0.
// Остальные шахматные уровни остаются в базе, но видит их только админ
export function onlyStudentCourses() {
  return { $or: [{ track: mongoose.trusted({ $ne: 'chess' }) }, { level: 'A0' }] };
}

// Какие курсы видит ученик
export function visibleToStudents() {
  return { status: notHidden(), ...onlyStudentCourses() };
}

// Условие поиска из параметров адреса. null: такого раздела нет, значит, и курсов нет
async function buildFilter(startFilter, { search, names = [], category, track, level }) {
  const filter = { ...startFilter };

  if (search) {
    // i: большие и маленькие буквы равны. $in принимает и образец, и точные названия
    filter.title = mongoose.trusted({ $in: [new RegExp(escapeRegex(search), 'i'), ...names] });
  }
  if (track) {
    filter.track = track;
  }
  if (level) {
    filter.level = level;
  }
  if (category) {
    const found = await Category.findOne({ slug: category });
    if (!found) {
      return null;
    }
    filter.categoryId = found._id;
  }
  return filter;
}

function emptyList({ page, limit }) {
  return { courses: [], meta: { page, limit, total: 0, pages: 0 } };
}

// Сколько уроков в каждом курсе, без архивных: Map «id курса → число»
async function countLessons(courses) {
  const counts = await Lesson.aggregate([
    { $match: { courseId: { $in: courses.map(({ _id }) => _id) }, isArchived: { $ne: true } } },
    { $group: { _id: '$courseId', count: { $sum: 1 } } },
  ]);
  return new Map(counts.map(({ _id, count }) => [String(_id), count]));
}

// Каталог для всех: скрытых курсов нет
export async function listPublicCourses({ page, limit, ...query }, locale) {
  const filter = await buildFilter(visibleToStudents(), query);
  if (!filter) {
    return emptyList({ page, limit });
  }

  const [courses, total] = await Promise.all([
    // _id в сортировке нужен, чтобы курсы с одинаковым названием не прыгали между страницами
    Course.find(filter)
      .sort({ title: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Course.countDocuments(filter),
  ]);
  const lessonCounts = await countLessons(courses);

  return {
    courses: courses.map((course) => ({
      ...translate(course, locale),
      lessonCount: lessonCounts.get(String(course._id)) ?? 0,
    })),
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

// Список для админа: все курсы или только с нужным статусом, и число уроков в каждом.
// Курсы с уроками первыми: с ними работают чаще всего
export async function listAllCourses({ status, page, limit, ...query }) {
  const filter = await buildFilter(status ? { status } : {}, query);
  if (!filter) {
    return emptyList({ page, limit });
  }

  const [courses, total] = await Promise.all([
    Course.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: 'lessons',
          localField: '_id',
          foreignField: 'courseId',
          // Архивные не считаем, а тексты уроков для счёта не нужны
          pipeline: [{ $match: { isArchived: { $ne: true } } }, { $project: { _id: 1 } }],
          as: 'lessons',
        },
      },
      { $set: { lessonCount: { $size: '$lessons' } } },
      { $unset: ['lessons', 'translations', '__v'] },
      { $sort: { lessonCount: -1, title: 1, _id: 1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
    ]),
    Course.countDocuments(filter),
  ]);
  return { courses, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// Страница курса в админ-панели: уроки, чего не хватает для публикации, сколько учеников.
// Названия уроков на языке админа, а описание — оригинал: его здесь редактируют
export async function getAdminCourse(id, locale) {
  const course = await getCourse(id);
  const lessons = await Lesson.find({ courseId: id, ...notArchived() }).sort({
    order: 1,
    _id: 1,
  });
  const ofLessons = { lessonId: mongoose.trusted({ $in: lessons.map((lesson) => lesson._id) }) };
  const [category, tests, assignments, students, readiness] = await Promise.all([
    Category.findById(course.categoryId).select('name slug'),
    Test.find(ofLessons).select('lessonId questions translations'),
    Assignment.find(ofLessons).select('lessonId translations'),
    Progress.countDocuments({ courseId: id }),
    getReadiness(course),
  ]);

  return {
    ...course.toJSON(),
    category,
    students,
    readiness,
    translations: getTranslationStates([course]),
    lessons: lessons.map((lesson) => {
      const test = tests.find((item) => item.lessonId.equals(lesson._id));
      const own = assignments.filter((item) => item.lessonId.equals(lesson._id));
      return {
        _id: lesson._id,
        title: getTitle(lesson, locale),
        hasText: Boolean(lesson.content.trim()),
        questionCount: test?.questions.length ?? 0,
        assignmentCount: own.length,
        translations: getTranslationStates([lesson, ...(test ? [test] : []), ...own]),
      };
    }),
  };
}

// Для скрытого курса ответ такой же, как для несуществующего
export async function findVisibleCourse(id) {
  const course = await Course.findOne({ _id: id, ...visibleToStudents() });
  if (!course) {
    throw courseNotFound();
  }
  return course;
}

// Добавляет каждому курсу его раздел: по нему сайт узнаёт, какой герой ведёт курс
export async function withCategories(courses, locale) {
  const categories = await Category.find({
    _id: mongoose.trusted({ $in: courses.map((course) => course.categoryId) }),
  }).select('name slug');

  return courses.map((course) => ({
    ...translate(course, locale),
    category: categories.find((category) => category._id.equals(course.categoryId)) ?? null,
  }));
}

// Курс, его раздел и названия уроков. Содержание здесь не отдаём: оно для тех, кто начал курс.
// По разделу сайт узнаёт, какой герой ведёт курс
export async function getPublicCourse(id, locale) {
  const course = await findVisibleCourse(id);
  const [category, lessons] = await Promise.all([
    Category.findById(course.categoryId).select('name slug'),
    Lesson.find({ courseId: id, ...notArchived() })
      .select(`order section ${titleFields(locale)}`)
      .sort({ order: 1, _id: 1 }),
  ]);
  return {
    ...translate(course, locale),
    category,
    // Уроков могло стать меньше: класс, до которого курс уже не доходит, не предлагаем
    startPoints: course.startPoints.filter(({ lesson }) => lesson <= lessons.length),
    lessons: lessons.map((lesson) => ({
      _id: lesson._id,
      title: getStudentTitle(lesson, locale),
      order: lesson.order,
      section: lesson.section,
    })),
  };
}

export async function getCourse(id) {
  const course = await Course.findById(id);
  if (!course) {
    throw courseNotFound();
  }
  return course;
}

// Общие правила для создания и изменения курса
async function saveCourse(course) {
  const track = course.track ? TRACKS[course.track] : null;
  const levels = track ? TRACK_LEVELS : GENERAL_LEVELS;

  if (!levels.includes(course.level)) {
    throw invalidField('level', `Для этого курса подходят уровни: ${levels.join(', ')}`);
  }

  if (course.isModified('categoryId') && !(await Category.exists({ _id: course.categoryId }))) {
    throw invalidField('categoryId', 'Такого раздела нет');
  }

  if (course.isModified('startPoints') && course.startPoints.length > 0) {
    const total = await Lesson.countDocuments({ courseId: course._id, ...notArchived() });
    if (course.startPoints.some(({ lesson }) => lesson > total)) {
      throw invalidField('startPoints', `В курсе уроков: ${total}. Номер урока не может быть больше`);
    }
  }

  // Проверяем только в момент публикации. У нового курса уроков ещё нет,
  // поэтому сразу создать его опубликованным нельзя
  if (course.status === 'published' && course.isModified('status')) {
    await checkReady(course);
  }

  course.set({ country: track?.country ?? null, flag: track?.flag ?? null });

  try {
    return await course.save();
  } catch (error) {
    if (isDuplicateKey(error, 'track')) {
      throw new AppError(409, 'COURSE_EXISTS', 'Курс с таким направлением и уровнем уже есть');
    }
    throw error;
  }
}

export async function createCourse(data) {
  return saveCourse(new Course(data));
}

export async function updateCourse(id, data) {
  return keepReady(id, async () => {
    const course = await getCourse(id);
    return saveCourse(course.set(data));
  });
}

export async function deleteCourse(id) {
  const course = await getCourse(id);

  // У учеников пропал бы их прогресс
  if (await Progress.exists({ courseId: id })) {
    throw new AppError(409, 'COURSE_STARTED', 'Курс уже начали, удалить его нельзя. Его можно скрыть');
  }

  // Иначе уроки остались бы без курса. Ненужный курс можно скрыть: status hidden
  if (await Lesson.exists({ courseId: id })) {
    throw new AppError(409, 'COURSE_NOT_EMPTY', 'В курсе есть уроки, удалить его нельзя');
  }

  await course.deleteOne();
  await User.updateMany({ favorites: id }, { $pull: { favorites: id } });
  return course;
}
