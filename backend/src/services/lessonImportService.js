import { Assignment } from '../models/Assignment.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Test } from '../models/Test.js';
import { getLessonHash } from '../utils/lessonTexts.js';
import { runInTransaction } from '../utils/runInTransaction.js';

// Курс, для которого написан файл. Языковой ищем по языку и уровню,
// остальные по разделу и названию. Новый курс не создаём
export async function findFileCourse({ track, level, category, title }) {
  if (track) {
    const course = await Course.findOne({ track, level });
    if (!course) {
      throw new Error(`Нет курса ${track} ${level}. Сначала выполните npm run seed`);
    }
    return course;
  }

  const section = await Category.findOne({ slug: category });
  if (!section) {
    throw new Error(`Нет раздела ${category}. Сначала выполните npm run seed`);
  }
  const courses = await Course.find({ categoryId: section._id, title }).limit(2);
  if (courses.length !== 1) {
    const problem = courses.length > 1 ? 'несколько курсов' : 'нет курса';
    throw new Error(`В разделе ${category} ${problem} «${title}». Проверьте название в админ-панели`);
  }
  return courses[0];
}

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

// Создаёт уроки курса вместе с тестами и заданиями. Файл уже проверен схемой.
// Всё в одной транзакции: при любой ошибке в базе не останется половины курса.
// created: 0 — в курсе уже есть уроки, ничего не изменено
export async function importLessons({ course: fileCourse, lessons }) {
  return runInTransaction(async () => {
    const course = await findFileCourse(fileCourse);
    if (await Lesson.exists({ courseId: course._id })) {
      return { title: course.title, created: 0 };
    }

    // Статус не трогаем, своё описание курса не заменяем.
    // Курс записываем всегда: если импорт запустят два раза сразу, MongoDB заметит,
    // что обе транзакции меняют один курс. Вторая начнётся заново и увидит готовые уроки
    await Course.updateOne(
      { _id: course._id },
      { description: course.description.trim() ? course.description : fileCourse.description },
    );

    const created = await insertLessons(
      course._id,
      lessons.map((source, i) => ({ source, order: i + 1 })),
    );
    return { title: course.title, created: created.length };
  });
}
