import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Row.module.css';

// Строка «герой, название, подпись» и кнопка справа (children)
export function Row({ hero, wear, title, text, children }) {
  return (
    <li className={styles.row}>
      <span className={styles.avatar} style={HERO_THEMES[hero]}>
        <Character hero={hero} wear={wear} decorative />
      </span>
      <span className={styles.title}>
        {title}
        {text && <small>{text}</small>}
      </span>
      {children}
    </li>
  );
}

// Начатый курс и сколько уроков пройдено
export function CourseRow({ course, progress, children }) {
  return (
    <Row
      hero={getCategoryHero(course.category?.slug)}
      title={course.title}
      text={fill(ru.cabinet.courses.progress, {
        done: progress.completedLessons.length,
        total: progress.total,
      })}
    >
      {children}
    </Row>
  );
}

export function RowList({ children }) {
  return <ul className={styles.list}>{children}</ul>;
}
