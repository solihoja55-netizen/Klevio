import { REVIEW_OPTIONS } from '../config/review.js';
import { shuffle } from './shuffle.js';

// Вопрос по слову. entry — слово из урока: { word, translation, picture }.
// pool — все слова курса, из них берём неверные варианты. Сначала идут знакомые ученику:
// иначе верный ответ легко угадать, потому что остальные он видит впервые
export function makeQuestion(entry, pool) {
  const kind = shuffle(['toTranslation', 'toWord'])[0];
  const [asked, wanted] = kind === 'toWord' ? ['translation', 'word'] : ['word', 'translation'];

  // У слова бывает два перевода, а у перевода — два слова. Второй верный ответ
  // не должен попасть в неверные варианты
  const right = new Set(pool.filter((item) => item[asked] === entry[asked]).map((item) => item[wanted]));
  const wrong = [];
  for (const item of pool) {
    const text = item[wanted];
    // Ещё не берём варианты с тем же словом или переводом, что и в вопросе
    const isSame = item.word === entry.word || item.translation === entry.translation;
    if (!isSame && !right.has(text) && !wrong.includes(text)) {
      wrong.push(text);
    }
    if (wrong.length === REVIEW_OPTIONS - 1) {
      break;
    }
  }

  const options = shuffle([entry[wanted], ...wrong]);
  return {
    kind,
    text: entry[asked],
    picture: entry.picture || null,
    options,
    correct: options.indexOf(entry[wanted]),
  };
}
