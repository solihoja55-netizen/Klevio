import styles from './Flame.module.css';

// Огонёк серии. isLit: сегодня уже занимались, иначе он серый
export function Flame({ isLit }) {
  return (
    <svg
      className={`${styles.flame} ${isLit ? styles.lit : ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        className={styles.outer}
        d="M13 1c1 4 7 7 7 13.5A8 8 0 0 1 12 23a8 8 0 0 1-8-8.5C4 11 6 9 7 6c1.5 1 2.3 2.3 2.5 4C11.5 8 13 5 13 1z"
      />
      <path
        className={styles.inner}
        d="M12.5 11c.5 2.5 3.5 3.5 3.5 7a4 4 0 0 1-8 0c0-2 1.2-3 1.7-4.5.9.4 1.3 1 1.5 1.7.8-1 1.3-2.5 1.3-4.2z"
      />
    </svg>
  );
}
