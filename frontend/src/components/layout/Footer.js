'use client';

import { useLocale } from '@/context/LocaleContext';
import styles from './Footer.module.css';

export function Footer() {
  const { ui } = useLocale();
  return (
    <footer className={styles.footer}>
      <strong className={styles.logo}>Klevio</strong>
      <span>{ui.footer.about}</span>
    </footer>
  );
}
