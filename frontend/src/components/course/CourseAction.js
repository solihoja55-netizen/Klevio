import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { api } from '@/lib/api';
import { saveCurrentCourse } from '@/lib/currentCourse';
import { isFinished } from '@/lib/progress';
import { withCourse } from '@/lib/safePath';
import styles from './CourseAction.module.css';
import { StatusTag } from './StatusTag';

// Что человек может сделать с курсом прямо сейчас. enrollment — результат useCourseProgress,
// next — результат useNextLevel
export function CourseAction({ course, enrollment, next, backHref }) {
  const { ui, fill, getErrorText } = useLocale();
  const t = ui.course;
  const { stage, progress, startError, start, retry } = enrollment;
  const { user } = useAuth();
  const router = useRouter();
  const { isSending, error: nextError, run } = useAction();

  // Кабинет откроется сразу на этом курсе
  function openCabinet() {
    saveCurrentCourse(user._id, course._id);
    router.push('/learn');
  }

  async function handleStart() {
    if (await start()) {
      openCabinet();
    }
  }

  // Уровень пройден: начинаем следующий и открываем его урок
  function openNextLevel() {
    return run(async () => {
      const { data } = await api('POST', `/courses/${next.data._id}/enroll`);
      saveCurrentCourse(user._id, next.data._id);
      router.push(data.nextLessonId ? `/lessons/${data.nextLessonId}` : '/learn');
    });
  }

  if (course.status !== 'published') {
    return (
      <>
        <StatusTag isOpen={false} />
        <p className={styles.soon}>
          <strong>{t.soonTitle}</strong>
          <br />
          {t.soonText}
        </p>
        <Button href={backHref}>{t.toOthers}</Button>
      </>
    );
  }

  // Аккаунт просим только здесь, когда курс уже выбран
  if (stage === 'guest') {
    return (
      <div className={styles.row}>
        <Button href={withCourse('/register', course._id)}>{t.start}</Button>
        <span className={styles.soft}>{t.free}</span>
      </div>
    );
  }

  if (stage === 'error') {
    return (
      <div role="alert">
        <p className={styles.problem}>{t.progressError}</p>
        <Button onClick={retry}>{ui.common.retry}</Button>
      </div>
    );
  }

  if (stage === 'started') {
    const text = fill(t.progress, { done: progress.completedLessons.length, total: progress.total });
    const isDone = isFinished(progress);
    const canGoNext = isDone && next.data?.status === 'published';
    return (
      <>
        <p className={styles.progress}>{text}</p>
        <div className={styles.bar}>
          <ProgressBar percent={progress.percent} label={text} />
        </div>
        <Button
          onClick={canGoNext ? openNextLevel : openCabinet}
          disabled={isSending || (isDone && next.isLoading)}
        >
          {t.continue}
        </Button>
        <SlowNote isWaiting={isSending} />
        {nextError && (
          <p className={styles.problem} role="alert">
            {getErrorText(nextError)}
          </p>
        )}
      </>
    );
  }

  // Осталось: loading, new и starting
  const labels = { loading: t.loading, new: t.start, starting: t.starting };
  return (
    <>
      <div className={styles.row}>
        <Button onClick={handleStart} disabled={stage !== 'new'}>
          {labels[stage]}
        </Button>
        <span className={styles.soft}>{t.free}</span>
      </div>
      <SlowNote isWaiting={stage !== 'new'} />
      {startError && (
        <p className={styles.problem} role="alert">
          {getErrorText(startError)}
        </p>
      )}
    </>
  );
}
