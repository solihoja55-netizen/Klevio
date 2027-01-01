import Link from 'next/link';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import styles from './LeagueBadge.module.css';
import { getLeagueName } from './getLeagueName';
import { LeagueIcon } from './LeagueIcon';

// Значок лиги в шапке кабинета. У админов и у тех, кто вышел из лиг, его нет
export function LeagueBadge() {
  const { ui, fill } = useLocale();
  const { data } = useCabinet().league;
  if (!data || data.status === 'staff' || data.status === 'hidden') {
    return null;
  }
  const league = data.leagues.find(({ key }) => key === data.league);
  const label = fill(ui.league.current, { name: getLeagueName(league, ui) });
  return (
    <Link href="/learn/league" className={styles.badge} aria-label={label} title={label}>
      <LeagueIcon color={league.color} className={styles.icon} />
    </Link>
  );
}
