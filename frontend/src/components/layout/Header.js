'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';
import { AccountMenu } from './AccountMenu';
import styles from './Header.module.css';
import { LanguageMenu } from './LanguageMenu';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { status } = useAuth();
  // Гость сначала войдёт, а потом вернётся в кабинет
  const cabinetHref = status === 'guest' ? withNext('/login', '/learn') : '/learn';

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label={ru.header.menu}>
        <Link href="/" className={styles.logo}>
          Klevio
        </Link>
        <Link href="/courses" className={styles.link}>
          {ru.header.courses}
        </Link>
        <div className={styles.actions}>
          <LanguageMenu />
          <Link href={cabinetHref} className={styles.cabinet}>
            {ru.header.cabinet}
          </Link>
        </div>
      </nav>
      <AccountMenu />
      <ThemeToggle />
    </header>
  );
}
