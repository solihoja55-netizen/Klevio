import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { StudyEvent } from '../models/StudyEvent.js';
import { addStudyDay } from './streakService.js';
import { addLessonWords } from './wordDeckService.js';

// Контрольную узнаём по названию урока: так они названы во всех курсах, в русском — по-узбекски
export function isControlLesson({ title }) {
  return /^(контрольная|итоговый тест|nazorat|yakuniy test)/i.test(title);
}

function longestRow(answers) {
  let best = 0;
  let row = 0;
  for (const { isCorrect } of answers) {
    row = isCorrect ? row + 1 : 0;
    best = Math.max(best, row);
  }
  return best;
}

// Записывает занятие, засчитывает день в серию и кладёт слова урока в колоду повторения. Вызывать внутри транзакции, вместе с самим действием.
// attempt — сданный тест, без него урок отметили кнопкой
export async function recordStudy({ userId, lessonId, isNew, attempt }, session) {
  const lesson = await Lesson.findById(lessonId).select('title courseId words.word');
  const course = lesson && (await Course.findById(lesson.courseId).select('categoryId'));
  if (!course) {
    return; // урок удалили посреди теста
  }
  const event = new StudyEvent({
    userId,
    courseId: course._id,
    categoryId: course.categoryId,
    lessonId,
    at: attempt?.finishedAt ?? new Date(),
    isNew,
    isControl: isControlLesson(lesson),
    words: lesson.words.length,
    ...(attempt && {
      questions: attempt.questions.length,
      correct: attempt.answers.filter(({ isCorrect }) => isCorrect).length,
      mistakes: attempt.mistakes,
      row: longestRow(attempt.answers),
      diamonds: attempt.diamondsAdded,
    }),
  });
  await event.save({ session });
  await addStudyDay(userId, event.at, session);
  await addLessonWords(userId, lesson, event.at, session);
}
