import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { Test } from '../models/Test.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { getStudentTitle, getTranslation, titleFields } from '../utils/translations.js';
import {
  findVisibleCourse,
  invalidField,
  onlyStudentCourses,
  visibleToStudents,
  withCategories,
} from './courseService.js';
import { recordStudy } from './studyService.js';

// Что открыто ученику. lessons — все уроки курса по порядку, вместе с архивными.
// Открыты пройденные уроки, все уроки перед самым дальним пройденным и один следующий после него.
// Поэтому новые уроки в начале курса не закрывают дорогу дальше.
// Ученик начал не с первого урока — открыто всё до выбранного, а следующий — сам выбранный.
// Архивный урок тоже показывает, докуда ученик дошёл, но сам не открыт
export function findOpenLessons(progress, lessons) {
  const isDone = (lesson) => isLessonCompleted(progress, lesson._id);
  const start = lessons.findIndex(({ _id }) => _id.equals(progress.startLesson));
  const last = Math.max(lessons.findLastIndex(isDone), start - 1);
  const current = lessons.filter(({ isArchived }) => !isArchived);

  // Если дальше уроков нет, зовём на пропущенный. null: курс закончен
  const next =
    lessons.slice(last + 1).find(({ isArchived }) => !isArchived) ??
    current.find((lesson) => !isDone(lesson)) ??
    null;
  const before = lessons.slice(0, last + 1);
  return {
    current,
    next,
    open: current.filter((lesson) => lesson === next || before.includes(lesson)),
  };
}

// Считаем только по урокам, которые сейчас есть в курсе
function buildProgress(progress, lessons) {
  const { current, next, open } = findOpenLessons(progress, lessons);
  const completedLessons = current
    .filter((lesson) => isLessonCompleted(progress, lesson._id))
    .map((lesson) => lesson._id);
  const total = current.length;

  return {
    nextLessonId: next?._id ?? null,
    openLessonIds: open.map((lesson) => lesson._id),
    // Начать с другого урока можно один раз и только пока ничего не пройдено
    canChooseStart: !progress.startLesson && progress.completedLessons.length === 0,
    courseId: progress.courseId,
    startedAt: progress.startedAt,
    completedLessons,
    total,
    // Округляем вниз, чтобы 100% было только когда пройдены все уроки
    percent: total === 0 ? 0 : Math.floor((completedLessons.length / total) * 100),
  };
}

async function withPercent(progress) {
  const lessons = await Lesson.find({ courseId: progress.courseId })
    .select('isArchived')
    .sort({ order: 1, _id: 1 });
  return buildProgress(progress, lessons);
}

// Урок с номером number. Начать можно только с тех, которые предлагает курс
async function findStartLesson(course, number) {
  const isOffered = course.startPoints.some(({ lesson }) => lesson === number);
  const lesson =
    isOffered &&
    (await Lesson.findOne({ courseId: course._id, ...notArchived() })
      .select('_id')
      .sort({ order: 1, _id: 1 })
      .skip(number - 1));
  if (!lesson) {
    throw invalidField('startLesson', 'С этого урока начать нельзя');
  }
  return lesson._id;
}

// Курс уже начат, а класс ещё не выбран. Условие и запись — одна операция:
// из двух одновременных выборов сработает только первый
async function chooseStart(userId, courseId, startLesson) {
  const progress = await Progress.findOneAndUpdate(
    {
      userId,
      courseId,
      startLesson: null,
      'completedLessons.0': mongoose.trusted({ $exists: false }),
    },
    { startLesson },
    { returnDocument: 'after' },
  );
  if (!progress) {
    throw new AppError(409, 'START_ALREADY_CHOSEN', 'Вы уже начали этот курс, выбрать класс нельзя');
  }
  return progress;
}

// Ученик убирал курс из списка и начинает снова: возвращаем курс вместе с прогрессом.
// Другой класс можно выбрать, только если ничего не пройдено. null: курс не убирали
async function restoreCourse(userId, courseId, startLesson) {
  const removed = { userId, courseId, removedAt: mongoose.trusted({ $ne: null }) };
  const options = { returnDocument: 'after' };
  const fresh =
    startLesson &&
    (await Progress.findOneAndUpdate(
      { ...removed, 'completedLessons.0': mongoose.trusted({ $exists: false }) },
      { removedAt: null, startLesson },
      options,
    ));
  return fresh || Progress.findOneAndUpdate(removed, { removedAt: null }, options);
}

// Убирает курс из списка ученика. Прогресс, алмазы и заметки остаются в базе.
// Повторный запрос ничего не меняет
export async function removeMyCourse(userId, courseId) {
  await Progress.updateOne({ userId, courseId, removedAt: null }, { removedAt: new Date() });
}

