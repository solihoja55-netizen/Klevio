import { Chess } from 'chess.js';

// Компьютер-соперник. Он перебирает ходы на несколько шагов вперёд и выбирает тот,
// после которого его положение лучше всего.
// Методы chess.js с подчёркиванием быстрее обычных, но внутренние: после обновления библиотеки
// они могут измениться, поэтому её версия в package.json указана точно

// depth: на сколько ходов вперёд он смотрит, mistakes: как часто ходит наугад
export const BOTS = [
  { hero: 'book', depth: 1, mistakes: 0.6 },
  { hero: 'calc', depth: 1, mistakes: 0.2 },
  { hero: 'robot', depth: 2, mistakes: 0 },
  { hero: 'queen', depth: 3, mistakes: 0 },
];
const HINT = { depth: 2, mistakes: 0 };

const VALUES = { p: 100, n: 310, b: 325, r: 500, q: 900, k: 0 };
const MATE = 99999;
const CAPTURES_DEPTH = -3; // размены досматриваем ещё на три хода, чтобы не бросить их посередине

// Внутри chess.js доска — 128 клеток: 8 настоящих и 8 пустых в каждой строке
function getSquare(i) {
  return 'abcdefgh'[i & 7] + (8 - (i >> 4));
}

// Цена фигуры с учётом места. advance: на сколько рядов она ушла от своего края
function getPieceValue(type, x, y, advance, pieceCount) {
  // Чем ближе к центру, тем больше: от 0 до 3
  const center = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5));

  // Пока фигур много, королю лучше стоять на своём краю, в углу. В конце партии — в центре
  let king = center * 12;
  if (pieceCount > 12) {
    king = advance > 0 ? -22 * advance : Number(x < 3 || x > 5) * 16;
  }
  const places = {
    p: advance * advance * 1.6 + (x > 2 && x < 5 ? advance * 6 : 0),
    n: center * 13,
    b: center * 8 + (advance > 0 ? 8 : 0),
    r: 0,
    q: center * 3,
    k: king,
  };
  return VALUES[type] + places[type];
}

// Насколько положение хорошо для того, чей сейчас ход
function evaluate(chess) {
  const pieceCount = chess._board.filter(Boolean).length;
  let score = 0;

  chess._board.forEach((piece, i) => {
    if (piece) {
      const x = i & 7;
      const y = i >> 4;
      const advance = piece.color === 'w' ? 7 - y : y;
      const value = getPieceValue(piece.type, x, y, advance, pieceCount);
      score += piece.color === chess.turn() ? value : -value;
    }
  });
  return score;
}

// Сначала смотрим ходы, которые бьют дорогую фигуру: так лишние варианты отпадают раньше
function getOrder(move) {
  const capture = move.captured ? 10 * VALUES[move.captured] - VALUES[move.piece] : 0;
  return capture + (move.promotion === 'q' ? 9000 : 0);
}

function getMoves(chess) {
  return chess._moves({ legal: true }).sort((a, b) => getOrder(b) - getOrder(a));
}

// Лучшая оценка для того, чей ход. found — лучшее, что уже есть, limit — больше соперник
// не позволит, поэтому дальше можно не искать. ply: сколько ходов сделано в уме
function search(chess, depth, found, limit, ply) {
  let moves = getMoves(chess);
  let best = found;

  if (moves.length === 0) {
    return chess.isCheck() ? ply - MATE : 0; // мат или пат
  }
  if (depth <= 0) {
    const score = evaluate(chess);
    if (depth < CAPTURES_DEPTH || score >= limit) {
      return score;
    }
    best = Math.max(best, score);
    moves = moves.filter((move) => move.captured);
  }

  for (const move of moves) {
    chess._makeMove(move);
    const score = -search(chess, depth - 1, -limit, -best, ply + 1);
    chess._undoMove();
    if (score >= limit) {
      return score;
    }
    best = Math.max(best, score);
  }
  return best;
}

// Ход компьютера: { from, to, promotion }. Без второго параметра — подсказка ученику
export function findMove(fen, { depth, mistakes } = HINT) {
  const chess = new Chess(fen);
  const moves = getMoves(chess);
  let chosen = moves[Math.floor(Math.random() * moves.length)];

  if (Math.random() >= mistakes) {
    let best = -Infinity;
    for (const move of moves) {
      chess._makeMove(move);
      // Немного случайности: иначе все партии были бы одинаковыми.
      // 12: запас, чтобы почти равные ходы тоже досчитывались
      const score = -search(chess, depth - 1, -Infinity, 12 - best, 1) + Math.random() * 10;
      chess._undoMove();
      if (score > best) {
        best = score;
        chosen = move;
      }
    }
  }
  return { from: getSquare(chosen.from), to: getSquare(chosen.to), promotion: chosen.promotion };
}
