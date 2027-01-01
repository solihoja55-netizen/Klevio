import { parseFen } from '@/components/lesson/ChessBoard';

// Черновик урока: то, что сейчас в полях редактора.
// Отличается от ответа сервера тем, что время в минутах, а пустые строки разрешены

const DEFAULT_MINUTES = '10';
const FEN =
  /^([1-8pnbrqkPNBRQK]{1,8}\/){7}[1-8pnbrqkPNBRQK]{1,8} [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) \d{1,3} \d{1,4}$/;

export const EMPTY_QUESTION = { text: '', options: ['', '', ''], correct: 0, explanation: '' };
// Оформление урока: сразу по одной пустой строке в каждом списке
export const EMPTY_VISUAL = {
  scene: 'school',
  hero: 'book',
  friend: 'robot',
  bubble: '',
  lead: '',
  rule: [{ left: '', right: '' }],
  note: '',
  examples: [{ text: '', translation: '', picture: '' }],
  reading: { title: '', lines: [{ text: '', translation: '' }] },
};
export const EMPTY_ASSIGNMENT = { title: '', description: '', maxScore: '10' };

export function toDraft(lesson) {
  return {
    version: lesson.version,
    title: lesson.title,
    content: lesson.content,
    words: lesson.words,
    visual: lesson.visual ?? null,
    images: lesson.images,
    fen: lesson.chessPosition ?? '',
    minutes: lesson.test ? String(lesson.test.timeLimit / 60) : DEFAULT_MINUTES,
    questions: lesson.test?.questions ?? [],
    practice: lesson.practice,
    assignments: lesson.assignments.map(({ _id, title, description, maxScore }) => ({
      _id,
      title,
      description,
      maxScore: String(maxScore),
    })),
  };
}

// Тело запроса. Пустой список вопросов значит, что теста нет
export function toBody(draft) {
  return {
    version: draft.version,
    title: draft.title.trim(),
    content: draft.content,
    // Пустую картинку не отправляем: undefined в запрос не попадает
    words: draft.words.map(({ word, translation, picture }) => ({
      word: word.trim(),
      translation: translation.trim(),
      picture: picture?.trim() || undefined,
    })),
    visual: draft.visual && trimAll(draft.visual),
    images: draft.images.map(({ url, alt }) => ({ url: url.trim(), alt: alt.trim() })),
    chessPosition: draft.fen.trim() || null,
    practice: draft.practice,
    test:
      draft.questions.length === 0
        ? null
        : {
            timeLimit: Math.round(Number(draft.minutes) * 60),
            questions: draft.questions.map(({ text, fen, options, correct, explanation }) => ({
              text: text.trim(),
              fen, // позиция на доске есть только в вопросах из файла шахмат
              options: options.map((option) => option.trim()),
              correct,
              explanation: explanation.trim(),
            })),
          },
    assignments: draft.assignments.map(({ _id, title, description, maxScore }) => ({
      _id,
      title: title.trim(),
      description: description.trim(),
      maxScore: Number(maxScore),
    })),
  };
}

// Убирает пробелы по краям у всех строк, в том числе внутри списков
function trimAll(value) {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (Array.isArray(value)) {
    return value.map(trimAll);
  }
  // Числа и true в калькуляторе или рисунке и пустые места не трогаем
  if (value === null || typeof value !== 'object') {
    return value;
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, trimAll(item)]));
}

// Есть ли разница между черновиками. Версию не сравниваем: она не часть урока
export function isSameDraft(a, b) {
  return (
    JSON.stringify({ ...toBody(a), version: 0 }) === JSON.stringify({ ...toBody(b), version: 0 })
  );
}

export function isFenCorrect(fen) {
  return FEN.test(fen) && parseFen(fen) !== null;
}

function isBetween(value, min, max) {
  return value >= min && value <= max;
}

// Ошибки: { name, n }. name — текст в словаре (admin.lesson.errors), n — номер вопроса. Сервер проверяет то же самое ещё раз
export function findErrors(draft) {
  const { title, words, visual, images, chessPosition, test, assignments } = toBody(draft);
  const errors = [];

  if (title.length < 2) {
    errors.push({ name: 'title' });
  }
  if (words.some(({ word, translation }) => !word || !translation)) {
    errors.push({ name: 'words' });
  }
  if (visual && !isVisualFilled(visual)) {
    errors.push({ name: 'visual' });
  }
  if (images.some(({ url, alt }) => !url.startsWith('https://') || !URL.canParse(url) || !alt)) {
    errors.push({ name: 'images' });
  }
  if (chessPosition && !isFenCorrect(chessPosition)) {
    errors.push({ name: 'fen' });
  }
  if (test) {
    errors.push(...findTestErrors(test));
  }
  if (assignments.some((item) => item.title.length < 2 || !item.description)) {
    errors.push({ name: 'homework' });
  }
  if (
    assignments.some(({ maxScore }) => !Number.isInteger(maxScore) || !isBetween(maxScore, 1, 100))
  ) {
    errors.push({ name: 'maxScore' });
  }
  return errors;
}

// Пустым может быть только перевод: он нужен не в каждом курсе. Истории (reading) может не быть совсем
function isVisualFilled({ bubble, lead, note, rule, examples, reading }) {
  return (
    [bubble, lead, note].every(Boolean) &&
    rule.every(({ left, right }) => left && right) &&
    examples.every(({ text, picture }) => text && picture) &&
    (!reading || (Boolean(reading.title) && reading.lines.every(({ text }) => text)))
  );
}

function findTestErrors({ timeLimit, questions }) {
  const errors = [];

  if (questions.length < 5) {
    errors.push({ name: 'fewQuestions', count: questions.length });
  }
  if (!isBetween(timeLimit, 60, 7200)) {
    errors.push({ name: 'minutes' });
  }
  questions.forEach(({ text, options }, i) => {
    if (!text || options.some((option) => !option)) {
      errors.push({ name: 'question', n: i + 1 });
    } else if (new Set(options).size < options.length) {
      errors.push({ name: 'options', n: i + 1 });
    }
  });
  return errors;
}

// Черновик хранится в браузере, пока урок не сохранён на сервере: он переживёт уход со страницы,
// закрытую вкладку и ошибку сервера. В ключе есть id человека, чужой черновик никто не увидит

function getKey(userId, lessonId) {
  return `klevio-lesson:${userId}:${lessonId}`;
}

export function readLessonDraft(userId, lessonId) {
  try {
    return JSON.parse(localStorage.getItem(getKey(userId, lessonId)));
  } catch {
    return null;
  }
}

// draft: null — удалить. false: браузер не дал сохранить (хранилище запрещено или заполнено)
export function writeLessonDraft(userId, lessonId, draft) {
  try {
    if (draft) {
      localStorage.setItem(getKey(userId, lessonId), JSON.stringify(draft));
    } else {
      localStorage.removeItem(getKey(userId, lessonId));
    }
    return true;
  } catch {
    return false;
  }
}
