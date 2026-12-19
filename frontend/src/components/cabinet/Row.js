import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { useLocale } from '@/context/LocaleContext';
import styles from './Row.module.css';

// Строка «герой, название, подпись» и кнопка справа (children)
export function Row({ hero, wear, title, text, children }) {
  return (
    <li className={styles.row}>
      <span className={styles.avatar} style={HERO_THEMES[hero]}>
        <Character hero={hero} wear={wear} decorative />
      </span>
      <span className={styles.title}>
        <bdi>{title}</bdi>
        {text && <small>{text}</small>}
      </span>
      {children}
    </li>
  );
}

// Начатый курс и сколько уроков пройдено
export function CourseRow({ course, progress, children }) {
  const { ui, fill, getName } = useLocale();
  return (
    <Row
      hero={getCategoryHero(course.category?.slug)}
      title={getName(course.title)}
      text={fill(ui.cabinet.courses.progress, {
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
