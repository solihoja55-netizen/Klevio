import { isDeepStrictEqual } from 'node:util';
import mongoose from 'mongoose';
import { TRACK_LEVELS } from './courseOptions.js';

// Перевод хранится в том же документе, но отдельно от русского оригинала:
// translations: { uz: { title, content, …, isOutdated } }

// Тексты документа обычным объектом. _id и correct — не тексты, перевод от них не зависит
function getTexts(doc, names) {
  const texts = names.map((name) => doc[name]);
  return JSON.parse(
    JSON.stringify(texts, (key, value) => (['_id', 'correct'].includes(key) ? undefined : value)),
  );
}

// Добавляет схеме поле translations. fields — какие тексты переводятся
export function addTranslations(schema, fields) {
  const translation = new mongoose.Schema(
    { ...fields, isOutdated: { type: Boolean, default: false } },
    { _id: false },
  );
  schema.add({ translations: { type: Map, of: translation } });

  // Оригинал изменили — перевод говорит уже о другом. Снова верным его сделает import-translations
  const names = Object.keys(fields);
  schema.pre('save', async function markOutdated() {
    if (this.isNew || !this.translations?.size || !names.some((name) => this.isModified(name))) {
      return;
    }
    // isModified верит записи, а не содержанию: редактор сохраняет все поля сразу, даже прежние.
    // Поэтому сравниваем с тем, что сейчас в базе
    const saved = await this.constructor.findById(this._id).select(names);
    if (isDeepStrictEqual(getTexts(saved, names), getTexts(this, names))) {
      return;
    }
    for (const item of this.translations.values()) {
      item.isOutdated = true;
    }
  });

  // В ответы API само поле не попадает: страница получает уже готовый текст
  schema.set('toJSON', {
    ...schema.get('toJSON'),
    transform(doc, json) {
      delete json.translations;
      return json;
    },
  });
}

// null — перевода нет или он устарел. Тогда показываем оригинал
export function getTranslation(doc, locale) {
  const found = locale && doc.translations?.get(locale);
  return found && !found.isOutdated ? found : null;
}

// Документ для ответа API, тексты на языке locale
export function translate(doc, locale) {
  const { isOutdated, ...texts } = getTranslation(doc, locale)?.toJSON() ?? {};
  return { ...doc.toJSON(), ...texts };
}

// Для списков: читать из базы весь перевод урока ради названия не нужно
export function titleFields(locale) {
  return `title translations.${locale}.title translations.${locale}.isOutdated`;
}

export function getTitle(doc, locale) {
  return getTranslation(doc, locale)?.title ?? doc.title;
}

// Код уровня ученикам не показываем: «Итоговый тест B1» → «Итоговый тест»
const LEVEL_AT_END = new RegExp(`\\s+(${TRACK_LEVELS.join('|')})$`);

export function getStudentTitle(lesson, locale) {
  return getTitle(lesson, locale).replace(LEVEL_AT_END, '');
}

// Для админа: на какие языки переведено и где перевод устарел.
// docs — урок, его тест и задания. Новое задание без перевода тоже делает перевод урока неполным
export function getTranslationStates(docs) {
  const locales = new Set(docs.flatMap((doc) => [...(doc.translations?.keys() ?? [])]));
  return [...locales].map((locale) => ({
    locale,
    isOutdated: docs.some((doc) => !getTranslation(doc, locale)),
  }));
}
