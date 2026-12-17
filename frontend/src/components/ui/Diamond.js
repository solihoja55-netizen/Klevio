import styles from './Diamond.module.css';

// Значок рядом с числом. Слово «алмазы» добавляет тот, кто его ставит
export function Diamond() {
  return (
    <svg className={styles.diamond} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h12l5 7-11 12L1 10z" fill="#2ba7df" />
      <path d="M6 3h12l-3 7H9zM9 10l3 12 3-12z" fill="#8fdcff" />
    </svg>
  );
}
