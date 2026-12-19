'use client';

import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './Intro.module.css';
import { Stairs } from './Stairs';

// Первый экран
export function Intro({ startHref }) {
  const { ui } = useLocale();
  return (
    <Section tone="primary">
      <div className={styles.grid}>
        <div>
          <h1>{ui.home.title}</h1>
          <p>{ui.home.text}</p>
          <Button href={startHref} variant="light">
            {ui.home.start}
          </Button>
        </div>
        <Stairs />
      </div>
    </Section>
  );
}
