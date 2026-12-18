import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useCabinet } from '@/context/CabinetContext';
import ru from '@/locales/ru.json';

const t = ru.cabinet.courses;

// Для страниц, которым нужен выбранный курс. Пока его нет, показывает загрузку, ошибку
// или просьбу выбрать первый курс. children — функция, она получает { course, progress }
export function CourseGate({ children }) {
  const { courses, current, setDialog } = useCabinet();

  if (current) {
    return children(current);
  }
  if (courses.error) {
    return <ErrorState titleAs="h1" text={courses.error.message} onRetry={courses.reload} />;
  }
  if (courses.isLoading) {
    return <Loader />;
  }
  return (
    <EmptyState titleAs="h1" title={t.noneTitle} text={t.noneText}>
      <Button onClick={() => setDialog('all')}>{ru.home.team.choose}</Button>
    </EmptyState>
  );
}
