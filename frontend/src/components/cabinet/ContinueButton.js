import { Button } from '@/components/ui/Button';
import { useCabinet } from '@/context/CabinetContext';
import { useOpenLevel } from '@/hooks/useOpenLevel';
import { isFinished } from '@/lib/progress';

// Есть ли у выбранного курса продолжение: он пройден, а следующий уровень открыт
export function canContinue({ current, nextLevel }) {
  return (
    current?.course.status === 'published' &&
    isFinished(current.progress) &&
    nextLevel.data?.status === 'published'
  );
}

// Ведёт в следующий урок. Уровень пройден — в урок следующего уровня
export function ContinueButton({ variant, children }) {
  const cabinet = useCabinet();
  const { current, nextLevel } = cabinet;
  const { isOpening, openLevel } = useOpenLevel();

  if (canContinue(cabinet)) {
    return (
      <Button variant={variant} onClick={() => openLevel(nextLevel.data._id)} disabled={isOpening}>
        {children}
      </Button>
    );
  }
  const lessonId = current?.course.status === 'published' && current.progress.nextLessonId;
  return (
    <Button variant={variant} href={lessonId ? `/lessons/${lessonId}` : '/learn'}>
      {children}
    </Button>
  );
}
