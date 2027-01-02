// Проверяет курс шахмат: npm run check-chess-lessons. К базе не подключается.
// Ходы, маты, вилки и связки проверяет сама схема файла (lessonStepValidator),
// здесь — то, что схема не требует от обычных уроков
import { Chess } from 'chess.js';
import { isControlLesson } from '../services/studyService.js';
import { playAnyone } from '../utils/chessSteps.js';
import { readCourseFile } from './lessonFiles.js';

const STEPS = { min: 5, max: 16 };
const QUESTIONS = { lesson: 5, control: 8, final: 15 };
const NO_NOTATION = 17; // в первых уроках ученик ещё не знает шахматной записи
const NOTATION = /[КФЛС][a-h]?[1-8]?x?[a-h][1-8]|[a-h][1-8][–-][a-h][1-8]/;

// «Смотри» говорит «мат» или «пат» — на доске после ходов должно быть то же самое
function findWatchMistake({ fen, text, moves }) {
  if (!moves) {
    return null;
  }
  const chess = moves.reduce((now, move) => playAnyone(now, move), new Chess(fen));
  const isPat = /пат/i.test(text);
  const isMate = /это мат|снова мат|: мат|даёт шах, .*мат/i.test(text) && !isPat;
  if (isPat !== chess.isStalemate()) {
    return `пат: в тексте ${isPat}, на доске ${chess.isStalemate()}`;
  }
  return isMate && !chess.isCheckmate() ? 'в тексте мат, а на доске его нет' : null;
}

function countQuestions(lesson, index, { length }) {
  if (index === length - 1) {
    return QUESTIONS.final;
  }
  return isControlLesson(lesson) ? QUESTIONS.control : QUESTIONS.lesson;
}

function findTextMistakes(lesson, index, lessons) {
  const { title, visual, steps = [], test } = lesson;
  const questions = countQuestions(lesson, index, lessons);
  const isNotated = index < NO_NOTATION && NOTATION.test(JSON.stringify([steps, test.questions]));
  return [
    visual && 'осталась старая карточка теории (visual)',
    isNotated && 'шахматная запись в тексте',
    test.questions.length !== questions && `вопросов ${test.questions.length}, нужно ${questions}`,
    isControlLesson(lesson) && steps.some(({ kind, marks }) => kind || marks) && 'в контрольной показ или кружки',
    ...steps
      .filter(({ kind }) => kind === 'watch')
      .map((step) => {
        const mistake = findWatchMistake(step);
        return mistake && `«${step.text}»: ${mistake}`;
      }),
  ]
    .filter(Boolean)
    .map((text) => `${title}: ${text}`);
}

try {
  const { lessons } = readCourseFile('chess-a0');
  const problems = lessons.flatMap(({ title, section, steps = [] }) => [
    ...(section ? [] : [`${title}: не указан раздел`]),
    ...(steps.length >= STEPS.min && steps.length <= STEPS.max
      ? []
      : [`${title}: шагов ${steps.length}, нужно от ${STEPS.min} до ${STEPS.max}`]),
  ]);
  problems.push(...lessons.flatMap(findTextMistakes));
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
  const all = lessons.flatMap((lesson) => lesson.steps);
  const steps = all.filter(({ kind }) => !kind);
  const count = (name) => all.filter(({ kind }) => kind === name).length;
  const moves = steps.flatMap(({ line }) => line.flatMap((turn) => turn.moves));
  console.log(`Уроков: ${lessons.length}, разделов: ${sections.size}`);
  console.log(`Шагов: «Смотри» ${count('watch')}, «Теперь ты» ${steps.length}, «Проверь себя» ${count('quiz')}`);
  console.log(`Верных ходов: ${moves.length}. Все по правилам`);
  console.log(`Вопросов в тестах: ${lessons.reduce((sum, { test }) => sum + test.questions.length, 0)}`);
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
}
