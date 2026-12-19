import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useLocale } from '@/context/LocaleContext';

// Почему не открылся урок или тест. notFound: { title, text }
export function AccessError({ error, notFound, onRetry }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.lesson;
  if (error.code === 'COURSE_NOT_STARTED') {
    return (
      <EmptyState titleAs="h1" title={t.newTitle} text={t.newText}>
        <Button href={`/courses/${error.details.courseId}`}>{t.toCourse}</Button>
      </EmptyState>
    );
  }
  // Прошлый урок ещё не пройден
  if (error.code === 'LESSON_LOCKED') {
    return (
      <EmptyState titleAs="h1" title={t.lockedTitle} text={t.lockedText}>
        <Button href="/learn">{t.toLessons}</Button>
      </EmptyState>
    );
  }
  // 400: в адресе не id. Для человека это то же самое, что несуществующая страница
  if (error.status === 404 || error.status === 400) {
    return (
      <EmptyState titleAs="h1" title={notFound.title} text={notFound.text}>
        <Button href="/courses">{ui.course.toCatalog}</Button>
      </EmptyState>
    );
  }
  return <ErrorState titleAs="h1" text={getErrorText(error)} onRetry={onRetry} />;
}
