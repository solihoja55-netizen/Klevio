'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { getWear } from '@/components/character/getWear';
import { StreakBadge } from '@/components/streak/StreakBadge';
import { Diamond } from '@/components/ui/Diamond';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { withNext } from '@/lib/safePath';
import styles from './AccountMenu.module.css';

// Правая часть шапки: гость видит «Войти», ученик — героя, имя, алмазы и «Выйти»
export function AccountMenu() {
  const { ui } = useLocale();
  const t = ui.header;
  const { user, status, restore } = useAuth();
  const pathname = usePathname();

  if (status === 'user') {
    return <UserPanel user={user} />;
  }
  if (status === 'error') {
    return (
      <div className={styles.menu}>
        <span className={styles.offline}>{t.offline}</span>
        <button type="button" className={styles.link} onClick={restore}>
          {t.retry}
        </button>
      </div>
    );
  }
  if (status === 'loading') {
    return (
      <div className={styles.menu}>
        <SlowNote isWaiting />
      </div>
    );
  }
  return (
    <nav className={styles.menu} aria-label={t.login}>
      <Link href={withNext('/login', pathname)} className={styles.link}>
        {t.login}
      </Link>
      <Link href={withNext('/register', pathname)} className={`${styles.link} ${styles.wide}`}>
        {t.register}
      </Link>
    </nav>
  );
}

function UserPanel({ user }) {
  const { ui, formatNumber } = useLocale();
  const t = ui.header;
  const { logout } = useAuth();
  const [stage, setStage] = useState('idle'); // idle, sending, error

  async function handleLogout() {
    setStage('sending');
    try {
      await logout(); // после выхода эта панель исчезнет
    } catch {
      setStage('error');
    }
  }

  return (
    <div className={`${styles.menu} ${styles.user}`}>
      {/* Герой и имя ведут в кабинет */}
      <Link href="/learn" className={styles.me} title={t.cabinet}>
        <span className={styles.avatar}>
          <Character hero={user.hero} wear={getWear(user.equipped)} decorative />
        </span>
        <span className="visually-hidden">{t.cabinet}: </span>
        <bdi className={styles.name}>{user.name}</bdi>
      </Link>
      {/* Админа после входа ждёт панель. Отсюда он попадает в неё с любой страницы сайта */}
      {user.role !== 'user' && (
        <Link href="/admin" className={styles.link}>
          {ui.cabinet.toAdmin}
        </Link>
      )}
      <StreakBadge />
      <span className={styles.diamonds} title={t.diamonds}>
        {formatNumber(user.diamonds.balance)} <Diamond />
        <span className="visually-hidden">{t.diamonds}</span>
      </span>
      <button
        type="button"
        className={styles.link}
        onClick={handleLogout}
        disabled={stage === 'sending'}
      >
        {stage === 'sending' ? t.loggingOut : t.logout}
      </button>
      <SlowNote isWaiting={stage === 'sending'} />
      {stage === 'error' && (
        <span className={styles.offline} role="alert">
          {t.logoutError}
        </span>
      )}
    </div>
  );
}
