import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';

// Для страниц, которым нужен выбранный курс. Пока его нет, показывает загрузку, ошибку
// или просьбу выбрать первый курс. children — функция, она получает { course, progress }
export function CourseGate({ children }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.cabinet.courses;
  const { courses, current, setDialog } = useCabinet();

  if (current) {
    return children(current);
  }
  if (courses.error) {
    return <ErrorState titleAs="h1" text={getErrorText(courses.error)} onRetry={courses.reload} />;
  }
  if (courses.isLoading) {
    return <Loader />;
  }
  return (
    <EmptyState titleAs="h1" title={t.noneTitle} text={t.noneText}>
      <Button onClick={() => setDialog('all')}>{ui.home.team.choose}</Button>
    </EmptyState>
  );
}
