// Ответы разминки на главной. Храним в браузере, у каждого героя своя запись.
// step — номер вопроса, считая с 0. answers — какие варианты нажимали в каждом вопросе: [[0], [2, 1]].
// Варианты запоминаем по номеру: в другом языке порядок тот же
const KEY = 'klevio-quiz';
export const NEW_QUIZ = { step: 0, answers: [] };

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null; // хранилище запрещено или запись испорчена: начинаем сначала
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ответы сохранятся до перезагрузки страницы
  }
}

// Запись могла остаться от старой версии сайта, поэтому проверяем её
function isQuiz(quiz, total) {
  return (
    Number.isInteger(quiz?.step) &&
    quiz.step >= 0 &&
    quiz.step <= total &&
    Array.isArray(quiz.answers) &&
    quiz.answers.every(Array.isArray) &&
    quiz.answers.length >= quiz.step
  );
}

// questions: { book: [вопросы], … }. Возвращает { hero, quizzes: { book: { step, answers }, … } }
export function readQuizzes(questions) {
  const saved = Object.entries(questions).map(([hero, { length }]) => {
    const quiz = read(`${KEY}:${hero}`);
    return [hero, isQuiz(quiz, length) ? quiz : NEW_QUIZ];
  });
  const hero = read(KEY);
  return { hero: Object.hasOwn(questions, hero) ? hero : null, quizzes: Object.fromEntries(saved) };
}

export function saveQuiz(hero, quiz) {
  write(`${KEY}:${hero}`, quiz);
}

export function saveQuizHero(hero) {
  write(KEY, hero);
}
