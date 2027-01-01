'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BestAchievements } from '@/components/achievements/BestAchievements';
import { MyCourses } from '@/components/cabinet/CourseDialog';
import { LocaleButton } from '@/components/layout/LocaleButton';
import { LeagueToggle } from '@/components/league/LeagueToggle';
import { Button } from '@/components/ui/Button';
import { Diamond } from '@/components/ui/Diamond';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Tag } from '@/components/ui/Tag';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { DiamondHistory } from './DiamondHistory';
import { HeroPicker } from './HeroPicker';
import { ProfileForm } from './ProfileForm';
import styles from './ProfileView.module.css';
import { ThemePicker } from './ThemePicker';

export function ProfileView() {
  const { ui, code, fill } = useLocale();
  const t = ui.profile;
  const { user, courses } = useCabinet();

  return (
    <div className={styles.page}>
      <h1>{user.name}</h1>
      <div className={styles.tags}>
        <Tag>
          {fill(t.balance, { count: user.diamonds.balance })} <Diamond />
        </Tag>
        <Tag>
          {fill(t.earned, { count: user.diamonds.earned })} <Diamond />
        </Tag>
        {courses.data && <Tag>{fill(t.courseCount, { count: courses.data.length })}</Tag>}
      </div>
      <section>
        <h2>{t.hero}</h2>
        <HeroPicker />
      </section>
      <section>
        <h2>{ui.cabinet.nav.achievements}</h2>
        <BestAchievements />
      </section>
      <section>
        <h2>{t.courses}</h2>
        <Courses />
      </section>
      <section>
        <h2>{t.data}</h2>
        <ProfileForm />
      </section>
      {user.role === 'user' && (
        <section>
          <h2>{ui.cabinet.nav.league}</h2>
          <LeagueToggle />
        </section>
      )}
      <section>
        <h2>{t.history}</h2>
        {/* key: алмазов стало больше или меньше, значит, в истории новая строка */}
        <DiamondHistory key={`${user.diamonds.earned}-${user.diamonds.balance}-${code}`} />
      </section>
      <section>
        <h2>{ui.locale.button}</h2>
        <LocaleButton withName />
      </section>
      <section>
        <h2>{t.theme}</h2>
        <ThemePicker />
      </section>
      <LogoutButton />
    </div>
  );
}

function Courses() {
  const { ui, getErrorText } = useLocale();
  const t = ui.profile;
  const { courses, selectCourse, setDialog } = useCabinet();
  const router = useRouter();

  function open(courseId) {
    selectCourse(courseId);
    router.push('/learn');
  }

  if (courses.error) {
    return <ErrorState text={getErrorText(courses.error)} onRetry={courses.reload} />;
  }
  if (!courses.data) {
    return <Loader />;
  }
  return (
    <>
      {courses.data.length > 0 ? <MyCourses onOpen={open} /> : <p>{t.noCourses}</p>}
      <Button onClick={() => setDialog('all')}>
        {courses.data.length > 0 ? ui.cabinet.courses.another : ui.home.team.choose}
      </Button>
    </>
  );
}

function LogoutButton() {
  const { ui } = useLocale();
  const t = ui.profile;
  const { logout } = useAuth();
  const { showToast } = useCabinet();
  const [isSending, setIsSending] = useState(false);

  async function handleClick() {
    setIsSending(true);
    try {
      await logout(); // после выхода кабинет закроется сам
    } catch {
      showToast(ui.header.logoutError);
      setIsSending(false);
    }
  }

  return (
    <Button variant="plain" onClick={handleClick} disabled={isSending}>
      {isSending ? ui.header.loggingOut : t.logout}
    </Button>
  );
}
