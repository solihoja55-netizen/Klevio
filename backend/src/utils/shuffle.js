import { randomInt } from 'node:crypto';

// Возвращает новый массив в случайном порядке (алгоритм Фишера — Йетса):
// идём с конца и меняем каждый элемент со случайным из оставшихся
export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
