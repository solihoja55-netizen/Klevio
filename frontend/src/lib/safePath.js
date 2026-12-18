// Адрес возврата после входа приходит из ссылки (?next=...), поэтому его может подменить кто угодно.
// Разрешаем только страницы нашего сайта, иначе после входа человека увели бы на чужой
const FAKE_ORIGIN = 'https://klevio.invalid';
const CABINET = '/learn'; // сюда попадают, если адреса возврата нет

export function getSafePath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    return CABINET;
  }

  let url;
  try {
    // Разбираем так же, как браузер: он понимает //site.com и /\site.com как чужой сайт
    url = new URL(value, FAKE_ORIGIN);
  } catch {
    return CABINET;
  }

  const isForeign = url.origin !== FAKE_ORIGIN || url.pathname.startsWith('//');
  const isUseless = /^\/((login|register|api)(\/|$)|$)/.test(url.pathname);
  return isForeign || isUseless ? CABINET : url.pathname + url.search + url.hash;
}

// Добавляет адрес возврата к ссылке на вход или регистрацию
export function withNext(href, nextPath) {
  const path = getSafePath(nextPath);
  return path === CABINET ? href : `${href}?next=${encodeURIComponent(path)}`;
}
