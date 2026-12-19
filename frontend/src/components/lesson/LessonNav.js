import Link from 'next/link';
import { useLocale } from '@/context/LocaleContext';
import styles from './LessonNav.module.css';

// У первого урока нет прошлого, у последнего нет следующего
export function LessonNav({ previous, next }) {
  const { ui } = useLocale();
  const t = ui.lesson;
  if (!previous && !next) {
    return null;
  }
  return (
    <nav className={styles.nav} aria-label={t.nav}>
      {previous && (
        <Link href={`/lessons/${previous._id}`} className={styles.link}>
          <span className={styles.label}>
            <span className="arrow" aria-hidden="true">
              ←
            </span>{' '}
            {t.previous}
          </span>
          <span dir="auto">{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link href={`/lessons/${next._id}`} className={`${styles.link} ${styles.next}`}>
          <span className={styles.label}>
            {t.next}{' '}
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </span>
          <span dir="auto">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
