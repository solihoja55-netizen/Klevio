import { createHash } from 'node:crypto';

// Только тексты урока, в одинаковом виде для файла и для базы
export function getLessonTexts(
  { title, content = '', images = [], words = [], visual = null },
  test,
  assignments,
) {
  const texts = {
    title,
    content,
    images,
    words,
    visual,
    questions: test?.questions.map(({ text, options, correct, explanation = '' }) => ({
      text,
      options,
      correct,
      explanation,
    })),
    assignments: assignments.map((item) => ({ title: item.title, description: item.description })),
  };
  return JSON.parse(JSON.stringify(texts)); // убирает undefined и служебные поля Mongoose
}

// Ключи по алфавиту: порядок полей в файле и в базе бывает разным
function sortKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys(value[key])]),
    );
  }
  return value;
}

// Короткий отпечаток всего урока. Изменилась хоть одна буква — отпечаток другой
export function getLessonHash(lesson, test, assignments) {
  const all = {
    ...getLessonTexts(lesson, test, assignments),
    chessPosition: lesson.chessPosition ?? null,
    timeLimit: test?.timeLimit ?? null,
    maxScores: assignments.map(({ maxScore }) => maxScore),
  };
  return createHash('sha256').update(JSON.stringify(sortKeys(all))).digest('hex');
}
