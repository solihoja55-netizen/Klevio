import { Character } from '@/components/character/Character';
import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';
import styles from './HowItWorks.module.css';
import { SectionTitle } from './SectionTitle';

const t = ru.home.how;

export function HowItWorks() {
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
