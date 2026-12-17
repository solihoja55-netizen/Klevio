import ru from '@/locales/ru.json';
import styles from './LessonList.module.css';

const t = ru.course;

// completed: id пройденных уроков. Страницы урока ещё нет, поэтому это пока не ссылки
export function LessonList({ lessons, completed = [] }) {
  if (lessons.length === 0) {
    return <p className={styles.empty}>{t.lessonsSoon}</p>;
  }

  return (
    <ol className={styles.list}>
      {lessons.map(({ _id, title }, i) => {
        const isDone = completed.includes(_id);
        return (
          <li key={_id} className={`${styles.lesson} ${isDone ? styles.done : ''}`}>
            <span className={styles.number} aria-hidden="true">
              {isDone ? '✓' : i + 1}
            </span>
            <span className={styles.title}>{title}</span>
            {isDone && <span className={styles.status}>{t.done}</span>}
          </li>
        );
      })}
    </ol>
  );
}
