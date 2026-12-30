import algebra from './algebra.js';
import { getFormat, isRight, isUnreduced, parseAnswer, showAnswer } from './answer.js';
import arithmetic from './arithmetic.js';
import geometry from './geometry.js';
import physics from './physics.js';

// Все шаблоны задач. Предмет → тема → шаблон. Новый шаблон — это функция level → задача:
// {
//   ask: что сделать, ключ словаря practice.ask, params: подстановки в этот текст,
//   about: о чём задача, ключ practice.about, expr: формула,
//   given: [{ name, symbol, value, unit }], find: { name, symbol, unit },
//   format: integer | decimal | fraction | tenths | hundredths (не указан — определим по ответу),
//   answer: число или { num, den }, steps: [[ключ practice.steps, формула], …]
// }
export const PRACTICE_SUBJECTS = { arithmetic, algebra, geometry, physics };
const TOPICS = Object.assign({}, ...Object.values(PRACTICE_SUBJECTS));
export const PRACTICE_TOPICS = Object.keys(TOPICS);
export const MAX_LEVEL = 3;

// 'speed/to-ms', …
export function listTemplates(topics = PRACTICE_TOPICS) {
  return topics.flatMap((topic) => Object.keys(TOPICS[topic] ?? {}).map((name) => `${topic}/${name}`));
}

export function makeTask(template, level) {
  const [topic, name] = template.split('/');
  const task = TOPICS[topic][name](level);
  return {
    template,
    level,
    ask: task.ask,
    params: task.params ?? null,
    about: task.about ?? null,
    expr: task.expr ?? null,
    given: task.given ?? [],
    find: task.find ?? null,
    unit: task.unit ?? task.find?.unit ?? null,
    format: getFormat(task),
    answer: task.answer,
    steps: task.steps.map(([note, expr]) => ({ note, expr })),
  };
}

// Новая задача по одной из тем. previous — прошлый шаблон: два раза подряд он не выпадет
export function makeRandomTask(topics, level, previous) {
  const all = listTemplates(topics);
  const others = all.filter((template) => template !== previous);
  const pool = others.length > 0 ? others : all;
  return makeTask(pool[Math.floor(Math.random() * pool.length)], level);
}

export { isRight, isUnreduced, parseAnswer, showAnswer };
