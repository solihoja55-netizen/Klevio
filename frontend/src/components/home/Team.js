'use client';

import { Character } from '@/components/character/Character';
import { HEROES } from '@/components/character/heroes';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './Team.module.css';

export function Team({ startHref }) {
  const { ui } = useLocale();
  const t = ui.home.team;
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
