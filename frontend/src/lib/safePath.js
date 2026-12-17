// Адрес возврата после входа приходит из ссылки (?next=...), поэтому его может подменить кто угодно.
// Разрешаем только страницы нашего сайта, иначе после входа человека увели бы на чужой
const FAKE_ORIGIN = 'https://klevio.invalid';

export function getSafePath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    return '/';
  }

  let url;
  try {
    // Разбираем так же, как браузер: он понимает //site.com и /\site.com как чужой сайт
    url = new URL(value, FAKE_ORIGIN);
  } catch {
    return '/';
  }

  const isForeign = url.origin !== FAKE_ORIGIN || url.pathname.startsWith('//');
  const isUseless = /^\/(login|register|api)(\/|$)/.test(url.pathname);
  return isForeign || isUseless ? '/' : url.pathname + url.search + url.hash;
}

// Добавляет адрес возврата к ссылке на вход или регистрацию
export function withNext(href, nextPath) {
  const path = getSafePath(nextPath);
  return path === '/' ? href : `${href}?next=${encodeURIComponent(path)}`;
}
