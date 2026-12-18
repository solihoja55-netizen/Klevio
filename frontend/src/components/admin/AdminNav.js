import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Character } from '@/components/character/Character';
import ru from '@/locales/ru.json';
import { AdminIcon } from './adminIcons';
import styles from './AdminShell.module.css';

const t = ru.admin;

// paths: какие ещё адреса относятся к этому пункту
const ITEMS = [
  { name: 'courses', href: '/admin/courses', paths: ['/admin/lessons'] },
  { name: 'categories', href: '/admin/categories' },
];

function isActive({ href, paths = [] }, pathname) {
  return [href, ...paths].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

// Меню: на компьютере слева, на телефоне полосой сверху
export function AdminNav() {
  const pathname = usePathname();
  const navRef = useRef(null);

  // На телефоне меню шире экрана: показываем открытый пункт
  useEffect(() => {
    const nav = navRef.current;
    const item = nav.querySelector('[aria-current]');
    if (item) {
      nav.scrollLeft = item.offsetLeft - 90;
    }
  }, [pathname]);

  return (
    <nav ref={navRef} className={styles.nav} aria-label={t.menu}>
      <Link href="/admin" className={styles.logo}>
        <Character hero="queen" decorative />
        Klevio
      </Link>
      {ITEMS.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          className={styles.item}
          aria-current={isActive(item, pathname) ? 'page' : undefined}
        >
          <AdminIcon name={item.name} />
          {t.nav[item.name]}
        </Link>
      ))}
    </nav>
  );
}
