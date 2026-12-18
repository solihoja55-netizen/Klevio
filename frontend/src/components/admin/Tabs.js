import styles from './Admin.module.css';

// Переключатель. tabs: [{ name, text }]
export function Tabs({ label, tabs, value, onChange }) {
  return (
    <div className={styles.tabs} role="group" aria-label={label}>
      {tabs.map(({ name, text }) => (
        <button
          key={name}
          type="button"
          className={styles.tab}
          aria-pressed={name === value}
          onClick={() => onChange(name)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
