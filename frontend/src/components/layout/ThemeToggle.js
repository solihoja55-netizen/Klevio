'use client';

import { useLocale } from '@/context/LocaleContext';
import { useTheme } from '@/context/ThemeContext';
import styles from './ThemeToggle.module.css';

// В разметке обе картинки, нужную показывает CSS. Так она верна ещё до запуска React
export function ThemeToggle() {
  const { ui } = useLocale();
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggleTheme}
      aria-label={ui.header.toggleTheme}
      title={ui.header.toggleTheme}
    >
      <svg className={styles.moon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" fill="currentColor" />
      </svg>
      <svg className={styles.sun} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="currentColor" />
        <path
          d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100"
          stroke="currentColor"
          strokeWidth="2.500"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
