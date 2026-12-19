import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { Test } from '../models/Test.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { getTitle, getTranslation, titleFields } from '../utils/translations.js';
import {
  findVisibleCourse,
  onlyStudentCourses,
  visibleToStudents,
  withCategories,
} from './courseService.js';

// Считаем только по урокам, которые сейчас есть в курсе
function buildProgress(progress, lessonIds) {
  const done = new Set(progress.completedLessons.map(String));
  const completedLessons = lessonIds.filter((id) => done.has(String(id)));
  const total = lessonIds.length;

  return {
    // Первый непройденный урок. Он и пройденные открыты, остальные закрыты. null: курс закончен
    nextLessonId: lessonIds.find((id) => !done.has(String(id))) ?? null,
    courseId: progress.courseId,
    startedAt: progress.startedAt,
    completedLessons,
    total,
    // Округляем вниз, чтобы 100% было только когда пройдены все уроки
    percent: total === 0 ? 0 : Math.floor((completedLessons.length / total) * 100),
  };
}

async function withPercent(progress) {
  const lessons = await Lesson.find({ courseId: progress.courseId }).select('_id').sort({ order: 1, _id: 1 });
  return buildProgress(
    progress,
    lessons.map((lesson) => lesson._id),
  );
}

// created: true, если курс начат сейчас, false, если был начат раньше
export async function enroll(userId, courseId) {
  const course = await findVisibleCourse(courseId);
  if (course.status !== 'published') {
    throw new AppError(409, 'COURSE_NOT_AVAILABLE', 'Курс ещё не открыт');
  }

  try {
    const progress = await Progress.create({ userId, courseId });
    return { progress: await withPercent(progress), created: true };
  } catch (error) {
    // Уникальный индекс не дал создать копию: отдаём то, что уже есть
    if (isDuplicateKey(error, 'userId')) {
      const progress = await Progress.findOne({ userId, courseId });
      return { progress: await withPercent(progress), created: false };
    }
    throw error;
  }
}

// courseId нужен странице урока, чтобы дать ссылку на курс
function courseNotStarted(courseId) {
  return new AppError(403, 'COURSE_NOT_STARTED', 'Сначала начните курс', { courseId });
}

// Урок с тестом попадает в completedLessons после успешного теста, урок без теста — после отметки
export function isLessonCompleted(progress, lessonId) {
  return progress.completedLessons.some((id) => id.equals(lessonId));
}

// Следующий урок открывается только после прошлого. Пройденные можно повторять.
// progress здесь — ответ withPercent
function isLessonOpen(progress, lessonId) {
  return progress.nextLessonId?.equals(lessonId) || isLessonCompleted(progress, lessonId);
}

// Урок открыт, если курс сейчас опубликован, пользователь его начал и прошёл прошлые уроки.
// Через эту проверку идут урок, тест, заметка, избранное и домашняя работа
export async function getLessonForStudent(userId, lessonId) {
  const lesson = await Lesson.findById(lessonId);
  const isOpen =
    lesson &&
    (await Course.exists({ _id: lesson.courseId, status: 'published', ...onlyStudentCourses() }));

  // Закрытый урок не отличить от несуществующего
  if (!isOpen) {
    throw new AppError(404, 'LESSON_NOT_FOUND', 'Урок не найден');
  }

  const progress = await Progress.findOne({ userId, courseId: lesson.courseId });
  if (!progress) {
    throw courseNotStarted(lesson.courseId);
  }
  if (!isLessonOpen(await withPercent(progress), lesson._id)) {
    throw new AppError(403, 'LESSON_LOCKED', 'Сначала пройдите прошлый урок', {
      courseId: lesson.courseId,
    });
  }

  return { lesson, progress };
}

