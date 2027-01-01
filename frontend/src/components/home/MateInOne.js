'use client';

import { Chess } from 'chess.js';
import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { PlayBoard } from '@/components/chess/PlayBoard';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import styles from './MateInOne.module.css';
import { SectionTitle } from './SectionTitle';

// Эту позицию видно, пока сервер просыпается или если задач в базе ещё нет
const FIRST_FEN = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';

// «Мат в один ход»: каждый день новая позиция из базы задач, без алмазов. Ходы проверяет браузер
export function MateInOne() {
  const { ui } = useLocale();
  const t = ui.cabinet.chess;
  const { data } = useApi('/chess/example');
  const [started, setStarted] = useState(null); // позиция, которую уже начали решать: её не меняем
  const [solution, setSolution] = useState(null); // { fen, move }
  const [message, setMessage] = useState('start');
  const fen = started ?? data?.fen ?? FIRST_FEN;

  function handleNote(name) {
    setStarted(fen);
    setMessage(name);
  }

  function handleMove(move) {
    const position = new Chess(fen);
    position.move(move);
    setStarted(fen);
    if (position.isCheckmate()) {
      setSolution({ fen: position.fen(), move });
      setMessage('mate');
    } else {
      setMessage('notMate');
    }
  }

  return (
    <Section>
      <div className={styles.grid}>
        <div className={styles.board}>
          <PlayBoard
            chess={new Chess(solution?.fen ?? fen)}
            color={solution ? null : 'w'}
            lastMove={solution?.move}
            onMove={handleMove}
            onNote={handleNote}
          />
        </div>
        <div>
          <Character
            hero="queen"
            state={solution ? 'win' : 'idle'}
            className={styles.queen}
            decorative
          />
          <SectionTitle title={ui.home.chess.title} />
          <p className={styles.message} aria-live="polite">
            {t[message]}
          </p>
        </div>
      </div>
    </Section>
  );
}
