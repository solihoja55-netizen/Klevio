// Запуск: npm run seed:test-lesson
// Создаёт один тестовый урок для проверки. На настоящем сайте не запускать
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { createLesson } from '../services/lessonService.js';

const TITLE = 'Тестовый урок';

async function seedTestLesson() {
  const course = await Course.findOne({ track: 'en', level: 'A0' });
  if (!course) {
    throw new Error('Нет курса «Английский A0». Сначала выполните npm run seed');
  }

  if (await Lesson.exists({ courseId: course._id, title: TITLE })) {
    console.log('Тестовый урок уже есть, ничего не изменено');
    return;
  }

  await createLesson({
    courseId: course._id,
    title: TITLE,
    content: '# Тестовый урок\n\nЭтот урок нужен только для проверки. Его можно удалить.',
  });
  console.log(`Тестовый урок создан в курсе «${course.title}»`);
}

try {
  await connectDB();
  await seedTestLesson();
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
