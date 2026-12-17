import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';
import styles from './Intro.module.css';
import { Stairs } from './Stairs';

// Первый экран
export function Intro({ startHref }) {
  return (
    <Section tone="primary">
      <div className={styles.grid}>
        <div>
          <h1>{ru.home.title}</h1>
          <p>{ru.home.text}</p>
          <Button href={startHref} variant="light">
            {ru.home.start}
          </Button>
        </div>
        <Stairs />
      </div>
    </Section>
  );
}
