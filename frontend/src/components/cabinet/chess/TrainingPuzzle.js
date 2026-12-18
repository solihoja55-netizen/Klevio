import { Chess } from 'chess.js';
import { useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { PuzzleLayout } from '../PuzzleLayout';
import styles from './Chess.module.css';

const t = ru.cabinet.chess;
const room = ru.cabinet.chessRoom;

// Мат в один ход без награды. Первыми всегда ходят белые
export function TrainingPuzzle({ fen }) {
  const [selected, setSelected] = useState(null);
  const [hint, setHint] = useState([]);
  const [message, setMessage] = useState(room.training);
  const [solution, setSolution] = useState(null); // { fen, move }

  const moves = new Chess(fen).moves({ verbose: true });
  const targets = moves.filter(({ from }) => from === selected).map(({ to }) => to);

  function tryMove(to) {
    const position = new Chess(fen);
    position.move({ from: selected, to, promotion: 'q' });
    if (position.isCheckmate()) {
      setSolution({ fen: position.fen(), move: [selected, to] });
      setMessage(room.puzzleSolved);
    } else {
      setMessage(t.notMate);
    }
    setSelected(null);
  }

  function handleSquare({ name, kind, isWhite }) {
    if (kind && isWhite) {
      // Второе нажатие на ту же фигуру отменяет выбор
      setSelected(name === selected ? null : name);
      setMessage(name === selected ? t.start : t.selected);
    } else if (!selected) {
      setMessage(t.notYours);
    } else if (targets.includes(name)) {
      tryMove(name);
    } else {
      setMessage(t.illegal);
    }
  }

  // Показываем только фигуру, поле ученик находит сам
  function showHint() {
    const { from, piece } = moves.find(({ san }) => san.endsWith('#'));
    setSelected(null);
    setHint([from]);
    setMessage(fill(room.puzzleHint, { piece: ru.lesson.pieces[piece] }));
  }

  const board = solution ? (
    <ChessBoard fen={solution.fen} marked={solution.move} hideTurn />
  ) : (
    <ChessBoard
      fen={fen}
      marked={selected ? [selected] : []}
      targets={targets}
      hinted={hint}
      onSquare={handleSquare}
      hideTurn
    />
  );

  return (
    <PuzzleLayout isSolved={Boolean(solution)} message={message} board={board}>
      {!solution && (
        <div className={styles.row}>
          <Button variant="plain" onClick={showHint}>
            {room.hint}
          </Button>
        </div>
      )}
    </PuzzleLayout>
  );
}
