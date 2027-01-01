import { useLocale } from '@/context/LocaleContext';
import { getTimeName } from '@/lib/chess/match';
import styles from './Match.module.css';

// Условия партии: за кого играть и сколько времени
export function MatchTerms({ side, time }) {
  const { ui } = useLocale();
  const t = ui.cabinet.chessRoom;
  return (
    <dl className={styles.terms}>
      <div>
        <dt>{t.side}</dt>
        <dd>{t.sides[side]}</dd>
      </div>
      <div>
        <dt>{t.time}</dt>
        <dd>{getTimeName(time, ui)}</dd>
      </div>
    </dl>
  );
}
