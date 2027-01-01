'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { AchievementPopup } from '@/components/achievements/AchievementPopup';
import { EmailBanner } from '@/components/auth/EmailBanner';
import { GuestNotice } from '@/components/auth/GuestNotice';
import { UserAvatar } from '@/components/character/UserAvatar';
import { LeagueBadge } from '@/components/league/LeagueBadge';
import { LocaleButton } from '@/components/layout/LocaleButton';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { StreakBadge } from '@/components/streak/StreakBadge';
import { Diamond } from '@/components/ui/Diamond';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { CabinetProvider, useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useTheme } from '@/context/ThemeContext';
import { CabinetNav } from './CabinetNav';
import { MatchBanner } from './chess/match/MatchBanner';
import styles from './CabinetShell.module.css';
import { CourseDialog } from './CourseDialog';
import { QuestExample } from './QuestExample';

// Кабинет только для вошедших. Гость видит обычный сайт и объяснение
export function CabinetShell({ children }) {
  const { ui } = useLocale();
  const t = ui.cabinet;
  const { user, status } = useAuth();
  const pathname = usePathname();

  if (status !== 'user') {
    return (
      <SiteFrame>
        <GuestNotice title={t.guestTitle} path={pathname} />
        {status === 'guest' && pathname === '/learn/tasks' && (
          <Section>
            <QuestExample />
          </Section>
        )}
      </SiteFrame>
    );
  }
  // key: если вошёл другой ученик, всё загружается заново
  return (
    <CabinetProvider key={user._id} user={user}>
      <Shell>{children}</Shell>
    </CabinetProvider>
  );
}

function Shell({ children }) {
  const { toast, dialog } = useCabinet();
  useAccountTheme();

  return (
    <div className={styles.app}>
      <CabinetNav />
      <main className={styles.main}>
        <TopBar />
        <EmailBanner />
        <MatchBanner />
        {children}
      </main>
      {dialog && <CourseDialog />}
      {/* Блок есть всегда: программа чтения экрана замечает только новый текст внутри него */}
      <div className={styles.toast} role="status">
        {toast && <p>{toast.text}</p>}
      </div>
      <AchievementPopup />
    </div>
  );
}

function TopBar() {
  const { ui, getName, formatNumber } = useLocale();
  const t = ui.cabinet;
  const { user, current, setDialog } = useCabinet();

  return (
    <div className={styles.bar}>
      <Link href="/" className={styles.logo}>
        Klevio
      </Link>
      {current && (
        <button type="button" className={styles.course} onClick={() => setDialog('mine')}>
          {getName(current.course.title)}
        </button>
      )}
      <div className={styles.streak}>
        <StreakBadge />
      </div>
      <LeagueBadge />
      <span className={styles.diamonds}>
        {formatNumber(user.diamonds.balance)} <Diamond />
        <span className="visually-hidden">{ui.header.diamonds}</span>
      </span>
      <LocaleButton />
      <Link href="/learn/profile" className={styles.me} aria-label={t.nav.profile}>
        <UserAvatar hero={user.hero} equipped={user.equipped} />
      </Link>
    </div>
  );
}

// На новом устройстве своего выбора темы ещё нет: берём тёмную, если её включили в профиле
function useAccountTheme() {
  const { user } = useCabinet();
  const { hasSavedTheme, setTheme } = useTheme();

  useEffect(() => {
    if (user.theme === 'dark' && !hasSavedTheme()) {
      setTheme('dark');
    }
    // Только при входе в кабинет: дальше тему меняет сам ученик
  }, []);
}
