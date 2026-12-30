// Запуск: npm run check-locales
// Проверяет словари: одинаковые ли в них ключи и подстановки {…}, есть ли все формы чисел,
// переведены ли ошибки сервера. И ищет русский текст, который забыли вынести из кода
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LOCALE, LOCALES } from '../src/lib/locales.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const BACKEND = join(ROOT, '..', 'backend', 'src');
const EMAILS = join(BACKEND, 'emails');
const DICTIONARIES = join(SRC, 'locales');
const PLURAL_FORMS = ['zero', 'one', 'two', 'few', 'many', 'other'];

const problems = [];

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function listFiles(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((item) => {
    const path = join(folder, item.name);
    return item.isDirectory() ? listFiles(path) : path;
  });
}

// { one: '…', few: '…' } — формы одного слова, а не вложенный раздел словаря
function isPlural(value) {
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => PLURAL_FORMS.includes(key));
}

function findSlots(text) {
  return [...new Set(text.match(/\{\w+\}/g))].sort().join(' ');
}

// Словарь → { 'home.title': { text }, courseCount: { forms } }
function flatten(value, path = '') {
  if (typeof value !== 'object') {
    return { [path]: { text: String(value) } };
  }
  if (!Array.isArray(value) && isPlural(value)) {
    return { [path]: { forms: value } };
  }
  return Object.assign(
    {},
    ...Object.entries(value).map(([key, item]) => flatten(item, path ? `${path} → ${key}` : key)),
  );
}

// В одних языках две формы числа, в других три и больше. Какие нужны, знает Intl.
// Дробных чисел на сайте нет, поэтому форма только для дробей (в русском это other) не нужна
function getNeededForms(code) {
  const rules = new Intl.PluralRules([code, DEFAULT_LOCALE]); // так же, как в lib/locale.js
  const forms = new Set(Array.from({ length: 1001 }, (_, count) => rules.select(count)));
  return [...forms];
}

function checkForms(name, code, path, forms, sample) {
  for (const form of getNeededForms(code)) {
    if (!forms[form]) {
      problems.push(`${name}: ${path} — нет формы «${form}»`);
    }
  }
  for (const [form, text] of Object.entries(forms)) {
    if (findSlots(text) !== findSlots(Object.values(sample)[0])) {
      problems.push(`${name}: ${path} → ${form} — другие подстановки`);
    }
  }
}

// Сравниваем каждый словарь с английским: из него сайт берёт то, чего нет в переводе
function checkFolder(folder, isRequired) {
  const sample = flatten(readJson(join(folder, `${DEFAULT_LOCALE}.json`)));

  for (const { code } of LOCALES) {
    const path = join(folder, `${code}.json`);
    const name = relative(ROOT, path);
    if (!existsSync(path)) {
      if (isRequired) {
        problems.push(`${name}: файла нет, хотя язык есть в списке`);
      }
      continue;
    }

    const own = flatten(readJson(path));
    for (const key of Object.keys(sample).filter((item) => !own[item])) {
      problems.push(`${name}: нет ключа ${key}`);
    }
    for (const [key, { text, forms }] of Object.entries(own)) {
      const english = sample[key];
      if (!english || Boolean(forms) !== Boolean(english.forms)) {
        problems.push(`${name}: лишний ключ ${key}`);
      } else if (forms) {
        checkForms(name, code, key, forms, english.forms);
      } else if (!text.trim()) {
        problems.push(`${name}: пустой текст ${key}`);
      } else if (findSlots(text) !== findSlots(english.text)) {
        problems.push(`${name}: ${key} — подстановки ${findSlots(text) || 'нет'}, а в английском ${findSlots(english.text) || 'нет'}`);
      }
    }
  }
}

// Убираем комментарии, но оставляем переводы строк: номера строк не сдвинутся.
// Строки в кавычках проходим целиком, иначе https:// был бы похож на комментарий
function removeComments(code) {
  const pattern = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\/\*[\s\S]*?\*\/|(?<![:\\])\/\/[^\n]*/g;
  return code.replace(pattern, (part) =>
    part.startsWith('/') ? part.replace(/[^\n]/g, '') : part,
  );
}

// Русский текст прямо в коде. lib/locales.js пропускаем: там язык назван на самом себе.
// Строки с console тоже: их видит только разработчик
function checkCode() {
  const files = listFiles(SRC).filter(
    (path) => path.endsWith('.js') && path !== join(SRC, 'lib', 'locales.js'),
  );
  for (const path of files) {
    removeComments(readFileSync(path, 'utf8'))
      .split('\n')
      .forEach((line, i) => {
        if (/\p{Script=Cyrillic}/u.test(line) && !line.includes('console.')) {
          problems.push(`${relative(ROOT, path)}:${i + 1} — русский текст в коде: ${line.trim()}`);
        }
      });
  }
}

// Сервер присылает код ошибки, текст к нему лежит в словаре
function checkErrors() {
  if (!existsSync(BACKEND)) {
    return; // на Vercel есть только папка frontend
  }
  const { errors } = readJson(join(DICTIONARIES, `${DEFAULT_LOCALE}.json`));
  const code = listFiles(BACKEND)
    .filter((path) => path.endsWith('.js'))
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  const found = [...code.matchAll(/AppError\(\s*[\w.]+,\s*'([A-Z_]+)'|code: '([A-Z_]+)'/g)];
  for (const name of new Set(found.map((match) => match[1] ?? match[2]))) {
    if (!errors[name]) {
      problems.push(`errors: нет текста для ошибки сервера ${name}`);
    }
  }
}

checkFolder(DICTIONARIES, true);
checkFolder(join(DICTIONARIES, 'admin'), false);
if (existsSync(EMAILS)) {
  checkFolder(EMAILS, true); // письма отправляет сервер, поэтому их тексты лежат у него
}
checkCode();
checkErrors();

if (problems.length > 0) {
  console.error(problems.map((text) => `- ${text}`).join('\n'));
  console.error(`\nНайдено проблем: ${problems.length}`);
  process.exitCode = 1;
} else {
  console.log(`Словари в порядке. Языки: ${LOCALES.map(({ code }) => code).join(', ')}`);
}
