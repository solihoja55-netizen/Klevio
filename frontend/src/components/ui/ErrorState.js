import ru from '@/locales/ru.json';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

// text — сообщение от API. Без него показываем общее
export function ErrorState({ text = ru.error.text, titleAs, onRetry }) {
  return (
    <div role="alert">
      <EmptyState titleAs={titleAs} title={ru.error.title} text={text}>
        {onRetry && <Button onClick={onRetry}>{ru.common.retry}</Button>}
      </EmptyState>
    </div>
  );
}
