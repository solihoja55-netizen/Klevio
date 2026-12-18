import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { GENERAL_LEVELS, TRACK_LEVELS, TRACKS } from '../utils/courseOptions.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';

function courseNotFound() {
  return new AppError(404, 'COURSE_NOT_FOUND', 'Курс не найден');
}

function invalidField(field, message) {
  return new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [{ field, message }]);
}

// trusted: оператор $ne написали мы сами, sanitizeFilter его пропустит
export function notHidden() {
  return mongoose.trusted({ $ne: 'hidden' });
}

async function findCourses(statusFilter, { search, category, track, level, page, limit }) {
  const filter = { ...statusFilter };

  if (search) {
    filter.title = new RegExp(escapeRegex(search), 'i'); // i: большие и маленькие буквы равны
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
      return { courses: [], meta: { page, limit, total: 0, pages: 0 } };
    }
    filter.categoryId = found._id;
  }

  const [courses, total] = await Promise.all([
    // _id в сортировке нужен, чтобы курсы с одинаковым названием не прыгали между страницами
    Course.find(filter)
      .sort({ title: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Course.countDocuments(filter),
  ]);

  return { courses, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// Каталог для всех: скрытых курсов нет
export async function listPublicCourses(query) {
  return findCourses({ status: notHidden() }, query);
}

// Список для админа: все курсы или только с нужным статусом
export async function listAllCourses({ status, ...query }) {
  return findCourses(status ? { status } : {}, query);
}

// Для скрытого курса ответ такой же, как для несуществующего
export async function findVisibleCourse(id) {
  const course = await Course.findOne({ _id: id, status: notHidden() });
  if (!course) {
    throw courseNotFound();
  }
  return course;
}

// Добавляет каждому курсу его раздел: по нему сайт узнаёт, какой герой ведёт курс
export async function withCategories(courses) {
  const categories = await Category.find({
    _id: mongoose.trusted({ $in: courses.map((course) => course.categoryId) }),
  }).select('name slug');

  return courses.map((course) => ({
    ...course.toJSON(),
    category: categories.find((category) => category._id.equals(course.categoryId)) ?? null,
  }));
}

// Курс, его раздел и названия уроков. Содержание здесь не отдаём: оно для тех, кто начал курс.
// По разделу сайт узнаёт, какой герой ведёт курс
export async function getPublicCourse(id) {
  const course = await findVisibleCourse(id);
  const [category, lessons] = await Promise.all([
    Category.findById(course.categoryId).select('name slug'),
    Lesson.find({ courseId: id }).select('title order').sort({ order: 1, _id: 1 }),
  ]);
  return { ...course.toJSON(), category, lessons };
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

  // Проверяем только в момент публикации. У нового курса уроков ещё нет,
  // поэтому сразу создать его опубликованным нельзя
  if (course.status === 'published' && course.isModified('status')) {
    if (!(await Lesson.exists({ courseId: course._id }))) {
      throw new AppError(409, 'COURSE_HAS_NO_LESSONS', 'Нельзя опубликовать курс без уроков');
    }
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
  const course = await getCourse(id);
  return saveCourse(course.set(data));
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
