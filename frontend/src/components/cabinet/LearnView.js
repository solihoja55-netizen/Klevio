'use client';

import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { LessonSections } from '@/components/course/LessonSections';
import { NextSection } from '@/components/course/NextSection';
import { StartPicker } from '@/components/course/StartPicker';
import { StreakCard } from '@/components/streak/StreakCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { useApi } from '@/hooks/useApi';
import { useOpenLevel } from '@/hooks/useOpenLevel';
import { isChess } from '@/lib/chess/isChess';
import { isFinished, isLastLessonDone } from '@/lib/progress';
import { splitSections } from '@/lib/sections';
import { ChessRoom } from './chess/ChessRoom';
import { canContinue, ContinueButton } from './ContinueButton';
import { CourseGate } from './CourseGate';
import { CourseQuest } from './CourseQuest';
import styles from './LearnView.module.css';
import { LessonStairs } from './LessonStairs';
import { MyPlace } from './MyPlace';
import { Panel } from './Panel';
import { ReviewPanel } from './review/ReviewPanel';
import { TaskList } from './TaskList';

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

// Лестница уроков, а сбоку серия, задания дня и место в топе
function Study({ current }) {
  const { ui } = useLocale();
  const t = ui.cabinet.learn;
  const { user, setDialog } = useCabinet();

  return (
    <div className={styles.layout}>
      <div>
        <CourseBanner current={current} />
        {/* Не сбоку: на телефоне боковые блоки стоят под всеми уроками */}
        <ReviewPanel courseId={current.course._id} />
        {current.course.status === 'published' ? (
          <CourseLessons key={current.course._id} current={current} />
        ) : (
          <EmptyState title={ui.course.soonTitle} text={t.closed} />
        )}
      </div>
      <aside>
        <StreakCard />
        <Panel title={ui.cabinet.nav.tasks}>
          <TaskList />
        </Panel>
        <CourseQuest courseId={current.course._id} />
        <Panel title={ui.cabinet.top.panel}>
          {/* key: алмазов стало больше, и место могло измениться */}
          <MyPlace key={user.diamonds.earned} />
        </Panel>
        <Panel title={t.moreTitle}>
          <p>{t.moreText}</p>
          <Button variant="plain" onClick={() => setDialog('all')}>
            {ui.cabinet.courses.another}
          </Button>
        </Panel>
      </aside>
    </div>
  );
}

function CourseBanner({ current: { course, progress } }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.cabinet.learn;
  const hasNext = canContinue(useCabinet());
  const done = progress.completedLessons.length;
  // Начали не с первого урока: открыты все уроки до него и он сам
  const startNumber = done === 0 && progress.openLessonIds.length;
  const isLaterStart = startNumber > 1;
  const text = fill(ui.course.progress, { done, total: progress.total });
  let message = text;
  if (isLaterStart) {
    message = fill(t.fromLesson, { number: startNumber });
  } else if (done === 0) {
    message = t.first;
  } else if (isFinished(progress)) {
    message = t.finished;
  }

  return (
    <div className={styles.banner} style={HERO_THEMES[getCategoryHero(course.category?.slug)]}>
      <h1>{getName(course.title)}</h1>
      <p>{message}</p>
      <ProgressBar percent={progress.percent} label={text} />
      {(hasNext || isLaterStart) && (
        <div className={styles.next}>
          <ContinueButton variant="light">{ui.course.continue}</ContinueButton>
        </div>
      )}
    </div>
  );
}

// Названия уроков берём у курса, а какие пройдены — из прогресса
function CourseLessons({ current: { course, progress } }) {
  const { getErrorText } = useLocale();
  const { nextLevel, startCourse } = useCabinet();
  const starting = useAction();
  const { data, error, reload } = useApi(`/courses/${course._id}`);

  if (error) {
    return <ErrorState text={getErrorText(error)} onRetry={reload} />;
  }
  if (!data) {
    return <Loader />;
  }
  const isDone = isLastLessonDone(progress, data.lessons);
  const hero = getCategoryHero(course.category?.slug);
  const sections = splitSections(data);
  return (
    <>
      {progress.canChooseStart && data.startPoints?.length > 0 && (
        <StartPicker
          course={data}
          isSending={starting.isSending}
          error={starting.error}
          onStart={(lesson) => starting.run(() => startCourse(course._id, lesson))}
        />
      )}
      {sections.length > 0 ? (
        <LessonSections sections={sections} progress={progress}>
          {({ lessons, first }) => (
            <LessonStairs lessons={lessons} progress={progress} hero={hero} first={first} />
          )}
        </LessonSections>
      ) : (
        <LessonStairs lessons={data.lessons} progress={progress} hero={hero} />
      )}
      <NextSection course={course} next={nextLevel} isDone={isDone}>
        {(nextCourse) => <NextStairs course={nextCourse} isDone={isDone} />}
      </NextSection>
    </>
  );
}

// Уроки следующего уровня. Если его уже начали (через выбор уровня), показываем настоящий прогресс.
// Если нет, после последнего урока этого уровня открыт только первый
function NextStairs({ course, isDone }) {
  const { courses } = useCabinet();
  const { isOpening, openLevel } = useOpenLevel();
  const started = courses.data.find((item) => item.course._id === course._id);
  const firstId = isDone ? course.lessons[0]._id : null;
  const progress = started?.progress ?? {
    completedLessons: [],
    nextLessonId: firstId,
    openLessonIds: firstId ? [firstId] : [],
  };

  return (
    <LessonStairs
      lessons={course.lessons}
      progress={progress}
      hero={getCategoryHero(course.category?.slug)}
      onOpen={started ? undefined : () => !isOpening && openLevel(course._id)}
    />
  );
}
