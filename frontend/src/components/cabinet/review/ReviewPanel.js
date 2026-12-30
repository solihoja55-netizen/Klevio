import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { Panel } from '../Panel';

// data — ответ GET /courses/:id/review
export function getReviewText(data, { ui, fill }) {
  const t = ui.review;
  if (data.total === 0) {
    return t.empty;
  }
  return data.due > 0 ? fill(t.due, { count: data.due }) : t.done;
}

// Счётчик «Слов к повторению». Нужен в кабинете и на странице курса.
// Не загрузился или в курсе нет слов — блока нет: учиться это не мешает
export function ReviewPanel({ courseId, onOpen }) {
  const locale = useLocale();
  const t = locale.ui.review;
  const { data } = useApi(`/courses/${courseId}/review`);
  if (!data) {
    return null;
  }
  return (
    <Panel title={t.title}>
      <p>{getReviewText(data, locale)}</p>
      {data.due > 0 && (
        <Button href="/learn/review" onClick={onOpen}>
          {t.start}
        </Button>
      )}
    </Panel>
  );
}
