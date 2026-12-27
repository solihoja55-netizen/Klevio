import Link from 'next/link';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useLocale } from '@/context/LocaleContext';
import styles from './cards.module.css';
import { getSubjectHref } from './subjects';

// Карточки предметов. Вид тот же, что у курсов, но вместо статуса — сколько внутри курсов и уроков
export function SubjectGrid({ subjects, slug, hero }) {
  const { ui, plural, getName } = useLocale();
  return (
    <ul className={`${styles.grid} ${styles.courses}`}>
      {subjects.map(({ name, icon, courses, lessonCount }, i) => (
        <li key={name}>
          <Link
            href={getSubjectHref(slug, name)}
            className={styles.card}
            style={{ ...HERO_THEMES[hero], '--delay': `${i * -0.73}s` }}
          >
            <span className={styles.name}>{getName(name)}</span>
            <span className={styles.status}>
              {plural(courses.length, ui.courseCount)}
              <br />
              {plural(lessonCount, ui.course.lessonCount)}
            </span>
            <span className={styles.figure}>
              <Character hero={hero} decorative />
              <span className={styles.badge} aria-hidden="true">
                {icon}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
