import { randomBytes, randomInt } from 'node:crypto';
import mongoose from 'mongoose';
import {
  MATCH_INVITE_MS,
  MATCH_KEEP_INVITE_MS,
  MATCH_MAX_ACTIVE,
  MATCH_MAX_INVITES,
  MATCH_REMATCH_MS,
} from '../config/chess.js';
import { ChessGame } from '../models/ChessGame.js';
import { ChessMatch } from '../models/ChessMatch.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { act, getTurn, isTimeUp, makeMove, otherSide, startMatch, stopOnTime } from '../utils/chessMatch.js';
import { toUci } from '../utils/chessMoves.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { deleteOldGames } from './chessGameService.js';
import { showInvite, showMatch, showMatchRow, showSame } from './chessMatchView.js';
import { ensureProfile } from './chessProfileService.js';

const SEEN_EVERY_MS = 10 * 1000; // чаще отметку «у доски» не пишем, чтобы не нагружать базу

// Код нельзя угадать: 72 случайных бита
function createCode() {
  return randomBytes(9).toString('base64url');
}

function getColor(match, userId) {
  return ['w', 'b'].find((side) => match.players[side]?.equals(userId)) ?? null;
}

// Партии, где ученик играет
function ofPlayer(userId) {
  return { $or: [{ 'players.w': userId }, { 'players.b': userId }] };
}

async function findMatch(code) {
  const match = await ChessMatch.findOne({ code });
  if (!match) {
    throw new AppError(404, 'MATCH_NOT_FOUND', 'Такой партии нет: её отменили или она удалена');
  }
  if (match.status === 'waiting' && match.inviteUntil <= new Date()) {
    throw new AppError(410, 'MATCH_EXPIRED', 'Приглашение больше не действует');
  }
  return match;
}

// Своя партия. Чужую не показываем, даже если известна ссылка
async function findOwnMatch(userId, code) {
  const match = await findMatch(code);
  const color = getColor(match, userId);
  if (!color) {
    throw new AppError(403, 'MATCH_TAKEN', 'Эту партию уже играют другие ученики');
  }
  return { match, color };
}

// ——— Итог ———

// Законченную партию кладём в историю обоих и считаем отдельную статистику «с людьми».
// Алмазов, рейтинга, серии и достижений здесь нет нарочно: иначе их можно было бы
// накрутить, играя с самим собой со второго аккаунта
async function saveResult(match, session) {
  const { code, players, moves, result, finishedAt } = match;
  if (moves.length === 0) {
    return; // никто не сходил: записывать нечего
  }
  for (const color of ['w', 'b']) {
    const userId = players[color];
    let outcome = 'draw';
    if (result.loser) {
      outcome = result.loser === color ? 'loss' : 'win';
    }
    await ChessGame.create(
      [
        {
          userId,
          gameId: code,
          opponentId: players[otherSide(color)],
          color,
          moves,
          outcome,
          reason: result.reason,
          at: finishedAt,
        },
      ],
      { session },
    );
    await ChessProfile.updateOne(
      { userId },
      { $inc: { friendGames: 1, friendWins: outcome === 'win' ? 1 : 0 } },
      { session },
    );
    await deleteOldGames(userId, session);
  }
}

// Меняет свою партию: work(match, color, now). Всё в одной транзакции, поэтому если оба нажали
// одновременно, второй запрос выполнится заново уже по новой позиции.
// Часы проверяем первыми: когда время вышло, действие уже не засчитывается
async function changeMatch(userId, code, work) {
  const { match, color } = await runInTransaction(async (session) => {
    const found = await findOwnMatch(userId, code);
    const now = new Date();
    const wasActive = found.match.status === 'active';
    if (isTimeUp(found.match, now)) {
      stopOnTime(found.match, now);
    } else {
      await work(found.match, found.color, now, session);
    }
    if (found.match.isModified()) {
      found.match.version += 1;
      await found.match.save({ session });
    }
    if (wasActive && found.match.status === 'finished') {
      await saveResult(found.match, session);
    }
    return found;
  });
  return showMatch(match, color);
}

function nothing() {}

// ——— Приглашение ———

// Отметка в профиле нужна для очереди: два запроса сразу не обойдут лимит,
// второй дождётся первого и посчитает заново
async function checkActive(userId, session) {
  await ChessProfile.updateOne({ userId }, { matchAt: new Date() }, { session });
  const count = await ChessMatch.countDocuments({ status: 'active', ...ofPlayer(userId) }).session(session);
  if (count >= MATCH_MAX_ACTIVE) {
    throw new AppError(409, 'MATCH_TOO_MANY', 'У одного из игроков слишком много начатых партий');
  }
}

export async function createMatch(userId, { side, time }) {
  await ensureProfile(userId);
  const match = await runInTransaction(async (session) => {
    await checkActive(userId, session);
    const now = new Date();
    const count = await ChessMatch.countDocuments({
      creatorId: userId,
      status: 'waiting',
      inviteUntil: mongoose.trusted({ $gt: now }),
    }).session(session);
    if (count >= MATCH_MAX_INVITES) {
      throw new AppError(409, 'MATCH_INVITE_LIMIT', 'Слишком много открытых приглашений');
    }
    const [created] = await ChessMatch.create(
      [
        {
          code: createCode(),
          creatorId: userId,
          side,
          time,
          inviteUntil: new Date(now.getTime() + MATCH_INVITE_MS),
          deleteAt: new Date(now.getTime() + MATCH_KEEP_INVITE_MS),
        },
      ],
      { session },
    );
    return created;
  });
  return showInvite(match, userId);
}

