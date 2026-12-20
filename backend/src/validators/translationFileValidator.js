import { z } from 'zod';
import { lessonFileSchema } from './lessonFileValidator.js';

// Файл перевода: backend/content/translations/english-a0.uz.json.
// Устроен как файл с уроками, только ещё указан язык, а у каждого урока — original,
// его русское название. Уроков может быть меньше: без перевода урок показываем на русском
export const translationFileSchema = lessonFileSchema.extend({
  course: lessonFileSchema.shape.course.partial({ description: true }),
  lessons: z
    .array(
      lessonFileSchema.shape.lessons.element.extend({
        original: z.string('Укажите русское название урока'),
      }),
      'Укажите список уроков',
    )
    .min(1, 'В файле нет уроков'),
  locale: z.string('Укажите язык перевода').regex(/^[a-z]{2,3}$/, 'Код языка, например uz'),
});

// Эти поля переводят. Остальные должны совпадать с оригиналом:
// correct, word, картинки, сцена, время теста, английские примеры
const TRANSLATED = [
  'description',
  'title',
  'content',
  'alt',
  'translation',
  'lead',
  'left',
  'right',
  'note',
  'options',
  'explanation',
];

// path: ['lessons', 0, 'test', 'questions', 2, 'options', 1]
function isTranslated(path) {
  const names = path.filter((part) => typeof part === 'string');
  const name = names.at(-1);
  // text — это и вопрос теста, и английский пример. Переводится только вопрос
  return name === 'text' ? names.includes('questions') : TRANSLATED.includes(name);
}

// Каждый переведённый урок сравнивает с его оригиналом. Возвращает список отличий
export function findFileDifferences(original, translation) {
  return translation.lessons.flatMap((lesson, i) => {
    const source = original.lessons.find(({ title }) => title === lesson.original);
    const isRepeated =
      translation.lessons.findIndex((item) => item.original === lesson.original) < i;
    if (!source || isRepeated) {
      const problem = source ? 'урок переведён два раза' : 'такого урока нет в оригинале';
      return [`lessons.${i}.original: ${problem}: ${lesson.original}`];
    }
    return findDifferences(source, lesson, ['lessons', i]);
  });
}

function findDifferences(original, translation, path) {
  const place = path.join('.');

  if (Array.isArray(original) && original.length !== translation?.length) {
    return [`${place}: в оригинале ${original.length}, в переводе ${translation?.length ?? 0}`];
  }
  if (original !== null && typeof original === 'object') {
    return Object.keys(original).flatMap((key) =>
      findDifferences(original[key], translation?.[key], [
        ...path,
        Array.isArray(original) ? Number(key) : key,
      ]),
    );
  }
  if (isTranslated(path)) {
    return original && !translation ? [`${place}: нет перевода`] : [];
  }
  return original === translation ? [] : [`${place}: должно быть как в оригинале`];
}
