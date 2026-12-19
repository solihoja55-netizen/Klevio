import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { getIntlData } from './intlData';
import {
  DEFAULT_LOCALE,
  findBrowserLocale,
  isLocale,
  isRareLocale,
  LOCALE_COOKIE,
} from './locales';

// Работает только на сервере: он читает словари и отдаёт странице один готовый.
// cache: за один запрос словарь собирается один раз, даже если нужен и странице, и её заголовку

// code — язык страницы, browser — язык браузера, isChosen — выбирал ли человек язык сам
export const getLocale = cache(async () => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  const browser = findBrowserLocale((await headers()).get('accept-language'));
  const isChosen = isLocale(saved);
  return { code: isChosen ? saved : browser, browser, isChosen };
});

// Чего нет в переводе, берём из английского словаря. Списки сравниваем по местам
function merge(english, own) {
  if (own === undefined || own === '') {
    return english;
  }
  if (typeof english !== 'object' || typeof own !== 'object') {
    return own;
  }
  if (Array.isArray(english)) {
    return english.map((item, i) => merge(item, own[i]));
  }
  const keys = new Set([...Object.keys(english), ...Object.keys(own)]);
  return Object.fromEntries([...keys].map((key) => [key, merge(english[key], own[key])]));
}

// Тексты сайта на языке страницы
export const getDictionary = cache(async () => {
  const { code } = await getLocale();
  const [english, own] = await Promise.all([
    import(`@/locales/${DEFAULT_LOCALE}.json`),
    import(`@/locales/${code}.json`),
  ]);
  const ui = merge(english.default, own.default);
  return isRareLocale(code) ? { ...ui, intl: getIntlData(code) } : ui;
});

// Тексты админ-панели. Они есть не на всех языках: тогда панель будет на английском
export const getAdminDictionary = cache(async () => {
  const { code } = await getLocale();
  const english = await import(`@/locales/admin/${DEFAULT_LOCALE}.json`);
  const own = await import(`@/locales/admin/${code}.json`).catch(() => ({ default: {} }));
  return merge(english.default, own.default);
});

// Заголовок вкладки: export const generateMetadata = titleOf((ui) => ui.catalog.pageTitle)
export function titleOf(choose) {
  return async () => ({ title: choose(await getDictionary()) });
}

export function adminTitleOf(choose) {
  return async () => ({ title: choose(await getAdminDictionary()) });
}
