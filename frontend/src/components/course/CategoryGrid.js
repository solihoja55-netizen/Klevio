import Link from 'next/link';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useLocale } from '@/context/LocaleContext';
import styles from './cards.module.css';
import { getCategoryHero } from './categoryHeroes';

export function CategoryGrid({ categories }) {
  const { ui, plural, getName } = useLocale();
  return (
    <ul className={`${styles.grid} ${styles.categories}`}>
      {categories.map(({ _id, slug, name, courseCount }) => {
        const hero = getCategoryHero(slug);
        return (
          <li key={_id}>
            <Link href={`/categories/${slug}`} className={styles.card} style={HERO_THEMES[hero]}>
              <span className={styles.name}>{getName(name)}</span>
              <span>{plural(courseCount, ui.courseCount)}</span>
              <span className={styles.figure}>
                <Character hero={hero} decorative />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
