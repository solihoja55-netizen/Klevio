'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MyCourses } from '@/components/cabinet/CourseDialog';
import { Button } from '@/components/ui/Button';
import { Diamond } from '@/components/ui/Diamond';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Tag } from '@/components/ui/Tag';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { DiamondHistory } from './DiamondHistory';
import { HeroPicker } from './HeroPicker';
import { ProfileForm } from './ProfileForm';
import styles from './ProfileView.module.css';
import { ThemePicker } from './ThemePicker';

const t = ru.profile;

export function ProfileView() {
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
        <h2>{t.courses}</h2>
        <Courses />
      </section>
      <section>
        <h2>{t.data}</h2>
        <ProfileForm />
      </section>
      <section>
        <h2>{t.history}</h2>
        {/* key: алмазов стало больше или меньше, значит, в истории новая строка */}
        <DiamondHistory key={`${user.diamonds.earned}-${user.diamonds.balance}`} />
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
  const { courses, selectCourse, setDialog } = useCabinet();
  const router = useRouter();

  function open(courseId) {
    selectCourse(courseId);
    router.push('/learn');
  }

  if (courses.error) {
    return <ErrorState text={courses.error.message} onRetry={courses.reload} />;
  }
  if (!courses.data) {
    return <Loader />;
  }
  return (
    <>
      {courses.data.length > 0 ? <MyCourses onOpen={open} /> : <p>{t.noCourses}</p>}
      <Button onClick={() => setDialog('all')}>
        {courses.data.length > 0 ? ru.cabinet.courses.another : ru.home.team.choose}
      </Button>
    </>
  );
}

function LogoutButton() {
  const { logout } = useAuth();
  const { showToast } = useCabinet();
  const [isSending, setIsSending] = useState(false);

  async function handleClick() {
    setIsSending(true);
    try {
      await logout(); // после выхода кабинет закроется сам
    } catch {
      showToast(ru.header.logoutError);
      setIsSending(false);
    }
  }

  return (
    <Button variant="plain" onClick={handleClick} disabled={isSending}>
      {isSending ? ru.header.loggingOut : t.logout}
    </Button>
  );
}
