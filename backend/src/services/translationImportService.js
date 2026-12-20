import { isDeepStrictEqual } from 'node:util';
import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Test } from '../models/Test.js';
import { getLessonTexts } from '../utils/lessonTexts.js';
import { runInTransaction } from '../utils/runInTransaction.js';

// Записывает перевод рядом с оригиналом. timestamps: сам урок не изменился
function saveTranslation(Model, { _id }, locale, texts) {
  return Model.updateOne(
    { _id },
    { $set: { [`translations.${locale}`]: { ...texts, isOutdated: false } } },
    { timestamps: false },
  );
}

// Оба файла уже проверены. Всё в одной транзакции: половины перевода в базе не останется.
// Урок ищем по русскому названию, в файле перевода это original. Если его текст в базе другой, перевод к нему не подходит
export async function importTranslation({ original, translation }) {
  const { locale } = translation;
  const { track, level } = original.course;

  return runInTransaction(async () => {
    const course = await Course.findOne({ track, level });
    if (!course) {
      throw new Error(`Нет курса ${track} ${level}. Сначала выполните npm run seed`);
    }

    const skipped = [];
    const { description } = translation.course;
    if (description && course.description === original.course.description) {
      await saveTranslation(Course, course, locale, { description });
    } else if (description) {
      skipped.push('описание курса');
    }

    const lessons = await Lesson.find({ courseId: course._id, ...notArchived() });
    let saved = 0;
    for (const translated of translation.lessons) {
      const source = original.lessons.find(({ title }) => title === translated.original);
      const lesson = lessons.find(({ title }) => title === source.title);
      const isSaved = lesson && (await saveLesson(lesson, source, translated, locale));
      if (isSaved) {
        saved += 1;
      } else {
        skipped.push(`урок «${source.title}»`);
      }
    }
    return { title: course.title, saved, skipped };
  });
}

// false — урок в базе отличается от файла, ничего не записано
async function saveLesson(lesson, source, translated, locale) {
  const test = await Test.findOne({ lessonId: lesson._id });
  const assignments = await Assignment.find({ lessonId: lesson._id }).sort({ _id: 1 });
  const isSame = isDeepStrictEqual(
    getLessonTexts(lesson.toJSON(), test?.toJSON(), assignments),
    getLessonTexts(source, source.test, source.assignments),
  );
  if (!isSame) {
    return false;
  }

  const { title, content, images = [], words = [], visual = null } = translated;
  await saveTranslation(Lesson, lesson, locale, { title, content, images, words, visual });
  await saveTranslation(Test, test, locale, {
    questions: translated.test.questions.map(({ text, options, explanation = '' }) => ({
      text,
      options,
      explanation,
    })),
  });
  for (const [i, assignment] of assignments.entries()) {
    const { title: name, description } = translated.assignments[i];
    await saveTranslation(Assignment, assignment, locale, { title: name, description });
  }
  return true;
}
