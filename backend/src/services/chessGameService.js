import mongoose from 'mongoose';
import { CHESS_GAMES_KEPT, CHESS_WIN_REWARDS, CHESS_WINS_PER_DAY } from '../config/chess.js';
import { ChessGame } from '../models/ChessGame.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { AppError } from '../utils/AppError.js';
import { getBoardResult, playMoves } from '../utils/chessMoves.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { giveRewards } from './achievementService.js';
import { ensureProfile, startDay } from './chessProfileService.js';
import { changeDiamonds } from './diamondService.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

// Итог считаем сами, по ходам. stopped — кто сдался или не уложился во время: по доске этого не узнать.
// Ходы компьютера делает браузер, поэтому проверить, что они его, нельзя: от накрутки
// защищает дневной лимит наград
function readResult({ moves, color, stopped }) {
  let chess;
  try {
    chess = playMoves(moves);
  } catch {
    throw new AppError(400, 'CHESS_GAME_WRONG', 'В партии есть ход не по правилам');
  }
  const result = getBoardResult(chess) ?? stopped;
  // Сдаться может только ученик
  if (!result || (result.reason === 'resign' && result.loser !== color)) {
    throw new AppError(400, 'CHESS_GAME_WRONG', 'Партия ещё не закончена');
  }
  if (!result.loser) {
    return { reason: result.reason, outcome: 'draw' };
  }
  return { reason: result.reason, outcome: result.loser === color ? 'loss' : 'win' };
}

// Алмазы за мат компьютеру, пока не кончился дневной лимит
async function payWin(profile, { level, outcome, reason }, now, session) {
  startDay(profile, now);
  if (outcome !== 'win' || reason !== 'mate' || profile.paidWinsToday >= CHESS_WINS_PER_DAY) {
    return 0;
  }
  const { userId, day } = profile;
  const amount = CHESS_WIN_REWARDS[level - 1];
  profile.paidWinsToday += 1;
  await changeDiamonds(
    { userId, amount, reason: 'chessWin', key: `chess-win:${userId}:${day}:${profile.paidWinsToday}` },
    session,
  );
  return amount;
}

export async function deleteOldGames(userId, session) {
  const old = await ChessGame.find({ userId })
    .sort({ at: -1, _id: -1 })
    .skip(CHESS_GAMES_KEPT)
    .select('_id')
    .session(session);
  if (old.length > 0) {
    const ids = old.map(({ _id }) => _id);
    await ChessGame.deleteMany({ _id: mongoose.trusted({ $in: ids }) }, { session });
  }
}

// opponent — имя и герой ученика, null — играл с компьютером
function toResponse({ _id, level, opponentId, color, moves, outcome, reason, diamonds, at }) {
  const opponent = opponentId && { name: opponentId.name, hero: opponentId.hero, equipped: opponentId.equipped };
  return { _id, level, opponent, color, moves, outcome, reason, diamonds, at };
}

// Сохраняет законченную партию. Повтор с тем же gameId вернёт уже сохранённую:
// счётчики лежат в одной записи, поэтому из двух запросов сразу пройдёт один
export async function saveGame(userId, { gameId, level, color, moves, stopped }) {
  const result = readResult({ moves, color, stopped });
  await ensureProfile(userId);

  const { game, isRepeat } = await runInTransaction(async (session) => {
    const profile = await ChessProfile.findOne({ userId }).session(session);
    const saved = await ChessGame.findOne({ userId, gameId }).session(session);
    if (saved) {
      return { game: saved, isRepeat: true };
    }
    const now = new Date();
    const diamonds = await payWin(profile, { level, ...result }, now, session);
    profile.games += 1;
    if (result.outcome === 'win') {
      profile.wins += 1;
      profile.bestLevel = Math.max(profile.bestLevel, level);
    }
    await profile.save({ session });
    const [created] = await ChessGame.create(
      [{ userId, gameId, level, color, moves, ...result, diamonds, at: now }],
      { session },
    );
    await deleteOldGames(userId, session);
    return { game: created };
  });

  if (game.outcome === 'win' && !isRepeat) {
    await giveRewards(userId, 'chessGame');
  }
  return toResponse(game);
}

// Новые первыми
export async function listGames(userId) {
  const games = await ChessGame.find({ userId })
    .sort({ at: -1, _id: -1 })
    .limit(CHESS_GAMES_KEPT)
    .populate({ path: 'opponentId', select: 'name hero equipped', populate: EQUIPPED_ITEMS });
  return games.map(toResponse);
}
