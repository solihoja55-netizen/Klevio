// Тренажёры раздела «Развитие мышления».
// better: lower — чем меньше, тем лучше (секунды, ходы), higher — чем больше, тем лучше.
// min и max: результаты за этими границами невозможны, сервер их не принимает.
// pass: с какого результата игра считается пройденной и даёт алмазы за игру
export const TRAINERS = {
  knights: { better: 'higher', min: 0, max: 10, pass: 5 }, // верных из 10 задач
  pairs: { better: 'lower', min: 8, max: 200, pass: 200 }, // ходов, чтобы открыть 8 пар
  sequence: { better: 'higher', min: 1, max: 12, pass: 3 }, // картинок по порядку
  schulte: { better: 'lower', min: 8000, max: 600000, pass: 600000 }, // миллисекунд
  stroop: { better: 'lower', min: 6000, max: 600000, pass: 600000 }, // миллисекунд на 20 слов
  magic: { better: 'lower', min: 5000, max: 1800000, pass: 1800000 }, // миллисекунд до решения
  facts: { better: 'higher', min: 0, max: 8, pass: 4 }, // верных из 8
  analogies: { better: 'higher', min: 0, max: 1060, pass: 500 }, // верные × 100 + оставшиеся секунды
  reading: { better: 'higher', min: 30, max: 1000, pass: 30 }, // слов в минуту, если понял текст
  series: { better: 'higher', min: 0, max: 10, pass: 5 }, // верных из 10
  cube: { better: 'higher', min: 0, max: 10, pass: 5 }, // верных из 10
};

export const TRAINER_KEYS = Object.keys(TRAINERS);

// Награды и дневные лимиты на каждый тренажёр
export const PLAY_REWARD = 2;
export const RECORD_REWARD = 5;
export const PLAYS_PER_DAY = 3;
export const RECORDS_PER_DAY = 3;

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
