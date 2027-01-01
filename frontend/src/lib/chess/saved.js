// Партия хранится в браузере, пока открыта вкладка: она не пропадёт, если уйти на другую
// страницу или обновить эту. На сервер уходит только законченная партия с компьютером.
// 2 в ключе: у прежних партий был другой вид, их не читаем
function getKey(userId, name) {
  return `klevio-chess2:${userId}:${name}`;
}

export function readSaved(userId, name) {
  try {
    return JSON.parse(sessionStorage.getItem(getKey(userId, name)));
  } catch {
    return null; // хранилище запрещено
  }
}

export function save(userId, name, value) {
  try {
    sessionStorage.setItem(getKey(userId, name), JSON.stringify(value));
  } catch {
    // Партия доживёт до перехода на другую страницу
  }
}
