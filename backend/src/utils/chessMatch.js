import {
  MATCH_AWAY_MS,
  MATCH_AWAY_SLOW_MS,
  MATCH_FREE_MS,
  MATCH_KEEP_MS,
  MATCH_TIMES,
} from '../config/chess.js';
import { getBoardResult, playMoves, toUci, tryMove } from './chessMoves.js';

// Правила партии двух учеников. Здесь нет базы: функции меняют только переданную партию.
// match — запись ChessMatch, color — кто действует, now — время сервера

export function otherSide(color) {
  return color === 'w' ? 'b' : 'w';
}

export function getTurn(match) {
  return match.moves.length % 2 === 0 ? 'w' : 'b';
}

// Часы идут после первых двух ходов: до этого соперник мог ещё не увидеть, что партия началась
export function isClockOn(match) {
  return match.status === 'active' && Boolean(MATCH_TIMES[match.time]) && match.moves.length > 1;
}

// Сколько осталось у каждого прямо сейчас. Партия без часов — null
export function readClocks(match, now) {
  if (!MATCH_TIMES[match.time]) {
    return null;
  }
  const clocks = { w: match.clocks.w, b: match.clocks.b };
  if (isClockOn(match)) {
    const turn = getTurn(match);
    const spent = Math.max(0, now - match.turnAt - MATCH_FREE_MS);
    clocks[turn] = Math.max(0, clocks[turn] - spent);
  }
  return clocks;
}

export function startMatch(match, players, now) {
  const start = MATCH_TIMES[match.time]?.start ?? null;
  match.set({
    status: 'active',
    players,
    turnAt: now,
    clocks: { w: start, b: start },
    seenAt: { w: now, b: now },
    deleteAt: new Date(now.getTime() + MATCH_KEEP_MS),
  });
}

function finish(match, result, now) {
  match.set({
    clocks: readClocks(match, now) ?? { w: null, b: null },
    status: 'finished',
    result,
    drawBy: null,
    finishedAt: now,
    deleteAt: new Date(now.getTime() + MATCH_KEEP_MS),
  });
}

// Одним королём мат не поставить
function hasOnlyKing(match, color) {
  const pieces = playMoves(match.moves).board().flat();
  return pieces.filter((piece) => piece?.color === color).length === 1;
}

export function isTimeUp(match, now) {
  return isClockOn(match) && readClocks(match, now)[getTurn(match)] === 0;
}

// У того, кто должен ходить, вышло время. Если у соперника один король, это ничья
export function stopOnTime(match, now) {
  const loser = getTurn(match);
  const isDraw = hasOnlyKing(match, otherSide(loser));
  finish(match, isDraw ? { reason: 'fewPieces', loser: null } : { reason: 'time', loser }, now);
}

// Через сколько миллисекунд можно забрать победу, если соперник так и не появится.
// null — ждать нечего: ход свой или партия закончена
export function getClaimWait(match, color, now) {
  const rival = otherSide(color);
  if (match.status !== 'active' || getTurn(match) !== rival) {
    return null;
  }
  if (!MATCH_TIMES[match.time]) {
    return Math.max(0, match.turnAt.getTime() + MATCH_AWAY_SLOW_MS - now);
  }
  // Часы идут: того, кто думает у доски, накажут они сами. Здесь ловим только тех, кто ушёл
  const from = isClockOn(match) ? Math.max(match.turnAt, match.seenAt[rival]) : match.turnAt.getTime();
  return Math.max(0, from + MATCH_AWAY_MS - now);
}

// Ход. Возвращает false, если по правилам так пойти нельзя
export function makeMove(match, color, move, now) {
  const chess = playMoves(match.moves);
  const made = tryMove(chess, move);
  if (!made) {
    return false;
  }
  const clocks = readClocks(match, now);
  if (clocks && isClockOn(match)) {
    clocks[color] += MATCH_TIMES[match.time].bonus;
  }
  match.moves.push(toUci(made));
  match.set({ clocks: clocks ?? { w: null, b: null }, turnAt: now });
  match.deleteAt = new Date(now.getTime() + MATCH_KEEP_MS);
  // Соперник предлагал ничью, а ему ответили ходом: это отказ
  if (match.drawBy !== color) {
    match.drawBy = null;
  }
  const result = getBoardResult(chess);
  if (result) {
    finish(match, result, now);
  }
  return true;
}

// Одно предложение за свой ход, чтобы кнопкой нельзя было надоедать. Самое раннее — после первых двух ходов
export function canOfferDraw(match, color) {
  const offeredAt = match.drawMoves[color];
  return (
    match.status === 'active' &&
    !match.drawBy &&
    match.moves.length > 1 &&
    (offeredAt === null || match.moves.length - offeredAt > 1)
  );
}

// Кнопки партии. Если действие уже не подходит (например, соперник успел сходить), ничего не меняем:
// ученик просто увидит, как обстоят дела сейчас
const ACTIONS = {
  resign(match, color, now) {
    finish(match, { reason: 'resign', loser: color }, now);
  },
  offerDraw(match, color) {
    if (canOfferDraw(match, color)) {
      match.drawBy = color;
      match.drawMoves[color] = match.moves.length;
    }
  },
  acceptDraw(match, color, now) {
    if (match.drawBy === otherSide(color)) {
      finish(match, { reason: 'agreement', loser: null }, now);
    }
  },
  declineDraw(match, color) {
    if (match.drawBy === otherSide(color)) {
      match.drawBy = null;
    }
  },
  claim(match, color, now) {
    if (getClaimWait(match, color, now) === 0) {
      finish(match, { reason: 'left', loser: otherSide(color) }, now);
    }
  },
};

export const MATCH_ACTIONS = Object.keys(ACTIONS);

export function act(match, color, action, now) {
  if (match.status === 'active') {
    ACTIONS[action](match, color, now);
  }
}
