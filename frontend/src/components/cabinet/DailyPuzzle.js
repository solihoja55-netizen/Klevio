import { useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Diamond } from '@/components/ui/Diamond';
import { SlowNote } from '@/components/ui/SlowNote';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import styles from './ChessView.module.css';
import { PageState } from './PageState';
import { PuzzleLayout } from './PuzzleLayout';

// Задача уже другая или её решили в соседней вкладке: загружаем заново
const OUTDATED = ['PUZZLE_CHANGED', 'PUZZLE_ALREADY_SOLVED'];

// Задача дня: одна на день для всех учеников, за неё 2 алмаза.
// Нужна и на своей странице, и на вкладке «Задачи» в курсе шахмат
export function DailyPuzzle() {
  const { ui } = useLocale();
  const t = ui.cabinet.chess;
  const state = useApi('/rewards/puzzle');
  const [notice, setNotice] = useState(null); // почему задача загрузилась заново

  function handleOutdated(error) {
    setNotice(error);
    state.reload();
  }

  return (
    <>
      <p className={styles.soft}>
        {t.text} {state.data?.amount} <Diamond />
      </p>
      <PageState state={state}>
        {(puzzle) => (
          <Puzzle key={puzzle.day} puzzle={puzzle} notice={notice} onOutdated={handleOutdated} />
        )}
      </PageState>
    </>
  );
}

// Мат проверяет только сервер. Здесь известны лишь фигуры на доске и выбранное поле
function Puzzle({ puzzle, notice, onOutdated }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.cabinet.chess;
  const { refresh } = useCabinet();
  const [solution, setSolution] = useState(puzzle.isSolved ? puzzle : null);
  const [selected, setSelected] = useState(null);
  const [hint, setHint] = useState('start'); // имя текста в словаре
  const [error, setError] = useState(notice);
  const [isSending, setIsSending] = useState(false);

  async function sendMove(to) {
    setIsSending(true);
    try {
      const { data } = await api('POST', '/rewards/puzzle', { day: puzzle.day, from: selected, to });
      if (data.result === 'mate') {
        setSolution(data);
        refresh();
      }
      setHint(data.result);
    } catch (failure) {
      if (OUTDATED.includes(failure.code)) {
        onOutdated(failure);
        return;
      }
      setError(failure);
    } finally {
      setSelected(null);
      setIsSending(false);
    }
  }

  function handleSquare({ name, kind, isWhite }) {
    if (isSending) {
      return;
    }
    setError(null);
    if (kind && isWhite) {
      // Второе нажатие на ту же фигуру отменяет выбор
      setSelected(name === selected ? null : name);
      setHint(name === selected ? 'start' : 'selected');
    } else if (selected) {
      sendMove(name);
    } else {
      setHint('notYours');
    }
  }

  const board = solution ? (
    <ChessBoard fen={solution.fen} marked={[solution.move.from, solution.move.to]} hideTurn />
  ) : (
    <ChessBoard
      fen={puzzle.fen}
      marked={selected ? [selected] : []}
      onSquare={handleSquare}
      hideTurn
    />
  );

  return (
    <PuzzleLayout
      isSolved={Boolean(solution)}
      message={solution ? t.solved : getErrorText(error) || t[hint]}
      board={board}
    >
      <SlowNote isWaiting={isSending} />
    </PuzzleLayout>
  );
}
