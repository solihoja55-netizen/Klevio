import styles from './Chess.module.css';

export const SIDES = ['w', 'random', 'b'];

// Выбор одного варианта кнопками. columns — сколько кнопок в ряду
export function Choice({ title, items, value, onChange, columns = 3 }) {
  return (
    <div className={styles.choice} role="group" aria-label={title}>
      <h3>{title}</h3>
      <div className={styles.options} style={{ '--columns': columns }}>
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            className={styles.option}
            aria-pressed={item.value === value}
            onClick={() => onChange(item.value)}
          >
            {item.text}
          </button>
        ))}
      </div>
    </div>
  );
}
