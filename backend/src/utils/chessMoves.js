import { Chess } from 'chess.js';

// Ход одной строкой, как в базе Lichess: e2e4, а с превращением пешки — e7e8q
export function toUci({ from, to, promotion }) {
  return `${from}${to}${promotion ?? ''}`;
}

export function fromUci(move) {
  return { from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] };
}

// Делает ход на доске. Возвращает его или null, если по правилам так пойти нельзя
export function tryMove(chess, move) {
  try {
    return chess.move(move);
  } catch {
    return null;
  }
}

// Позиция после этих ходов. Ход не по правилам — ошибка
export function playMoves(moves, fen) {
  const chess = new Chess(fen);
  moves.forEach((move) => chess.move(fromUci(move)));
  return chess;
}

// Чем закончилась партия на доске: { reason, loser }, loser null — ничья. Партия ещё идёт — null
export function getBoardResult(chess) {
  if (chess.isCheckmate()) {
    return { reason: 'mate', loser: chess.turn() };
  }
  const draws = {
    stalemate: chess.isStalemate(),
    fewPieces: chess.isInsufficientMaterial(),
    repetition: chess.isThreefoldRepetition(),
    fiftyMoves: chess.isDrawByFiftyMoves(),
  };
  const reason = Object.keys(draws).find((name) => draws[name]);
  return reason ? { reason, loser: null } : null;
}
