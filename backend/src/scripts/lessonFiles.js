// Файлы уроков в backend/content. Нужны скриптам importLessons, updateLessons и importTranslations
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { courseFileSchema, lessonFileSchema } from '../validators/lessonFileValidator.js';

// Языки: имя файла → курс, для которого он написан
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
  'french-a0': { track: 'fr', level: 'A0' },
  'french-a1': { track: 'fr', level: 'A1' },
  'french-a2': { track: 'fr', level: 'A2' },
  'french-b1': { track: 'fr', level: 'B1' },
  'french-b2': { track: 'fr', level: 'B2' },
  'french-c1': { track: 'fr', level: 'C1' },
  'german-a0': { track: 'de', level: 'A0' },
  'german-a1': { track: 'de', level: 'A1' },
  'german-a2': { track: 'de', level: 'A2' },
  'german-b1': { track: 'de', level: 'B1' },
  'german-b2': { track: 'de', level: 'B2' },
  'german-c1': { track: 'de', level: 'C1' },
  'russian-a0': { track: 'ru', level: 'A0' },
  'russian-a1': { track: 'ru', level: 'A1' },
  'russian-a2': { track: 'ru', level: 'A2' },
  'russian-b1': { track: 'ru', level: 'B1' },
  'russian-b2': { track: 'ru', level: 'B2' },
  'russian-c1': { track: 'ru', level: 'C1' },
  'chess-a0': { track: 'chess', level: 'A0' }, // ученики видят его как «Шахматы»
};
const GROUPS = {
  'english-all': 'en',
  'spanish-all': 'es',
  'french-all': 'fr',
  'german-all': 'de',
  'russian-all': 'ru',
};

// path — путь внутри backend/content, например translations/english-a0.uz
function getFileUrl(path) {
  return new URL(`../../content/${path}.json`, import.meta.url);
}

// Обычные курсы лежат в content/courses. Список не нужен: имя файла и есть имя для команды
function listCourseNames() {
  const folder = new URL('../../content/courses/', import.meta.url);
  return existsSync(folder)
    ? readdirSync(folder)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -'.json'.length))
        .sort()
    : [];
}

function isLanguageFile(name) {
  return Object.hasOwn(FILES, name);
}

function getLessonPath(name) {
  return isLanguageFile(name) ? name : `courses/${name}`;
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(getFileUrl(path), 'utf8'));
  } catch (error) {
    throw makeFileError(path, [error.message]);
  }
}

// english-all → все файлы языка, math-all → все курсы раздела, courses-all → все обычные курсы
function listGroup(group) {
  if (Object.hasOwn(GROUPS, group)) {
    return Object.keys(FILES).filter((file) => FILES[file].track === GROUPS[group]);
  }
  const names = listCourseNames();
  return group === 'courses-all'
    ? names
    : names.filter((file) => `${readJson(getLessonPath(file)).course?.category}-all` === group);
}

// english-a1 → ['english-a1'], english-all → все английские файлы, которые уже есть.
// getPath превращает имя в путь: у перевода он другой
export function chooseFiles(name = '', getPath = getLessonPath) {
  if (name.endsWith('-all')) {
    const ready = listGroup(name).filter((file) => existsSync(getFileUrl(getPath(file))));
    if (ready.length === 0) {
      throw new Error(`для ${name} в папке backend/content ещё нет файлов`);
    }
    return ready;
  }

  const names = [...Object.keys(FILES), ...listCourseNames()];
  if (!names.includes(name)) {
    const groups = [...Object.keys(GROUPS), 'courses-all', 'math-all (раздел)'];
    throw new Error(`Укажите файл: ${[...names, ...groups].join(', ')}`);
  }
  if (!existsSync(getFileUrl(getPath(name)))) {
    throw new Error(`файла ${getPath(name)}.json ещё нет в папке backend/content`);
  }
  return [name];
}

// Читает файл и проверяет его по схеме. name — имя, которое вернула chooseFiles
export function readLessonFile(name, schema, path = getLessonPath(name)) {
  const result = schema.safeParse(readJson(path));
  if (!result.success) {
    const problems = result.error.issues.map(({ path: field, message }) => `${field.join('.')}: ${message}`);
    throw makeFileError(path, problems);
  }

  if (isLanguageFile(name)) {
    const { track, level } = FILES[name];
    const { course } = result.data;
    if (course.track !== track || course.level !== level) {
      throw new Error(`файл ${path}.json написан для другого курса: ${course.track} ${course.level}`);
    }
  }
  return result.data;
}

// Файл с уроками: у языка и у обычного курса поле course разное
export function readCourseFile(name) {
  return readLessonFile(name, isLanguageFile(name) ? lessonFileSchema : courseFileSchema);
}

export function makeFileError(path, problems) {
  return new Error(`в файле ${path}.json есть ошибки\n- ${problems.join('\n- ')}`);
}
