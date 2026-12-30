'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useCourseProgress } from '@/hooks/useCourseProgress';
import { useNextLevel } from '@/hooks/useNextLevel';
import { usePageTitle } from '@/hooks/usePageTitle';
import { saveCurrentCourse } from '@/lib/currentCourse';
import { isLastLessonDone } from '@/lib/progress';
import { CourseQuest } from '@/components/cabinet/CourseQuest';
import { ReviewPanel } from '@/components/cabinet/review/ReviewPanel';
import { GuestSteps } from '@/components/layout/GuestSteps';
import { BackLink } from './BackLink';
import { getCategoryHero } from './categoryHeroes';
import { CourseAction } from './CourseAction';
import { CourseCardBig } from './CourseCardBig';
import styles from './CourseView.module.css';
import { FirstLessons, LessonList } from './FirstLessons';
import { Flag, hasFlag } from './Flag';
import { NextSection } from './NextSection';
import { StartPicker } from './StartPicker';
import { getSubjectHref } from './subjects';

export function CourseView({ id }) {
  const { ui, getErrorText, getName } = useLocale();
  const t = ui.course;
  const { data: course, error, isLoading, reload } = useApi(`/courses/${encodeURIComponent(id)}`);
  usePageTitle(getName(course?.title));

  if (isLoading) {
    return (
      <Section>
        <Loader />
      </Section>
    );
  }
  if (error) {
    // 400: в адресе не id. Для человека это то же самое, что несуществующий курс
    const isMissing = error.status === 404 || error.status === 400;
    return (
      <Section>
        {isMissing ? (
          <EmptyState titleAs="h1" title={t.notFound} text={t.notFoundText}>
            <Button href="/courses">{t.toCatalog}</Button>
          </EmptyState>
        ) : (
          <ErrorState titleAs="h1" text={getErrorText(error)} onRetry={reload} />
        )}
      </Section>
    );
  }
  return <CourseContent course={course} />;
}

// Куда вернуться из курса: в раздел, а у языков ещё и к нужному языку.
// Если у курса есть предмет — к курсам этого предмета
function getBack({ category, track, subject }, locale) {
  const { ui, getName } = locale;
  const t = ui.course;
  if (!category) {
    return { href: '/courses', text: t.toCatalog };
  }
  if (subject) {
    return { href: getSubjectHref(category.slug, subject), text: getName(subject) };
  }
  const query = hasFlag(track) ? `?track=${track}` : '';
  return { href: `/categories/${category.slug}${query}`, text: getName(category.name) };
}

// Предлагаем класс, пока курс не начат. Начат, но ни один урок не пройден и класс не выбран — тоже
function canPickStart(course, { stage, progress }) {
  if (course.status !== 'published' || !course.startPoints?.length) {
    return false;
  }
  return stage === 'started' ? progress.canChooseStart : ['guest', 'new', 'starting'].includes(stage);
}

function CourseContent({ course }) {
  const locale = useLocale();
  const { getName } = locale;
  const enrollment = useCourseProgress(course);
  const next = useNextLevel(course);
  const { user } = useAuth();
  const router = useRouter();
  const back = getBack(course, locale);
  const isDone =
    enrollment.stage === 'started' && isLastLessonDone(enrollment.progress, course.lessons);

  async function startFrom(lesson) {
    if (await enrollment.start(lesson)) {
      saveCurrentCourse(user._id, course._id);
      router.push('/learn');
    }
  }

  return (
    <Section>
      <GuestSteps step={2} />
      <BackLink {...back} />
      <div className={styles.columns}>
        <div>
          <CourseCardBig
            hero={getCategoryHero(course.category?.slug)}
            title={getName(course.title)}
            titleAs="h1"
          >
            {hasFlag(course.track) && (
              <div className={styles.flag}>
                <Flag track={course.track} size="big" />
              </div>
            )}
            {course.description && <p>{course.description}</p>}
          </CourseCardBig>
          <div className={styles.action}>
            {canPickStart(course, enrollment) ? (
              <StartPicker
                course={course}
                isGuest={enrollment.stage === 'guest'}
                isSending={enrollment.stage === 'starting'}
                error={enrollment.startError}
                onStart={startFrom}
              />
            ) : (
              <CourseAction
                course={course}
                enrollment={enrollment}
                next={next}
                backHref={back.href}
              />
            )}
          </div>
          {enrollment.stage === 'started' && (
            <div className={styles.action}>
              {/* Повторение открывается в кабинете, поэтому выбираем там этот курс */}
              <ReviewPanel
                courseId={course._id}
                onOpen={() => saveCurrentCourse(user._id, course._id)}
              />
              <CourseQuest courseId={course._id} />
            </div>
          )}
        </div>
        <div>
          <FirstLessons
            course={course}
            progress={enrollment.stage === 'started' ? enrollment.progress : null}
          />
          <NextSection course={course} next={next} isDone={isDone}>
            {(nextCourse) => <NextPreview course={nextCourse} isDone={isDone} />}
          </NextSection>
        </div>
      </div>
    </Section>
  );
}

// Раздел открыт и тогда, когда его уже начали сами через выбор уровня
function NextPreview({ course, isDone }) {
  const { stage } = useCourseProgress(course);
  return <LessonList lessons={course.lessons} isLocked={!isDone && stage !== 'started'} />;
}
