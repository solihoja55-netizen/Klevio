import { useLocale } from '@/context/LocaleContext';
import styles from './StatusTag.module.css';

// «Открыт» или «Скоро» с замком: состояние видно не только по цвету
export function StatusTag({ isOpen }) {
  const { ui } = useLocale();
  return (
    <span className={`${styles.tag} ${isOpen ? styles.open : styles.soon}`}>
      {!isOpen && (
        <svg className={styles.lock} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="3" y="7" width="10" height="8" rx="2" fill="currentColor" />
        </svg>
      )}
      {isOpen ? ui.course.open : ui.course.soon}
    </span>
  );
}
