import { Chess } from 'chess.js';
import { fromUci, playMoves, toUci } from './chessMoves.js';

// Шаг на доске в уроке шахмат. Вид шага — kind:
// watch («Смотри») — { kind, fen, text, moves, show }: доска сама показывает ходы moves,
//   show — поле фигуры, у которой видны все ходы;
// quiz («Проверь себя») — { kind, fen, text, options, correct } или { …, squares, from }, hint, explanation:
//   выбрать вариант или нажать на поле. from — фигура: тогда squares — это все её ходы;
// без kind («Теперь ты») — { fen, goal, task, line: [{ moves, reply }], hint, explanation }: сходить самому.
// marks — поля, которые обведены кружком. Ученик видит их сразу.
// line — ходы по очереди: moves — все верные ходы ученика (e2e4), reply — ответ соперника.
// После последнего хода ответа нет

const PRICES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const LINES = {
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
};
LINES.q = [...LINES.b, ...LINES.r];

function other(color) {
  return color === 'w' ? 'b' : 'w';
}

// На сколько очков эта сторона впереди. Короли есть всегда, они друг друга гасят
function getLead(chess, color) {
  return chess
    .board()
    .flat()
    .filter(Boolean)
    .reduce((sum, { type, color: owner }) => sum + (owner === color ? 1 : -1) * PRICES[type], 0);
}

// Кого выгодно взять фигуре, которая стоит на поле square: короля, более дорогую фигуру
// или фигуру без защиты. Пешек не считаем
function findVictims(chess, square) {
  const { type, color } = chess.get(square);
  return chess
    .board()
    .flat()
    .filter(
      (piece) =>
        piece &&
        piece.color !== color &&
        piece.type !== 'p' &&
        chess.attackers(piece.square, color).includes(square) &&
        (PRICES[piece.type] > PRICES[type] || !chess.isAttacked(piece.square, piece.color)),
    );
}

// Связка: за фигурой соперника на той же линии стоит его король или фигура дороже
function makesPin(chess, square) {
  const { type, color } = chess.get(square);
  const x = square.charCodeAt(0);
  const y = Number(square[1]);
  return (LINES[type] ?? []).some(([dx, dy]) => {
    const met = [];
    for (let i = 1; i < 8 && met.length < 2; i += 1) {
      const piece = chess.get(`${String.fromCharCode(x + dx * i)}${y + dy * i}`);
      if (piece) {
        met.push(piece);
      }
    }
    const [front, back] = met;
    return (
      back &&
      [front, back].every((piece) => piece.color !== color) &&
      front.type !== 'k' &&
      PRICES[back.type] > PRICES[front.type]
    );
  });
}

// Чего нужно добиться. Функция получает весь путь и отвечает, выполнено ли задание.
// path: { start, end — позиции, mine — ходы ученика, after — позиции сразу после них }
const GOALS = {
  move: () => true, // сходить как сказано
  best: () => true, // хороший ход в дебюте: правилами его не проверить
  capture: ({ mine }) => mine.some((move) => move.captured),
  check: ({ end }) => end.isCheck(),
  escape: ({ start }) => start.isCheck(),
  castle: ({ mine }) => mine.some((move) => /[kq]/.test(move.flags)),
  enPassant: ({ mine }) => mine.some((move) => move.flags.includes('e')),
  promotion: ({ mine }) => mine.some((move) => move.promotion),
  mate: ({ end }) => end.isCheckmate(),
  stalemate: ({ end }) => end.isStalemate(),
  draw: ({ end }) => end.isDraw(),
  fork: ({ mine, after }) => mine.some((move, i) => findVictims(after[i], move.to).length >= 2),
  pin: ({ mine, after }) => mine.some((move, i) => makesPin(after[i], move.to)),
  // Шах дала не та фигура, которой ходили
  discovered: ({ mine, after, me }) =>
    mine.some((move, i) => {
      const [king] = after[i].findPiece({ type: 'k', color: other(me) });
      return after[i].attackers(king, me).some((square) => square !== move.to);
    }),
  // Выиграть фигуру или поставить мат
  win: ({ start, end, me }) => end.isCheckmate() || getLead(end, me) - getLead(start, me) >= 2,
};
export const STEP_GOALS = Object.keys(GOALS);

// Сделать это можно только перечисленными ходами. Мат сервер и так засчитает любой
const STRICT = new Set(['check', 'stalemate']);

