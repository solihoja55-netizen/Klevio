import { Diamond } from '@/components/ui/Diamond';
import { LockIcon } from '@/components/ui/LockIcon';
import { useLocale } from '@/context/LocaleContext';
import styles from './FirstLessons.module.css';

const SHOWN = 5;

// С чего начинается курс. Открывают уроки уже в кабинете
export function FirstLessons({ lessons }) {
  const { ui } = useLocale();
  const t = ui.course;

  return (
    <div>
      <h2>{t.lessons}</h2>
      {lessons.length === 0 ? (
        <p className={styles.soft}>{t.lessonsSoon}</p>
      ) : (
        <>
          <LessonList lessons={lessons} />
          <p className={styles.soft}>
            {t.reward} <Diamond />
            <span className="visually-hidden">{ui.header.diamonds}</span>
          </p>
        </>
      )}
    </div>
  );
}

// Первые уроки и сколько их ещё. isLocked: раздел пока закрыт, у уроков стоит замок
export function LessonList({ lessons, isLocked = false }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.course;
  const rest = lessons.length - SHOWN;

  return (
    <>
      {isLocked && <p className={styles.soft}>{t.path.locked}</p>}
      <ol className={`${styles.list} ${isLocked ? styles.locked : ''}`}>
        {lessons.slice(0, SHOWN).map(({ _id, title }) => (
          <li key={_id}>
            <span className={styles.name}>{title}</span>
            {isLocked && <LockIcon className={styles.lock} />}
          </li>
        ))}
      </ol>
      {rest > 0 && <p className={styles.soft}>{fill(t.more, { lessons: plural(rest, t.lessonCount) })}</p>}
    </>
  );
}
