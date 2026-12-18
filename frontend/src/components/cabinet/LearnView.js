'use client';

import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useCabinet } from '@/context/CabinetContext';
import { useApi } from '@/hooks/useApi';
import { isChess } from '@/lib/chess/isChess';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { ChessRoom } from './chess/ChessRoom';
import { CourseGate } from './CourseGate';
import styles from './LearnView.module.css';
import { LessonStairs } from './LessonStairs';
import { MyPlace } from './MyPlace';
import { Panel } from './Panel';
import { TaskList } from './TaskList';

const t = ru.cabinet.learn;

export function LearnView() {
  return (
    <CourseGate>
      {(current) =>
        isChess(current.course) ? (
          <ChessRoom>
            <Study current={current} />
          </ChessRoom>
        ) : (
          <Study current={current} />
        )
      }
    </CourseGate>
  );
}

// Лестница уроков, а сбоку задания дня и место в топе
function Study({ current }) {
  const { user, setDialog } = useCabinet();

  return (
    <div className={styles.layout}>
      <div>
        <CourseBanner current={current} />
        {current.course.status === 'published' ? (
          <CourseLessons key={current.course._id} current={current} />
        ) : (
          <EmptyState title={ru.course.soonTitle} text={t.closed} />
        )}
      </div>
      <aside>
        <Panel title={ru.cabinet.nav.tasks}>
          <TaskList />
        </Panel>
        <Panel title={ru.cabinet.top.panel}>
          {/* key: алмазов стало больше, и место могло измениться */}
          <MyPlace key={user.diamonds.earned} />
        </Panel>
        <Panel title={t.moreTitle}>
          <p>{t.moreText}</p>
          <Button variant="plain" onClick={() => setDialog('all')}>
            {ru.cabinet.courses.another}
          </Button>
        </Panel>
      </aside>
    </div>
  );
}

function CourseBanner({ current: { course, progress } }) {
  const done = progress.completedLessons.length;
  const text = fill(ru.course.progress, { done, total: progress.total });
  let message = text;
  if (done === 0) {
    message = t.first;
  } else if (progress.nextLessonId === null) {
    message = t.finished;
  }

  return (
    <div className={styles.banner} style={HERO_THEMES[getCategoryHero(course.category?.slug)]}>
      <h1>{course.title}</h1>
      <p>{message}</p>
      <ProgressBar percent={progress.percent} label={text} />
    </div>
  );
}

// Названия уроков берём у курса, а какие пройдены — из прогресса
function CourseLessons({ current: { course, progress } }) {
  const { data, error, reload } = useApi(`/courses/${course._id}`);

  if (error) {
    return <ErrorState text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Loader />;
  }
  return (
    <LessonStairs
      lessons={data.lessons}
      progress={progress}
      hero={getCategoryHero(course.category?.slug)}
    />
  );
}
