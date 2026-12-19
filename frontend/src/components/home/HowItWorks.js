'use client';

import { Character } from '@/components/character/Character';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './HowItWorks.module.css';
import { SectionTitle } from './SectionTitle';

export function HowItWorks() {
  const { ui } = useLocale();
  const t = ui.home.how;
  return (
    <Section>
      <SectionTitle title={t.title} text={t.text} />
      <ol className={styles.steps}>
        {t.steps.map((step) => (
          <li key={step.hero}>
            <Character hero={step.hero} className={styles.hero} decorative />
            <h3 className={styles.title}>{step.title}</h3>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
