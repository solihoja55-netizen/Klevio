import { Lesson } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { findVisibleCourse } from './courseService.js';

// Считаем только по урокам, которые сейчас есть в курсе
function buildProgress(progress, lessonIds) {
  const done = new Set(progress.completedLessons.map(String));
  const completedLessons = lessonIds.filter((id) => done.has(String(id)));
  const total = lessonIds.length;

  return {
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
