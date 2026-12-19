// Языки интерфейса. Новый язык: строка здесь и словарь locales/<код>.json.
// Если язык пишут справа налево, добавьте dir: 'rtl'.
// isRare: true — Chrome не знает, как на этом языке пишут даты и страны (так же с казахским,
// киргизским, азербайджанским, таджикским, туркменским, грузинским). Их подготовит сервер, см. intlData.js
export const LOCALES = [
  { code: 'ru', name: 'Русский' },
  { code: 'uz', name: 'O‘zbekcha', isRare: true },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'pt', name: 'Português' },
  { code: 'pl', name: 'Polski' },
  { code: 'uk', name: 'Українська' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'az', name: 'Azərbaycanca', isRare: true },
  { code: 'kk', name: 'Қазақша', isRare: true },
  { code: 'ky', name: 'Кыргызча', isRare: true },
  { code: 'tg', name: 'Тоҷикӣ', isRare: true },
  { code: 'tk', name: 'Türkmençe', isRare: true },
  { code: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'fa', name: 'فارسی', dir: 'rtl' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
];

// Этот язык берём, если нет нужного языка или перевода
export const DEFAULT_LOCALE = 'en';
export const LOCALE_COOKIE = 'klevio-locale';

export function isLocale(code) {
  return LOCALES.some((item) => item.code === code);
}

export function isRareLocale(code) {
  return LOCALES.some((item) => item.code === code && item.isRare);
}

export function getDirection(code) {
  return LOCALES.find((item) => item.code === code)?.dir ?? 'ltr';
}

// Заголовок Accept-Language: «uz-UZ,uz;q=0.9,ru;q=0.8» → «uz». Браузер ставит любимый язык первым
export function findBrowserLocale(header) {
  const wanted = (header ?? '')
    .split(',')
    .map((item) => {
      const [tag, quality] = item.trim().split(';q=');
      return { code: tag.split('-')[0].toLowerCase(), quality: Number(quality ?? 1) };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality);
  return wanted.find(({ code }) => isLocale(code))?.code ?? DEFAULT_LOCALE;
}
