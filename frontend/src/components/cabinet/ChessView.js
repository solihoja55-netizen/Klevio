'use client';

import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Diamond } from '@/components/ui/Diamond';
import { SlowNote } from '@/components/ui/SlowNote';
import { useCabinet } from '@/context/CabinetContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import ru from '@/locales/ru.json';
import styles from './ChessView.module.css';
import { PageState } from './PageState';

const t = ru.cabinet.chess;
// Задача уже другая или её решили в соседней вкладке: загружаем заново
const OUTDATED = ['PUZZLE_CHANGED', 'PUZZLE_ALREADY_SOLVED'];

export function ChessView() {
  const state = useApi('/rewards/puzzle');
  const [notice, setNotice] = useState('');

  function handleOutdated(text) {
    setNotice(text);
    state.reload();
  }

  return (
    <>
      <h1>{t.title}</h1>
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
  const { refresh } = useCabinet();
  const [solution, setSolution] = useState(puzzle.isSolved ? puzzle : null);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState(notice || t.start);
  const [isSending, setIsSending] = useState(false);

  async function sendMove(to) {
    setIsSending(true);
    try {
      const { data } = await api('POST', '/rewards/puzzle', { day: puzzle.day, from: selected, to });
      if (data.result === 'mate') {
        setSolution(data);
        refresh();
      }
      setMessage(t[data.result]);
    } catch (error) {
      if (OUTDATED.includes(error.code)) {
        onOutdated(error.message);
        return;
      }
      setMessage(error.message);
    } finally {
      setSelected(null);
      setIsSending(false);
    }
  }

  function handleSquare({ name, kind, isWhite }) {
    if (isSending) {
      return;
    }
    if (kind && isWhite) {
      // Второе нажатие на ту же фигуру отменяет выбор
      setSelected(name === selected ? null : name);
      setMessage(name === selected ? t.start : t.selected);
    } else if (selected) {
      sendMove(name);
    } else {
      setMessage(t.notYours);
    }
  }

  return (
    <div className={styles.columns}>
      {solution ? (
        <ChessBoard fen={solution.fen} marked={[solution.move.from, solution.move.to]} hideTurn />
      ) : (
        <ChessBoard
          fen={puzzle.fen}
          marked={selected ? [selected] : []}
          onSquare={handleSquare}
          hideTurn
        />
      )}
      <div className={styles.side}>
        <Character
          hero="queen"
          state={solution ? 'win' : 'idle'}
          className={styles.hero}
          decorative
        />
        <div>
          <p className={styles.message} role="status">
            {solution ? t.solved : message}
          </p>
          <SlowNote isWaiting={isSending} />
        </div>
      </div>
    </div>
  );
}
