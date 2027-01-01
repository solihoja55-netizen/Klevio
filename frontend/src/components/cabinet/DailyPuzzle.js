import { Chess } from 'chess.js';
import { useState } from 'react';
import { PlayBoard } from '@/components/chess/PlayBoard';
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

// Награду даёт только сервер: он сам проверяет, что это мат
function Puzzle({ puzzle, notice, onOutdated }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.cabinet.chess;
  const { refresh } = useCabinet();
  const [solution, setSolution] = useState(puzzle.isSolved ? puzzle : null);
  const [hint, setHint] = useState('start'); // имя текста в словаре
  const [error, setError] = useState(notice);
  const [isSending, setIsSending] = useState(false);

  async function handleMove(move) {
    setIsSending(true);
    try {
      const { data } = await api('POST', '/rewards/puzzle', { day: puzzle.day, ...move });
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
      setIsSending(false);
    }
  }

  function handleNote(name) {
    setError(null);
    setHint(name);
  }

  return (
    <PuzzleLayout
      state={solution && 'win'}
      message={solution ? t.solved : getErrorText(error) || t[hint]}
      board={
        <PlayBoard
          chess={new Chess((solution ?? puzzle).fen)}
          color={solution || isSending ? null : 'w'}
          lastMove={solution?.move}
          onMove={handleMove}
          onNote={handleNote}
        />
      }
    >
      <SlowNote isWaiting={isSending} />
    </PuzzleLayout>
  );
}
