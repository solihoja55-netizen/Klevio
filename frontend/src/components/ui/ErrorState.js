import { useLocale } from '@/context/LocaleContext';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

// text — сообщение от API. Без него показываем общее
export function ErrorState({ text, titleAs, onRetry }) {
  const { ui } = useLocale();
  return (
    <div role="alert">
      <EmptyState titleAs={titleAs} title={ui.error.title} text={text ?? ui.error.text}>
        {onRetry && <Button onClick={onRetry}>{ui.common.retry}</Button>}
      </EmptyState>
    </div>
  );
}
