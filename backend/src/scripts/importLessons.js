// Запуск: npm run import-lessons -- english-a1
// Загружает готовые уроки из папки backend/content. Группы english-all, spanish-all, french-all,
// german-all и russian-all загружают все файлы языка, которые уже есть.
// Обычные курсы: arithmetic — один файл из content/courses, math-all — все файлы раздела,
// courses-all — все обычные курсы.
// Если в курсе уже есть хотя бы один урок, курс не меняется
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { importLessons } from '../services/lessonImportService.js';
import { chooseFiles, readCourseFile } from './lessonFiles.js';

try {
  // Сначала проверяем все файлы и только потом подключаемся к базе
  const files = [];
  for (const name of chooseFiles(process.argv[2])) {
    files.push(await readCourseFile(name));
  }

  await connectDB();
  for (const file of files) {
    const { title, created } = await importLessons(file);
    console.log(
      created > 0
        ? `${title}: загружено уроков: ${created}`
        : `${title}: в курсе уже есть уроки, ничего не изменено`,
    );
  }
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
