'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';
import { LessonContent } from './LessonContent';
import styles from './LessonView.module.css';

const t = ru.lesson;

// Сначала узнаём, кто пришёл: гостю урок не откроется, и запрос не нужен
export function LessonView({ id }) {
  const { user, status, restore } = useAuth();

  if (status === 'user') {
    // key: если вошёл другой ученик, всё загружается заново
    return <StudentLesson key={user._id} id={id} userId={user._id} />;
  }
  if (status === 'guest') {
    const path = `/lessons/${id}`;
    return (
      <Section>
        <EmptyState titleAs="h1" title={t.guestTitle} text={t.guestText}>
          <div className={styles.buttons}>
            <Button href={withNext('/login', path)}>{t.login}</Button>
            <Button href={withNext('/register', path)}>{t.register}</Button>
          </div>
        </EmptyState>
      </Section>
    );
  }
  return (
    <Section>
      {status === 'loading' ? (
        <Loader />
      ) : (
        <ErrorState titleAs="h1" text={ru.error.noAnswer} onRetry={restore} />
      )}
    </Section>
  );
}

function StudentLesson({ id, userId }) {
  const { data, error, isLoading, reload } = useApi(`/lessons/${encodeURIComponent(id)}`);

  if (data) {
    return <LessonContent initialLesson={data} userId={userId} />;
  }
  return (
    <Section>{isLoading ? <Loader /> : <LessonError error={error} onRetry={reload} />}</Section>
  );
}

function LessonError({ error, onRetry }) {
  if (error.code === 'COURSE_NOT_STARTED') {
    return (
      <EmptyState titleAs="h1" title={t.newTitle} text={t.newText}>
        <Button href={`/courses/${error.details.courseId}`}>{t.toCourse}</Button>
      </EmptyState>
    );
  }
  // 400: в адресе не id. Для человека это то же самое, что несуществующий урок
  if (error.status === 404 || error.status === 400) {
    return (
      <EmptyState titleAs="h1" title={t.notFound} text={t.notFoundText}>
        <Button href="/courses">{ru.course.toCatalog}</Button>
      </EmptyState>
    );
  }
  return <ErrorState titleAs="h1" text={error.message} onRetry={onRetry} />;
}
