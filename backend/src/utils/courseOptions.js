// Допустимые значения для курсов. Модель, проверки и сервис берут их отсюда
export const COURSE_STATUSES = ['soon', 'published', 'hidden'];

export const GENERAL_LEVELS = ['beginner', 'intermediate', 'advanced'];
export const LANGUAGE_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
export const ALL_LEVELS = [...GENERAL_LEVELS, ...LANGUAGE_LEVELS];

export const LANGUAGES = {
  en: { name: 'Английский', country: 'Великобритания', flag: '🇬🇧' },
  es: { name: 'Испанский', country: 'Испания', flag: '🇪🇸' },
  fr: { name: 'Французский', country: 'Франция', flag: '🇫🇷' },
  de: { name: 'Немецкий', country: 'Германия', flag: '🇩🇪' },
  ru: { name: 'Русский', country: 'Россия', flag: '🇷🇺' },
};
export const LANGUAGE_CODES = Object.keys(LANGUAGES);
