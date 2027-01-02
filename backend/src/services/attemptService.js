import mongoose from 'mongoose';
import { Progress } from '../models/Progress.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { shuffle } from '../utils/shuffle.js';
import { getStudentTitle, getTranslation } from '../utils/translations.js';
import { giveRewards } from './achievementService.js';
import { changeDiamonds } from './diamondService.js';
import { checkStepsDone } from './chessStepService.js';
import { getPublicCourse } from './courseService.js';
import { getLessonForStudent, isLessonCompleted } from './progressService.js';
import { isControlLesson, recordStudy } from './studyService.js';
import { getTest } from './testService.js';

// Номер в списке — число ошибок: 0 ошибок 5 алмазов, 1 — 4, 2 — 3
const DIAMONDS_BY_MISTAKES = [5, 4, 3];
const MAX_DIAMONDS = DIAMONDS_BY_MISTAKES[0];
const SQUARE = /^[a-h][1-8]$/; // поле доски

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
  if (attempt.status !== 'active' || decideStatus(attempt, new Date()) === 'active') {
    return attempt;
  }
  return finishAttempt(attempt._id);
}

// Статус, алмазы и отметка урока сохраняются вместе или не сохраняются совсем.
// giveUp: ученик сдаётся, незаконченная попытка считается проваленной
async function finishAttempt(attemptId, options) {
  const attempt = await saveResult(attemptId, options);
  if (attempt.status === 'passed') {
    await giveRewards(attempt.userId, 'test');
  }
  return attempt;
}

async function saveResult(attemptId, { giveUp = false } = {}) {
  return runInTransaction(async (session) => {
    // Читаем заново: пока мы сюда шли, попытку мог завершить другой запрос
    const attempt = await TestAttempt.findById(attemptId).session(session);
    if (attempt.status !== 'active') {
      return attempt;
    }

    const now = new Date();
    let status = decideStatus(attempt, now);
    if (status === 'active') {
      if (!giveUp) {
        return attempt;
      }
      status = 'failed';
    }

    attempt.status = status;
    attempt.finishedAt = now < attempt.expiresAt ? now : attempt.expiresAt;
    if (status === 'passed') {
      attempt.diamonds = DIAMONDS_BY_MISTAKES[attempt.mistakes];
      attempt.diamondsAdded = await rewardAttempt(attempt, session);
      const { modifiedCount } = await Progress.updateOne(
        { userId: attempt.userId, courseId: attempt.courseId },
        { $addToSet: { completedLessons: attempt.lessonId } },
        { session },
      );
      await recordStudy(
        {
          userId: attempt.userId,
          lessonId: attempt.lessonId,
          isNew: modifiedCount > 0,
          attempt,
        },
        session,
      );
    }

    // Если попытку одновременно завершает второй запрос, база найдёт конфликт,
    // и withTransaction повторит всё с начала. Там статус уже не active
    return attempt.save({ session });
  });
}

// Начисляет только разницу с лучшим прошлым результатом. Возвращает, сколько начислено
async function rewardAttempt(attempt, session) {
  const best = await TestAttempt.findOne({
    userId: attempt.userId,
    testId: attempt.testId,
    status: 'passed',
  })
    .sort({ diamonds: -1 })
    .session(session);

  const amount = Math.max(0, attempt.diamonds - (best?.diamonds ?? 0));
  if (amount > 0) {
    await changeDiamonds(
      {
        userId: attempt.userId,
        amount,
        reason: 'test',
        sourceId: attempt._id,
        key: `attempt:${attempt._id}`,
      },
      session,
    );
  }
  return amount;
}

// Что видит ученик. Попытку из базы напрямую не отдаём: в ней есть правильные ответы
function toResponse(attempt, locale) {
  // Правильные ответы и объяснения только после успеха: провалив тест, его пересдают
  const isPassed = attempt.status === 'passed';
  const answers = new Map(attempt.answers.map((answer) => [String(answer.questionId), answer]));

  return {
    ...toSummary(attempt),
    questions: attempt.questions.map((question) => {
      const { isFree = false } = question;
      const answer = answers.get(String(question._id));
      const { text, options, explanation } = question.translations?.get(locale) ?? question;
      return {
        _id: question._id,
        text,
        fen: question.fen,
        isFree,
        options: isFree && !isPassed ? [] : options, // варианты были бы подсказкой
        answer: answer ? toAnswer(answer) : null,
        ...(isPassed && { correct: question.correct, explanation }),
      };
    }),
  };
}

function toAnswer({ option, square, isCorrect }) {
  return { option, square, isCorrect };
}

