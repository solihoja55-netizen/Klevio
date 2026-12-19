import { Diamond } from '@/components/ui/Diamond';
import { useLocale } from '@/context/LocaleContext';
import styles from './FirstLessons.module.css';

const SHOWN = 5;

// С чего начинается курс. Открывают уроки уже в кабинете
export function FirstLessons({ lessons }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.course;
  const rest = lessons.length - SHOWN;

  return (
    <div>
      <h2>{t.lessons}</h2>
      {lessons.length === 0 ? (
        <p className={styles.soft}>{t.lessonsSoon}</p>
      ) : (
        <>
          <ol className={styles.list}>
            {lessons.slice(0, SHOWN).map(({ _id, title }) => (
              <li key={_id}>{title}</li>
            ))}
          </ol>
          {rest > 0 && <p className={styles.soft}>{fill(t.more, { lessons: plural(rest, t.lessonCount) })}</p>}
          <p className={styles.soft}>
            {t.reward} <Diamond />
            <span className="visually-hidden">{ui.header.diamonds}</span>
          </p>
        </>
      )}
    </div>
  );
}
