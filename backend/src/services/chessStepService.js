import { CHESS_STEP_MISTAKES } from '../config/chess.js';
import { ChessStepSession } from '../models/ChessStepSession.js';
import { AppError } from '../utils/AppError.js';
import { fromUci, toUci, tryMove } from '../utils/chessMoves.js';
import { getStepBoard, isQuizAnswer, isStepMove } from '../utils/chessSteps.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { isControlLesson } from './studyService.js';

function hasSteps(lesson) {
  return Boolean(lesson.steps?.length);
}

function checkSteps(lesson) {
  if (!hasSteps(lesson)) {
    throw new AppError(404, 'CHESS_STEPS_NOT_FOUND', 'В этом уроке нет заданий на доске');
  }
}

// Урок могли изменить, пока ученик его проходил: тогда на этом месте уже другой шаг,
// и начинаем сначала. Тест, если он был открыт, открытым и останется (isDone)
function fitToLesson(session, { steps }) {
  const fen = steps[session.step]?.fen ?? null;
  if (session.step > steps.length || session.fen !== fen) {
    session.set({ step: 0, fen: steps[0].fen, moves: [], mistakes: 0, last: null });
  }
}

function goNext(session, { steps }) {
  session.step += 1;
  session.isDone ||= session.step >= steps.length;
  session.set({ fen: steps[session.step]?.fen ?? null, moves: [], mistakes: 0 });
}

// Верные ходы и ответы здесь не отправляем. В контрольной подсказки нет
function showStep(step, moves, isControl) {
  const { kind = 'play', fen, text, task, marks = [] } = step;
  const hint = isControl ? null : step.hint;
  if (kind === 'watch') {
    return { kind, fen, text, marks, moves: (step.moves ?? []).map(fromUci), show: step.show ?? null };
  }
  if (kind === 'quiz') {
    return { kind, fen, text, hint, marks, options: step.options ?? null, played: 0 };
  }
  return {
    kind,
    fen: getStepBoard(step, moves).fen(),
    text: task,
    hint,
    marks,
    played: moves.length,
    lastMove: moves.length > 0 ? fromUci(moves.at(-1)) : null,
  };
}

// Что видит ученик. Верные ходы и объяснение остаются на сервере. step: null — все шаги решены
function toResponse(session, lesson) {
  const { steps } = lesson;
  const step = steps[session.step];
  const { moves } = session;
  return {
    number: session.step,
    total: steps.length,
    isDone: session.isDone,
    step: step ? showStep(step, moves, isControlLesson(lesson)) : null,
  };
}

// Для страницы урока: есть ли шаги и решены ли они. null — шагов нет
export async function getStepSummary(userId, lesson) {
  if (!hasSteps(lesson)) {
    return null;
  }
  const isDone = await ChessStepSession.exists({ userId, lessonId: lesson._id, isDone: true });
  return { total: lesson.steps.length, isDone: Boolean(isDone) };
}

// Тест урока шахмат открывается после шагов на доске. Пройденный урок пересдают без них
export async function checkStepsDone(userId, lesson, isCompleted) {
  const summary = isCompleted ? null : await getStepSummary(userId, lesson);
  if (summary && !summary.isDone) {
    throw new AppError(409, 'CHESS_STEPS_FIRST', 'Сначала решите задания на доске');
  }
}

// Открывает шаги с того места, где ученик остановился. isRestart — решить всё ещё раз
export async function openSteps(userId, lesson, isRestart) {
  checkSteps(lesson);
  const key = { userId, lessonId: lesson._id };
  let session = await ChessStepSession.findOne(key);
  if (!session) {
    try {
      session = await ChessStepSession.create({ ...key, fen: lesson.steps[0].fen });
    } catch (error) {
      if (!isDuplicateKey(error, 'userId')) {
        throw error;
      }
      session = await ChessStepSession.findOne(key); // вторая вкладка успела первой
    }
  }
  // Заново — только когда решено всё: случайный второй запрос не сбросит начатое
  if (isRestart && session.step >= lesson.steps.length) {
    session = await ChessStepSession.findOneAndUpdate(
      { ...key, step: session.step },
      { step: 0, fen: lesson.steps[0].fen, moves: [], mistakes: 0, last: null },
      { returnDocument: 'after' },
    ) ?? (await ChessStepSession.findOne(key));
  }
  fitToLesson(session, lesson);
  return toResponse(session, lesson);
}

// Меняет шаг ученика. work(session, step) возвращает ответ сайту.
// Две отправки сразу меняют одну запись: вторая повторит транзакцию и получит ответ из last
function changeStep(userId, lesson, { number, played }, work) {
  checkSteps(lesson);
  return runInTransaction(async (dbSession) => {
    const session = await ChessStepSession.findOne({ userId, lessonId: lesson._id }).session(dbSession);
    if (session) {
      fitToLesson(session, lesson);
    }
    if (session?.last?.step === number && session.last.played === played) {
      return session.last.result;
    }
    const step = lesson.steps[number];
    if (!session || !step || session.step !== number || session.moves.length !== played) {
      throw changed();
    }
    const result = work(session, step);
    if (['right', 'solved'].includes(result.status)) {
      session.last = { step: number, played, result };
    }
    await session.save({ session: dbSession });
    return result;
  });
}

function changed() {
  return new AppError(409, 'CHESS_STEP_CHANGED', 'Задание уже сменилось, обновите страницу');
}

// Ошибка ничего не отнимает, можно пробовать ещё.
// Не получается несколько раз подряд — показываем верный ответ
function countMistake(session, status, answer) {
  session.mistakes += 1;
  return { status, answer: session.mistakes >= CHESS_STEP_MISTAKES ? answer : null };
}

function solve(session, step, lesson) {
  goNext(session, lesson);
  return { status: 'solved', explanation: step.explanation ?? null, next: toResponse(session, lesson) };
}

// Один ход ученика
export async function moveStep(userId, lesson, { step: number, played, ...move }) {
  return changeStep(userId, lesson, { number, played }, (session, step) => {
    if (step.kind) {
      throw changed(); // здесь не ходят, а отвечают
    }
    const turn = played / 2;
    const { moves, reply } = step.line[turn];
    const chess = getStepBoard(step, session.moves);
    const made = tryMove(chess, move);
    if (!made) {
      return countMistake(session, 'illegal', fromUci(moves[0]));
    }
    const uci = toUci(made);
    if (!isStepMove(step, turn, uci, chess)) {
      return countMistake(session, 'wrong', fromUci(moves[0]));
    }
    if (reply && turn < step.line.length - 1) {
      session.moves.push(uci, reply);
      session.mistakes = 0;
      return { status: 'right', reply: fromUci(reply), played: session.moves.length };
    }
    return solve(session, step, lesson);
  });
}

// «Дальше» в шаге «Смотри» или ответ в «Проверь себя»: option — номер варианта, square — поле
export async function answerStep(userId, lesson, { step: number, option, square }) {
  return changeStep(userId, lesson, { number, played: 0 }, (session, step) => {
    if (!step.kind) {
      throw changed(); // здесь нужно сходить
    }
    if (step.kind === 'quiz' && !isQuizAnswer(step, { option, square })) {
      const { correct = null, squares = [] } = step;
      return countMistake(session, 'wrong', { option: correct, squares });
    }
    return solve(session, step, lesson);
  });
}
