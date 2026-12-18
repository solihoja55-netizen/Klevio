import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Test } from '../models/Test.js';
import { runInTransaction } from '../utils/runInTransaction.js';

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

    const created = await Lesson.insertMany(
      lessons.map(({ test, assignments, ...lesson }, i) => ({
        ...lesson,
        courseId: course._id,
        order: i + 1,
      })),
    );
    await Test.insertMany(lessons.map(({ test }, i) => ({ ...test, lessonId: created[i]._id })));
    await Assignment.insertMany(
      lessons.flatMap(({ assignments }, i) =>
        assignments.map((assignment) => ({ ...assignment, lessonId: created[i]._id })),
      ),
    );
    return { title: course.title, created: created.length };
  });
}
