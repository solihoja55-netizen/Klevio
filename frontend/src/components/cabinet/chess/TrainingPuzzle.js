import { Chess } from 'chess.js';
import { useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { PuzzleLayout } from '../PuzzleLayout';
import styles from './Chess.module.css';

// Мат в один ход без награды. Первыми всегда ходят белые
export function TrainingPuzzle({ fen }) {
  const { ui, fill } = useLocale();
  const t = ui.cabinet.chess;
  const room = ui.cabinet.chessRoom;
  const [selected, setSelected] = useState(null);
  const [hinted, setHinted] = useState(null); // ход-подсказка
  const [message, setMessage] = useState('training'); // имя текста
  const [solution, setSolution] = useState(null); // { fen, move }

  const moves = new Chess(fen).moves({ verbose: true });
  const targets = moves.filter(({ from }) => from === selected).map(({ to }) => to);

  function tryMove(to) {
    const position = new Chess(fen);
    position.move({ from: selected, to, promotion: 'q' });
    if (position.isCheckmate()) {
      setSolution({ fen: position.fen(), move: [selected, to] });
      setMessage('solved');
    } else {
      setMessage('notMate');
    }
    setSelected(null);
  }

  function handleSquare({ name, kind, isWhite }) {
    if (kind && isWhite) {
      // Второе нажатие на ту же фигуру отменяет выбор
      setSelected(name === selected ? null : name);
      setMessage(name === selected ? 'start' : 'selected');
    } else if (!selected) {
      setMessage('notYours');
    } else if (targets.includes(name)) {
      tryMove(name);
    } else {
      setMessage('illegal');
    }
  }

  // Показываем только фигуру, поле ученик находит сам
  function showHint() {
    setSelected(null);
    setHinted(moves.find(({ san }) => san.endsWith('#')));
    setMessage('hint');
  }

  const texts = {
    ...t,
    training: room.training,
    solved: room.puzzleSolved,
    hint: hinted && fill(room.puzzleHint, { piece: ui.lesson.pieces[hinted.piece] }),
  };
  const board = solution ? (
    <ChessBoard fen={solution.fen} marked={solution.move} hideTurn />
  ) : (
    <ChessBoard
      fen={fen}
      marked={selected ? [selected] : []}
      targets={targets}
      hinted={hinted ? [hinted.from] : []}
      onSquare={handleSquare}
      hideTurn
    />
  );

  return (
    <PuzzleLayout isSolved={Boolean(solution)} message={texts[message]} board={board}>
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
