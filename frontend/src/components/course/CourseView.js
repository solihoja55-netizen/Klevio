'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useApi } from '@/hooks/useApi';
import { useCourseProgress } from '@/hooks/useCourseProgress';
import { usePageTitle } from '@/hooks/usePageTitle';
import ru from '@/locales/ru.json';
import { Banner } from './Banner';
import { getCategoryHero } from './categoryHeroes';
import { CourseAction } from './CourseAction';
import styles from './CourseView.module.css';
import { Flag, hasFlag } from './Flag';
import { LessonList } from './LessonList';

const t = ru.course;

export function CourseView({ id }) {
  const { data: course, error, isLoading, reload } = useApi(`/courses/${encodeURIComponent(id)}`);
  usePageTitle(course?.title);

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
          <ErrorState titleAs="h1" text={error.message} onRetry={reload} />
        )}
      </Section>
    );
  }
  return <CourseContent course={course} />;
}

// Куда вернуться из курса: в раздел, а у языков ещё и к нужному языку
function getBack({ category, track }) {
  if (!category) {
    return { href: '/courses', text: t.toCatalog };
  }
  const query = hasFlag(track) ? `?track=${track}` : '';
  return { href: `/categories/${category.slug}${query}`, text: category.name };
}

function CourseContent({ course }) {
  const enrollment = useCourseProgress(course);
  const back = getBack(course);

  return (
    <>
      <Banner hero={getCategoryHero(course.category?.slug)} back={back} title={course.title}>
        {hasFlag(course.track) && (
          <div className={styles.flag}>
            <Flag track={course.track} size="big" />
          </div>
        )}
        {course.description && <p className={styles.description}>{course.description}</p>}
        <CourseAction course={course} enrollment={enrollment} backHref={back.href} />
      </Banner>
      <Section>
        <h2>{t.lessons}</h2>
        {enrollment.stage === 'started' && <p className={styles.note}>{t.lessonsLater}</p>}
        <LessonList lessons={course.lessons} completed={enrollment.progress?.completedLessons} />
      </Section>
    </>
  );
}
