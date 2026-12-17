import styles from './Section.module.css';

// Полоса на всю ширину экрана с содержимым по центру.
// tone: plain (обычный фон), tint (голубоватый), primary (синий)
// id нужен, чтобы прокрутить к полосе по ссылке #id
export function Section({ tone = 'plain', id, children }) {
  return (
    <section id={id} className={`${styles.section} ${styles[tone]}`}>
      <div className={styles.inner}>{children}</div>
    </section>
  );
}
