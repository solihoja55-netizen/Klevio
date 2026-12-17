import { Character } from '@/components/character/Character';
import { HEROES } from '@/components/character/heroes';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';
import styles from './Team.module.css';

const t = ru.home.team;

export function Team({ startHref }) {
  return (
    <Section tone="primary">
      <div className={styles.center}>
        <div className={styles.heroes}>
          {Object.keys(HEROES).map((hero) => (
            <Character key={hero} hero={hero} className={styles.hero} />
          ))}
        </div>
        <h2>{t.title}</h2>
        <p className={styles.text}>{t.text}</p>
        <Button href={startHref} variant="light">
          {t.choose}
        </Button>
      </div>
    </Section>
  );
}
