// progress присылает сервер, см. buildProgress в progressService.js

// Все уроки курса пройдены, продолжать в нём нечего
export function isFinished(progress) {
  return progress.total > 0 && progress.nextLessonId === null;
}

// Пройден последний урок: можно идти в следующий раздел, даже если в середине остался пропущенный.
// Сколько в курсе уроков, неважно
export function isLastLessonDone(progress, lessons) {
  return lessons.length > 0 && progress.completedLessons.includes(lessons.at(-1)._id);
}
