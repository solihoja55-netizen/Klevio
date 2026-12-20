// Файлы уроков в backend/content. Нужны скриптам importLessons, updateLessons и importTranslations
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

// Имя файла → курс, для которого он написан. Других файлов скрипты не откроют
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

// english-a1 → ['english-a1'], english-all → все английские файлы, которые уже есть.
// getPath превращает имя в путь: у перевода он другой
export function chooseFiles(name, getPath = (file) => file) {
  const names = Object.keys(FILES);
  if (name && Object.hasOwn(GROUPS, name)) {
    const ready = names.filter(
      (file) => FILES[file].track === GROUPS[name] && existsSync(getFileUrl(getPath(file))),
    );
    if (ready.length === 0) {
      throw new Error(`для ${name} в папке backend/content ещё нет файлов`);
    }
    return ready;
  }
  if (!name || !Object.hasOwn(FILES, name)) {
    throw new Error(`Укажите файл: ${[...names, ...Object.keys(GROUPS)].join(', ')}`);
  }
  if (!existsSync(getFileUrl(getPath(name)))) {
    throw new Error(`файла ${getPath(name)}.json ещё нет в папке backend/content`);
  }
  return [name];
}

// Читает файл и проверяет его по схеме. name — имя из списка FILES
export async function readLessonFile(name, schema, path = name) {
  const text = await readFile(getFileUrl(path), 'utf8');
  const result = schema.safeParse(JSON.parse(text));
  if (!result.success) {
    const problems = result.error.issues.map(({ path: field, message }) => `${field.join('.')}: ${message}`);
    throw makeFileError(path, problems);
  }

  const { track, level } = FILES[name];
  const { course } = result.data;
  if (course.track !== track || course.level !== level) {
    throw new Error(`файл ${path}.json написан для другого курса: ${course.track} ${course.level}`);
  }
  return result.data;
}

export function makeFileError(path, problems) {
  return new Error(`в файле ${path}.json есть ошибки\n- ${problems.join('\n- ')}`);
}
