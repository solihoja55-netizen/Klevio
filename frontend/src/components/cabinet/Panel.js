import styles from './Panel.module.css';

// Карточка с рамкой: задания, подсказки, формы
export function Panel({ title, children }) {
  return (
    <section className={styles.panel}>
      {title && <h3 className={styles.title}>{title}</h3>}
      {children}
    </section>
  );
}
