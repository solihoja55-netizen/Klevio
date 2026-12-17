import styles from './Section.module.css';

// Полоса на всю ширину экрана с содержимым по центру.
// tone: plain (обычный фон), tint (голубоватый), primary (синий)
export function Section({ tone = 'plain', children }) {
  return (
    <section className={`${styles.section} ${styles[tone]}`}>
      <div className={styles.inner}>{children}</div>
    </section>
  );
}
