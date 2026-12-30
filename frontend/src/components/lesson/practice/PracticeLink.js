import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';

// Кнопка «Ещё задачи» в уроке после теста
export function PracticeLink({ lessonId }) {
  const { ui } = useLocale();
  const t = ui.practice;
  return (
    <div>
      <p>{t.text}</p>
      <Button href={`/lessons/${lessonId}/practice`} variant="plain">
        {t.title}
      </Button>
    </div>
  );
}
