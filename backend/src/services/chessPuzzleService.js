import { CHESS_PACK, CHESS_PACK_REWARD, CHESS_PACKS_PER_DAY, CHESS_RANGES } from '../config/chess.js';
import { ChessAttempt } from '../models/ChessAttempt.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { ChessPuzzle } from '../models/ChessPuzzle.js';
import { AppError } from '../utils/AppError.js';
import { fromUci, playMoves, toUci, tryMove } from '../utils/chessMoves.js';
import { getNextRating } from '../utils/chessRating.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { giveRewards } from './achievementService.js';
import { ensureProfile, startDay } from './chessProfileService.js';
import { changeDiamonds } from './diamondService.js';
import { addStudyDay } from './streakService.js';

// Новая задача рядом с рейтингом ученика. Решённые и проваленные второй раз не даём
async function pickPuzzle(userId, rating, session) {
  const tried = await ChessAttempt.distinct('puzzleId', { userId }).session(session ?? null);
  for (const range of CHESS_RANGES) {
    const [found] = await ChessPuzzle.aggregate([
      { $match: { rating: { $gte: rating - range, $lte: rating + range }, _id: { $nin: tried } } },
      { $sample: { size: 1 } },
    ]).session(session ?? null);
    if (found) {
      return found;
    }
  }
  return null; // базу ещё не загрузили, или ученик решил всё
}

// Что видит ученик. Решение, темы и рейтинг задачи остаются на сервере до конца.
// puzzle: null — новых задач нет
function toResponse(profile, puzzle) {
  const packs = Math.floor(profile.solvedToday / CHESS_PACK);
  return {
    rating: profile.rating,
    pack: {
      done: profile.solvedToday % CHESS_PACK,
      size: CHESS_PACK,
      reward: packs < CHESS_PACKS_PER_DAY ? CHESS_PACK_REWARD : 0,
    },
    puzzle: puzzle && {
      _id: puzzle._id,
      played: profile.played,
      fen: playMoves(puzzle.moves.slice(0, profile.played), puzzle.fen).fen(),
      lastMove: fromUci(puzzle.moves[profile.played - 1]), // ход соперника
    },
  };
}

// Текущая задача, а если её нет — новая. Обновление страницы задачу не меняет:
// перебирать их в поисках лёгкой нельзя
export async function openPuzzle(userId) {
  const profile = await ensureProfile(userId);
  startDay(profile, new Date());
  let puzzle = profile.puzzleId && (await ChessPuzzle.findById(profile.puzzleId));
  if (!puzzle) {
    const picked = await pickPuzzle(userId, profile.rating);
    if (!picked) {
      return toResponse(profile, null);
    }
    // Вторая вкладка могла выбрать свою задачу: тогда обе покажут её
    await ChessProfile.updateOne(
      { _id: profile._id, puzzleId: profile.puzzleId },
      { puzzleId: picked._id, played: 1 },
    );
    const { puzzleId, played } = await ChessProfile.findById(profile._id);
    profile.set({ puzzleId, played });
    puzzle = await ChessPuzzle.findById(puzzleId);
  }
  return toResponse(profile, puzzle);
}

// Каждые 5 решённых задач: день серии и алмазы. Возвращает, сколько алмазов начислено
async function payPack({ userId, solvedToday, day }, now, session) {
  if (solvedToday % CHESS_PACK !== 0) {
    return 0;
  }
  await addStudyDay(userId, now, session);
  const pack = solvedToday / CHESS_PACK;
  if (pack > CHESS_PACKS_PER_DAY) {
    return 0;
  }
  await changeDiamonds(
    { userId, amount: CHESS_PACK_REWARD, reason: 'chess', key: `chess:${userId}:${day}:${pack}` },
    session,
  );
  return CHESS_PACK_REWARD;
}

// Задача закончена: новый рейтинг, запись о попытке, награда и следующая задача
async function finishPuzzle(profile, puzzle, isSolved, session) {
  const now = new Date();
  const { userId, rating: before, tried, played } = profile;
  const rating = getNextRating({ rating: before, taskRating: puzzle.rating, isSolved, tried });
  startDay(profile, now);
  profile.set({
    rating,
    best: Math.max(profile.best, rating),
    tried: tried + 1,
    solved: profile.solved + Number(isSolved),
    solvedToday: profile.solvedToday + Number(isSolved),
  });
  await ChessAttempt.create([{ userId, puzzleId: puzzle._id, isSolved, rating, at: now }], { session });
  const diamonds = isSolved ? await payPack(profile, now, session) : 0;

  const next = await pickPuzzle(userId, rating, session);
  profile.set({ puzzleId: next?._id ?? null, played: 1 });
  return {
    status: isSolved ? 'solved' : 'wrong',
    // Ошибся: показываем, как было правильно, с этого места
    solution: isSolved ? [] : puzzle.moves.slice(played).map(fromUci),
    themes: puzzle.themes,
    taskRating: puzzle.rating,
    change: rating - before,
    diamonds,
    next: toResponse(profile, next),
  };
}

function changed() {
  return new AppError(409, 'CHESS_PUZZLE_CHANGED', 'Задача уже сменилась, обновите страницу');
}

// Один ход ученика. Верный ход не последний — сервер сразу отвечает за соперника.
// Две отправки сразу меняют одну запись: база пропустит одну, а вторая повторит транзакцию
// и получит тот же ответ из last
async function saveMove(userId, { puzzleId, played, ...move }) {
  return runInTransaction(async (session) => {
    const profile = await ChessProfile.findOne({ userId }).session(session);
    if (profile?.last?.puzzleId === puzzleId && profile.last.played === played) {
      return { result: profile.last.result, isRepeat: true };
    }
    if (!profile || profile.puzzleId !== puzzleId || profile.played !== played) {
      throw changed();
    }
    const puzzle = await ChessPuzzle.findById(puzzleId).session(session);
    if (!puzzle) {
      throw changed();
    }

    const chess = playMoves(puzzle.moves.slice(0, played), puzzle.fen);
    const made = tryMove(chess, move);
    if (!made) {
      return { result: { status: 'illegal' } }; // так ходить нельзя: это не ошибка в решении
    }
    // Матов может быть несколько, подходит любой. В остальном решение одно
    const isMate = chess.isCheckmate();
    const isRight = isMate || toUci(made) === puzzle.moves[played];

    let result;
    if (isRight && !isMate && played + 1 < puzzle.moves.length) {
      const reply = puzzle.moves[played + 1];
      profile.played = played + 2;
      result = { status: 'right', reply: fromUci(reply), played: profile.played };
    } else {
      result = await finishPuzzle(profile, puzzle, isRight, session);
    }
    profile.last = { puzzleId, played, result };
    await profile.save({ session });
    return { result };
  });
}

export async function answerPuzzle(userId, body) {
  const { result, isRepeat } = await saveMove(userId, body);
  if (result.status === 'solved' && !isRepeat) {
    await giveRewards(userId, 'chessPuzzle');
  }
  return result;
}
