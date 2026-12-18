import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import styles from './CourseCardBig.module.css';

// Большая цветная карточка с героем раздела: на странице курса и при регистрации
export function CourseCardBig({ hero, heroState, title, titleAs: Title = 'h2', children }) {
  return (
    <div className={styles.card} style={HERO_THEMES[hero]}>
      <div className={styles.text}>
        <Title className={styles.title}>{title}</Title>
        {children}
      </div>
      <Character hero={hero} state={heroState} className={styles.hero} decorative />
    </div>
  );
}
