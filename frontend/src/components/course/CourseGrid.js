import { useLocale } from '@/context/LocaleContext';
import styles from './cards.module.css';
import { CourseCard } from './CourseCard';

// getHero(course) → герой карточки. total: сколько курсов всего, если пришли не все.
// isMuted: курсы «Скоро» серые
export function CourseGrid({ courses, total, getHero, isMuted = false }) {
  const { ui, fill } = useLocale();
  return (
    <>
      <ul className={`${styles.grid} ${styles.courses} ${isMuted ? styles.muted : ''}`}>
        {courses.map((course, i) => (
          <li key={course._id}>
            <CourseCard course={course} hero={getHero(course)} index={i} />
          </li>
        ))}
      </ul>
      {total > courses.length && (
        <p className={styles.note}>{fill(ui.catalog.partial, { shown: courses.length, total })}</p>
      )}
    </>
  );
}
