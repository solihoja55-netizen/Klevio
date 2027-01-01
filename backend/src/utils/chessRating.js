import { CHESS_MIN_RATING, CHESS_NEW_TASKS, CHESS_STEP, CHESS_STEP_NEW } from '../config/chess.js';

// Рейтинг Elo. Задача здесь как соперник со своим рейтингом.

// С какой вероятностью ученик решит задачу: 0,5 при равном рейтинге, 0,91 — если задача на 400 легче
export function getChance(rating, taskRating) {
  return 1 / (1 + 10 ** ((taskRating - rating) / 400));
}

// Новый рейтинг. За трудную задачу прибавляем больше, за ошибку в лёгкой больше отнимаем.
// tried — сколько задач ученик уже решал
export function getNextRating({ rating, taskRating, isSolved, tried }) {
  const step = tried < CHESS_NEW_TASKS ? CHESS_STEP_NEW : CHESS_STEP;
  const next = rating + step * (Number(isSolved) - getChance(rating, taskRating));
  return Math.max(CHESS_MIN_RATING, Math.round(next));
}
