// Запуск из папки backend: node --env-file-if-exists=.env src/scripts/setStartPoints.js
// Записывает курсам математики, с какого урока начинать каждому классу.
// Без --yes только показывает план. Меняет только курсы с пустым списком:
// повторный запуск ничего не изменит, и список, который составил админ, останется
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';

// название курса → [класс, номер урока]
const START_POINTS = {
  Алгебра: [
    ['7 класс', 1],
    ['8 класс', 29],
    ['9 класс', 41],
    ['10 класс', 52],
    ['11 класс', 63],
  ],
  Геометрия: [
    ['7 класс', 1],
    ['8 класс', 17],
    ['9 класс', 31],
    ['10 класс', 47],
    ['11 класс', 53],
  ],
  Арифметика: [
    ['1–4 класс', 1],
    ['5 класс', 18],
    ['6 класс', 32],
  ],
};

try {
  const isDryRun = !process.argv.includes('--yes');
  await connectDB();
  console.log(`База: ${mongoose.connection.name}`);

  const category = await Category.findOne({ slug: 'math' });
  if (!category) {
    throw new Error('Нет раздела math. Сначала выполните npm run seed');
  }

  let changed = 0;
  for (const [title, points] of Object.entries(START_POINTS)) {
    const course = await Course.findOne({ categoryId: category._id, title });
    if (!course) {
      console.log(`\n${title}: такого курса нет`);
      continue;
    }
    if (course.startPoints.length > 0) {
      console.log(`\n${title}: список уже есть, не меняем`);
      continue;
    }

    const lessons = await Lesson.find({ courseId: course._id, ...notArchived() })
      .select('title')
      .sort({ order: 1, _id: 1 });
    console.log(`\n${title}, уроков: ${lessons.length}`);
    for (const [label, lesson] of points) {
      console.log(`    ${label} → ${lesson}. ${lessons[lesson - 1]?.title ?? 'ТАКОГО УРОКА НЕТ'}`);
    }
    if (points.some(([, lesson]) => lesson > lessons.length)) {
      console.log('    ! уроков не хватает, курс не меняем');
      continue;
    }
    if (!isDryRun) {
      const startPoints = points.map(([label, lesson]) => ({ label, lesson }));
      await Course.updateOne({ _id: course._id }, { startPoints });
    }
    changed += 1;
  }
  console.log(
    isDryRun
      ? `\nЭто только план, курсов к изменению: ${changed}. Записать: добавьте --yes`
      : `\nЗаписано курсов: ${changed}`,
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
