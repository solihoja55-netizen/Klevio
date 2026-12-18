// Запуск: npm run import-lessons -- english-a1
// Загружает готовые уроки из папки backend/content. english-all загружает все шесть файлов,
// spanish-all — только те испанские файлы, которые уже есть.
// Если в курсе уже есть хотя бы один урок, курс не меняется
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { importLessons } from '../services/lessonImportService.js';
import { lessonFileSchema } from '../validators/lessonFileValidator.js';

const ENGLISH = 'english-all';
const SPANISH = 'spanish-all';
// Имя файла → курс, для которого он написан. Других файлов скрипт не откроет
const FILES = {
  'english-a0': { track: 'en', level: 'A0' },
  'english-a1': { track: 'en', level: 'A1' },
  'english-a2': { track: 'en', level: 'A2' },
  'english-b1': { track: 'en', level: 'B1' },
  'english-b2': { track: 'en', level: 'B2' },
  'english-c1': { track: 'en', level: 'C1' },
  'spanish-a0': { track: 'es', level: 'A0' },
  'spanish-a1': { track: 'es', level: 'A1' },
  'spanish-a2': { track: 'es', level: 'A2' },
  'spanish-b1': { track: 'es', level: 'B1' },
  'spanish-b2': { track: 'es', level: 'B2' },
  'spanish-c1': { track: 'es', level: 'C1' },
};

function getFileUrl(name) {
  return new URL(`../../content/${name}.json`, import.meta.url);
}

function chooseFiles(name) {
  const names = Object.keys(FILES);
  if (name === ENGLISH) {
    return names.filter((file) => FILES[file].track === 'en');
  }
  if (name === SPANISH) {
    const ready = names.filter((file) => FILES[file].track === 'es' && existsSync(getFileUrl(file)));
    if (ready.length === 0) {
      throw new Error('в папке backend/content ещё нет испанских файлов');
    }
    return ready;
  }
  if (!name || !Object.hasOwn(FILES, name)) {
    throw new Error(`Укажите файл: ${[...names, ENGLISH, SPANISH].join(', ')}`);
  }
  if (!existsSync(getFileUrl(name))) {
    throw new Error(`файла ${name}.json ещё нет в папке backend/content`);
  }
  return [name];
}

async function readLessonFile(name) {
  const text = await readFile(getFileUrl(name), 'utf8');
  const result = lessonFileSchema.safeParse(JSON.parse(text));
  if (!result.success) {
    const problems = result.error.issues.map(({ path, message }) => `- ${path.join('.')}: ${message}`);
    throw new Error(`в файле ${name}.json есть ошибки\n${problems.join('\n')}`);
  }

  const { track, level } = FILES[name];
  const { course } = result.data;
  if (course.track !== track || course.level !== level) {
    throw new Error(`файл ${name}.json написан для другого курса: ${course.track} ${course.level}`);
  }
  return result.data;
}

try {
  // Сначала проверяем все файлы и только потом подключаемся к базе
  const files = [];
  for (const name of chooseFiles(process.argv[2])) {
    files.push(await readLessonFile(name));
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
