import { LOCALES } from './locales';

// Какие даты есть на сайте. Подробно о каждой — в lib/locale.js
export const DATE_FORMATS = {
  date: { day: 'numeric', month: 'long', year: 'numeric' },
  dateTime: { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' },
  clock: { hour: '2-digit', minute: '2-digit' },
  day: { day: 'numeric', month: 'short', timeZone: 'UTC' },
};

// Chrome знает не все языки: вместо «22-dekabr» он пишет «M12 22», а страны не переводит.
// Node.js знает их все, поэтому для таких языков названия готовит сервер
// и отдаёт странице вместе со словарём
export function getIntlData(code) {
  const numberParts = new Intl.NumberFormat(code).formatToParts(1234567.5);
  const findSign = (type) => numberParts.find((part) => part.type === type)?.value ?? '';
  const languageNames = new Intl.DisplayNames(code, { type: 'language' });

  return {
    group: findSign('group'), // знак между тысячами
    decimal: findSign('decimal'),
    countries: getCountryNames(code),
    languages: Object.fromEntries(LOCALES.map((item) => [item.code, languageNames.of(item.code)])),
    dates: Object.fromEntries(
      Object.entries(DATE_FORMATS).map(([name, options]) => [name, getDateData(code, options)]),
    ),
  };
}

// « at »: в азербайджанском Node.js забыл перевести это слово, вместо него ставим запятую
// { pattern: '{day}-{month}, {hour}:{minute}', months: ['yanvar', …] }
function getDateData(code, options) {
  const formatter = new Intl.DateTimeFormat(code, { ...options, timeZone: 'UTC', hourCycle: 'h23' });
  const year = Array.from({ length: 12 }, (_, month) =>
    formatter.formatToParts(Date.UTC(2026, month, 1)),
  );
  return {
    pattern: year[0]
      .map(({ type, value }) => (type === 'literal' ? value.replace(' at ', ', ') : `{${type}}`))
      .join(''),
    months: year.map((parts) => parts.find(({ type }) => type === 'month')?.value),
  };
}

// Списка стран во фронтенде нет, поэтому пробуем все коды от AA до ZZ
function getCountryNames(code) {
  const names = new Intl.DisplayNames(code, { type: 'region', fallback: 'none' });
  const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const codes = letters.flatMap((first) => letters.map((second) => first + second));
  // В шрифте Nunito нет знака ʻ (oʻ, gʻ), поэтому на сайте вместо него ‘
  return Object.fromEntries(
    codes.map((item) => [item, names.of(item)?.replaceAll('ʻ', '‘')]).filter(([, name]) => name),
  );
}
