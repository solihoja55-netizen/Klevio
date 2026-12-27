// Запуск из папки backend: node --env-file-if-exists=.env src/scripts/setSubjects.js
// Записывает курсам раздела school предмет из generalCourses.js: «Механика» → «Физика».
// Меняет только курсы без предмета: повторный запуск ничего не изменит,
// и предмет, который выбрал админ, останется
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { GENERAL_COURSES } from './generalCourses.js';

try {
  await connectDB();
  console.log(`База: ${mongoose.connection.name}`);

  const category = await Category.findOne({ slug: 'school' });
  if (!category) {
    throw new Error('Нет раздела school. Сначала выполните npm run seed');
  }

  let changed = 0;
  for (const [title, , subject] of GENERAL_COURSES.school) {
    const course = await Course.findOne({ categoryId: category._id, title });
    if (!course) {
      console.log(`- «${title}»: такого курса нет`);
    } else if (!course.subject) {
      await Course.updateOne({ _id: course._id }, { subject });
      console.log(`- «${title}» → ${subject}`);
      changed += 1;
    }
  }
  console.log(`Предмет записан: ${changed}, без изменений: ${GENERAL_COURSES.school.length - changed}`);
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
