import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCabinet } from '@/context/CabinetContext';
import { useApi } from '@/hooks/useApi';
import { readSaved, save } from '@/lib/chess/saved';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { DailyPuzzle } from '../DailyPuzzle';
import { PageState } from '../PageState';
import styles from './Chess.module.css';
import { TrainingPuzzle } from './TrainingPuzzle';

const t = ru.cabinet.chessRoom;

// Вкладка «Задачи». Первая — задача дня: её проверяет сервер, за неё 2 алмаза.
// Остальные для тренировки, их проверяет браузер
export function ChessPuzzles() {
  const { user, tasks } = useCabinet();
  const state = useApi('/rewards/puzzles');
  const isDailyDone = tasks.data?.puzzle.isDone;
  // Пока задача дня не решена, начинаем с неё
  const [index, setIndex] = useState(() => (isDailyDone && readSaved(user._id, 'puzzle')) || 0);

  return (
    <PageState state={state}>
      {(puzzles) => {
        const total = puzzles.length + 1;

        function goNext() {
          const next = (index + 1) % total;
          setIndex(next);
          save(user._id, 'puzzle', next);
        }

        return (
          <>
            <div className={styles.head}>
              <h2>{fill(t.puzzle, { number: index + 1, total })}</h2>
              <Button variant="plain" onClick={goNext}>
                {t.nextPuzzle}
              </Button>
            </div>
            {index === 0 ? (
              <DailyPuzzle />
            ) : (
              <TrainingPuzzle key={index} fen={puzzles[index - 1]} />
            )}
          </>
        );
      }}
    </PageState>
  );
}
