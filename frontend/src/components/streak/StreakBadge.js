import Link from 'next/link';
import { useLocale } from '@/context/LocaleContext';
import { useStreak } from '@/context/StreakContext';
import { Flame } from './Flame';
import { getHint } from './getHint';
import styles from './StreakBadge.module.css';

// Огонёк и число дней в шапке. Ведёт к заданиям дня, там карточка серии.
// Пока серия не загрузилась, места не занимает
export function StreakBadge() {
  const { ui, plural, formatNumber } = useLocale();
  const t = ui.streak;
  const { data } = useStreak();
  if (!data) {
    return null;
  }
  const label = `${t.title}: ${plural(data.current, t.dayCount)}. ${getHint(data, t)}`;
  return (
    <Link href="/learn/tasks" className={styles.badge} aria-label={label} title={label}>
      <Flame isLit={data.isTodayDone} />
      {formatNumber(data.current)}
    </Link>
  );
}
