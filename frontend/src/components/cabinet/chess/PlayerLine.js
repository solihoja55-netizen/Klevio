import { ChessPiece } from '@/components/chess/ChessPiece';
import { useLocale } from '@/context/LocaleContext';
import { getCaptured } from '@/lib/chess/rules';
import styles from './Chess.module.css';

const LOW_TIME_MS = 30_000;

// 272000 → «4:32»
export function formatTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

// Строка игрока над доской и под ней: кто это, что он взял и сколько времени осталось.
// face — портрет, note — подпись рядом с именем, left — миллисекунды, null — играют без часов,
// isOn — ходит он
export function PlayerLine({ color, chess, face, name, note, left, isOn }) {
  const { ui } = useLocale();
  const { pieces, lead } = getCaptured(chess, color);
  const names = pieces.map((kind) => ui.lesson.pieces[kind]).join(', ');

  return (
    <div className={styles.player}>
      {face}
      <div className={styles.who}>
        <strong>
          <bdi>{name}</bdi>
        </strong>
        {note && <small className={styles.note}>{note}</small>}
        <div className={styles.captured}>
          {names && <span className="visually-hidden">{`${ui.cabinet.chessRoom.took}: ${names}`}</span>}
          {pieces.map((kind, i) => (
            <ChessPiece key={i} kind={kind} className={color === 'w' ? 'blackPiece' : 'whitePiece'} />
          ))}
          {lead > 0 && <b>+{lead}</b>}
        </div>
      </div>
      {left !== null && (
        <span
          className={`${styles.clock} ${isOn ? styles.on : ''} ${left < LOW_TIME_MS ? styles.low : ''}`}
        >
          {formatTime(left)}
        </span>
      )}
    </div>
  );
}
