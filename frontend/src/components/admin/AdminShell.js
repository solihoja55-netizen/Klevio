'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LocaleButton } from '@/components/layout/LocaleButton';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { AdminProvider, useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { withNext } from '@/lib/safePath';
import { AdminNav } from './AdminNav';
import styles from './AdminShell.module.css';

// Панель только для admin и superAdmin. Здесь лишь выбираем экран:
// сами данные сервер без прав не отдаст
export function AdminShell({ children }) {
  const { user, status } = useAuth();

  if (status !== 'user' || user.role === 'user') {
    return (
      <SiteFrame>
        <Section>
          <Closed />
        </Section>
      </SiteFrame>
    );
  }
  // key: если вошёл другой человек, всё загружается заново
  return (
    <AdminProvider key={user._id} user={user}>
      <Shell>{children}</Shell>
    </AdminProvider>
  );
}

function Closed() {
  const { ui } = useLocale();
  const t = ui.admin;
  const { status, restore } = useAuth();
  const pathname = usePathname();

  if (status === 'loading') {
    return <Loader />;
  }
  if (status === 'error') {
    return <ErrorState titleAs="h1" text={ui.error.noAnswer} onRetry={restore} />;
  }
  if (status === 'guest') {
    return (
      <EmptyState titleAs="h1" title={t.guestTitle} text={t.guestText}>
        <Button href={withNext('/login', pathname)}>{t.login}</Button>
      </EmptyState>
    );
  }
  return (
    <EmptyState titleAs="h1" title={t.noAccess} text={t.noAccessText}>
      <Button href="/learn">{t.toCabinet}</Button>
    </EmptyState>
  );
}

function Shell({ children }) {
  const { toast } = useAdmin();

  return (
    <div className={styles.app}>
      <AdminNav />
      <main className={styles.main}>
        <TopBar />
        {children}
      </main>
      {/* Блок есть всегда: программа чтения экрана замечает только новый текст внутри него */}
      <div className={styles.toast} role="status">
        {toast && <p>{toast.text}</p>}
      </div>
    </div>
  );
}

function TopBar() {
  const { ui } = useLocale();
  const t = ui.admin;
  const { user } = useAdmin();
  const { logout } = useAuth();
  const { isSending, error, run } = useAction();

  return (
    <div className={styles.bar}>
      <span className={styles.me}>
        <b>{user.name}</b> <span>{t.roles[user.role]}</span>
      </span>
      <Link href="/learn" className={styles.link}>
        {t.toSite}
      </Link>
      <LocaleButton />
      <ThemeToggle />
      <button type="button" className={styles.link} disabled={isSending} onClick={() => run(logout)}>
        {isSending ? ui.header.loggingOut : ui.header.logout}
      </button>
      {error && <span role="alert">{ui.header.logoutError}</span>}
    </div>
  );
}
