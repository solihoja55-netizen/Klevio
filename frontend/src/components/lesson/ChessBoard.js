import ru from '@/locales/ru.json';
import styles from './ChessBoard.module.css';

const t = ru.lesson;
const FILES = 'abcdefgh';

// Цвет задаёт CSS, поэтому символы одинаковые для белых и чёрных.
// \uFE0E: показать буквой, а не цветным эмодзи
const SIGNS = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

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
function describe(squares, isWhite) {
  const pieces = squares.filter((square) => square.kind && square.isWhite === isWhite);
  const list = pieces.map(({ kind, name }) => `${t.pieces[kind]} ${name}`).join(', ');
  return `${isWhite ? t.white : t.black}: ${list}.`;
}

// Название поля для кнопки: «e1, белые: ладья»
function getSquareLabel({ name, kind, isWhite }) {
  return kind ? `${name}, ${(isWhite ? t.white : t.black).toLowerCase()}: ${t.pieces[kind]}` : name;
}

// Без onSquare доска просто показывает позицию. С onSquare каждое поле — кнопка.
// marked: выделенные поля, например ['e1', 'e8']
export function ChessBoard({ fen, marked = [], onSquare, hideTurn = false }) {
  const squares = parseFen(fen);

  if (!squares) {
    return <p>{t.boardError}</p>;
  }

  const Square = onSquare ? 'button' : 'span';
  const label = `${t.board}. ${describe(squares, true)} ${describe(squares, false)}`;
  return (
    <div className={styles.wrapper}>
      <div className={styles.board} role={onSquare ? 'group' : 'img'} aria-label={label}>
        {squares.map((square) => {
          const { name, isDark, kind, isWhite } = square;
          const isMarked = marked.includes(name);
          const classes = [
            styles.square,
            isDark && styles.dark,
            isWhite && styles.white,
            isMarked && styles.marked,
          ];
          return (
            <Square
              key={name}
              className={classes.filter(Boolean).join(' ')}
              {...(onSquare && {
                type: 'button',
                'aria-label': getSquareLabel(square),
                'aria-pressed': isMarked,
                onClick: () => onSquare(square),
              })}
            >
              {name[0] === 'a' && <i className={styles.rank}>{name[1]}</i>}
              {name[1] === '1' && <i className={styles.file}>{name[0]}</i>}
              {kind && `${SIGNS[kind]}\uFE0E`}
            </Square>
          );
        })}
      </div>
      {!hideTurn && <p className={styles.turn}>{t.turn[fen.split(' ')[1]]}</p>}
    </div>
  );
}
