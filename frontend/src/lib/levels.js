// Уровни языковых курсов по порядку. Код (level в базе) видит только админ:
// ученику показываем название из словаря (category.languageLevels) и героя уровня
export const LEVELS = [
  { code: 'A0', hero: 'book' },
  { code: 'A1', hero: 'pig' },
  { code: 'A2', hero: 'robot' },
  { code: 'B1', hero: 'flask' },
  { code: 'B2', hero: 'globe' },
  { code: 'C1', hero: 'queen' },
];

const CODE_AT_END = new RegExp(`\\s*(${LEVELS.map(({ code }) => code).join('|')})$`);

// «Испанский A0» → «Испанский · Я новичок». names — category.languageLevels из словаря
export function replaceLevel(title, names) {
  return title.replace(CODE_AT_END, (match, code) => ` · ${names[code].name}`);
}
