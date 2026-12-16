import mongoose from 'mongoose';
import { TestAttempt } from '../models/TestAttempt.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { shuffle } from '../utils/shuffle.js';
import { getLessonForStudent } from './progressService.js';
import { getTest } from './testService.js';

// Каким должен быть статус попытки прямо сейчас
function decideStatus(attempt, now) {
  if (attempt.lives <= 0) {
    return 'failed';
  }
  if (attempt.answers.length === attempt.questions.length) {
    return 'passed';
  }
  return attempt.expiresAt <= now ? 'failed' : 'active';
}

// Завершает попытку, если пора: отвечены все вопросы, кончились жизни или время.
// Вызываем при каждом обращении к попытке, поэтому таймер на сервере не нужен
async function settleAttempt(attempt) {
  const now = new Date();
  const status = decideStatus(attempt, now);
  if (attempt.status !== 'active' || status === 'active') {
    return attempt;
  }

  await TestAttempt.updateOne(
    { _id: attempt._id, status: 'active' },
    { status, finishedAt: now < attempt.expiresAt ? now : attempt.expiresAt },
  );
  return TestAttempt.findById(attempt._id);
}

// Что видит ученик. Попытку из базы напрямую не отдаём: в ней есть правильные ответы
function toResponse(attempt) {
  const answers = new Map(attempt.answers.map((answer) => [String(answer.questionId), answer]));

  return {
    ...toSummary(attempt),
    questions: attempt.questions.map((question) => {
      const answer = answers.get(String(question._id));
      return {
        _id: question._id,
        text: question.text,
        options: question.options,
        answer: answer ? { option: answer.option, isCorrect: answer.isCorrect } : null,
      };
    }),
  };
}

function toSummary(attempt) {
  return {
    _id: attempt._id,
    testId: attempt.testId,
    lessonId: attempt.lessonId,
    status: attempt.status,
    lives: attempt.lives,
    mistakes: attempt.mistakes,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    finishedAt: attempt.finishedAt,
    // Часы ученика могут врать, поэтому остаток времени считаем сами
    secondsLeft:
      attempt.status === 'active'
        ? Math.max(0, Math.ceil((attempt.expiresAt - Date.now()) / 1000))
        : 0,
  };
}

// Копия вопроса, в которой варианты стоят в случайном порядке
function copyQuestion({ text, options, correct, explanation }) {
  const mixed = shuffle(options);
  return { text, options: mixed, correct: mixed.indexOf(options[correct]), explanation };
}

// created: true, если попытка новая, false, если продолжаем начатую
export async function startAttempt(userId, testId) {
  const test = await getTest(testId);
  const { lesson } = await getLessonForStudent(userId, test.lessonId);

  // Просроченную попытку settleAttempt закроет, и мы создадим новую
  const existing = await TestAttempt.findOne({ userId, testId, status: 'active' });
  if (existing) {
    const current = await settleAttempt(existing);
    if (current.status === 'active') {
      return { attempt: toResponse(current), created: false };
    }
  }

  const startedAt = new Date();
  try {
    const attempt = await TestAttempt.create({
      userId,
      testId,
      lessonId: lesson._id,
      courseId: lesson.courseId,
      questions: shuffle(test.questions).map(copyQuestion),
      startedAt,
      expiresAt: new Date(startedAt.getTime() + test.timeLimit * 1000),
    });
    return { attempt: toResponse(attempt), created: true };
  } catch (error) {
    // Второй одновременный запрос успел создать попытку. Начинаем сначала и найдём её
    if (isDuplicateKey(error, 'userId')) {
      return startAttempt(userId, testId);
    }
    throw error;
  }
}

// Чужую попытку не отличить от несуществующей
async function findOwnAttempt(userId, attemptId) {
  const attempt = await TestAttempt.findOne({ _id: attemptId, userId });
  if (!attempt) {
    throw new AppError(404, 'ATTEMPT_NOT_FOUND', 'Попытка не найдена');
  }
  return attempt;
}

export async function getAttempt(userId, attemptId) {
  return toResponse(await settleAttempt(await findOwnAttempt(userId, attemptId)));
}

export async function answerQuestion(userId, attemptId, { questionId, option }) {
  const attempt = await findOwnAttempt(userId, attemptId);
  const question = attempt.questions.id(questionId);

  if (!question || option >= question.options.length) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      question
        ? { field: 'option', message: 'Такого варианта нет' }
        : { field: 'questionId', message: 'Такого вопроса нет в этой попытке' },
    ]);
  }

  const isCorrect = option === question.correct;

  // Проверка и запись — одна операция в базе. Если нажали дважды, второй запрос
  // уже не подойдёт под условие $ne и жизнь не снимет
  const updated = await TestAttempt.findOneAndUpdate(
    {
      _id: attemptId,
      status: 'active',
      lives: mongoose.trusted({ $gt: 0 }),
      expiresAt: mongoose.trusted({ $gt: new Date() }),
      'answers.questionId': mongoose.trusted({ $ne: questionId }),
    },
    {
      $push: { answers: { questionId, option, isCorrect } },
      $inc: isCorrect ? {} : { mistakes: 1, lives: -1 },
    },
    { returnDocument: 'after' },
  );

  const current = await settleAttempt(updated ?? (await findOwnAttempt(userId, attemptId)));
  const saved = current.answers.find((answer) => answer.questionId.equals(questionId));

  // Ответ не записан: попытка закончилась раньше
  if (!saved) {
    if (current.finishedAt >= current.expiresAt) {
      throw new AppError(409, 'TIME_IS_UP', 'Время вышло, ответ не засчитан');
    }
    throw new AppError(409, 'ATTEMPT_FINISHED', 'Попытка уже завершена');
  }

  // Правильный вариант не показываем, только верно или нет
  return { questionId, isCorrect: saved.isCorrect, attempt: toSummary(current) };
}
