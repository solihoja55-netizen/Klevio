import { DATE_FORMATS } from './intlData';
import { replaceLevel } from './levels';
import { DEFAULT_LOCALE, getDirection } from './locales';

const MAX_FOUND_NAMES = 30; // названия уходят в адрес запроса, он не должен быть слишком длинным

// Всё, что зависит от языка: тексты (ui), числа, даты, названия и ошибки.
// ui — готовый словарь выбранного языка. ui.intl есть только у языков, которых не знает браузер
export function createLocale(code, ui) {
  const tags = [code, DEFAULT_LOCALE]; // если браузер не знает язык, числа и даты будут как в английском
  const numbers = new Intl.NumberFormat(tags);
  const percents = new Intl.NumberFormat(tags, { style: 'percent' });
  const plurals = new Intl.PluralRules(tags);
  const countryNames = new Intl.DisplayNames(tags, { type: 'region' });
  const collator = new Intl.Collator(tags);
  const isRtl = getDirection(code) === 'rtl';

  const getCountry = (country) => ui.intl?.countries[country] ?? countryNames.of(country);

  function formatNumber(value) {
    if (!ui.intl) {
      return numbers.format(value);
    }
    const signs = { ',': ui.intl.group, '.': ui.intl.decimal };
    return value.toLocaleString('en').replace(/[,.]/g, (sign) => signs[sign]);
  }

  // name — вид даты из DATE_FORMATS
  function makeDates(name) {
    const options = DATE_FORMATS[name];
    if (!ui.intl) {
      const formatter = new Intl.DateTimeFormat(tags, options);
      return (value) => formatter.format(new Date(value));
    }
    // Числа берём у браузера, а порядок слов и названия месяцев прислал сервер
    const { pattern, months } = ui.intl.dates[name];
    const month = options.month && 'numeric';
    const formatter = new Intl.DateTimeFormat('en', { ...options, month, hourCycle: 'h23' });
    return (value) => {
      const parts = formatter.formatToParts(new Date(value));
      const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
      return fill(pattern, { ...values, month: months[values.month - 1] });
    };
  }

  // Подставляет значения: fill('{count} курсов', { count: 5 }) → «5 курсов».
  // В арабском и персидском текст вставки окружаем невидимыми знаками \u2068 и \u2069:
  // без них точка или скобка рядом с английским словом прыгает на другую сторону
  function fill(text, values) {
    return text.replace(/\{(\w+)\}/g, (match, key) => {
      const value = values[key] ?? match;
      if (typeof value === 'number') {
        return formatNumber(value);
      }
      return isRtl ? `\u2068${value}\u2069` : value;
    });
  }

  // Выбирает форму слова: 1 курс, 2 курса, 5 курсов.
  // forms: { one, few, many }, набор форм у каждого языка свой
  function plural(count, forms) {
    return fill(forms[plurals.select(count)] ?? forms.other, { count });
  }

  // Разделы, курсы и товары лежат в базе на русском. Переводим только названия из seed:
  // если админ изменил название, в словаре его нет, и показываем текст админа.
  // Код уровня (A0) видит только админ, ученику вместо него пишем «Я новичок»
  function getName(text) {
    const name = ui.names[text] ?? text;
    return ui.admin || !name ? name : replaceLevel(name, ui.category.languageLevels);
  }

  // Для поиска o‘zbek, oʻzbek и o'zbek — одно и то же, как и español с espanol.
  // normalize('NFD') отделяет от буквы её значки, а ı — турецкая i без точки
  const simplify = (text) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/ı/g, 'i')
      .replace(/[ʻʼ‘’`]/g, "'");

  function matches(text, query) {
    return simplify(text).includes(simplify(query));
  }

  // «Узбекистан, Самаркандская область». Пустая строка, если страна не указана
  function formatLocation({ country, region }) {
    return [country && getCountry(country), ui.regions[region]].filter(Boolean).join(', ');
  }

  // Ответ GET /locations на языке страницы: Узбекистан первый, остальные по алфавиту
  function translateLocations(locations) {
    return locations
      .map((country) => ({
        code: country.code,
        name: getCountry(country.code),
        regions: country.regions.map((region) => ({
          code: region.code,
          name: ui.regions[region.code] ?? region.name,
        })),
      }))
      .sort((a, b) => (b.code === 'UZ') - (a.code === 'UZ') || collator.compare(a.name, b.name));
  }

  const formatDateTime = makeDates('dateTime');

  // Текст ошибки по её коду. error — ошибка API или одного поля: { code, limit }
  function getErrorText(error) {
    if (!error) {
      return '';
    }
    if (error.isUnavailable) {
      return ui.error.noAnswer;
    }
    if (error.code === 'ACCOUNT_BLOCKED' && error.details?.reason) {
      const { reason, until } = error.details;
      return until
        ? fill(ui.errors.BLOCKED_UNTIL, { date: formatDateTime(until), reason })
        : fill(ui.errors.BLOCKED_FOREVER, { reason });
    }
    const text = ui.errors[error.code] ?? ui.error.text;
    if (typeof text === 'object') {
      return plural(error.limit, text); // «Не короче 8 символов»
    }
    // missing — чего не хватает курсу, чтобы его открыть
    const missing = error.details?.missing?.map((key) => ui.missing[key]).join(', ');
    return fill(text, { limit: error.limit, missing });
  }

  return {
    code,
    dir: getDirection(code),
    ui,
    fill,
    plural,
    formatNumber,
    formatPercent: (value) => percents.format(value / 100),
    formatDate: makeDates('date'), // «18 декабря 2026 г.»
    formatDateTime, // «18 декабря в 14:05», время местное
    formatClock: makeDates('clock'), // «18:40», время местное
    // «2026-12-18» → «18 дек.». Дату уже посчитал сервер, поэтому часовой пояс не сдвигаем
    formatDay: makeDates('day'),
    getName,
    matches,
    // Русские названия, перевод которых подходит под поиск: сервер ищет только по базе
    findNames: (query) =>
      Object.keys(ui.names)
        .filter((original) => getName(original) !== original && matches(getName(original), query))
        .slice(0, MAX_FOUND_NAMES),
    formatLocation,
    translateLocations,
    getErrorText,
  };
}
