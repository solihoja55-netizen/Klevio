import { z } from 'zod';
import { lessonFileSchema } from './lessonFileValidator.js';

// Файл перевода: backend/content/translations/english-a0.uz.json.
// Устроен как файл с уроками, только ещё указан язык
export const translationFileSchema = lessonFileSchema.extend({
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

// Сравнивает перевод с оригиналом и возвращает список отличий
export function findDifferences(original, translation, path = []) {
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
