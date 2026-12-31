// Допустимые значения для курсов. Модель, проверки и сервис берут их отсюда
export const COURSE_STATUSES = ['soon', 'published', 'hidden'];

export const GENERAL_LEVELS = ['beginner', 'intermediate', 'advanced'];
export const TRACK_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
export const ALL_LEVELS = [...GENERAL_LEVELS, ...TRACK_LEVELS];

// Направления, где курсы идут по уровням от A0 до C1.
// Страна и флаг есть только у языков
export const TRACKS = {
  en: { name: 'Английский', country: 'Великобритания', flag: '🇬🇧' },
  es: { name: 'Испанский', country: 'Испания', flag: '🇪🇸' },
  fr: { name: 'Французский', country: 'Франция', flag: '🇫🇷' },
  de: { name: 'Немецкий', country: 'Германия', flag: '🇩🇪' },
  ru: { name: 'Русский', country: 'Россия', flag: '🇷🇺' },
  chess: { name: 'Шахматы', country: null, flag: null },
};
export const TRACK_CODES = Object.keys(TRACKS);
export const LANGUAGE_TRACKS = TRACK_CODES.filter((code) => TRACKS[code].country);
