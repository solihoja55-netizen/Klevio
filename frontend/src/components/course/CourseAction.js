import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SlowNote } from '@/components/ui/SlowNote';
import { withNext } from '@/lib/safePath';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './CourseAction.module.css';
import { StatusTag } from './StatusTag';

const t = ru.course;

// Что человек может сделать с курсом прямо сейчас. enrollment — результат useCourseProgress
export function CourseAction({ course, enrollment, backHref }) {
  const { stage, progress, startError, start, retry } = enrollment;

  if (course.status !== 'published') {
    return (
      <>
        <StatusTag isOpen={false} />
        <p className={styles.soon}>
          <strong>{t.soonTitle}</strong>
          <br />
          {t.soonText}
        </p>
        <Button href={backHref} variant="light">
          {t.toOthers}
        </Button>
      </>
    );
  }

  if (stage === 'guest') {
    return (
      <>
        <Button href={withNext('/login', `/courses/${course._id}`)} variant="light">
          {t.start}
        </Button>
        <p className={styles.hint}>{t.guestHint}</p>
      </>
    );
  }

  if (stage === 'error') {
    return (
      <div role="alert">
        <p className={styles.problem}>{t.progressError}</p>
        <Button variant="light" onClick={retry}>
          {ru.common.retry}
        </Button>
      </div>
    );
  }

  if (stage === 'started') {
    const text = fill(t.progress, { done: progress.completedLessons.length, total: progress.total });
    return (
      <div role="status">
        <p className={styles.progress}>
          {t.started}. {text}
        </p>
        <ProgressBar percent={progress.percent} label={text} />
      </div>
    );
  }

  // Осталось: loading, new и starting
  const labels = { loading: t.loading, new: t.start, starting: t.starting };
  return (
    <>
      <Button variant="light" onClick={start} disabled={stage !== 'new'}>
        {labels[stage]}
      </Button>
      <div className={styles.slow}>
        <SlowNote isWaiting={stage !== 'new'} />
      </div>
      {startError && (
        <p className={styles.problem} role="alert">
          {startError}
        </p>
      )}
    </>
  );
}