// Все уроки, которые ученику сейчас открыты: пройденные и следующий. Курсы идут от нового к старому.
// locale: язык названий. withWords: нужны и слова. courseId: только этот курс
export async function listOpenLessons(userId, { locale = 'ru', withWords = false, courseId } = {}) {
  const fields = withWords ? `words translations.${locale}.words` : '';
  const progresses = await Progress.find({ userId, ...(courseId && { courseId }) }).sort({
    startedAt: -1,
  });
  const courseIds = progresses.map((progress) => progress.courseId);

  const [found, lessons] = await Promise.all([
    Course.find({
      _id: mongoose.trusted({ $in: courseIds }),
      status: 'published',
      ...onlyStudentCourses(),
    }),
    Lesson.find({ courseId: mongoose.trusted({ $in: courseIds }) })
      .select(`courseId ${titleFields(locale)} ${fields}`)
      .sort({ order: 1, _id: 1 }),
  ]);
  const courses = await withCategories(found);

  return progresses.flatMap((progress) => {
    const course = courses.find((item) => item._id.equals(progress.courseId));
    if (!course) {
      return [];
    }
    const { _id, title, track, category } = course;
    const own = lessons.filter((lesson) => lesson.courseId.equals(progress.courseId));
    const next = own.find((lesson) => !isLessonCompleted(progress, lesson._id));
    return own
      .filter((lesson) => lesson === next || isLessonCompleted(progress, lesson._id))
      .map((lesson) => ({
        lesson: {
          _id: lesson._id,
          title: getTitle(lesson, locale),
          ...(withWords && { words: getTranslation(lesson, locale)?.words ?? lesson.words }),
        },
        course: { _id, title, track, category },
        isCompleted: lesson !== next,
      }));
  });
}

// Слова открытых уроков курса. Закрытые уроки не показываем: до них ещё нужно дойти
export async function listCourseWords(userId, courseId, locale) {
  await getCourseProgress(userId, courseId); // проверяет, что курс начат
  const open = await listOpenLessons(userId, { courseId, locale, withWords: true });

  return open
    .filter(({ lesson }) => lesson.words.length > 0)
    .map(({ lesson }) => lesson);
}

export async function completeLesson(progressId, lessonId) {
  // Урок с тестом отмечает attemptService после успешной сдачи
  if (await Test.exists({ lessonId })) {
    throw new AppError(409, 'TEST_REQUIRED', 'Чтобы пройти этот урок, сдайте тест');
  }

  // $addToSet добавляет id, только если его ещё нет. Это одна операция в базе,
  // поэтому два одновременных нажатия не создадут копию
  const progress = await Progress.findByIdAndUpdate(
    progressId,
    { $addToSet: { completedLessons: lessonId } },
    { returnDocument: 'after' },
  );
  return withPercent(progress);
}

export async function getCourseProgress(userId, courseId) {
  await findVisibleCourse(courseId);

  const progress = await Progress.findOne({ userId, courseId });
  if (!progress) {
    throw courseNotStarted(courseId);
  }
  return withPercent(progress);
}

// Начатые курсы с процентами, новые первыми. Скрытых нет, но их прогресс остаётся в базе
export async function listMyCourses(userId, locale) {
  const progresses = await Progress.find({ userId }).sort({ startedAt: -1 });
  const courseIds = progresses.map((progress) => progress.courseId);

  // Два запроса на все курсы сразу, а не по запросу на каждый курс
  const [found, lessons] = await Promise.all([
    Course.find({ _id: mongoose.trusted({ $in: courseIds }), ...visibleToStudents() }),
    Lesson.find({ courseId: mongoose.trusted({ $in: courseIds }) })
      .select('courseId')
      .sort({ order: 1, _id: 1 }),
  ]);
  const courses = await withCategories(found, locale);

  return progresses.flatMap((progress) => {
    const course = courses.find((item) => item._id.equals(progress.courseId));
    if (!course) {
      return [];
    }
    const lessonIds = lessons
      .filter((lesson) => lesson.courseId.equals(progress.courseId))
      .map((lesson) => lesson._id);
    return [{ course, progress: buildProgress(progress, lessonIds) }];
  });
}
