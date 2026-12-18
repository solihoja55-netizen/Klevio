// Курс, который ученик открыл последним. Храним в браузере: это не секрет, а удобство.
// В ключе есть id ученика, поэтому у каждого свой курс
function getKey(userId) {
  return `klevio-course:${userId}`;
}

export function readCurrentCourse(userId) {
  try {
    return localStorage.getItem(getKey(userId));
  } catch {
    return null; // хранилище запрещено: откроется последний начатый курс
  }
}

export function saveCurrentCourse(userId, courseId) {
  try {
    localStorage.setItem(getKey(userId), courseId);
  } catch {
    // Выбор сработает до перезагрузки страницы
  }
}
