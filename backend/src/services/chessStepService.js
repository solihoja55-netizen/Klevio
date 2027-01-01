import { CHESS_STEP_MISTAKES } from '../config/chess.js';
import { ChessStepSession } from '../models/ChessStepSession.js';
import { AppError } from '../utils/AppError.js';
import { fromUci, toUci, tryMove } from '../utils/chessMoves.js';
import { getStepBoard, isStepMove } from '../utils/chessSteps.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';

function hasSteps(lesson) {
  return Boolean(lesson.steps?.length);
}

function checkSteps(lesson) {
  if (!hasSteps(lesson)) {
    throw new AppError(404, 'CHESS_STEPS_NOT_FOUND', 'В этом уроке нет заданий на доске');
  }
}

// Урок могли изменить, пока ученик его проходил: тогда начинаем этот шаг заново
function fitToLesson(session, { steps }) {
  if (session.step > steps.length) {
    session.step = steps.length;
  }
  const fen = steps[session.step]?.fen ?? null;
  if (session.fen !== fen) {
    session.set({ fen, moves: [], mistakes: 0 });
  }
}

// Что видит ученик. Верные ходы и объяснение остаются на сервере. step: null — все шаги решены
function toResponse(session, { steps }) {
  const step = steps[session.step];
  const { moves } = session;
  return {
    number: session.step,
    total: steps.length,
    isDone: session.isDone,
    step: step
      ? {
          fen: getStepBoard(step, moves).fen(),
          task: step.task,
          hint: step.hint,
          played: moves.length,
          lastMove: moves.length > 0 ? fromUci(moves.at(-1)) : null,
        }
      : null,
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

// Один ход ученика. Ошибка ничего не отнимает: фигура возвращается, можно пробовать ещё.
// Две отправки сразу меняют одну запись: вторая повторит транзакцию и получит ответ из last
export async function moveStep(userId, lesson, { step: number, played, ...move }) {
  checkSteps(lesson);
  return runInTransaction(async (dbSession) => {
    const session = await ChessStepSession.findOne({ userId, lessonId: lesson._id }).session(dbSession);
    if (session?.last?.step === number && session.last.played === played) {
      return session.last.result;
    }
    if (session) {
      fitToLesson(session, lesson);
    }
    const step = lesson.steps[number];
    if (!session || !step || session.step !== number || session.moves.length !== played) {
      throw new AppError(409, 'CHESS_STEP_CHANGED', 'Задание уже сменилось, обновите страницу');
    }

    const chess = getStepBoard(step, session.moves);
    const made = tryMove(chess, move);
    if (!made) {
      return { status: 'illegal' };
    }
    const uci = toUci(made);
    const turn = played / 2;
    if (!isStepMove(step, turn, uci, chess)) {
      session.mistakes += 1;
      await session.save({ session: dbSession });
      // Не получается несколько раз подряд — показываем, откуда и куда ходить
      const isHard = session.mistakes >= CHESS_STEP_MISTAKES;
      return { status: 'wrong', answer: isHard ? fromUci(step.line[turn].moves[0]) : null };
    }

    const { reply } = step.line[turn];
    let result;
    if (reply && turn < step.line.length - 1) {
      session.moves.push(uci, reply);
      session.mistakes = 0;
      result = { status: 'right', reply: fromUci(reply), played: session.moves.length };
    } else {
      session.step += 1;
      session.isDone ||= session.step >= lesson.steps.length;
      fitToLesson(session, lesson);
      session.set({ moves: [], mistakes: 0 });
      result = { status: 'solved', explanation: step.explanation, next: toResponse(session, lesson) };
    }
    session.last = { step: number, played, result };
    await session.save({ session: dbSession });
    return result;
  });
}
