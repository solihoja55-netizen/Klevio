import Link from 'next/link';
import ru from '@/locales/ru.json';
import { AccountMenu } from './AccountMenu';
import styles from './Header.module.css';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label={ru.header.menu}>
        <Link href="/" className={styles.logo}>
          Klevio
        </Link>
      </nav>
      <AccountMenu />
      <ThemeToggle />
    </header>
  );
}
