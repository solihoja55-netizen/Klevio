import { Character } from '@/components/character/Character';
import { Button } from '@/components/ui/Button';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { isChess } from '@/lib/chess/isChess';
import { PageState } from '../PageState';
import styles from './ChessHome.module.css';
import { GameHistory } from './GameHistory';
import { MatchList } from './match/MatchList';

// Главная страница шахмат: рейтинг, куда пойти играть, статистика и последние партии
export function ChessHome() {
  const { ui } = useLocale();
  const state = useApi('/chess');
  return (
    <>
      <h1>{ui.cabinet.nav.chess}</h1>
      <PageState state={state}>{(data) => <Overview data={data} />}</PageState>
    </>
  );
}

function Overview({ data }) {
  const { ui, fill, formatNumber, formatPercent } = useLocale();
  const t = ui.chess;
  const room = ui.cabinet.chessRoom;
  const { tasks, courses, selectCourse } = useCabinet();
  const puzzle = tasks.data?.puzzle;
  const mine = courses.data?.find(({ course }) => isChess(course)); // курс шахмат, если он начат

  const stats = [
    { name: t.stats.solved, value: formatNumber(data.solved) },
    { name: t.stats.accuracy, value: data.accuracy === null ? '—' : formatPercent(data.accuracy) },
    { name: t.stats.best, value: formatNumber(data.best) },
    { name: t.stats.wins, value: `${formatNumber(data.wins)} / ${formatNumber(data.games)}` },
    {
      name: t.match.wins,
      value: `${formatNumber(data.friendWins)} / ${formatNumber(data.friendGames)}`,
    },
  ];
  return (
    <div className={styles.page}>
      <div className={styles.rating}>
        <Character hero="queen" className={styles.hero} decorative />
        <p>
          {t.rating}
          <strong>{formatNumber(data.rating)}</strong>
        </p>
      </div>

      <div className={styles.play}>
        <Button
          href={mine ? '/learn' : '/categories/chess'}
          onClick={() => mine && selectCourse(mine.course._id)}
        >
          {t.course}
        </Button>
        <Button href="/learn/chess?tab=bot">{t.playBot}</Button>
        <Button href="/learn/chess?tab=online">{t.match.play}</Button>
        {data.hasPuzzles && <Button href="/learn/chess?tab=puzzles">{room.titles.puzzles}</Button>}
        {puzzle && !puzzle.isDone && (
          <Button variant="plain" href="/learn/chess?tab=daily">
            {ui.cabinet.chess.title}
          </Button>
        )}
        <Button variant="plain" href="/learn/chess?tab=friend">
          {room.titles.friend}
        </Button>
      </div>
      <p className={styles.soft}>{fill(t.winsLeft, { count: formatNumber(data.paidWinsLeft) })}</p>

      <MatchList />

      <h2>{t.stats.title}</h2>
      <dl className={styles.stats}>
        {stats.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2>{t.history}</h2>
      <GameHistory />
    </div>
  );
}