// created: true, если курс начат сейчас, false, если был начат раньше.
// startNumber — номер урока, с которого начать (необязательно)
export async function enroll(userId, courseId, startNumber) {
  const course = await findVisibleCourse(courseId);
  if (course.status !== 'published') {
    throw new AppError(409, 'COURSE_NOT_AVAILABLE', 'Курс ещё не открыт');
  }

  const startLesson = startNumber ? await findStartLesson(course, startNumber) : null;

  try {
    const progress = await Progress.create({ userId, courseId, startLesson });
    return { progress: await withPercent(progress), created: true };
  } catch (error) {
    // Уникальный индекс не дал создать копию: отдаём то, что уже есть
    if (isDuplicateKey(error, 'userId')) {
      const progress =
        (await restoreCourse(userId, courseId, startLesson)) ??
        (startLesson
          ? await chooseStart(userId, courseId, startLesson)
          : await Progress.findOne({ userId, courseId }));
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

// Урок открыт, если курс сейчас опубликован, пользователь его начал и прошёл прошлые уроки.
// Через эту проверку идут урок, тест, заметка, избранное и домашняя работа
export async function getLessonForStudent(userId, lessonId) {
  const lesson = await Lesson.findOne({ _id: lessonId, ...notArchived() });
  const isOpen =
    lesson &&
    (await Course.exists({ _id: lesson.courseId, status: 'published', ...onlyStudentCourses() }));

  // Закрытый урок не отличить от несуществующего
  if (!isOpen) {
    throw new AppError(404, 'LESSON_NOT_FOUND', 'Урок не найден');
  }

  const progress = await Progress.findOne({ userId, courseId: lesson.courseId, removedAt: null });
  if (!progress) {
    throw courseNotStarted(lesson.courseId);
  }
  const { openLessonIds } = await withPercent(progress);
  if (!openLessonIds.some((id) => id.equals(lesson._id))) {
    throw new AppError(403, 'LESSON_LOCKED', 'Сначала пройдите прошлый урок', {
      courseId: lesson.courseId,
    });
  }

  return { lesson, progress };
}

// Все уроки, которые ученику сейчас открыты. Курсы идут от нового к старому.
// locale: язык названий. withWords: нужны и слова. courseId: только этот курс
export async function listOpenLessons(userId, { locale = 'ru', withWords = false, courseId } = {}) {
  const fields = withWords ? `words translations.${locale}.words` : '';
  const progresses = await Progress.find({
    userId,
    removedAt: null,
    ...(courseId && { courseId }),
  }).sort({ startedAt: -1 });
  const courseIds = progresses.map((progress) => progress.courseId);

  const [found, lessons] = await Promise.all([
    Course.find({
      _id: mongoose.trusted({ $in: courseIds }),
      status: 'published',
      ...onlyStudentCourses(),
    }),
    Lesson.find({ courseId: mongoose.trusted({ $in: courseIds }) })
      .select(`courseId isArchived ${titleFields(locale)} ${fields}`)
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
    return findOpenLessons(progress, own).open.map((lesson) => ({
      lesson: {
        _id: lesson._id,
        title: getStudentTitle(lesson, locale),
        ...(withWords && { words: getTranslation(lesson, locale)?.words ?? lesson.words }),
      },
      course: { _id, title, track, category },
      isCompleted: isLessonCompleted(progress, lesson._id),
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

  // Урок ещё не отмечен — условие запроса, поэтому из двух одновременных нажатий
  // в журнал учёбы попадёт только одно
  await runInTransaction(async (session) => {
    const progress = await Progress.findOneAndUpdate(
      { _id: progressId, completedLessons: mongoose.trusted({ $ne: lessonId }) },
      { $push: { completedLessons: lessonId } },
    );
    if (progress) {
      await recordStudy({ userId: progress.userId, lessonId, isNew: true }, session);
    }
  });
  return withPercent(await Progress.findById(progressId));
}

export async function getCourseProgress(userId, courseId) {
  await findVisibleCourse(courseId);

  const progress = await Progress.findOne({ userId, courseId, removedAt: null });
  if (!progress) {
    throw courseNotStarted(courseId);
  }
  return withPercent(progress);
}

// Начатые курсы с процентами, новые первыми. Скрытых нет, но их прогресс остаётся в базе.
// withRemoved: нужны и курсы, которые ученик убрал из списка (их видит админ в карточке)
export async function listMyCourses(userId, locale, { withRemoved = false } = {}) {
  const progresses = await Progress.find({
    userId,
    ...(!withRemoved && { removedAt: null }),
  }).sort({ startedAt: -1 });
  const courseIds = progresses.map((progress) => progress.courseId);

  // Два запроса на все курсы сразу, а не по запросу на каждый курс
  const [found, lessons] = await Promise.all([
    Course.find({ _id: mongoose.trusted({ $in: courseIds }), ...visibleToStudents() }),
    Lesson.find({ courseId: mongoose.trusted({ $in: courseIds }) })
      .select('courseId isArchived')
      .sort({ order: 1, _id: 1 }),
  ]);
  const courses = await withCategories(found, locale);

  return progresses.flatMap((progress) => {
    const course = courses.find((item) => item._id.equals(progress.courseId));
    if (!course) {
      return [];
    }
    const own = lessons.filter((lesson) => lesson.courseId.equals(progress.courseId));
    return [{ course, progress: buildProgress(progress, own) }];
  });
}
