import Link from 'next/link';
import { UserAvatar } from '@/components/character/UserAvatar';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { getMatchPath, getTimeName } from '@/lib/chess/match';
import styles from '../ChessHome.module.css';

// Партии с друзьями: начатые, свои приглашения и зовущие на реванш. Нет ни одной — блока нет.
// Не загрузились — тоже нет: остальная страница шахмат работает и без них
export function MatchList() {
  const { ui } = useLocale();
  const { data, refresh } = useApi('/chess/matches');
  useEveryMinute(refresh);
  if (!data?.length) {
    return null;
  }
  return (
    <>
      <h2>{ui.chess.match.list}</h2>
      <ul className={styles.games}>
        {data.map((match) => (
          <li key={match.code}>
            <MatchRow match={match} />
          </li>
        ))}
      </ul>
    </>
  );
}

function getStatus({ status, isMyTurn }, ui) {
  const t = ui.chess.match;
  if (status === 'waiting') {
    return t.waiting;
  }
  if (status === 'finished') {
    return t.wantsRematch;
  }
  return isMyTurn ? ui.cabinet.chessRoom.yourTurn : t.rivalTurn;
}

function MatchRow({ match }) {
  const { ui, formatDateTime, fill } = useLocale();
  const t = ui.chess.match;
  const { code, status, time, name, hero, equipped, isMyTurn, inviteUntil } = match;
  const isWaiting = status === 'waiting';
  const isForMe = status === 'finished' || isMyTurn;
  return (
    <Link href={getMatchPath(code)} className={styles.game}>
      <span className={styles.portrait}>
        <UserAvatar hero={isWaiting ? 'queen' : hero} equipped={equipped} />
      </span>
      <span className={styles.who}>
        <strong dir="auto">{isWaiting ? t.invite : (name ?? t.someone)}</strong>
        <small>{getTimeName(time, ui)}</small>
      </span>
      <span className={styles.end}>
        <strong className={isForMe ? styles.win : undefined}>{getStatus(match, ui)}</strong>
        {isWaiting && <small>{fill(t.until, { date: formatDateTime(inviteUntil) })}</small>}
      </span>
    </Link>
  );
}
