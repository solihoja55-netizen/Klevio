import styles from './EmptyState.module.css';

// Сообщение вместо содержимого. children — кнопка, если человеку есть что сделать.
// titleAs="h1", когда сообщение занимает всю страницу
export function EmptyState({ title, text, titleAs: Title = 'h2', children }) {
  return (
    <div className={styles.state}>
      <Title className={styles.title}>{title}</Title>
      {text && <p className={styles.text}>{text}</p>}
      {children}
    </div>
  );
}
