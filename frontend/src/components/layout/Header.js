'use client';

import Link from 'next/link';
import { useLocale } from '@/context/LocaleContext';
import { AccountMenu } from './AccountMenu';
import styles from './Header.module.css';
import { LocaleButton } from './LocaleButton';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { ui } = useLocale();

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label={ui.header.menu}>
        <Link href="/" className={styles.logo}>
          Klevio
        </Link>
        <Link href="/courses" className={styles.link}>
          {ui.header.courses}
        </Link>
      </nav>
      <AccountMenu />
      <div className={styles.settings}>
        <LocaleButton />
        <ThemeToggle />
      </div>
    </header>
  );
}
