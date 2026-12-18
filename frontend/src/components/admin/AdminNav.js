import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Character } from '@/components/character/Character';
import { useAdmin } from '@/context/AdminContext';
import ru from '@/locales/ru.json';
import { AdminIcon } from './adminIcons';
import styles from './AdminShell.module.css';

const t = ru.admin;

// paths: какие ещё адреса относятся к этому пункту
const ITEMS = [
  { name: 'overview', href: '/admin', isExact: true },
  { name: 'users', href: '/admin/users' },
  { name: 'submissions', href: '/admin/submissions' },
  { name: 'courses', href: '/admin/courses', paths: ['/admin/lessons'] },
  { name: 'categories', href: '/admin/categories' },
  { name: 'top', href: '/admin/top' },
  { name: 'shop', href: '/admin/shop' },
  { name: 'reports', href: '/admin/reports' },
  { name: 'team', href: '/admin/team', isSuperOnly: true },
  { name: 'log', href: '/admin/log', isSuperOnly: true },
];

function isActive({ href, paths = [], isExact }, pathname) {
  if (isExact) {
    return pathname === href; // с /admin начинаются все остальные адреса
  }
  return [href, ...paths].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

// Меню: на компьютере слева, на телефоне полосой сверху
export function AdminNav() {
  const pathname = usePathname();
  const { counts, isSuper } = useAdmin();
  const navRef = useRef(null);

  // На телефоне меню шире экрана: показываем открытый пункт
  useEffect(() => {
    const nav = navRef.current;
    const item = nav.querySelector('[aria-current]');
    if (item) {
      const isVisible = item.offsetLeft + item.offsetWidth < nav.clientWidth;
      nav.scrollLeft = isVisible ? 0 : item.offsetLeft - 90;
    }
  }, [pathname]);

  return (
    <nav ref={navRef} className={styles.nav} aria-label={t.menu}>
      <Link href="/admin" className={styles.logo}>
        <Character hero="queen" decorative />
        Klevio
      </Link>
      {ITEMS.filter(({ isSuperOnly }) => isSuper || !isSuperOnly).map((item) => (
        <Link
          key={item.name}
          href={item.href}
          className={styles.item}
          aria-current={isActive(item, pathname) ? 'page' : undefined}
        >
          <AdminIcon name={item.name} />
          {t.nav[item.name]}
          {item.name === 'submissions' && counts?.submitted > 0 && (
            <span className={styles.count}>{counts.submitted}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