function toSummary(attempt) {
  return {
    _id: attempt._id,
    testId: attempt.testId,
    lessonId: attempt.lessonId,
    status: attempt.status,
    lives: attempt.lives,
    mistakes: attempt.mistakes,
    maxDiamonds: MAX_DIAMONDS,
    // Сколько получится, если дальше отвечать без ошибок. После трёх ошибок 0
    possibleDiamonds: DIAMONDS_BY_MISTAKES[attempt.mistakes] ?? 0,
    diamonds: attempt.diamonds,
    diamondsAdded: attempt.diamondsAdded,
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

// В контрольной по шахматам поле на доске ищут без подсказок
function isFreeQuestion({ fen, options }, lesson) {
  return Boolean(fen) && isControlLesson(lesson) && options.every((option) => SQUARE.test(option));
}

// Копии вопросов теста в случайном порядке. Варианты тоже перемешаны, на всех языках одинаково
function copyQuestions(test, lesson) {
  const locales = [...(test.translations?.keys() ?? [])].filter((code) => getTranslation(test, code));

  const copies = test.questions.map(({ text, fen, options, correct, explanation }, i) => {
    // Перемешиваем не сами варианты, а их номера: [2, 0, 1]
    const order = shuffle(options.map((option, index) => index));
    const mix = (list) => order.map((index) => list[index]);
    const translations = locales.map((code) => {
      const translated = getTranslation(test, code).questions[i];
      return [
        code,
        {
          text: translated.text,
          options: mix(translated.options),
          explanation: translated.explanation,
        },
      ];
    });
    return {
      text,
      fen,
      isFree: isFreeQuestion({ fen, options }, lesson),
      options: mix(options),
      correct: order.indexOf(correct),
      explanation,
      translations: Object.fromEntries(translations),
    };
  });
  return shuffle(copies);
}

// Страница теста до кнопки «Начать». Вопросов здесь нет, время не идёт.
// activeAttemptId: начатая попытка, которую нужно продолжить
export async function getTestInfo(userId, testId, locale) {
  const test = await getTest(testId);
  const { lesson } = await getLessonForStudent(userId, test.lessonId);

  const [{ _id, title, category }, existing] = await Promise.all([
    getPublicCourse(lesson.courseId, locale),
    TestAttempt.findOne({ userId, testId, status: 'active' }),
  ]);
  const attempt = existing && (await settleAttempt(existing));

  return {
    _id: test._id,
    timeLimit: test.timeLimit,
    questionCount: test.questions.length,
    lesson: { _id: lesson._id, title: getStudentTitle(lesson, locale) },
    course: { _id, title, category },
    activeAttemptId: attempt?.status === 'active' ? attempt._id : null,
  };
}

// created: true, если попытка новая, false, если продолжаем начатую
export async function startAttempt(userId, testId, locale) {
  const test = await getTest(testId);
  const { lesson, progress } = await getLessonForStudent(userId, test.lessonId);

  // Просроченную попытку settleAttempt закроет, и мы создадим новую
  const existing = await TestAttempt.findOne({ userId, testId, status: 'active' });
  if (existing) {
    const current = await settleAttempt(existing);
    if (current.status === 'active') {
      return { attempt: toResponse(current, locale), created: false };
    }
  }

  await checkStepsDone(userId, lesson, isLessonCompleted(progress, lesson._id));
  const startedAt = new Date();
  try {
    const attempt = await TestAttempt.create({
      userId,
      testId,
      lessonId: lesson._id,
      courseId: lesson.courseId,
      questions: copyQuestions(test, lesson),
      startedAt,
      expiresAt: new Date(startedAt.getTime() + test.timeLimit * 1000),
    });
    return { attempt: toResponse(attempt, locale), created: true };
  } catch (error) {
    // Второй одновременный запрос успел создать попытку. Начинаем сначала и найдём её
    if (isDuplicateKey(error, 'userId')) {
      return startAttempt(userId, testId, locale);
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

export async function getAttempt(userId, attemptId, locale) {
  return toResponse(await settleAttempt(await findOwnAttempt(userId, attemptId)), locale);
}

// Сдаться досрочно
export async function giveUpAttempt(userId, attemptId, locale) {
  await findOwnAttempt(userId, attemptId);
  return toResponse(await finishAttempt(attemptId, { giveUp: true }), locale);
}

// История попыток, новые первыми
export async function listMyAttempts(userId, { testId, page, limit }) {
  // Сначала закрываем просроченные, чтобы статусы в списке были верными
  const expired = await TestAttempt.find({
    userId,
    status: 'active',
    expiresAt: mongoose.trusted({ $lte: new Date() }),
  });
  for (const attempt of expired) {
    await settleAttempt(attempt);
  }

  const filter = testId ? { userId, testId } : { userId };
  const [attempts, total] = await Promise.all([
    TestAttempt.find(filter)
      .select('-questions -answers')
      .sort({ startedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    TestAttempt.countDocuments(filter),
  ]);

  return {
    attempts: attempts.map(toSummary),
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function answerQuestion(userId, attemptId, { questionId, ...sent }) {
  const attempt = await findOwnAttempt(userId, attemptId);
  const question = attempt.questions.id(questionId);

  // У isFree присылают поле. Его может не быть среди вариантов: тогда -1, это ошибка
  const option = question?.isFree && sent.square ? question.options.indexOf(sent.square) : sent.option;

  if (!question || option === undefined || option >= question.options.length) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      question
        ? { field: 'option', message: 'Такого варианта нет', code: 'NO_SUCH_OPTION' }
        : { field: 'questionId', message: 'Такого вопроса нет в этой попытке', code: 'WRONG_VALUE' },
    ]);
  }

  const isCorrect = option === question.correct;
  const newAnswer = { questionId, option, isCorrect, ...(question.isFree && { square: sent.square }) };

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
      $push: { answers: newAnswer },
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

  // Правильный вариант не показываем, только верно или нет.
  // option: засчитанный ответ. Он может быть другим, если на вопрос уже ответили раньше
  return { questionId, ...toAnswer(saved), attempt: toSummary(current) };
}