// Принять может только один: второй запрос увидит партию уже начатой
export async function acceptMatch(userId, code) {
  await ensureProfile(userId);
  const { match, color } = await runInTransaction(async (session) => {
    const found = await findMatch(code);
    const mine = getColor(found, userId);
    if (mine) {
      return { match: found, color: mine }; // повторное нажатие
    }
    if (found.status !== 'waiting') {
      throw new AppError(403, 'MATCH_TAKEN', 'Эту партию уже играют другие ученики');
    }
    const { creatorId } = found;
    if (creatorId.equals(userId)) {
      throw new AppError(409, 'MATCH_OWN_INVITE', 'Это ваше приглашение, его должен принять друг');
    }
    if (!(await User.exists({ _id: creatorId }).session(session))) {
      throw new AppError(404, 'MATCH_NOT_FOUND', 'Такой партии нет: её отменили или она удалена');
    }
    await checkActive(creatorId, session);
    await checkActive(userId, session);

    const side = found.side === 'random' ? ['w', 'b'][randomInt(2)] : found.side;
    const players = side === 'w' ? { w: creatorId, b: userId } : { w: userId, b: creatorId };
    startMatch(found, players, new Date());
    found.version += 1;
    await found.save({ session });
    return { match: found, color: otherSide(side) };
  });
  return showMatch(match, color);
}

// Отменить можно только своё приглашение, которое ещё не приняли
export async function cancelInvite(userId, code) {
  const { deletedCount } = await ChessMatch.deleteOne({ code, creatorId: userId, status: 'waiting' });
  if (deletedCount === 0) {
    throw new AppError(404, 'MATCH_NOT_FOUND', 'Такой партии нет: её отменили или она удалена');
  }
}

// ——— Партия ———

// Страница спрашивает это раз в 1–2 секунды. version — что у неё уже есть:
// если ничего не изменилось, отвечаем парой чисел и лишний раз в базу не ходим
export async function readMatch(userId, code, version) {
  const match = await findMatch(code);
  if (match.status === 'waiting') {
    return showInvite(match, userId);
  }
  const color = getColor(match, userId);
  if (!color) {
    throw new AppError(403, 'MATCH_TAKEN', 'Эту партию уже играют другие ученики');
  }
  const now = new Date();
  if (match.status === 'active' && now - match.seenAt[color] > SEEN_EVERY_MS) {
    await ChessMatch.updateOne({ _id: match._id }, { [`seenAt.${color}`]: now });
  }
  if (isTimeUp(match, now)) {
    return changeMatch(userId, code, nothing); // время вышло, пока никто не ходил
  }
  return match.version === version ? showSame(match, color, now) : showMatch(match, color);
}

// played — сколько ходов было на доске, когда ученик пошёл
export async function moveInMatch(userId, code, { played, ...move }) {
  return changeMatch(userId, code, (match, color, now) => {
    // Ответ на этот же ход потерялся, и его прислали ещё раз: ход уже на доске
    const isRepeat = match.moves[played] === toUci(move) && (played % 2 === 0 ? 'w' : 'b') === color;
    if (isRepeat) {
      return;
    }
    if (match.status !== 'active' || match.moves.length !== played) {
      throw new AppError(409, 'MATCH_CHANGED', 'Партия уже изменилась, посмотрите на доску');
    }
    if (getTurn(match) !== color) {
      throw new AppError(409, 'MATCH_NOT_YOUR_TURN', 'Сейчас ходит соперник');
    }
    if (!makeMove(match, color, move, now)) {
      throw new AppError(400, 'MATCH_WRONG_MOVE', 'По правилам так пойти нельзя');
    }
  });
}

// Первый зовёт, второй соглашается: создаём новую партию с другими цветами
async function askRematch(match, color, now, session) {
  const isLate = now - match.finishedAt > MATCH_REMATCH_MS;
  if (match.status !== 'finished' || match.nextCode || isLate) {
    return;
  }
  if (match.rematchBy !== otherSide(color)) {
    match.rematchBy = color;
    return;
  }
  const { w, b } = match.players;
  await checkActive(w, session);
  await checkActive(b, session);
  const next = new ChessMatch({
    code: createCode(),
    creatorId: match.players[match.rematchBy],
    side: color, // тот, кто позвал, теперь играет цветом второго
    time: match.time,
    inviteUntil: now,
  });
  startMatch(next, { w: b, b: w }, now);
  await next.save({ session });
  match.nextCode = next.code;
}

export async function actInMatch(userId, code, action) {
  return changeMatch(userId, code, (match, color, now, session) =>
    action === 'rematch' ? askRematch(match, color, now, session) : act(match, color, action, now),
  );
}

// ——— Список на странице «Шахматы» ———

// Свои приглашения, начатые партии и партии, после которых соперник зовёт на реванш
export async function listMatches(userId) {
  const now = new Date();
  const found = await ChessMatch.find({
    $or: [
      { creatorId: userId, status: 'waiting', inviteUntil: mongoose.trusted({ $gt: now }) },
      { status: 'active', ...ofPlayer(userId) },
      ...['w', 'b'].map((side) => ({
        [`players.${side}`]: userId,
        status: 'finished',
        rematchBy: otherSide(side),
        nextCode: null,
        finishedAt: mongoose.trusted({ $gt: new Date(now.getTime() - MATCH_REMATCH_MS) }),
      })),
    ],
  }).sort({ turnAt: -1, _id: -1 });

  const rows = [];
  for (const match of found) {
    if (isTimeUp(match, now)) {
      await changeMatch(userId, match.code, nothing); // оба ушли, а часы шли
    } else {
      rows.push(match);
    }
  }
  return Promise.all(rows.map((match) => showMatchRow(match, getColor(match, userId))));
}
