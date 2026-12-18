import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import styles from './Admin.module.css';

// Герой в цветном квадрате. children — что показать вместо героя, например значок курса
export function HeroIcon({ hero, children }) {
  return (
    <span className={styles.icon} style={HERO_THEMES[hero]} aria-hidden="true">
      {children ?? <Character hero={hero} decorative />}
    </span>
  );
}
