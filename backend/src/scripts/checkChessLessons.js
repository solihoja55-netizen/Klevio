// Проверяет курс шахмат: npm run check-chess-lessons. К базе не подключается.
// Ходы, маты, вилки и связки проверяет сама схема файла (lessonStepValidator),
// здесь — то, что схема не требует от обычных уроков
import { isControlLesson } from '../services/studyService.js';
import { readCourseFile } from './lessonFiles.js';

const STEPS = { min: 5, max: 8 };

try {
  const { lessons } = readCourseFile('chess-a0');
  const problems = lessons.flatMap(({ title, section, steps = [] }) => [
    ...(section ? [] : [`${title}: не указан раздел`]),
    ...(steps.length >= STEPS.min && steps.length <= STEPS.max
      ? []
      : [`${title}: шагов ${steps.length}, нужно от ${STEPS.min} до ${STEPS.max}`]),
  ]);
  // Последний урок каждого раздела — контрольная
  lessons.forEach((lesson, i) => {
    if (lesson.section !== lessons[i + 1]?.section && !isControlLesson(lesson)) {
      problems.push(`раздел «${lesson.section}» заканчивается не контрольной: ${lesson.title}`);
    }
  });
  if (problems.length > 0) {
    throw new Error(problems.join('\n'));
  }

  const sections = new Set(lessons.map(({ section }) => section));
  const steps = lessons.flatMap((lesson) => lesson.steps);
  const moves = steps.flatMap(({ line }) => line.flatMap((turn) => turn.moves));
  console.log(`Уроков: ${lessons.length}, разделов: ${sections.size}`);
  console.log(`Шагов на доске: ${steps.length}, верных ходов: ${moves.length}. Все по правилам`);
  console.log(`Вопросов в тестах: ${lessons.reduce((sum, { test }) => sum + test.questions.length, 0)}`);
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
}
