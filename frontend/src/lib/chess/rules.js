import { Chess } from 'chess.js';

const POINTS = { q: 9, r: 5, b: 3, n: 3, p: 1 };

// Повторяет партию с начала. Так chess.js помнит ходы и замечает троекратное повторение
export function replay(moves) {
  const chess = new Chess();
  moves.forEach((move) => chess.move(move));
  return chess;
}

// Чем закончилась партия: { reason, loser }. loser: null — ничья. Если партия идёт — null.
// stopped: кто сдался или у кого вышло время, по позиции этого не узнать
export function getResult(chess, stopped) {
  if (stopped) {
    return stopped;
  }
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

// Что взяла эта сторона и на сколько очков она впереди
export function getCaptured(chess, color) {
  const pieces = chess
    .history({ verbose: true })
    .filter((move) => move.captured && move.color === color)
    .map((move) => move.captured)
    .sort((a, b) => POINTS[b] - POINTS[a]);

  // Считаем по доске, а не по взятым: пешка могла стать ферзём
  const lead = chess
    .board()
    .flat()
    .filter((piece) => piece && piece.type !== 'k')
    .reduce((sum, piece) => sum + (piece.color === color ? 1 : -1) * POINTS[piece.type], 0);
  return { pieces, lead };
}

// Поле короля, которому сейчас шах
export function getKingInCheck(chess) {
  return chess.isCheck() ? chess.findPiece({ type: 'k', color: chess.turn() })[0] : null;
}

// Ход в показе «Смотри»: ходит та сторона, чья фигура стоит на поле, даже если очередь не её
function giveTurn(fen, square) {
  const { color } = new Chess(fen).get(square);
  const parts = fen.split(' ');
  if (parts[1] === color) {
    return new Chess(fen);
  }
  parts[1] = color;
  parts[3] = '-';
  return new Chess(parts.join(' '));
}

export function moveAnyone(fen, move) {
  const chess = giveTurn(fen, move.from);
  chess.move(move);
  return chess.fen();
}

// Все поля, куда может пойти фигура с этого поля
export function getMovesFrom(fen, square) {
  return giveTurn(fen, square)
    .moves({ square, verbose: true })
    .map(({ to }) => to);
}
