import { shuffle } from './shuffle.js';

// Шаблоны заданий дня: вид → [[цель, сложность], …]. Вид говорит, что считать (countQuest)
// и какой текст показать (словарь, раздел quests.texts)
const DAILY = {
  lessons: [[1, 'easy'], [2, 'medium'], [3, 'hard'], [4, 'hard']], // пройти новые уроки
  tests: [[1, 'easy'], [2, 'medium'], [3, 'medium'], [5, 'hard']], // сдать тесты
  correct: [[5, 'easy'], [10, 'easy'], [15, 'medium'], [20, 'medium'], [30, 'hard'], [50, 'hard']],
  perfect: [[1, 'medium'], [2, 'hard'], [3, 'hard']], // тест без ошибок
  almost: [[1, 'easy'], [2, 'medium'], [3, 'hard']], // не больше одной ошибки
  repeat: [[1, 'easy'], [2, 'medium'], [3, 'hard']], // снова сдать тест пройденного урока
  improve: [[1, 'medium'], [2, 'hard']], // улучшить прошлый результат
  words: [[5, 'easy'], [10, 'easy'], [15, 'medium'], [20, 'medium'], [30, 'hard']], // слова новых уроков
  review: [[5, 'easy'], [10, 'medium'], [20, 'hard']], // повторить слова из колоды
  practice: [[5, 'easy'], [10, 'medium'], [20, 'hard']], // решить задачи в тренажёре «Ещё задачи»
  chess: [[3, 'easy'], [5, 'medium'], [10, 'hard']], // решить шахматные задачи на рейтинг
  control: [[1, 'medium'], [2, 'hard']], // контрольная или итоговый тест
  row: [[3, 'easy'], [5, 'medium'], [8, 'hard']], // верные ответы подряд в одном тесте
  diamonds: [[3, 'easy'], [5, 'easy'], [10, 'medium'], [15, 'hard']], // алмазы за тесты
  courses: [[2, 'medium'], [3, 'hard']], // уроки в разных курсах
  newCategory: [[1, 'medium']], // урок в разделе, где ученик ещё не занимался
  streak: [[null, 'easy']], // продлить серию дней. Цель считаем по самой серии (streakService)
  category: [[1, 'easy'], [2, 'medium']], // уроки в знакомом разделе
  course: [[1, 'easy'], [2, 'medium'], [3, 'hard']], // уроки в начатом курсе
  courseCorrect: [[5, 'easy'], [10, 'medium'], [20, 'hard']],
  coursePerfect: [[1, 'medium'], [2, 'hard']],
  courseRepeat: [[1, 'easy'], [2, 'medium']],
  courseWords: [[5, 'easy'], [10, 'medium'], [20, 'hard']],
};

export const DAILY_TEMPLATES = Object.entries(DAILY).flatMap(([kind, goals]) =>
  goals.map(([target, difficulty]) => ({
    id: target ? `${kind}-${target}` : kind,
    kind,
    target,
    difficulty,
  })),
);

// Квест курса: какие виды подходят разделу. text — свой текст вместо обычного.
// Раздела здесь нет — берём any, поэтому новые разделы и курсы работают сами
const COURSE_KINDS = {
  languages: [['words'], ['correct', 'correctLanguage'], ['lessons'], ['repeat'], ['control']],
  math: [['correct', 'correctMath'], ['control'], ['lessons'], ['perfect']],
  it: [['lessons', 'lessonsIt'], ['tests'], ['correct'], ['words'], ['control']],
  school: [['tests'], ['correct'], ['control'], ['almost']],
  science: [['tests'], ['correct'], ['control'], ['almost']],
  chess: [['chess'], ['lessons'], ['tests'], ['correct'], ['almost'], ['repeat']],
  any: [['lessons'], ['tests'], ['correct'], ['almost'], ['repeat'], ['control']],
};

// Подходят любому разделу: выпадут, только если в курсе есть слова к повторению
// или открыт урок с тренажёром задач (isPossible)
const COMMON_KINDS = [['review', 'reviewCourse'], ['practice']];

export function getCourseTemplates(slug) {
  return [...(COURSE_KINDS[slug] ?? COURSE_KINDS.any), ...COMMON_KINDS].flatMap(([kind, text]) =>
    DAILY_TEMPLATES.filter((template) => template.kind === kind).map((template) => ({
      ...template,
      text: text ?? kind,
    })),
  );
}

const sum = (list) => list.reduce((total, value) => total + value, 0);

// Сколько разных уроков: один и тот же тест, сданный пять раз, — это одно занятие
const countLessons = (events) => new Set(events.map(({ lessonId }) => String(lessonId))).size;

// Верные ответы: из нескольких попыток одного теста берём лучшую
function sumBest(tests) {
  const best = new Map();
  for (const { lessonId, correct } of tests) {
    const key = String(lessonId);
    best.set(key, Math.max(best.get(key) ?? 0, correct));
  }
  return sum([...best.values()]);
}

