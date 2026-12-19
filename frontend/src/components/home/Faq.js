'use client';

import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './Faq.module.css';
import { SectionTitle } from './SectionTitle';

// <details> открывается сам, JavaScript не нужен
export function Faq() {
  const { ui } = useLocale();
  const t = ui.home.faq;
  return (
    <Section>
      <SectionTitle title={t.title} />
      {t.items.map(({ question, answer }, i) => (
        <details key={i} className={styles.item}>
          <summary className={styles.question}>{question}</summary>
          <p className={styles.answer}>{answer}</p>
        </details>
      ))}
    </Section>
  );
}
