import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Test } from '../models/Test.js';
import { AppError } from '../utils/AppError.js';

// Что должно быть у курса, чтобы его можно было открыть ученикам.
// Смотрим на первый урок: уроки идут по порядку, с него начинает каждый
export async function getReadiness(course) {
  const first = await Lesson.findOne({ courseId: course._id, ...notArchived() }).sort({
    order: 1,
    _id: 1,
  });
  const hasTest = Boolean(first && (await Test.exists({ lessonId: first._id })));

  return [
    { key: 'description', isDone: Boolean(course.description?.trim()) },
    { key: 'lesson', isDone: Boolean(first) },
    { key: 'text', isDone: Boolean(first?.content.trim()) },
    { key: 'test', isDone: hasTest },
  ];
}

const MISSING = {
  description: 'описание курса',
  lesson: 'первый урок',
  text: 'текст первого урока',
  test: 'тест первого урока',
};

function listMissing(readiness) {
  return readiness.filter(({ isDone }) => !isDone).map(({ key }) => key);
}

function toText(missing) {
  return missing.map((key) => MISSING[key]).join(', ');
}

export async function checkReady(course) {
  const missing = listMissing(await getReadiness(course));
  if (missing.length > 0) {
    throw new AppError(409, 'COURSE_NOT_READY', `Чтобы открыть курс, добавьте: ${toText(missing)}`, {
      missing,
    });
  }
}

// Выполняет изменение и следит, чтобы открытый курс после него не остался, например, без теста.
// Вызывать внутри транзакции: ошибка отменит и само изменение.
// Курс, который уже был неполным, не трогаем, иначе его нельзя было бы исправить по частям
export async function keepReady(courseId, work) {
  const before = await Course.findOne({ _id: courseId, status: 'published' });
  const wasReady = before && listMissing(await getReadiness(before)).length === 0;

  const result = await work();
  if (!wasReady) {
    return result;
  }

  const after = await Course.findOne({ _id: courseId, status: 'published' });
  const missing = after ? listMissing(await getReadiness(after)) : [];
  if (missing.length > 0) {
    throw new AppError(
      409,
      'COURSE_PUBLISHED',
      `Курс открыт ученикам, ему нужны: ${toText(missing)}. Сначала скройте курс`,
      { missing },
    );
  }
  return result;
}
