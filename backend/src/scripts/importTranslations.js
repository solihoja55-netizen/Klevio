// Запуск: npm run import-translations -- english-a0 uz
// Загружает перевод уроков из backend/content/translations. Группы english-all, spanish-all, french-all,
// german-all и russian-all загружают все переводы на этот язык, которые уже есть. Повторный запуск обновляет перевод.
// Урок без перевода остаётся на русском. Русские уроки, прогресс и попытки не меняются
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { importTranslation } from '../services/translationImportService.js';
import { lessonFileSchema } from '../validators/lessonFileValidator.js';
import { findFileDifferences, translationFileSchema } from '../validators/translationFileValidator.js';
import { chooseFiles, makeFileError, readLessonFile } from './lessonFiles.js';

async function readPair(name, locale) {
  const path = `translations/${name}.${locale}`;
  const original = await readLessonFile(name, lessonFileSchema);
  const translation = await readLessonFile(name, translationFileSchema, path);
  const problems = [
    ...(translation.locale === locale ? [] : [`locale: нужен ${locale}`]),
    ...findFileDifferences(original, translation),
  ];
  if (problems.length > 0) {
    throw makeFileError(path, problems);
  }
  return { original, translation };
}

try {
  const [, , name, locale] = process.argv;
  if (!/^[a-z]{2,3}$/.test(locale ?? '') || locale === 'ru') {
    throw new Error('Укажите язык перевода: npm run import-translations -- english-a0 uz');
  }

  // Сначала проверяем все файлы и только потом подключаемся к базе
  const pairs = [];
  for (const file of chooseFiles(name, (item) => `translations/${item}.${locale}`)) {
    pairs.push(await readPair(file, locale));
  }

  await connectDB();
  for (const pair of pairs) {
    const { title, saved, skipped } = await importTranslation(pair);
    console.log(`${title}: переведено уроков: ${saved} из ${pair.original.lessons.length}`);
    for (const item of skipped) {
      console.log(`- пропущено, в базе другой русский текст: ${item}`);
    }
  }
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
