// Фильтры списка курсов в админ-панели. Храним в браузере: админ открывает курс, возвращается
// в список — и видит те же курсы. Поиск не храним: старый текст в нём только мешал бы
const KEY = 'klevio-admin-courses';

export function readCourseFilter() {
  try {
    const { category = '', status = '' } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return { category, status };
  } catch {
    return { category: '', status: '' }; // хранилище запрещено или запись испорчена
  }
}

export function saveCourseFilter({ category, status }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ category, status }));
  } catch {
    // Фильтр сработает, но не запомнится
  }
}
