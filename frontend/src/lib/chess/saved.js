// Партия хранится в браузере, пока открыта вкладка: она не пропадёт, если уйти на другую
// страницу или обновить эту. На сервер партии не отправляем, алмазов за них нет
function getKey(userId, name) {
  return `klevio-chess:${userId}:${name}`;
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
