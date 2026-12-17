import Link from 'next/link';
import ru from '@/locales/ru.json';
import styles from './LessonNav.module.css';

const t = ru.lesson;

// У первого урока нет прошлого, у последнего нет следующего
export function LessonNav({ previous, next }) {
  if (!previous && !next) {
    return null;
  }
  return (
    <nav className={styles.nav} aria-label={t.nav}>
      {previous && (
        <Link href={`/lessons/${previous._id}`} className={styles.link}>
          <span className={styles.label}>← {t.previous}</span>
          {previous.title}
        </Link>
      )}
      {next && (
        <Link href={`/lessons/${next._id}`} className={`${styles.link} ${styles.next}`}>
          <span className={styles.label}>{t.next} →</span>
          {next.title}
        </Link>
      )}
    </nav>
  );
}
