import { useLocale } from '@/context/LocaleContext';
import styles from './Ring.module.css';

const LENGTH = 2 * Math.PI * 40; // длина окружности радиусом 40

// Кольцо с процентом. percent: null — считать ещё не из чего
export function Ring({ percent, text, color = '#1668e3' }) {
  const { formatPercent } = useLocale();
  return (
    <div className={styles.ring}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className={styles.track} cx="50" cy="50" r="40" />
        {percent > 0 && (
          <circle
            className={styles.value}
            cx="50"
            cy="50"
            r="40"
            stroke={color}
            strokeDasharray={`${(percent / 100) * LENGTH} ${LENGTH}`}
            transform="rotate(-90 50 50)"
          />
        )}
      </svg>
      <b>{percent === null ? '—' : formatPercent(percent)}</b>
      <span>{text}</span>
    </div>
  );
}
