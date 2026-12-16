import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { AppError } from '../utils/AppError.js';
import { GENERAL_LEVELS, LANGUAGE_LEVELS, LANGUAGES } from '../utils/courseOptions.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';

function courseNotFound() {
  return new AppError(404, 'COURSE_NOT_FOUND', 'Курс не найден');
}

function invalidField(field, message) {
  return new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [{ field, message }]);
}

// trusted: оператор $ne написали мы сами, sanitizeFilter его пропустит
function notHidden() {
  return mongoose.trusted({ $ne: 'hidden' });
}

async function findCourses(statusFilter, { search, category, language, level, page, limit }) {
  const filter = { ...statusFilter };

  if (search) {
    filter.title = new RegExp(escapeRegex(search), 'i'); // i: большие и маленькие буквы равны
  }
  if (language) {
    filter.language = language;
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
export async function getPublicCourse(id) {
  const course = await Course.findOne({ _id: id, status: notHidden() });
  if (!course) {
    throw courseNotFound();
  }
  return course;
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
  const language = course.language ? LANGUAGES[course.language] : null;
  const levels = language ? LANGUAGE_LEVELS : GENERAL_LEVELS;

  if (!levels.includes(course.level)) {
    throw invalidField('level', `Для этого курса подходят уровни: ${levels.join(', ')}`);
  }

  if (course.isModified('categoryId') && !(await Category.exists({ _id: course.categoryId }))) {
    throw invalidField('categoryId', 'Такого раздела нет');
  }

  course.set({ country: language?.country ?? null, flag: language?.flag ?? null });

  try {
    return await course.save();
  } catch (error) {
    if (isDuplicateKey(error, 'language')) {
      throw new AppError(409, 'COURSE_EXISTS', 'Курс с таким языком и уровнем уже есть');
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
  await course.deleteOne();
}
