// Курс шахмат: у него нет уровней, зато в кабинете есть игра и задачи
export function isChess(course) {
  return course?.track === 'chess';
}
