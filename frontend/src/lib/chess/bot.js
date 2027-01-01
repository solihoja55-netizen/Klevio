import { Chess } from 'chess.js';
import { replay } from './rules';

// Компьютер-соперник. Он перебирает ходы на несколько шагов вперёд и выбирает тот,
// после которого его положение лучше всего.
// Методы chess.js с подчёркиванием быстрее обычных, но внутренние: после обновления библиотеки
// они могут измениться, поэтому её версия в package.json указана точно

// Пять уровней. depth: на сколько ходов вперёд он смотрит, mistakes: как часто ходит наугад,
// time: сколько миллисекунд думает, самое большее. Последний смотрит так далеко, как успеет
export const BOTS = [
  { hero: 'book', depth: 1, mistakes: 0.6, time: 1000 },
  { hero: 'calc', depth: 1, mistakes: 0.2, time: 1000 },
  { hero: 'robot', depth: 2, mistakes: 0, time: 1500 },
  { hero: 'atom', depth: 3, mistakes: 0, time: 1500 },
  { hero: 'queen', depth: 12, mistakes: 0, time: 2300 },
];
const HINT = { depth: 3, mistakes: 0, time: 1500 };

const VALUES = { p: 100, n: 310, b: 325, r: 500, q: 900, k: 0 };
const MATE = 99999;
const CAPTURES_DEPTH = -3; // размены досматриваем ещё на три хода, чтобы не бросить их посередине
const MIN_TIME = 300; // столько ищем, даже если поток запускался слишком долго
const TIME_IS_UP = Symbol('time');
const MATE_ZONE = MATE - 1000; // оценка больше этой — мат
const SKIP_KEY = 0x5bd1e995a7c3f21dn; // отличает позицию с пропущенным ходом от обычной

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
  const board = chess._board;
  let pieceCount = 0;
  for (const piece of board) {
    pieceCount += piece ? 1 : 0;
  }
  let score = 0;
  for (let i = 0; i < board.length; i += 1) {
    const piece = board[i];
    if (piece) {
      const y = i >> 4;
      const advance = piece.color === 'w' ? 7 - y : y;
      const value = getPieceValue(piece.type, i & 7, y, advance, pieceCount);
      score += piece.color === chess._turn ? value : -value;
    }
  }
  return score;
}

const getKey = ({ from, to }) => from * 128 + to;

// Сначала смотрим ходы, которые бьют дорогую фигуру, и те, что уже помогли в соседних вариантах
// (strong): так лишние варианты отпадают раньше
function getOrder(move, strong) {
  const capture = move.captured ? 10_000 + 10 * VALUES[move.captured] - VALUES[move.piece] : 0;
  return capture + (move.promotion === 'q' ? 9000 : 0) + (strong === getKey(move) ? 30_000 : 0);
}

// legal: false — быстрее, но среди ходов есть и те, после которых свой король под ударом
function getMoves(chess, strong, legal) {
  return chess._moves({ legal }).sort((a, b) => getOrder(b, strong) - getOrder(a, strong));
}

// Сильные фигуры, кроме короля и пешек. Без них бывает, что пропустить ход выгодно
function hasPieces(chess) {
  return chess._board.some((piece) => piece?.color === chess._turn && 'nbrq'.includes(piece.type));
}

// Что будет, если пропустить ход. Если и тогда всё отлично, искать лучший ход незачем
function searchSkip(chess, depth, limit, ply, task) {
  const { _turn: turn, _epSquare: epSquare, _hash: hash } = chess;
  chess._turn = turn === 'w' ? 'b' : 'w';
  chess._epSquare = -1;
  chess._hash = hash ^ SKIP_KEY;
  const score = -search(chess, depth - 3, -limit, -limit + 1, ply + 1, task);
  chess._turn = turn;
  chess._epSquare = epSquare;
  chess._hash = hash;
  return score;
}

