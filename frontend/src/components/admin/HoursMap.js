import { useLocale } from '@/context/LocaleContext';
import styles from './HoursMap.module.css';

const HOURS = Array.from({ length: 12 }, (_, i) => i * 2); // 0, 2, … 22

function formatHours(hour) {
  return `${hour}:00–${hour + 2}:00`;
}

// Чем темнее клетка, тем больше учеников занималось в это время.
// hours: [{ weekday: 1–7, hour, count }], пустых клеток в ответе нет
export function HoursMap({ hours }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.admin.overview;
  const counts = new Map(hours.map(({ weekday, hour, count }) => [`${weekday}-${hour}`, count]));
  const max = Math.max(...hours.map(({ count }) => count));
  const best = hours.find(({ count }) => count === max);

  return (
    <>
      <div className={styles.map} dir="ltr" role="img" aria-label={t.hours}>
        {t.weekdays.map((name, i) => (
          <Row key={name} name={name} weekday={i + 1} counts={counts} max={max} />
        ))}
        <span />
        {HOURS.map((hour) => (
          <span key={hour} className={styles.hour}>
            {hour % 6 === 0 ? `${hour}:00` : ''}
          </span>
        ))}
      </div>
      <p className={styles.note}>
        {fill(t.bestTime, {
          day: t.weekdays[best.weekday - 1],
          hours: formatHours(best.hour),
          students: plural(best.count, t.visits),
        })}
      </p>
    </>
  );
}

function Row({ name, weekday, counts, max }) {
  return (
    <>
      <span>{name}</span>
      {HOURS.map((hour) => {
        const count = counts.get(`${weekday}-${hour}`) ?? 0;
        return (
          <i
            key={hour}
            title={`${name}, ${formatHours(hour)}: ${count}`}
            className={count > 0 ? styles.full : undefined}
            style={count > 0 ? { opacity: 0.25 + (0.75 * count) / max } : undefined}
          />
        );
      })}
    </>
  );
}
