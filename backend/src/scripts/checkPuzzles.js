// Проверяет шахматные задачи дня: npm run check-puzzles. К базе не подключается.
import { Chess } from 'chess.js';
import { findMates } from '../services/puzzleService.js';
import { CHESS_PUZZLES } from '../utils/chessPuzzles.js';

const COUNT = 30;

// Возвращает описание ошибки или пустую строку
function check(fen) {
  const chess = new Chess(fen); // неправильный FEN — ошибка
  const [blackKing] = chess.findPiece({ type: 'k', color: 'b' });
  if (chess.turn() !== 'w') {
    return 'сейчас ход чёрных';
  }
  if (chess.isAttacked(blackKing, 'w')) {
    return 'чёрным уже стоит шах, в партии так не бывает';
  }
  const mates = findMates(fen);
  if (mates.length !== 1) {
    return `матов в один ход: ${mates.length}, а нужен один`;
  }
  // На доске нельзя выбрать, в какую фигуру превратить пешку
  return mates[0].promotion ? 'решение — превращение пешки' : '';
}

const problems = CHESS_PUZZLES.flatMap((fen, i) => {
  const problem = check(fen);
  return problem ? [`Задача ${i + 1}: ${problem}`] : [];
});
if (CHESS_PUZZLES.length !== COUNT) {
  problems.push(`Задач ${CHESS_PUZZLES.length}, а нужно ${COUNT}`);
}
if (new Set(CHESS_PUZZLES).size !== CHESS_PUZZLES.length) {
  problems.push('Есть одинаковые задачи');
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Проверено задач: ${CHESS_PUZZLES.length}. В каждой ровно один мат в один ход`);
}
