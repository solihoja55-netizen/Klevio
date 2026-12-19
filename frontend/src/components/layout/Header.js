'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { withNext } from '@/lib/safePath';
import { AccountMenu } from './AccountMenu';
import styles from './Header.module.css';
import { LanguageMenu } from './LanguageMenu';
import { LocaleButton } from './LocaleButton';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { ui } = useLocale();
  const { status } = useAuth();
  // Гость сначала войдёт, а потом вернётся в кабинет
  const cabinetHref = status === 'guest' ? withNext('/login', '/learn') : '/learn';

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label={ui.header.menu}>
        <Link href="/" className={styles.logo}>
          Klevio
        </Link>
        <Link href="/courses" className={styles.link}>
          {ui.header.courses}
        </Link>
        <div className={styles.actions}>
          <LanguageMenu />
          <Link href={cabinetHref} className={styles.cabinet}>
            {ui.header.cabinet}
          </Link>
        </div>
      </nav>
      <AccountMenu />
      <div className={styles.settings}>
        <LocaleButton />
        <ThemeToggle />
      </div>
    </header>
  );
}
