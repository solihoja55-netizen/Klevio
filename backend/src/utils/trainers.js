// Тренажёры раздела «Развитие мышления».
// better: lower — чем меньше, тем лучше (секунды, ходы), higher — чем больше, тем лучше.
// min и max: результаты за этими границами невозможны, сервер их не принимает.
// pass: с какого результата игра считается пройденной и даёт алмазы.
// minTime: за сколько миллисекунд игру точно не пройти, время считает сервер.
// isTimed: результат и есть время игры, поэтому он не может быть меньше времени на сервере
export const TRAINERS = {
  knights: { better: 'higher', min: 0, max: 10, pass: 5, minTime: 20000 }, // верных из 10 задач
  pairs: { better: 'lower', min: 8, max: 200, pass: 200, minTime: 8000 }, // ходов, чтобы открыть 8 пар
  sequence: { better: 'higher', min: 1, max: 12, pass: 3, minTime: 3000 }, // картинок по порядку
  schulte: { better: 'lower', min: 8000, max: 600000, pass: 600000, minTime: 8000, isTimed: true }, // миллисекунд
  stroop: { better: 'lower', min: 6000, max: 600000, pass: 600000, minTime: 6000, isTimed: true }, // миллисекунд на 20 слов
  magic: { better: 'lower', min: 5000, max: 1800000, pass: 1800000, minTime: 5000, isTimed: true }, // миллисекунд до решения
  facts: { better: 'higher', min: 0, max: 8, pass: 4, minTime: 8000 }, // верных из 8
  analogies: { better: 'higher', min: 0, max: 1060, pass: 500, minTime: 8000 }, // верные × 100 + оставшиеся секунды
  reading: { better: 'higher', min: 30, max: 1000, pass: 30, minTime: 10000 }, // слов в минуту, если понял текст
  series: { better: 'higher', min: 0, max: 10, pass: 5, minTime: 8000 }, // верных из 10
  cube: { better: 'higher', min: 0, max: 10, pass: 5, minTime: 8000 }, // верных из 10
};

export const TRAINER_KEYS = Object.keys(TRAINERS);

// Награды и дневные лимиты на каждый тренажёр
export const PLAY_REWARD = 2;
export const RECORD_REWARD = 5;
export const PLAYS_PER_DAY = 3;
export const RECORDS_PER_DAY = 3;

// Сколько можно играть одну игру. Потом её результат не принимаем
export const SESSION_MS = 30 * 60 * 1000;

export function isPossible(key, score) {
  const { min, max } = TRAINERS[key];
  return score >= min && score <= max;
}

export function isBetter(key, score, best) {
  if (best == null) {
    return true;
  }
  return TRAINERS[key].better === 'lower' ? score < best : score > best;
}

export function isPassed(key, score) {
  const { better, pass } = TRAINERS[key];
  return better === 'lower' ? score <= pass : score >= pass;
}
