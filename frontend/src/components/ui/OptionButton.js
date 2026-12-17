import styles from './OptionButton.module.css';

// Вариант ответа. state: idle, selected, correct, wrong
export function OptionButton({ state = 'idle', children, ...props }) {
  return (
    <button type="button" className={`${styles.option} ${styles[state]}`} {...props}>
      {children}
    </button>
  );
}
