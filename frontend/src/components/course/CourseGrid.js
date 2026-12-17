import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './cards.module.css';
import { CourseCard } from './CourseCard';

// getHero(course) → герой карточки. total: сколько курсов всего, если пришли не все
export function CourseGrid({ courses, total, getHero }) {
  return (
    <>
      <ul className={`${styles.grid} ${styles.courses}`}>
        {courses.map((course, i) => (
          <li key={course._id}>
            <CourseCard course={course} hero={getHero(course)} index={i} />
          </li>
        ))}
      </ul>
      {total > courses.length && (
        <p className={styles.note}>{fill(ru.catalog.partial, { shown: courses.length, total })}</p>
      )}
    </>
  );
}
