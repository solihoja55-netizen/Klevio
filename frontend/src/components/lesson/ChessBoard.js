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

// Где поле на экране: колонка и ряд, считая с 0 слева сверху
function getPlace(name, isFlipped) {
  const x = FILES.indexOf(name[0]);
  const y = 8 - Number(name[1]);
  return isFlipped ? [7 - x, 7 - y] : [x, y];
}

// Конь ходит буквой «Г»: сначала длинная сторона, потом короткая. Возвращает угол, у других фигур его нет
function getCorner([x1, y1], [x2, y2]) {
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  if (Math.min(dx, dy) !== 1 || Math.max(dx, dy) !== 2) {
    return null;
  }
  return dx > dy ? [x2, y1] : [x1, y2];
}

// Фигура, которая приехала с другого поля: начинает оттуда и едет на своё
function Piece({ kind, isWhite, moving, isFlipped }) {
  const className = isWhite ? 'whitePiece' : 'blackPiece';
  if (!moving) {
    return <ChessPiece kind={kind} className={className} />;
  }
  const from = getPlace(moving.from, isFlipped);
  const to = getPlace(moving.to, isFlipped);
  const corner = getCorner(from, to) ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const shift = ([x, y]) => `${(x - to[0]) * 100}% ${(y - to[1]) * 100}%`;
  return (
    <span className={styles.moving} style={{ '--from': shift(from), '--middle': shift(corner) }}>
      <ChessPiece kind={kind} className={className} />
    </span>
  );
}

function Arrow({ from, to, isFlipped }) {
  const start = getPlace(from, isFlipped);
  const end = getPlace(to, isFlipped);
  const points = [start, getCorner(start, end), end].filter(Boolean).map(([x, y]) => [x + 0.5, y + 0.5]);
  const [x1, y1] = points.at(-2);
  const [x2, y2] = points.at(-1);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  // Линия чуть короче: конец закрывает наконечник
  const line = [...points.slice(0, -1), [x2 - 0.3 * Math.cos(angle), y2 - 0.3 * Math.sin(angle)]];
  return (
    <svg className={styles.arrow} viewBox="0 0 8 8" aria-hidden="true">
      <polyline points={line.map((point) => point.join()).join(' ')} />
      <path
        d="M0 0L-.42 -.28V.28z"
        transform={`translate(${x2} ${y2}) rotate(${(angle * 180) / Math.PI})`}
      />
    </svg>
  );
}

// Без onSquare доска просто показывает позицию. С onSquare каждое поле — кнопка.
// marked: выделенные поля, например ['e1', 'e8'], last: прошлый ход. targets: куда можно пойти,
// hinted: подсказка, checked: король под шахом, movable: чьи фигуры можно тащить (w или b).
// circles: поля в кружках, arrow: стрелка { from, to }, moving: фигура приезжает на to с поля from.
// isFlipped: чёрные внизу
export function ChessBoard({
  fen,
  marked = [],
  last = [],
  targets = [],
  hinted = [],
  circles = [],
  arrow,
  moving,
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
            circles.includes(name) && styles.circle,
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
              {kind && (
                <Piece
                  // Новый ключ: одинаковый ход подряд тоже нужно показать с начала
                  key={name === moving?.to ? moving.from : 'still'}
                  kind={kind}
                  isWhite={isWhite}
                  moving={name === moving?.to ? moving : null}
                  isFlipped={isFlipped}
                />
              )}
            </Square>
          );
        })}
        {arrow && <Arrow {...arrow} isFlipped={isFlipped} />}
      </div>
      {!hideTurn && <p className={styles.turn}>{t.turn[fen.split(' ')[1]]}</p>}
    </div>
  );
}
