import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';
import styles from './Faq.module.css';
import { SectionTitle } from './SectionTitle';

const t = ru.home.faq;

// <details> открывается сам, JavaScript не нужен
export function Faq() {
  return (
    <Section>
      <SectionTitle title={t.title} />
      {t.items.map(({ question, answer }) => (
        <details key={question} className={styles.item}>
          <summary className={styles.question}>{question}</summary>
          <p className={styles.answer}>{answer}</p>
        </details>
      ))}
    </Section>
  );
}
