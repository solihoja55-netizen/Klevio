import { useEffect, useMemo, useState } from 'react';
import { UserAvatar } from '@/components/character/UserAvatar';
import { PlayBoard } from '@/components/chess/PlayBoard';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { getTimeLeft, parseMove } from '@/lib/chess/match';
import { replay } from '@/lib/chess/rules';
import styles from '../Chess.module.css';
import { MoveList } from '../MoveList';
import { PlayerLine } from '../PlayerLine';
import { MatchButtons } from './MatchButtons';
import { MatchNotice } from './MatchNotice';
import { MatchTalk } from './MatchTalk';

// Партия с другом: доска, часы, ходы и кнопки
export function MatchBoard({ party }) {
  const { match, pending, move } = party;
  const { color, moves: played, status } = match;
  const [view, setView] = useState(null); // после какого хода показать доску, null — как сейчас
  const [isTurned, setIsTurned] = useState(false);

  // played каждый раз новый массив, а доску пересчитываем, только когда ходы изменились
  const line = played.join(' ');
  const moves = useMemo(() => {
    const list = line ? line.split(' ').map(parseMove) : [];
    return pending && pending.played === list.length
      ? [...list, { from: pending.from, to: pending.to, promotion: pending.promotion }]
      : list;
  }, [line, pending]);
  const chess = useMemo(() => replay(moves), [moves]);
  const shown = useMemo(
    () => (view === null ? chess : replay(moves.slice(0, view))),
    [chess, moves, view],
  );
  useEffect(() => setView(null), [moves.length]); // соперник сходил: возвращаемся к партии

  const canMove = status === 'active' && !pending && view === null && chess.turn() === color;
  const isFlipped = (color === 'b') !== isTurned;
  const [top, bottom] = isFlipped ? ['w', 'b'] : ['b', 'w'];
  return (
    <div className={styles.layout}>
      <div className={styles.table}>
        <Player color={top} chess={chess} party={party} />
        <div className={styles.board}>
          <PlayBoard
            chess={shown}
            color={canMove ? color : null}
            lastMove={moves[(view ?? moves.length) - 1]}
            hinted={[]}
            onMove={move}
            onBlocked={() => setView(null)}
            isFlipped={isFlipped}
          />
        </div>
        <Player color={bottom} chess={chess} party={party} />
        <MatchNotice party={party} />
      </div>
      <div>
        <div className={styles.panel}>
          <MatchTalk match={match} chess={chess} />
          <MoveList
            chess={chess}
            view={view ?? moves.length}
            onView={(number) => setView(number === moves.length ? null : number)}
            onTurn={() => setIsTurned(!isTurned)}
          />
        </div>
        <MatchButtons party={party} />
      </div>
    </div>
  );
}

const TICK_MS = 200;

// Идут ли часы, решает сервер. Таймер здесь, а не выше: иначе доска перерисовывалась бы пять раз в секунду
function useTimeLeft({ match, pending }, color) {
  const { clocks, clockStartsIn, moves } = match;
  const isMyTurnNow = color === (moves.length % 2 === 0 ? 'w' : 'b');
  const isTicking = clockStartsIn !== null && isMyTurnNow && !pending;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    setNow(Date.now());
    if (!isTicking) {
      return undefined;
    }
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [isTicking, match.version]);
  return clocks ? getTimeLeft(match, color, now) : null;
}

function Player({ color, chess, party }) {
  const { ui, formatNumber } = useLocale();
  const { user } = useCabinet();
  const { match } = party;
  const left = useTimeLeft(party, color);
  const isMe = color === match.color;
  const { hero, equipped } = isMe ? user : match.rival;
  return (
    <PlayerLine
      color={color}
      chess={chess}
      face={
        <span className={styles.portrait}>
          <UserAvatar hero={hero} equipped={equipped} />
        </span>
      }
      name={isMe ? ui.cabinet.chessRoom.you : (match.rival.name ?? ui.chess.match.someone)}
      note={isMe ? null : `${ui.chess.rating}: ${formatNumber(match.rival.rating)}`}
      left={left}
      isOn={match.status === 'active' && chess.turn() === color}
    />
  );
}