// Лучшая оценка для того, чей ход. found — лучшее, что уже есть, limit — больше соперник
// не позволит, поэтому дальше можно не искать. ply: сколько ходов сделано в уме.
// task: { endsAt, strong, memory } — когда остановиться, сильный ход на каждом шаге
// и уже посчитанные позиции: к одной и той же часто ведут разные ходы
function search(chess, depth, found, limit, ply, task) {
  if (performance.now() > task.endsAt) {
    throw TIME_IS_UP;
  }
  const me = chess._turn;
  const isCheck = chess._isKingAttacked(me);
  let best = found;

  // Глубина кончилась: оцениваем положение и досматриваем только размены.
  // Под шахом так нельзя: это может быть мат
  const isEnd = depth <= 0 && (!isCheck || depth < CAPTURES_DEPTH);
  if (isEnd) {
    const score = evaluate(chess);
    if (depth < CAPTURES_DEPTH || score >= limit) {
      return score;
    }
    best = Math.max(best, score);
  }

  // Эту позицию уже считали не менее глубоко
  const key = chess._hash;
  const known = isEnd ? null : task.memory.get(key);
  if (known && known.depth >= depth) {
    const { score, bound } = known;
    if (bound === 'exact' || (bound === 'low' ? score >= limit : score <= found)) {
      return score;
    }
  }
  if (depth >= 2 && !isCheck && Math.abs(limit) < MATE_ZONE && hasPieces(chess)) {
    const score = searchSkip(chess, depth, limit, ply, task);
    if (score >= limit && score < MATE_ZONE) {
      return score;
    }
  }
  // bound: low — оценка не меньше этой, high — не больше
  const remember = (score, bound, move) => {
    if (!isEnd && Math.abs(score) < MATE_ZONE) {
      task.memory.set(key, { depth, score, bound, move });
    }
  };

  let bestMove = known?.move;
  let moves = getMoves(chess, bestMove ?? task.strong[ply], false);
  if (isEnd) {
    moves = moves.filter((move) => move.captured);
  }
  let hasMove = false;
  for (const move of moves) {
    chess._makeMove(move);
    if (chess._isKingAttacked(me)) {
      chess._undoMove(); // так ходить нельзя: свой король под ударом
      continue;
    }
    hasMove = true;
    const score = -search(chess, depth - 1, -limit, -best, ply + 1, task);
    chess._undoMove();
    if (score >= limit) {
      task.strong[ply] = getKey(move);
      remember(score, 'low', getKey(move));
      return score;
    }
    if (score > best) {
      best = score;
      bestMove = getKey(move);
    }
  }
  if (!hasMove && !isEnd) {
    return isCheck ? ply - MATE : 0; // мат или пат
  }
  remember(best, best > found ? 'exact' : 'high', bestMove);
  return best;
}

// Сколько раз каждая позиция уже была в партии: третий раз — ничья
const getPosition = (fen) => fen.split(' ').slice(0, 4).join(' ');

function countPositions(moves) {
  const chess = new Chess();
  const counts = new Map();
  for (const move of [null, ...moves]) {
    if (move) {
      chess.move(move);
    }
    const key = getPosition(chess.fen());
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

// Оценивает ходы на эту глубину. Возвращает их, лучшие первыми
function rate(chess, moves, depth, positions, task) {
  let best = -Infinity;
  const rated = moves.map((move) => {
    chess._makeMove(move);
    const isDraw = positions.get(getPosition(chess.fen())) >= 2;
    // Немного случайности: иначе все партии были бы одинаковыми.
    // 12: запас, чтобы почти равные ходы тоже досчитывались
    const score =
      (isDraw ? 0 : -search(chess, depth - 1, -Infinity, 12 - best, 1, task)) + Math.random() * 10;
    chess._undoMove();
    best = Math.max(best, score);
    return { move, score };
  });
  return rated.sort((a, b) => b.score - a.score).map(({ move }) => move);
}

// Ход компьютера: { from, to, promotion }. played — все ходы партии.
// Без второго параметра — подсказка ученику. spent: сколько миллисекунд уже ушло до начала поиска,
// их вычитаем, чтобы ученик ждал не дольше time
export function findMove(played, { depth, mistakes, time } = HINT, spent = 0) {
  const endsAt = performance.now() + Math.max(MIN_TIME, time - spent);
  const chess = replay(played);
  let moves = getMoves(chess, undefined, true);
  const isRandom = Math.random() < mistakes;
  let chosen = moves[Math.floor(Math.random() * moves.length)];

  if (!isRandom) {
    // Сначала на один ход вперёд, потом на два и дальше, пока есть время.
    // Лучший ход прошлого круга смотрим первым: новый круг идёт быстрее
    const positions = countPositions(played);
    const task = { endsAt, strong: [], memory: new Map() };
    [chosen] = moves;
    try {
      for (let i = 1; i <= depth && moves.length > 1; i += 1) {
        moves = rate(chess, moves, i, positions, task);
        [chosen] = moves;
      }
    } catch (error) {
      if (error !== TIME_IS_UP) {
        throw error;
      }
    }
  }
  return { from: getSquare(chosen.from), to: getSquare(chosen.to), promotion: chosen.promotion };
}
