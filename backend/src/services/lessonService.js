import mongoose from 'mongoose';
import { ChessStepSession } from '../models/ChessStepSession.js';
import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Note } from '../models/Note.js';
import { Progress } from '../models/Progress.js';
import { Test } from '../models/Test.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { moveInList } from '../utils/moveInList.js';
import { deleteLessonAssignments } from './assignmentService.js';
import { keepReady } from './readinessService.js';

// Список для админа. Содержание не берём: оно большое, а в списке не нужно
export async function listLessons({ courseId, page, limit }) {
  const filter = { courseId, ...notArchived() };
  const [lessons, total] = await Promise.all([
    Lesson.find(filter)
      .select('courseId title order createdAt updatedAt')
      .sort({ order: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Lesson.countDocuments(filter),
  ]);

  return { lessons, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getLesson(id) {
  const lesson = await Lesson.findById(id);
  if (!lesson) {
    throw new AppError(404, 'LESSON_NOT_FOUND', 'Урок не найден');
  }
  return lesson;
}

export async function createLesson(data) {
  if (!(await Course.exists({ _id: data.courseId }))) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: 'courseId', message: 'Такого курса нет', code: 'WRONG_VALUE' },
    ]);
  }

  let { order } = data;
  if (!order) {
    // Номер не указан: ставим урок в конец курса
    const last = await Lesson.findOne({ courseId: data.courseId, ...notArchived() }).sort({
      order: -1,
    });
    order = (last?.order ?? 0) + 1;
  }

  return Lesson.create({ ...data, order });
}

export async function updateLesson(id, data) {
  const lesson = await getLesson(id);
  return keepReady(lesson.courseId, () =>
    lesson.set({ ...data, version: lesson.version + 1 }).save(),
  );
}

// Номер урока в курсе, считая с 1. Соседние уроки сдвигаются
export async function moveLesson(id, position) {
  const { courseId, isArchived } = await getLesson(id);
  if (isArchived) {
    throw new AppError(404, 'LESSON_NOT_FOUND', 'Урок не найден'); // места в курсе у него нет
  }
  return keepReady(courseId, async () => {
    await moveInList(Lesson, { courseId, ...notArchived() }, id, position);
    return getLesson(id);
  });
}

export async function deleteLesson(id) {
  const { courseId } = await getLesson(id);
  return keepReady(courseId, () => removeLesson(id));
}

async function removeLesson(id) {
  const lesson = await getLesson(id);

  // Иначе за новый урок с таким же тестом можно было бы получить алмазы ещё раз
  const test = await Test.findOne({ lessonId: id }).select('_id');
  if (test && (await TestAttempt.exists({ testId: test._id }))) {
    throw new AppError(
      409,
      'TEST_STARTED',
      'Тест этого урока уже проходили, удалить урок нельзя. Курс можно скрыть',
    );
  }

  // Опубликованный курс не должен остаться без уроков
  const isPublished = await Course.exists({ _id: lesson.courseId, status: 'published' });
  const others = { courseId: lesson.courseId, _id: mongoose.trusted({ $ne: lesson._id }) };
  if (isPublished && !(await Lesson.exists({ ...others, ...notArchived() }))) {
    throw new AppError(409, 'LAST_LESSON', 'Это последний урок опубликованного курса, удалить его нельзя');
  }

  // Если хоть одно задание уже сдавали, здесь будет ошибка, и урок останется
  await deleteLessonAssignments(lesson._id);
  await lesson.deleteOne();

  // Убираем тест, отметки, избранное и заметки к уроку, которого больше нет
  await Progress.updateMany(
    { courseId: lesson.courseId, completedLessons: lesson._id },
    { $pull: { completedLessons: lesson._id } },
  );
  // С этого урока кто-то начал курс: теперь его начало — следующий урок
  const next = await Lesson.findOne({
    courseId: lesson.courseId,
    order: mongoose.trusted({ $gte: lesson.order }),
    ...notArchived(),
  }).sort({ order: 1, _id: 1 });
  await Progress.updateMany(
    { courseId: lesson.courseId, startLesson: lesson._id },
    { startLesson: next?._id ?? null },
  );
  await User.updateMany(
    { favoriteLessons: lesson._id },
    { $pull: { favoriteLessons: lesson._id } },
  );
  await Note.deleteMany({ lessonId: lesson._id });
  await ChessStepSession.deleteMany({ lessonId: lesson._id });
  await Test.deleteOne({ lessonId: lesson._id });
  return lesson;
}
