'use client';

import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './MateInOne.module.css';
import { SectionTitle } from './SectionTitle';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];
const ROOK_START = 'e1';
const MATE = 'e8';

// Все фигуры, кроме ладьи: она ходит
const PIECES = {
  g8: 'blackKing',
  f7: 'blackPawn',
  g7: 'blackPawn',
  h7: 'blackPawn',
  g1: 'whiteKing',
  f2: 'whitePawn',
  g2: 'whitePawn',
  h2: 'whitePawn',
};

// Цвет задаёт CSS, поэтому символы одинаковые для белых и чёрных.
// \uFE0E: показать буквой, а не цветным эмодзи
const SIGNS = {
  blackKing: '♚\uFE0E',
  whiteKing: '♚\uFE0E',
  whiteRook: '♜\uFE0E',
  blackPawn: '♟\uFE0E',
  whitePawn: '♟\uFE0E',
};

// Что сказать про поле, на которое нажали: имя текста в словаре. Вертикаль e свободна, а справа от ладьи стоит король
function explainMove(square) {
  const [file, rank] = square;

  if (square === ROOK_START) {
    return 'rook';
  }
  if (square === MATE) {
    return 'mate';
  }
  if (square === 'g1' || square === 'h1') {
    return 'blocked';
  }
  return file === 'e' || rank === '1' ? 'notMate' : 'notStraight';
}

export function MateInOne() {
  const { ui } = useLocale();
  const t = ui.home.chess;
  const [message, setMessage] = useState('hint');
  const isSolved = message === 'mate';
  const pieces = { ...PIECES, [isSolved ? MATE : ROOK_START]: 'whiteRook' };

  return (
    <Section>
      <div className={styles.grid}>
        <div className={styles.board} dir="ltr" role="group" aria-label={t.board}>
          {RANKS.map((rank, y) =>
            FILES.map((file, x) => {
              const square = `${file}${rank}`;
              const piece = pieces[square];
              const classes = [styles.square];
              if ((x + y) % 2 === 1) classes.push(styles.dark);
              if (piece === 'whiteRook') classes.push(styles.rook);
              if (piece?.startsWith('white')) classes.push(styles.white);

              return (
                <button
                  key={square}
                  type="button"
                  className={classes.join(' ')}
                  aria-label={piece ? `${square}, ${t.pieces[piece]}` : square}
                  disabled={isSolved}
                  onClick={() => setMessage(explainMove(square))}
                >
                  {SIGNS[piece]}
                </button>
              );
            }),
          )}
        </div>
        <div>
          <Character
            hero="queen"
            state={isSolved ? 'win' : 'idle'}
            className={styles.queen}
            decorative
          />
          <SectionTitle title={t.title} text={t.text} />
          <p className={styles.message} aria-live="polite">
            {t[message]}
          </p>
        </div>
      </div>
    </Section>
  );
}
