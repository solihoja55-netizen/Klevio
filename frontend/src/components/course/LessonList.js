import Link from 'next/link';
import ru from '@/locales/ru.json';
import styles from './LessonList.module.css';

const t = ru.course;

// completed: id пройденных уроков. isOpen: курс опубликован, уроки можно открывать.
// Гостю и тому, кто не начал курс, страница урока сама объяснит, что делать
export function LessonList({ lessons, completed = [], isOpen }) {
  if (lessons.length === 0) {
    return <p className={styles.empty}>{t.lessonsSoon}</p>;
  }

  return (
    <ol className={styles.list}>
      {lessons.map(({ _id, title }, i) => {
        const isDone = completed.includes(_id);
        const className = `${styles.lesson} ${isDone ? styles.done : ''}`;
        const content = (
          <>
            <span className={styles.number} aria-hidden="true">
              {isDone ? '✓' : i + 1}
            </span>
            <span className={styles.title}>{title}</span>
            {isDone && <span className={styles.status}>{t.done}</span>}
          </>
        );

        return (
          <li key={_id}>
            {isOpen ? (
              <Link href={`/lessons/${_id}`} className={`${className} ${styles.link}`}>
                {content}
              </Link>
            ) : (
              <div className={className}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
