import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { ChessPiece } from '@/components/chess/ChessPiece';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { BOTS } from '@/lib/chess/bot';
import { getCaptured } from '@/lib/chess/rules';
import styles from './Chess.module.css';

const LOW_TIME_MS = 30_000;

// 272000 → «4:32»
function formatTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function getPlayer({ color, mode, party, user }, locale) {
  const { ui } = locale;
  const t = ui.cabinet.chessRoom;
  if (mode === 'friend') {
    return color === 'w'
      ? { hero: 'book', name: ui.lesson.white }
      : { hero: 'robot', name: ui.lesson.black };
  }
  // Пока партия не началась, «Случайно» показываем как игру белыми
  const me = party.game?.me ?? (party.settings.side === 'b' ? 'b' : 'w');
  if (color === me) {
    return { hero: user.hero, name: t.you };
  }
  const { hero } = BOTS[party.settings.bot];
  return { hero, name: ui.heroes[hero] };
}

// Строка игрока над доской и под ней: кто это, что он взял и сколько времени осталось
export function PlayerRow({ color, mode, party }) {
  const locale = useLocale();
  const { ui } = locale;
  const t = ui.cabinet.chessRoom;
  const { user } = useCabinet();
  const { hero, name } = getPlayer({ color, mode, party, user }, locale);
  const { pieces, lead } = getCaptured(party.chess, color);
  const names = pieces.map((kind) => ui.lesson.pieces[kind]).join(', ');
  const left = party.game?.clock?.[color];
  const isOn = party.chess.turn() === color && !party.result;

  return (
    <div className={styles.player}>
      <span className={styles.face} style={HERO_THEMES[hero]}>
        <Character hero={hero} decorative />
      </span>
      <div className={styles.who}>
        <strong>{name}</strong>
        <div className={styles.captured}>
          {names && <span className="visually-hidden">{`${t.took}: ${names}`}</span>}
          {pieces.map((kind, i) => (
            <ChessPiece key={i} kind={kind} className={color === 'w' ? 'blackPiece' : 'whitePiece'} />
          ))}
          {lead > 0 && <b>+{lead}</b>}
        </div>
      </div>
      {left !== undefined && (
        <span
          className={`${styles.clock} ${isOn ? styles.on : ''} ${left < LOW_TIME_MS ? styles.low : ''}`}
        >
          {formatTime(left)}
        </span>
      )}
    </div>
  );
}
