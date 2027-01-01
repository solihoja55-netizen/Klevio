import { CHESS_START_RATING, MATCH_FREE_MS, MATCH_REMATCH_MS } from '../config/chess.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { User } from '../models/User.js';
import {
  canOfferDraw,
  getClaimWait,
  getTurn,
  isClockOn,
  otherSide,
  readClocks,
} from '../utils/chessMatch.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

// Что о партии уходит в браузер

const HERE_MS = 75 * 1000; // в фоновой вкладке браузер шлёт запросы раз в минуту

// О сопернике видно только это: ни id, ни почты, ни страны
export async function showPlayer(userId) {
  const [user, profile] = await Promise.all([
    User.findById(userId).select('name hero equipped').populate(EQUIPPED_ITEMS),
    ChessProfile.findOne({ userId }).select('rating'),
  ]);
  return {
    name: user?.name ?? null, // аккаунт удалён
    hero: user?.hero ?? 'book',
    equipped: user?.equipped ?? null,
    rating: profile?.rating ?? CHESS_START_RATING,
  };
}

export async function showInvite(match, userId) {
  const { code, status, side, time, inviteUntil, version, creatorId } = match;
  const isMine = creatorId.equals(userId);
  return {
    code,
    status,
    version,
    side,
    time,
    inviteUntil,
    isMine,
    creator: isMine ? null : await showPlayer(creatorId),
  };
}

// То, что меняется само, без ходов
function showRival(match, color, now) {
  return {
    claimWait: getClaimWait(match, color, now),
    isRivalHere: now - match.seenAt[otherSide(color)] < HERE_MS,
  };
}

// У страницы уже всё есть
export function showSame(match, color, now) {
  return { code: match.code, version: match.version, isSame: true, ...showRival(match, color, now) };
}

// Кнопку показываем тому, кто предложил, и тому, кому предложили, по-разному
function whose(side, color) {
  if (!side) {
    return null;
  }
  return side === color ? 'me' : 'rival';
}

export async function showMatch(match, color) {
  const now = new Date();
  const { code, status, version, time, moves, result, drawBy, rematchBy, nextCode, finishedAt } = match;
  const rival = await showPlayer(match.players[otherSide(color)]);
  return {
    code,
    status,
    version,
    time,
    color,
    rival,
    moves,
    clocks: readClocks(match, now),
    // Через сколько миллисекунд часы того, кто ходит, пойдут. null — стоят
    clockStartsIn: isClockOn(match) ? Math.max(0, MATCH_FREE_MS - (now - match.turnAt)) : null,
    result,
    drawBy: whose(drawBy, color),
    canOfferDraw: canOfferDraw(match, color),
    rematchBy: whose(rematchBy, color),
    canRematch: status === 'finished' && !nextCode && now - finishedAt < MATCH_REMATCH_MS,
    nextCode,
    ...showRival(match, color, now),
  };
}

// Строка в списке партий
export async function showMatchRow(match, color) {
  const { code, status, side, time, inviteUntil } = match;
  if (status === 'waiting') {
    return { code, status, side, time, inviteUntil };
  }
  const { name, hero, equipped } = await showPlayer(match.players[otherSide(color)]);
  return { code, status, time, color, name, hero, equipped, isMyTurn: getTurn(match) === color };
}
