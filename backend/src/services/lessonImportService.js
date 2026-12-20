import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Test } from '../models/Test.js';
import { getLessonHash } from '../utils/lessonTexts.js';
import { runInTransaction } from '../utils/runInTransaction.js';

// Создаёт уроки с тестами и заданиями. items: [{ source — урок из файла, order }].
// Вызывать внутри транзакции
export async function insertLessons(courseId, items) {
  const created = await Lesson.insertMany(
    items.map(({ source: { test, assignments, ...lesson }, order }) => ({
      ...lesson,
      courseId,
      order,
      importHash: getLessonHash(lesson, test, assignments),
    })),
  );
  await Test.insertMany(
    items.map(({ source }, i) => ({ ...source.test, lessonId: created[i]._id })),
  );
  await Assignment.insertMany(
    items.flatMap(({ source }, i) =>
      source.assignments.map((assignment) => ({ ...assignment, lessonId: created[i]._id })),
    ),
  );
  return created;
}

// Создаёт уроки курса вместе с тестами и заданиями. data уже проверена схемой lessonFileSchema.
// Всё в одной транзакции: при любой ошибке в базе не останется половины курса.
// created: 0 — в курсе уже есть уроки, ничего не изменено
export async function importLessons({ course: { track, level, description }, lessons }) {
  return runInTransaction(async () => {
    const course = await Course.findOne({ track, level });
    if (!course) {
      throw new Error(`Нет курса ${track} ${level}. Сначала выполните npm run seed`);
    }
    if (await Lesson.exists({ courseId: course._id })) {
      return { title: course.title, created: 0 };
    }

    // Статус не трогаем, своё описание курса не заменяем.
    // Курс записываем всегда: если импорт запустят два раза сразу, MongoDB заметит,
    // что обе транзакции меняют один курс. Вторая начнётся заново и увидит готовые уроки
    await Course.updateOne(
      { _id: course._id },
      { description: course.description.trim() ? course.description : description },
    );

    const created = await insertLessons(
      course._id,
      lessons.map((source, i) => ({ source, order: i + 1 })),
    );
    return { title: course.title, created: created.length };
  });
}
