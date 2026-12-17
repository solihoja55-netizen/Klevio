import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { BackLink } from './BackLink';
import styles from './Banner.module.css';

// Верх страницы раздела или курса: цвет и герой раздела.
// back: ссылка на уровень выше, { href, text }
export function Banner({ hero, heroState, back, title, children }) {
  return (
    <section className={styles.banner} style={HERO_THEMES[hero]}>
      <div className={styles.inner}>
        <div className={styles.text}>
          <BackLink {...back} />
          <h1>{title}</h1>
          {children}
        </div>
        <Character hero={hero} state={heroState} className={styles.hero} decorative />
      </div>
    </section>
  );
}
