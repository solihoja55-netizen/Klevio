import mongoose from 'mongoose';
import {
  getPracticeTopics,
  PRACTICE_LEVEL_UP,
  PRACTICE_PACK,
  PRACTICE_REWARD,
  PRACTICE_REWARDS_PER_DAY,
} from '../config/practice.js';
import { Course } from '../models/Course.js';
import { PracticeAnswer } from '../models/PracticeAnswer.js';
import { PracticeSession } from '../models/PracticeSession.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { dayKey } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import {
  isRight,
  isUnreduced,
  makeRandomTask,
  MAX_LEVEL,
  parseAnswer,
  showAnswer,
} from '../utils/practice/index.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { readSolvedTasks } from './achievementCounts.js';
import { giveRewards } from './achievementService.js';
import { changeDiamonds } from './diamondService.js';
import { addStudyDay } from './streakService.js';

const MAX_TRIES = 3;

async function findTopics(lesson) {
  const course = await Course.findById(lesson.courseId).select('title');
  const topics = getPracticeTopics(lesson, course);
  if (topics.length === 0) {
    throw new AppError(404, 'PRACTICE_NOT_AVAILABLE', 'В этом уроке нет дополнительных задач');
  }
  return topics;
}

// Условие задачи. Ответ, решение и название шаблона остаются на сервере
function hideAnswer({ taskId, task }) {
  const { ask, params, about, expr, given, find, unit, format } = task;
  return { _id: taskId, ask, params, about, expr, given, find, unit, format };
}

// Что видит ученик. solved — сколько задач он верно решил сегодня во всех уроках
function toResponse(session, solved) {
  const isPaid = Math.floor(solved / PRACTICE_PACK) < PRACTICE_REWARDS_PER_DAY;
  return {
    task: hideAnswer(session),
    level: session.level,
    maxLevel: MAX_LEVEL,
    pack: { done: solved % PRACTICE_PACK, size: PRACTICE_PACK, reward: isPaid ? PRACTICE_REWARD : 0 },
  };
}

// День по UTC, как у тренажёров: сменой часового пояса лишнюю награду не получить
function countSolved(userId, now, session) {
  return PracticeAnswer.countDocuments({ userId, day: dayKey(now) }).session(session ?? null);
}

function newTask(topics, level, previous) {
  return { taskId: new mongoose.Types.ObjectId(), task: makeRandomTask(topics, level, previous) };
}

// Текущая задача, а если ученик здесь впервые — первая.
// Обновление страницы задачу не меняет: перебирать их в поисках лёгкой нельзя
export async function openPractice(userId, lesson) {
  const topics = await findTopics(lesson);
  const key = { userId, lessonId: lesson._id };
  let session = await PracticeSession.findOne(key);
  if (!session) {
    try {
      session = await PracticeSession.create({ ...key, ...newTask(topics, 1) });
    } catch (error) {
      if (!isDuplicateKey(error, 'userId')) {
        throw error;
      }
      session = await PracticeSession.findOne(key); // вторая вкладка успела первой
    }
  }
  return toResponse(session, await countSolved(userId, new Date()));
}

// Верная задача: запись для заданий дня, а после каждой пачки — алмазы и день серии.
// Возвращает { solved, diamonds }
async function saveSolved(userId, lesson, now, session) {
  const day = dayKey(now);
  const solved = (await countSolved(userId, now, session)) + 1;
  const total = (await readSolvedTasks(userId)) + 1; // для достижений, за всё время
  await User.updateOne({ _id: userId }, { solvedTasks: total }, { session, timestamps: false });
  await PracticeAnswer.create([{ userId, courseId: lesson.courseId, day, number: solved, at: now }], { session });
  if (solved % PRACTICE_PACK !== 0) {
    return { solved, diamonds: 0 };
  }

  await addStudyDay(userId, now, session);
  const pack = solved / PRACTICE_PACK;
  if (pack > PRACTICE_REWARDS_PER_DAY) {
    return { solved, diamonds: 0 };
  }
  await changeDiamonds(
    { userId, amount: PRACTICE_REWARD, reason: 'practice', key: `practice:${userId}:${day}:${pack}` },
    session,
  );
  return { solved, diamonds: PRACTICE_REWARD };
}

function checkTask(found, taskId) {
  if (!found.taskId.equals(taskId)) {
    throw new AppError(409, 'PRACTICE_TASK_CHANGED', 'Задача уже сменилась, обновите страницу');
  }
}

async function saveAnswer({ userId, lesson, topics, taskId, given }) {
  return runInTransaction(async (session) => {
    const found = await PracticeSession.findOne({ userId, lessonId: lesson._id }).session(session);
    if (!found) {
      throw new AppError(409, 'PRACTICE_TASK_CHANGED', 'Задача уже сменилась, обновите страницу');
    }
    const now = new Date();
    if (found.last?.taskId.equals(taskId)) {
      // Второе нажатие: тот же результат, ещё раз не засчитываем
      return { ...found.last.result, next: toResponse(found, await countSolved(userId, now, session)), isRepeat: true };
    }
    checkTask(found, taskId);

    const { task } = found;
    const isCorrect = isRight(task, given);
    if (isCorrect && isUnreduced(task, given)) {
      return { status: 'unreduced' }; // не ошибка: пусть сократит и ответит снова
    }

    const saved = isCorrect ? await saveSolved(userId, lesson, now, session) : null;
    const row = isCorrect ? found.row + 1 : 0;
    const isHarder = isCorrect && row % PRACTICE_LEVEL_UP === 0 && found.level < MAX_LEVEL;
    const level = found.level + (isHarder ? 1 : 0);
    const result = {
      status: isCorrect ? 'right' : 'wrong',
      answer: showAnswer(task),
      unit: task.unit,
      steps: isCorrect ? [] : task.steps,
      isHarder,
      diamonds: saved?.diamonds ?? 0,
    };
    found.set({ row, level, last: { taskId, result }, ...newTask(topics, level, task.template) });
    await found.save({ session });
    const solved = saved?.solved ?? (await countSolved(userId, now, session));
    return { ...result, next: toResponse(found, solved) };
  });
}

// Проверяет ответ и сразу готовит следующую задачу. Ответ, задача и награда сохраняются вместе
export async function answerPractice(userId, lesson, { taskId, answer }) {
  const given = parseAnswer(answer);
  if (!given) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: 'answer', message: 'Введите число, например 12, −3, 0,5 или 3/4', code: 'NOT_A_NUMBER' },
    ]);
  }
  const topics = await findTopics(lesson);

  for (let i = 1; ; i += 1) {
    try {
      const { isRepeat, ...result } = await saveAnswer({ userId, lesson, topics, taskId, given });
      if (result.status === 'right' && !isRepeat) {
        await giveRewards(userId, 'practice'); // могло выполниться задание «решить задачи»
      }
      return result;
    } catch (error) {
      // В ту же секунду решили задачу в другом уроке и заняли номер: считаем заново
      if (!isDuplicateKey(error, 'number') || i === MAX_TRIES) {
        throw error;
      }
    }
  }
}
