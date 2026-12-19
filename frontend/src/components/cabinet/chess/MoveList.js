import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import styles from './Chess.module.css';

// Nf3 → Кf3: в русской записи у фигур свои буквы
function translate(san, locale) {
  const { ui } = locale;
  const t = ui.cabinet.chessRoom;
  return san.replace(/[KQRBN]/g, (letter) => t.letters[letter]);
}

// Ходы партии. Нажатие показывает доску после этого хода.
// view: после какого хода сейчас показана доска, 0 — начало партии
export function MoveList({ chess, view, onView, onTurn }) {
  const locale = useLocale();
  const { ui, fill } = locale;
  const t = ui.cabinet.chessRoom;
  const listRef = useRef(null);
  const moves = chess.history();

  // Прокручиваем только сам список, а не всю страницу
  useEffect(() => {
    const list = listRef.current;
    const item = list.querySelector('[aria-current]');
    list.scrollTop = item ? item.parentElement.offsetTop - list.clientHeight / 2 : 0;
  }, [view]);

  const steps = [
    { name: 'first', sign: '«', to: 0, isOff: view === 0 },
    { name: 'previous', sign: '‹', to: view - 1, isOff: view === 0 },
    { name: 'next', sign: '›', to: view + 1, isOff: view === moves.length },
    { name: 'last', sign: '»', to: moves.length, isOff: view === moves.length },
  ];

  return (
    <>
      <ol ref={listRef} className={styles.moves} dir="ltr" aria-label={t.moves}>
        {moves.length === 0 && <li className={styles.soft}>{t.noMoves}</li>}
        {moves.map((san, i) => (
          <li key={i}>
            {i % 2 === 0 && <span className={styles.number}>{i / 2 + 1}.</span>}
            <button
              type="button"
              aria-label={fill(t.showMove, { move: translate(san, locale) })}
              aria-current={view === i + 1 ? 'true' : undefined}
              onClick={() => onView(i + 1)}
            >
              {translate(san, locale)}
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.steps} dir="ltr">
        {steps.map(({ name, sign, to, isOff }) => (
          <Button
            key={name}
            variant="plain"
            aria-label={t.steps[name]}
            disabled={isOff}
            onClick={() => onView(to)}
          >
            {sign}
          </Button>
        ))}
        <Button variant="plain" onClick={onTurn}>
          {t.turnBoard}
        </Button>
      </div>
    </>
  );
}