// Все пути решения: верных ходов на одном месте бывает несколько
function listPaths(line) {
  return line.reduce(
    (paths, { moves, reply }) =>
      paths.flatMap((path) => moves.map((move) => [...path, move, ...(reply ? [reply] : [])])),
    [[]],
  );
}

function readPath(fen, moves) {
  const start = new Chess(fen);
  const chess = new Chess(fen);
  const path = { start, end: chess, me: start.turn(), mine: [], after: [] };
  moves.forEach((move, i) => {
    const made = chess.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
    if (toUci(made) !== move) {
      throw new Error(`ход ${move} записан неверно`);
    }
    if (i % 2 === 0) {
      path.mine.push(made);
      path.after.push(new Chess(chess.fen()));
    }
  });
  return path;
}

// Ставит ход той стороне, чья фигура стоит на поле square. В «Смотри» белые могут сходить
// несколько раз подряд: соперник там только мешал бы
function giveTurn(fen, square) {
  const color = new Chess(fen).get(square)?.color;
  const parts = fen.split(' ');
  if (!color || parts[1] === color) {
    return new Chess(fen);
  }
  parts[1] = color;
  parts[3] = '-'; // взятие на проходе было возможно только для другой стороны
  return new Chess(parts.join(' '));
}

// Ход в «Смотри»: ходит та сторона, чья фигура стоит на поле
export function playAnyone(chess, move) {
  const next = giveTurn(chess.fen(), move.slice(0, 2));
  next.move(fromUci(move));
  return next;
}

function findWatchProblems({ fen, moves = [], show }) {
  const problems = [];
  let chess = new Chess(fen);
  for (const move of moves) {
    try {
      chess = playAnyone(chess, move);
    } catch (error) {
      return [`ход ${move}: ${error.message}`];
    }
  }
  if (show && giveTurn(fen, show).moves({ square: show }).length === 0) {
    problems.push(`на поле ${show} нет фигуры, которой можно ходить`);
  }
  return problems;
}

function findQuizProblems({ fen, options, correct, squares, from }) {
  if (Boolean(options) === Boolean(squares)) {
    return ['нужны либо варианты options, либо поля squares'];
  }
  if (options) {
    return correct < options.length ? [] : ['correct: такого варианта нет'];
  }
  if (!from) {
    return [];
  }
  const all = giveTurn(fen, from).moves({ square: from, verbose: true });
  const isSame = String(all.map(({ to }) => to).sort()) === String([...squares].sort());
  return isSame ? [] : [`ходы фигуры с ${from}: ${all.map(({ to }) => to).join(' ')}, а указаны ${squares.join(' ')}`];
}

// Проверяет шаг по правилам шахмат. Возвращает список ошибок, пустой — всё верно
export function findStepProblems(step) {
  const { kind, fen, goal, line } = step;
  try {
    new Chess(fen);
  } catch (error) {
    return [`позиция неверная: ${error.message}`];
  }
  if (kind) {
    return kind === 'watch' ? findWatchProblems(step) : findQuizProblems(step);
  }
  if (line.slice(0, -1).some(({ reply }) => !reply) || line.at(-1).reply) {
    return ['ответ соперника нужен после каждого хода, кроме последнего'];
  }

  const problems = [];
  for (const moves of listPaths(line)) {
    try {
      if (!GOALS[goal](readPath(fen, moves))) {
        problems.push(`ходы ${moves.join(' ')} не выполняют задание ${goal}`);
      }
    } catch (error) {
      problems.push(`ходы ${moves.join(' ')}: ${error.message}`);
    }
  }
  if (problems.length === 0 && line.length === 1 && STRICT.has(goal)) {
    const extra = new Chess(fen)
      .moves({ verbose: true })
      .map(toUci)
      .filter((move) => !line[0].moves.includes(move) && GOALS[goal](readPath(fen, [move])));
    if (extra.length > 0) {
      problems.push(`задание ${goal} выполняют и другие ходы: ${extra.join(' ')}`);
    }
  }
  return problems;
}

// Верный ли ход ученика. chess — позиция уже после него
export function isStepMove({ goal, line }, turn, move, chess) {
  const isLast = turn === line.length - 1;
  return line[turn].moves.includes(move) || (goal === 'mate' && isLast && chess.isCheckmate());
}

// Верный ли ответ на «Проверь себя»
export function isQuizAnswer({ options, correct, squares }, { option, square }) {
  return options ? option === correct : squares.includes(square);
}

// Позиция шага после сделанных ходов
export function getStepBoard({ fen }, moves) {
  return playMoves(moves, fen);
}
