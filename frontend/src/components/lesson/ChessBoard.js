import { ChessPiece } from '@/components/chess/ChessPiece';
import { useLocale } from '@/context/LocaleContext';
import styles from './ChessBoard.module.css';

const FILES = 'abcdefgh';

// FEN описывает доску сверху вниз: буква — фигура (большая у белых), цифра — сколько пустых полей.
// Возвращает 64 поля или null, если в какой-то строке не 8 полей
export function parseFen(fen) {
  const rows = fen
    .split(' ')[0]
    .split('/')
    .map((row) => [...row].flatMap((char) => (Number(char) ? Array(Number(char)).fill(null) : [char])));

  if (rows.length !== 8 || rows.some((row) => row.length !== 8)) {
    return null;
  }
  return rows.flatMap((row, y) =>
    row.map((char, x) => ({
      name: `${FILES[x]}${8 - y}`,
      isDark: (x + y) % 2 === 1,
      kind: char?.toLowerCase(),
      isWhite: char !== null && char === char.toUpperCase(),
    })),
  );
}

// Текст для программы чтения экрана: «Белые: король g1, ладья e1»
function describe(squares, isWhite, locale) {
  const { ui } = locale;
  const t = ui.lesson;
  const pieces = squares.filter((square) => square.kind && square.isWhite === isWhite);
  const list = pieces.map(({ kind, name }) => `${t.pieces[kind]} ${name}`).join(', ');
  return `${isWhite ? t.white : t.black}: ${list}.`;
}

// Название поля для кнопки: «e1, белые: ладья, сюда можно пойти»
function getSquareLabel({ name, kind, isWhite }, isTarget, locale) {
  const { ui } = locale;
  const t = ui.lesson;
  const piece = kind && `${(isWhite ? t.white : t.black).toLowerCase()}: ${t.pieces[kind]}`;
  return [name, piece, isTarget && t.canGo].filter(Boolean).join(', ');
}

// Без onSquare доска просто показывает позицию. С onSquare каждое поле — кнопка.
// marked: выделенные поля, например ['e1', 'e8'], last: прошлый ход. targets: куда можно пойти,
// hinted: подсказка, checked: король под шахом, movable: чьи фигуры можно тащить (w или b).
// isFlipped: чёрные внизу
export function ChessBoard({
  fen,
  marked = [],
  last = [],
  targets = [],
  hinted = [],
  checked,
  movable,
  onSquare,
  hideTurn = false,
  isFlipped = false,
}) {
  const locale = useLocale();
  const { ui } = locale;
  const t = ui.lesson;
  const squares = parseFen(fen);

  if (!squares) {
    return <p>{t.boardError}</p>;
  }

  const shown = isFlipped ? [...squares].reverse() : squares;
  const Square = onSquare ? 'button' : 'span';
  const label = `${t.board}. ${describe(squares, true, locale)} ${describe(squares, false, locale)}`;
  return (
    <div className={styles.wrapper}>
      <div className={styles.board} dir="ltr" role={onSquare ? 'group' : 'img'} aria-label={label}>
        {shown.map((square, i) => {
          const { name, isDark, kind, isWhite } = square;
          const isMarked = marked.includes(name);
          const classes = [
            styles.square,
            isDark && styles.dark,
            last.includes(name) && styles.last,
            isMarked && styles.marked,
            targets.includes(name) && (kind ? styles.capture : styles.target),
            hinted.includes(name) && styles.hinted,
            name === checked && styles.checked,
            kind && movable === (isWhite ? 'w' : 'b') && styles.movable,
          ];
          return (
            <Square
              key={name}
              className={classes.filter(Boolean).join(' ')}
              data-square={name}
              {...(onSquare && {
                type: 'button',
                'aria-label': getSquareLabel(square, targets.includes(name), locale),
                'aria-pressed': isMarked,
                onClick: () => onSquare(square),
              })}
            >
              {i % 8 === 0 && <i className={styles.rank}>{name[1]}</i>}
              {i > 55 && <i className={styles.file}>{name[0]}</i>}
              {kind && <ChessPiece kind={kind} className={isWhite ? 'whitePiece' : 'blackPiece'} />}
            </Square>
          );
        })}
      </div>
      {!hideTurn && <p className={styles.turn}>{t.turn[fen.split(' ')[1]]}</p>}
    </div>
  );
}
