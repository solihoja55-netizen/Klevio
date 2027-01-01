// Адрес возврата после входа приходит из ссылки (?next=...), поэтому его может подменить кто угодно.
// Разрешаем только страницы нашего сайта, иначе после входа человека увели бы на чужой
const FAKE_ORIGIN = 'https://klevio.invalid';

// Куда вести вошедшего, если адреса возврата нет. Права здесь не проверяются, это делает сервер
export function getHome(user) {
  return user && user.role !== 'user' ? '/admin' : '/learn';
}

// null — адреса возврата нет или он не подходит
export function getSafePath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    return null;
  }

  let url;
  try {
    // Разбираем так же, как браузер: он понимает //site.com и /\site.com как чужой сайт
    url = new URL(value, FAKE_ORIGIN);
  } catch {
    return null;
  }

  const isForeign = url.origin !== FAKE_ORIGIN || url.pathname.startsWith('//');
  const isUseless = /^\/((login|register|api)(\/|$)|$)/.test(url.pathname);
  return isForeign || isUseless ? null : url.pathname + url.search + url.hash;
}

// Приглашение на партию в шахматы. Друг может прийти по нему без курса, поэтому вход и регистрация
// ведут обратно к партии и курс выбрать не просят
export function isMatchPath(path) {
  return /^\/learn\/chess\/play\/[\w-]+$/.test(path ?? '');
}

// id курса из ссылки ?course=... Всё, что не похоже на id, отбрасываем
export function getCourseId(value) {
  return /^[0-9a-f]{24}$/i.test(value) ? value : null;
}

// Номер урока из ссылки ?start=... Можно ли с него начать, проверит сервер
export function getStartLesson(value) {
  return /^[1-9]\d{0,2}$/.test(value) ? Number(value) : null;
}

// Вход или регистрация с уже выбранным курсом: после них он начнётся сам.
// startLesson — номер урока, если гость выбрал класс
export function withCourse(href, courseId, startLesson) {
  return `${href}?course=${courseId}${startLesson ? `&start=${startLesson}` : ''}`;
}

// Добавляет адрес возврата к ссылке на вход или регистрацию
export function withNext(href, nextPath) {
  const path = getSafePath(nextPath);
  return path ? `${href}?next=${encodeURIComponent(path)}` : href;
}