// Может ли ученик выполнить задание сегодня. Смотрим на настоящие уроки:
// upcoming — ещё не пройденные по порядку, done — пройденные.
// У урока: questions (0 — теста нет), words, isControl, canImprove.
// dueWords — сколько слов ждёт повторения, hasPractice — открыт ли урок с тренажёром задач,
// hasChess — это курс шахмат и задачи для него загружены
export function isPossible(
  { kind, target },
  { upcoming, done, dueWords = 0, hasPractice = false, hasChess = false },
) {
  const testsAhead = upcoming.filter(({ questions }) => questions > 0);
  const testsDone = done.filter(({ questions }) => questions > 0);
  const tests = [...testsAhead, ...testsDone];

  switch (kind) {
    case 'lessons':
      return upcoming.length >= target;
    case 'tests':
    case 'perfect':
    case 'almost':
      return tests.length >= target;
    case 'correct':
      return sum(tests.slice(0, 5).map(({ questions }) => questions)) >= target;
    case 'row':
      return tests.some(({ questions }) => questions >= target);
    case 'repeat':
      return testsDone.length >= target;
    case 'improve':
      return done.filter(({ canImprove }) => canImprove).length >= target;
    case 'words':
      // Слова должны быть в ближайших уроках, а не в конце курса
      return sum(upcoming.slice(0, 3).map(({ words }) => words)) >= target;
    case 'review':
      return dueWords >= target;
    case 'practice':
      return hasPractice; // задачи не кончаются
    case 'chess':
      return hasChess;
    case 'control':
      return (
        upcoming.slice(0, target).filter(({ isControl }) => isControl).length +
          testsDone.filter(({ isControl }) => isControl).length >=
        target
      );
    case 'diamonds':
      return testsAhead.length * 5 >= target;
    default:
      return false;
  }
}

// Выбирает задание нужной сложности. Правила ослабляем по очереди:
// сначала без недавних заданий и видов, в самом конце — любое возможное
export function pickTemplate(templates, { difficulty, recentIds = [], recentKinds = [] }) {
  const rules = [
    (item) => item.difficulty === difficulty && !recentIds.includes(item.id) && !recentKinds.includes(item.kind),
    (item) => item.difficulty === difficulty && !recentIds.includes(item.id),
    (item) => item.difficulty !== 'hard' && !recentIds.includes(item.id),
    (item) => !recentIds.includes(item.id),
    (item) => item.difficulty === difficulty,
    () => true,
  ];
  const mixed = shuffle(templates);
  return rules.map((rule) => mixed.find(rule)).find(Boolean) ?? null;
}

// Сколько уже сделано. events — успешные занятия ученика за этот день (StudyEvent),
// isDayCounted — засчитан ли этот день в серию, reviewed — карточки слов, которые он повторил,
// solved — верно решённые задачи тренажёра, chessSolved — сколько решено шахматных задач
export function countQuest(quest, { events, isDayCounted, reviewed, solved, chessSolved }) {
  const { kind, courseId, categoryId, knownCategories = [] } = quest;
  const own = events.filter(
    (event) =>
      (!courseId || event.courseId.equals(courseId)) &&
      (!categoryId || event.categoryId.equals(categoryId)),
  );
  const fresh = own.filter(({ isNew }) => isNew);
  const tests = own.filter(({ questions }) => questions > 0);

  switch (kind) {
    case 'lessons':
    case 'course':
    case 'category':
      return fresh.length;
    case 'tests':
      return countLessons(tests);
    case 'correct':
    case 'courseCorrect':
      return sumBest(tests);
    case 'perfect':
    case 'coursePerfect':
      return countLessons(tests.filter(({ mistakes }) => mistakes === 0));
    case 'almost':
      return countLessons(tests.filter(({ mistakes }) => mistakes <= 1));
    case 'repeat':
    case 'courseRepeat':
      return countLessons(tests.filter(({ isNew }) => !isNew));
    case 'improve':
      return countLessons(tests.filter(({ isNew, diamonds }) => !isNew && diamonds > 0));
    case 'words':
    case 'courseWords':
      return sum(fresh.map(({ words }) => words));
    case 'review':
      return reviewed.filter((card) => !courseId || card.courseId.equals(courseId)).length;
    case 'practice':
      return solved.filter((item) => !courseId || item.courseId.equals(courseId)).length;
    case 'chess':
      return chessSolved;
    case 'control':
      return countLessons(tests.filter(({ isControl }) => isControl));
    case 'row':
      return Math.max(0, ...tests.map(({ row }) => row));
    case 'diamonds':
      return sum(tests.map(({ diamonds }) => diamonds));
    case 'courses':
      return new Set(fresh.map((event) => String(event.courseId))).size;
    case 'newCategory':
      return fresh.filter(({ categoryId: id }) => !knownCategories.some((known) => known.equals(id))).length;
    case 'streak':
      // До сегодняшнего дня серия была на день короче цели
      return quest.target - (isDayCounted ? 0 : 1);
    default:
      return 0;
  }
}
